// Headless Chrome over the DevTools protocol, without Playwright (Playwright only provides the Chromium, see
// find-chrome.js). One Chrome per test file, one tab per app (startApp); every tab has its own clock and its own size.
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import { rmSync, readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { findChrome } from "./find-chrome.js";

const POLL_MS = 50;
// how long a wait may take before the test fails; under load (many test files at once) raise it with APP_TEST_WAIT_MS
export const WAIT_MS = Number(process.env.APP_TEST_WAIT_MS) || 10000;

async function poll(check, timeoutMs, failure) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await new Promise(resolve => setTimeout(resolve, POLL_MS));
  }
  throw new Error(failure());
}

// rejects after ms with the text of failure() (the promise itself goes on, its result is then ignored)
export function deadline(promise, ms, failure) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(failure())), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Resolves with the DevTools port, or rejects as soon as Chrome fails to start or exits.
function readDebuggingPort(userDataDir, chrome, chromePath) {
  let stderr = "";
  chrome.stderr.on("data", chunk => { stderr = (stderr + chunk).slice(-2000); });
  const failure = reason => new Error(`Chrome did not start (${reason}): ${chromePath}\n${stderr.trim()}`.trim());
  let died = null;
  chrome.once("error", error => { died = failure(error.message); });
  chrome.once("exit", (code, signal) => { died = failure(`exit ${code ?? signal}`); });
  return poll(async () => {
    if (died) throw died;
    const text = await fs.readFile(path.join(userDataDir, "DevToolsActivePort"), "utf8").catch(() => "");
    return text.split("\n")[0] || null;
  }, WAIT_MS, () => failure("timeout").message);
}

function connect(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl);
  const pending = new Map();
  const listeners = [];
  const closeListeners = [];
  let nextId = 1;
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method) {
      listeners.forEach(listener => listener(message));
    }
  });
  socket.addEventListener("close", () => {
    for (const { reject } of pending.values()) reject(new Error("DevTools connection closed"));
    pending.clear();
    closeListeners.forEach(listener => listener());
  });
  return new Promise((resolve, reject) => {
    socket.addEventListener("error", reject);
    socket.addEventListener("open", () => resolve({
      send: (method, params = {}) => new Promise((resolveSend, rejectSend) => {
        const id = nextId++;
        pending.set(id, { resolve: resolveSend, reject: rejectSend });
        socket.send(JSON.stringify({ id, method, params }));
      }),
      on: listener => listeners.push(listener),
      onClose: listener => closeListeners.push(listener),
      close: () => socket.close()
    }));
  });
}

const text = args => args.map(arg => arg.value ?? arg.description).join(" ");

// what the page writes to the console: { kind: "error" | "warning", text }, or null for everything else
function consoleEntry(message) {
  if (message.method === "Runtime.exceptionThrown") {
    const details = message.params.exceptionDetails;
    return { kind: "error", text: details.exception?.description ?? details.text };
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") return { kind: "error", text: text(message.params.args) };
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "warning") return { kind: "warning", text: text(message.params.args) };
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
    return { kind: "error", text: `${message.params.entry.text} ${message.params.entry.url ?? ""}`.trim() };
  }
  return null;
}

