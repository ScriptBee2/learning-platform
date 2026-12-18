// Finds a Chrome/Chromium for the page tests on any machine, wherever the repo is checked out:
// CHROME_PATH, then Playwright's browser cache (`npx playwright install chromium`, the same version everywhere),
// then the usual install locations, then PATH.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const pathFor = platform => platform === "win32" ? path.win32 : path.posix;

const PATH_NAMES = {
  linux: ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome"],
  darwin: ["google-chrome", "chromium"],
  win32: ["chrome.exe", "msedge.exe"]
};

function installedPaths(platform, env, home) {
  const { join } = pathFor(platform);
  if (platform === "darwin") {
    return ["/Applications", join(home, "Applications")].flatMap(dir => [
      join(dir, "Google Chrome.app/Contents/MacOS/Google Chrome"),
      join(dir, "Chromium.app/Contents/MacOS/Chromium")
    ]);
  }
  if (platform === "win32") {
    return [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean).flatMap(dir => [
      join(dir, "Google", "Chrome", "Application", "chrome.exe"),
      join(dir, "Microsoft", "Edge", "Application", "msedge.exe")
    ]);
  }
  return ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium"];
}

function playwrightCache(platform, env, home) {
  const { join } = pathFor(platform);
  if (env.PLAYWRIGHT_BROWSERS_PATH && env.PLAYWRIGHT_BROWSERS_PATH !== "0") return env.PLAYWRIGHT_BROWSERS_PATH;
  if (platform === "darwin") return join(home, "Library/Caches/ms-playwright");
  if (platform === "win32") return env.LOCALAPPDATA ? join(env.LOCALAPPDATA, "ms-playwright") : null;
  return join(home, ".cache/ms-playwright");
}

// Playwright keeps browsers in <cache>/chromium-<rev>/chrome-<os>/…; newest revision first.
function playwrightPaths(platform, cache, list) {
  if (!cache) return [];
  const { join } = pathFor(platform);
  const revision = name => Number(name.split("-").pop()) || 0;
  const browsers = list(cache)
    .filter(name => /^chromium(_headless_shell)?-\d+$/.test(name))
    .sort((a, b) => revision(b) - revision(a) || a.localeCompare(b));
  return browsers.flatMap(browser => list(join(cache, browser))
    .filter(name => name.startsWith("chrome-"))
    .flatMap(dir => {
      const base = join(cache, browser, dir);
      if (platform === "win32") return [join(base, "chrome.exe"), join(base, "headless_shell.exe")];
      if (platform === "darwin") {
        return list(base).filter(name => name.endsWith(".app"))
          .map(app => join(base, app, "Contents/MacOS", app.slice(0, -4)))
          .concat(join(base, "headless_shell"));
      }
      return [join(base, "chrome"), join(base, "headless_shell")];
    }));
}

const defaultList = dir => { try { return fs.readdirSync(dir); } catch { return []; } };
const defaultIsExecutable = file => {
  try { fs.accessSync(file, fs.constants.X_OK); return fs.statSync(file).isFile(); } catch { return false; }
};

export function chromeCandidates({ platform = process.platform, env = process.env, home = os.homedir(), list = defaultList } = {}) {
  const { join, delimiter } = pathFor(platform);
  const inPath = (env.PATH ?? env.Path ?? "").split(delimiter).filter(Boolean)
    .flatMap(dir => (PATH_NAMES[platform] ?? PATH_NAMES.linux).map(name => join(dir, name)));
  return [
    ...playwrightPaths(platform, playwrightCache(platform, env, home), list),
    ...installedPaths(platform, env, home),
    ...inPath
  ];
}

export function findChrome(options = {}) {
  const { env = process.env, isExecutable = defaultIsExecutable } = options;
  if (env.CHROME_PATH) {
    if (!isExecutable(env.CHROME_PATH)) throw new Error(`CHROME_PATH does not point to an executable: ${env.CHROME_PATH}`);
    return env.CHROME_PATH;
  }
  const found = chromeCandidates(options).find(isExecutable);
  if (!found) {
    throw new Error("No Chrome or Chromium found for the page tests. Install Google Chrome or Chromium, " +
      "or run `npx playwright install chromium`, or set CHROME_PATH to the browser executable.");
  }
  return found;
}
