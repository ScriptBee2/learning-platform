// Level E: rules that apply to every page of app/. New pages are added to PAGES.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, links, waitForRole, press, settled } from "../harness/app.js";

// [name, path in app/, "ready" state as a role]
const PAGES = [
  ["welcome page", "index.html", "heading"],
  ["start page (teacher)", "index.html?id=aaaaaa", "link"],
  ["start page (English)", "index.html?id=cccccc", "link"],
  ["subject page", "html/page.html?view=subject&subject=math&id=aaaaaa", "link"],
  ["topic page", "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa", "heading"],
  ["topic page (English)", "html/page.html?view=topic&module=math-sec-2-basics&id=cccccc", "heading"],
  ["topic page periodic table", "html/page.html?view=topic&module=chemistry-sec-2-periodic-table&id=aaaaaa", "button"],
  ["topic page bond types", "html/page.html?view=topic&module=chemistry-sec-2-bond-types&id=aaaaaa", "heading"],
  ["topic page German (games)", "html/page.html?view=topic&module=german-os-grade-5-basics&id=aaaaaa", "heading"],
  ["topic page physics", "html/page.html?view=topic&module=physics-os-grade-6-basics&id=aaaaaa", "heading"],
  ["not unlocked", "html/page.html?view=topic&module=does-not-exist&id=aaaaaa", "link"],
];

let app, page;
before(async () => { app = await startApp(); page = app.page; });
after(() => app?.close());

// ready: the first element of its role, then settled (icons, figures and panels come after it)
async function openPage(target, ready) {
  await app.open(target);
  await waitForRole(page, ready);
  await settled(page);
}

for (const [name, target, ready] of PAGES) {
  // app/ reads only from app/: no foreign servers and nothing from the old folders in the repository root either.
  // Errors and warnings of the console are checked by the harness after every test (harness/app.js).
  test(`${name}: every request goes to app/ on this computer, and no console error or warning`, async () => {
    await openPage(target, ready);
    assert.ok(app.requests.length > 0, "no request logged: the logging in the harness is broken");
    const foreign = app.requests.filter(url => !/^(https?:\/\/127\.0\.0\.1(:\d+)?\/app\/|data:|blob:)/.test(url));
    assert.deepEqual(foreign, []);
  });

  // decoration is hidden from screen readers; whatever is not hidden needs a name
  test(`${name}: every picture is hidden from screen readers or has a name`, async () => {
    await openPage(target, ready);
    const unnamed = await page.evaluate(`[...document.querySelectorAll("svg, img")]
      .filter(el => !el.closest("[aria-hidden=true], template") && el.checkVisibility())
      .filter(el => el.tagName === "IMG" ? el.getAttribute("alt") === null
        : !(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.querySelector("title")))
      .map(el => el.outerHTML.slice(0, 80))`);
    assert.deepEqual(unnamed, []);
  });

  for (const width of [320, 390]) {
    test(`${name}: no sideways scrolling on a ${width} px phone`, async () => {
      await page.viewport(width, 844);
      try {
        await openPage(target, ready);
        assert.ok(await page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"),
          await page.evaluate("`${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth}`"));
      } finally {
        await page.viewport();
      }
    });
  }
}

test("start page: every subject can be reached with the Tab key, in the order shown", async () => {
  await openPage("index.html?id=aaaaaa", "link");
  const expected = (await links(page)).map(l => l.href);
  const visited = [];
  for (let i = 0; i < expected.length + 3; i++) {
    await press(page, "Tab");
    const href = await page.evaluate("document.activeElement?.href ?? null");
    if (href && expected.includes(href) && !visited.includes(href)) visited.push(href);
  }
  assert.deepEqual(visited, expected);
});
