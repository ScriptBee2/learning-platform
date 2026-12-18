// Level F: the controllable clock of the harness (harness/clock.js) on its own test page (fixtures/clock/).
// A limit of DevTools time, recorded here: after uninstall the time does not run in real time again, but as fast as it can.
// Hence: a test that needs the clock only checks timers that an action after install starts, and uses a tab of its own.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startStaticServer } from "../harness/static-server.js";
import { launchBrowser } from "../harness/browser.js";
import * as clock from "../harness/clock.js";

let server, browser, page;
before(async () => {
  server = await startStaticServer();
  browser = await launchBrowser();
  page = await browser.newPage();
});
after(async () => { await browser.close(); await server.close(); });

const text = id => page.evaluate(`document.getElementById("${id}").textContent`);
async function fresh() {
  await clock.uninstall(page);
  await page.goto(server.url("app/tests/fixtures/clock/index.html"));
  await clock.install(page);
}

// a tab of its own: the shared tab may already have had the clock (the order of the tests does not matter)
test("before the clock was ever stopped, a page runs in real time: a 5 s timer has not fired right after loading", async () => {
  const own = await browser.newPage();
  try {
    await own.goto(server.url("app/tests/fixtures/clock/index.html"));
    assert.equal(await own.evaluate(`document.getElementById("load").textContent`), "start");
  } finally {
    await own.close();
  }
});

test("a timer started after install does not fire before its time, and fires once its time has passed", async () => {
  await fresh();
  await page.evaluate("document.body.click()");
  await clock.advance(page, 2900);
  assert.equal(await text("click"), "start");
  await clock.advance(page, 200);
  assert.equal(await text("click"), "click + 3000, then loaded");
});

test("advancing takes no real waiting time", async () => {
  await fresh();
  const start = Date.now();
  await clock.advance(page, 60000);
  assert.ok(Date.now() - start < 2000, `${Date.now() - start} ms`);
});

test("the page's own clock moves with it", async () => {
  await fresh();
  const earlier = await page.evaluate("Date.now()");
  await clock.advance(page, 10000);
  const afterwards = await page.evaluate("Date.now()");
  assert.ok(afterwards - earlier >= 10000 && afterwards - earlier < 11000, `${afterwards - earlier} ms`);
});

test("animation frames run with the stopped clock: a 2 s animation is done after advancing 2.1 s", async () => {
  await fresh();
  await page.evaluate("dispatchEvent(new KeyboardEvent('keydown'))");
  await clock.advance(page, 1000);
  const middle = Number(await text("frames"));
  assert.ok(middle > 0 && middle < 2000, `after 1 s: ${middle}`);
  await clock.advance(page, 1100);
  assert.ok(Number(await text("frames")) >= 2000, `after 2.1 s: ${await text("frames")}`);
});

test("after uninstall a new page still loads; its timers then run as fast as possible", async () => {
  await fresh();
  await clock.uninstall(page);
  await page.goto(server.url("app/tests/fixtures/clock/index.html"));
  await page.waitFor(`document.getElementById("load").textContent === "after 5000"`, 2000);
});
