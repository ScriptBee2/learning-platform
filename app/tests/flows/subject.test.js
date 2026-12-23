// Level D: one pass start page → subject page → topic page, with profile id and chosen language in every link,
// and the draft badge on the subject page. Who sees which module is checked in logic/profile.test.js; in the browser
// only once (flows/start.test.js), that the page uses it.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, readJson, texts, links, waitForRole, click } from "../harness/app.js";

const DE = texts("de"), EN = texts("en");
const tx = (t, value) => (typeof value === "string" && value.startsWith("i18n:") ? t(value.slice(5)) : value);

// Catalog for the tests: term transformation is surely a draft, whatever the real catalog says right now
const catalog = readJson("data/catalog.json");
catalog.modules.find(m => m.id === "math-sec-2-term-transformation").draft = true;
const math = catalog.subjects.find(s => s.id === "math");
const basics = catalog.modules.find(m => m.id === "math-sec-2-basics");

let app, page;
before(async () => { app = await startApp({ files: { "/app/data/catalog.json": JSON.stringify(catalog) } }); page = app.page; });
after(() => app?.close());

// every link of the page carries profile id and language
async function everyLinkCarries(id, lang) {
  const wrong = (await links(page)).filter(l => {
    const p = new URL(l.href).searchParams;
    return p.get("id") !== id || p.get("lang") !== lang;
  });
  assert.deepEqual(wrong, [], `links without id=${id} or lang=${lang}`);
}

test("start → subject → topic: each page shows its title, and every link keeps the profile id and the chosen language", async () => {
  await app.open("index.html?id=bbbbbb&lang=en");
  await waitForRole(page, "link", tx(EN, math.title));
  await everyLinkCarries("bbbbbb", "en");

  await click(page, "link", tx(EN, math.title));
  await waitForRole(page, "heading", tx(EN, math.title));
  await everyLinkCarries("bbbbbb", "en");

  await click(page, "link", tx(EN, basics.title), { prefix: true });
  await waitForRole(page, "heading", tx(EN, basics.pageTitle));
  assert.equal(await page.evaluate("document.documentElement.lang"), "en");
  await everyLinkCarries("bbbbbb", "en");
});

// which modules are drafts comes from the catalog, so the test holds when a module leaves the draft state
test("the teacher sees every draft module with the draft badge, the other modules without", async () => {
  await app.open("html/page.html?view=subject&subject=math&id=aaaaaa");
  await waitForRole(page, "heading", tx(DE, math.title));
  const cards = (await links(page)).filter(l => new URL(l.href).searchParams.has("module"));
  const shown = cards.map(c => [new URL(c.href).searchParams.get("module"), c.name.includes(DE("card.draft"))]);
  const wanted = catalog.modules.filter(m => m.subject === "math").map(m => [m.id, m.draft === true]);
  assert.ok(wanted.some(([, draft]) => draft), "the catalog has no math draft to test with");
  assert.deepEqual(Object.fromEntries(shown), Object.fromEntries(wanted));
});

// the periodic table is a normal topic page (no page of its own): its card on the subject page leads there
test("the chemistry subject page shows the periodic table as a card that opens its topic page with the table", async () => {
  const chemistry = catalog.subjects.find(s => s.id === "chemistry");
  const table = catalog.modules.find(m => m.id === "chemistry-sec-2-periodic-table");
  await app.open("html/page.html?view=subject&subject=chemistry&id=aaaaaa");
  await waitForRole(page, "heading", tx(DE, chemistry.title));
  const card = (await links(page)).find(l => l.name.startsWith(tx(DE, table.title)));
  assert.ok(card, "no card for the periodic table");
  const query = new URL(card.href).searchParams;
  assert.deepEqual([query.get("view"), query.get("module")], ["topic", table.id]);
  await click(page, "link", tx(DE, table.title), { prefix: true });
  const count = Object.keys(readJson("data/chemistry/elements.json").elements).length;
  await page.waitFor(`document.querySelectorAll("button.element-tile").length === ${count}`);
});
