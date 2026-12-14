import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { findChrome } from "./find-chrome.js";

const POLL_MS = 50;
const DEFAULT_TIMEOUT_MS = 10000;

async function poll(check, timeoutMs, failure) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) return result;
    await new Promise(resolve => setTimeout(resolve, POLL_MS));
  }
  throw new Error(failure());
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
  }, DEFAULT_TIMEOUT_MS, () => failure("timeout").message);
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

function describeError(message) {
  if (message.method === "Runtime.exceptionThrown") {
    const details = message.params.exceptionDetails;
    return details.exception?.description ?? details.text;
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    return message.params.args.map(arg => arg.value ?? arg.description).join(" ");
  }
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
    return `${message.params.entry.text} ${message.params.entry.url ?? ""}`.trim();
  }
  return null;
}

function createPage(client) {
  const errors = [];
  let pendingLoad = null;
  client.on(message => {
    const error = describeError(message);
    if (error) errors.push(error);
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
    evaluate,
    async goto(url) {
      errors.length = 0;
      const load = new Promise((resolve, reject) => { pendingLoad = { resolve, reject }; });
      const { errorText } = await client.send("Page.navigate", { url });
      if (errorText) throw new Error(`Navigation to ${url} failed: ${errorText}`);
      await load;
    },
    waitFor(expression, timeoutMs = DEFAULT_TIMEOUT_MS) {
      return poll(() => evaluate(`!!(${expression})`), timeoutMs,
        () => `Timed out waiting for: ${expression}\nPage errors: ${errors.join(" | ") || "none"}`);
    },
    click(selector) {
      return evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    },
    // Bildschirmgröße wie auf einem Handy (z. B. 390 × 844); ohne Angabe wieder das normale Fenster
    viewport(width, height) {
      if (!width) return client.send("Emulation.clearDeviceMetricsOverride");
      return client.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: true });
    },
    // Bildausschnitt als PNG (base64); clip in Seitenkoordinaten { x, y, width, height }
    async screenshot(clip) {
      return (await client.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { ...clip, scale: 1 } })).data;
    },
    pressKey(key) {
      return evaluate(`document.dispatchEvent(new KeyboardEvent("keydown", { key: ${JSON.stringify(key)}, bubbles: true }))`);
    }
  };
}

export async function launchBrowser() {
  const chromePath = findChrome();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "learning-platform-chrome-"));
  const chrome = spawn(chromePath, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${userDataDir}`,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--window-size=1366,900",
    // Containers and CI on Linux usually lack the namespaces Chrome's sandbox needs; the tests only load this repo.
    ...(process.platform === "linux" ? ["--no-sandbox"] : []),
    "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await readDebuggingPort(userDataDir, chrome, chromePath).catch(async error => {
    chrome.kill();
    await fs.rm(userDataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    throw error;
  });
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const client = await connect(targets.find(target => target.type === "page").webSocketDebuggerUrl);
  await Promise.all(["Page.enable", "Runtime.enable", "Log.enable"].map(method => client.send(method)));

  return {
    page: createPage(client),
    async close() {
      client.close();
      if (chrome.exitCode === null && chrome.signalCode === null) {
        const exited = new Promise(resolve => chrome.once("exit", resolve));
        chrome.kill();
        await exited;
      }
      // Chrome's helper processes may still write to the profile for a moment after exit.
      await fs.rm(userDataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  };
}
