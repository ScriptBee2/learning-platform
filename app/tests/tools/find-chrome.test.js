// Level A: the search for a Chrome of the harness (harness/find-chrome.js), with a made-up computer: which files
// exist and which folders hold what is passed in. Order: CHROME_PATH → Playwright's cache (newest first) →
// installed locations → PATH. The same Chromium everywhere comes first, so every computer tests with the same version.
import { test } from "node:test";
import assert from "node:assert/strict";
import { findChrome, chromeCandidates } from "../harness/find-chrome.js";

const LINUX_CACHE = "/home/u/.cache/ms-playwright";
const folders = {
  [LINUX_CACHE]: ["chromium-1100", "chromium-1255", "ffmpeg-1010", "chromium_headless_shell-1255"],
  [`${LINUX_CACHE}/chromium-1255`]: ["chrome-linux"],
  [`${LINUX_CACHE}/chromium-1100`]: ["chrome-linux"],
  [`${LINUX_CACHE}/chromium_headless_shell-1255`]: ["chrome-linux"],
};
const list = dir => folders[dir] ?? [];
const linux = { platform: "linux", env: { PATH: "/usr/local/bin:/usr/bin" }, home: "/home/u", list };
const only = (...files) => file => files.includes(file);

test("CHROME_PATH comes first, even when other browsers exist", () => {
  const env = { ...linux.env, CHROME_PATH: "/opt/my/chrome" };
  assert.equal(findChrome({ ...linux, env, isExecutable: only("/opt/my/chrome", "/usr/bin/google-chrome") }), "/opt/my/chrome");
});

test("a CHROME_PATH that is no executable is an error, not a quiet fallback", () => {
  const env = { ...linux.env, CHROME_PATH: "/opt/missing" };
  assert.throws(() => findChrome({ ...linux, env, isExecutable: only("/usr/bin/google-chrome") }), /CHROME_PATH/);
});

test("Playwright's Chromium comes before an installed Chrome, the newest revision first", () => {
  const newest = `${LINUX_CACHE}/chromium-1255/chrome-linux/chrome`;
  const older = `${LINUX_CACHE}/chromium-1100/chrome-linux/chrome`;
  assert.equal(findChrome({ ...linux, isExecutable: only(older, newest, "/usr/bin/google-chrome") }), newest);
  const order = chromeCandidates(linux);
  assert.ok(order.indexOf(newest) < order.indexOf(older), "the older revision comes first");
  assert.ok(order.indexOf(older) < order.indexOf("/usr/bin/google-chrome"), "an installed Chrome comes before Playwright's");
});

test("without Playwright the installed locations come before PATH", () => {
  const bare = { ...linux, list: () => [] };
  const order = chromeCandidates(bare);
  assert.ok(order.indexOf("/usr/bin/chromium") < order.indexOf("/usr/local/bin/chromium"), order.join("\n"));
  assert.equal(findChrome({ ...bare, isExecutable: only("/usr/local/bin/chromium") }), "/usr/local/bin/chromium");
});

test("PLAYWRIGHT_BROWSERS_PATH moves the cache", () => {
  const env = { PATH: "", PLAYWRIGHT_BROWSERS_PATH: "/cache" };
  const own = { ...linux, env, list: dir => ({ "/cache": ["chromium-7"], "/cache/chromium-7": ["chrome-linux"] })[dir] ?? [] };
  assert.equal(chromeCandidates(own)[0], "/cache/chromium-7/chrome-linux/chrome");
});

test("on Windows the paths are Windows paths (Program Files, chrome.exe)", () => {
  const win = { platform: "win32", env: { PROGRAMFILES: "C:\\Program Files", Path: "C:\\bin" }, home: "C:\\Users\\u", list: () => [] };
  const order = chromeCandidates(win);
  assert.ok(order.includes("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"), order.join("\n"));
  assert.ok(order.includes("C:\\bin\\chrome.exe"), order.join("\n"));
});

test("nothing found: the message says how to get a browser", () => {
  assert.throws(() => findChrome({ ...linux, isExecutable: () => false }), /playwright install chromium|CHROME_PATH/);
});