function createPage(client, close) {
  const errors = [];     // errors since the last goto (the test can look at them itself)
  const warnings = [];   // console.warn since the last goto (warnings the rules ask for, e.g. a missing picture)
  const log = [];        // everything since the harness last checked it (afterEach in app.js), across pages
  const inflight = new Map();   // requests without an answer yet (requestId → url), with Network.enable
  let pendingLoad = null;
  client.on(message => {
    const { method, params } = message;
    if (method === "Network.requestWillBeSent") inflight.set(params.requestId, params.request.url);
    if (method === "Network.loadingFinished" || method === "Network.loadingFailed") inflight.delete(params.requestId);
    const entry = consoleEntry(message);
    if (entry) {
      (entry.kind === "error" ? errors : warnings).push(entry.text);
      log.push(entry);
    }
    if (message.method === "Page.loadEventFired" && pendingLoad) pendingLoad.resolve();
  });
  client.onClose(() => pendingLoad?.reject(new Error("DevTools connection closed")));

  const evaluate = async expression => {
    const { result, exceptionDetails } = await client.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };

  return {
    errors,
    warnings,
    log,
    inflight,
    evaluate,
    close,
    // direct access to DevTools (log requests, emulate media, mouse and keys)
    send: (method, params) => client.send(method, params),
    on: listener => client.on(listener),
    async goto(url) {
      errors.length = 0;
      warnings.length = 0;
      inflight.clear();
      const load = new Promise((resolve, reject) => { pendingLoad = { resolve, reject }; });
      const { errorText } = await client.send("Page.navigate", { url });
      if (errorText) throw new Error(`Navigation to ${url} failed: ${errorText}`);
      await deadline(load, WAIT_MS, () => `${url} did not finish loading\nPage errors: ${errors.join(" | ") || "none"}`);
    },
    waitFor(expression, timeoutMs = WAIT_MS) {
      return poll(() => evaluate(`!!(${expression})`), timeoutMs,
        () => `Timed out waiting for: ${expression}\nPage errors: ${errors.join(" | ") || "none"}`);
    },
    // screen size like a phone (e.g. 390 × 844); without arguments the normal window again
    viewport(width, height) {
      if (!width) return client.send("Emulation.clearDeviceMetricsOverride");
      return client.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: true });
    },
    // part of the screen as PNG (base64); clip in page coordinates { x, y, width, height }
    async screenshot(clip) {
      return (await client.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { ...clip, scale: 1 } })).data;
    }
  };
}

// Starts Chrome. newPage() opens a tab of its own; close() ends Chrome. If Node ends without close()
// (a test file aborts), Chrome is ended with it and stays no orphan.
const PROFILE_PREFIX = "learning-platform-chrome-";
const STALE_MS = 6 * 60 * 60 * 1000;
// Profile folders of runs that ended without cleaning up (killed, crashed): removed when untouched for 6 hours, so a
// run that is still going (other test files at the same time) keeps its folder.
function removeStaleProfiles() {
  for (const name of readdirSync(os.tmpdir()).filter(n => n.startsWith(PROFILE_PREFIX))) {
    const folder = path.join(os.tmpdir(), name);
    try { if (Date.now() - statSync(folder).mtimeMs > STALE_MS) rmSync(folder, { recursive: true, force: true }); } catch {}
  }
}

export async function launchBrowser() {
  const chromePath = findChrome();
  removeStaleProfiles();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), PROFILE_PREFIX));
  const chrome = spawn(chromePath, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${userDataDir}`,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--window-size=1366,900",
    // Containers and CI on Linux usually lack the namespaces Chrome's sandbox needs; the tests only load this repo.
    ...(process.platform === "linux" ? ["--no-sandbox"] : []),
    "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });
  // Node ends without close() (a test file aborts) or is stopped (Ctrl+C, SIGTERM from the test runner): Chrome goes
  // with it and its profile folder is removed, so neither stays behind as an orphan.
  const orphan = () => {
    chrome.kill("SIGKILL");
    try { rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }); } catch {}
  };
  const onSignal = signal => {
    orphan();
    forget();
    process.kill(process.pid, signal);   // the signal again, now without this listener: Node ends as it would have
  };
  const forget = () => {
    process.off("exit", orphan);
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
  };
  process.once("exit", orphan);
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);
  const port = await readDebuggingPort(userDataDir, chrome, chromePath).catch(async error => {
    chrome.kill();
    forget();
    await fs.rm(userDataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    throw error;
  });
  const devtools = `http://127.0.0.1:${port}/json`;

  return {
    async newPage() {
      const target = await (await fetch(`${devtools}/new?about:blank`, { method: "PUT" })).json();
      const client = await connect(target.webSocketDebuggerUrl);
      await Promise.all(["Page.enable", "Runtime.enable", "Log.enable"].map(method => client.send(method)));
      return createPage(client, async () => {
        client.close();
        await fetch(`${devtools}/close/${target.id}`).catch(() => {});
      });
    },
    async close() {
      if (chrome.exitCode === null && chrome.signalCode === null) {
        const exited = new Promise(resolve => chrome.once("exit", resolve));
        chrome.kill();
        // Chrome that does not end within the wait gets SIGKILL; after that it must be gone
        await deadline(exited, WAIT_MS, () => "Chrome did not end").catch(() => { chrome.kill("SIGKILL"); return deadline(exited, WAIT_MS, () => "Chrome did not end after SIGKILL"); });
      }
      forget();
      // Chrome's helper processes may still write to the profile for a moment after exit.
      await fs.rm(userDataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  };
}
