import { test } from "node:test";
import assert from "node:assert/strict";
import { chromeCandidates, findChrome } from "../harness/find-chrome.js";

// A fake file system: `dirs` maps a folder to its entries, `executables` lists runnable files.
function fakeSystem({ platform, env = {}, home = "/home/u", dirs = {}, executables = [] }) {
  return {
    platform, env, home,
    list: dir => dirs[dir] ?? [],
    isExecutable: file => executables.includes(file)
  };
}

test("CHROME_PATH wins, and a wrong CHROME_PATH fails with a clear message", () => {
  const system = fakeSystem({ platform: "linux", env: { CHROME_PATH: "/opt/my/chrome", PATH: "/usr/bin" },
    executables: ["/opt/my/chrome", "/usr/bin/google-chrome"] });
  assert.equal(findChrome(system), "/opt/my/chrome");
  assert.throws(() => findChrome({ ...system, env: { CHROME_PATH: "/nope" } }), /CHROME_PATH does not point to an executable: \/nope/);
});

test("on Linux a browser in PATH comes before Playwright's cache", () => {
  const system = fakeSystem({ platform: "linux", env: { PATH: "/usr/local/bin:/opt/bin" },
    dirs: { "/home/u/.cache/ms-playwright": ["chromium-1200"], "/home/u/.cache/ms-playwright/chromium-1200": ["chrome-linux"] },
    executables: ["/opt/bin/chromium", "/home/u/.cache/ms-playwright/chromium-1200/chrome-linux/chrome"] });
  assert.equal(findChrome(system), "/opt/bin/chromium");
});

test("Playwright's newest Chromium is found without any configuration", () => {
  const cache = "/home/u/.cache/ms-playwright";
  const system = fakeSystem({ platform: "linux", env: { PATH: "/usr/bin" },
    dirs: {
      [cache]: ["chromium-999", "chromium-1255", "chromium_headless_shell-1255", "ffmpeg-1013"],
      [cache + "/chromium-999"]: ["chrome-linux"],
      [cache + "/chromium-1255"]: ["chrome-linux-arm64"]
    },
    executables: [cache + "/chromium-999/chrome-linux/chrome", cache + "/chromium-1255/chrome-linux-arm64/chrome"] });
  assert.equal(findChrome(system), cache + "/chromium-1255/chrome-linux-arm64/chrome");
});

test("PLAYWRIGHT_BROWSERS_PATH moves the Playwright cache", () => {
  const system = fakeSystem({ platform: "linux", env: { PLAYWRIGHT_BROWSERS_PATH: "/ci/browsers" },
    dirs: { "/ci/browsers": ["chromium-1"], "/ci/browsers/chromium-1": ["chrome-linux"] },
    executables: ["/ci/browsers/chromium-1/chrome-linux/chrome"] });
  assert.equal(findChrome(system), "/ci/browsers/chromium-1/chrome-linux/chrome");
});

test("macOS finds the installed app first and Playwright's app bundle as a fallback", () => {
  const app = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const cache = "/Users/u/Library/Caches/ms-playwright";
  const bundled = cache + "/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
  const system = fakeSystem({ platform: "darwin", home: "/Users/u",
    dirs: {
      [cache]: ["chromium-1255"],
      [cache + "/chromium-1255"]: ["chrome-mac-arm64"],
      [cache + "/chromium-1255/chrome-mac-arm64"]: ["Google Chrome for Testing.app"]
    },
    executables: [app, bundled] });
  assert.equal(findChrome(system), app);
  assert.equal(findChrome({ ...system, isExecutable: file => file === bundled }), bundled);
});

test("Windows looks in Program Files and LOCALAPPDATA with Windows paths", () => {
  const env = { PROGRAMFILES: "C:\\Program Files", LOCALAPPDATA: "C:\\Users\\u\\AppData\\Local", PATH: "C:\\Windows" };
  const candidates = chromeCandidates({ platform: "win32", env, home: "C:\\Users\\u", list: () => [] });
  assert.ok(candidates.includes("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"));
  assert.ok(candidates.includes("C:\\Users\\u\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe"));
  assert.ok(candidates.includes("C:\\Windows\\chrome.exe"));
});

test("without any browser the error says how to get one", () => {
  const system = fakeSystem({ platform: "linux", env: { PATH: "/usr/bin" } });
  assert.throws(() => findChrome(system), /No Chrome or Chromium found.*playwright install chromium.*CHROME_PATH/s);
});
