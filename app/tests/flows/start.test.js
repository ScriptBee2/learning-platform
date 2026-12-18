// Level D: start page and welcome page (app/index.html), the way students and teachers use them.
// Elements by role and name, expected texts from i18n/ and data/catalog.json, never a fixed wait.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { startApp, withApp, readJson, texts, links, headings, byRole, waitForRole, click, FIXTURES, settled, allowMissing } from "../harness/app.js";

const TEACHER = "aaaaaa", STUDENT = "bbbbbb", ENGLISH = "cccccc", WITH_DRAFT = "dddddd", WITHOUT_MODULES = "ffffff";
const DE = texts("de"), EN = texts("en");

// Catalog for the tests: the English course is surely a draft, whatever the real catalog says right now.
const catalog = readJson("data/catalog.json");
catalog.modules.find(m => m.id === "english-os-grade-5-basics").draft = true;
const subjectTitles = (t, ids) => ids.map(id => t(catalog.subjects.find(s => s.id === id).title.slice(5)));

let app, page;
before(async () => {
  app = await startApp({ files: { "/app/data/catalog.json": JSON.stringify(catalog) } });
  page = app.page;
});
after(() => app?.close());

async function startPage(query) {
  await app.open("index.html" + query);
  await waitForRole(page, "link");
  await settled(page);
  return (await links(page)).map(l => l.name);
}

async function welcomePage(query) {
  await app.open("index.html" + query);
  await waitForRole(page, "heading", DE("welcome.title"));
}

test("without a profile the welcome page explains the platform, links nowhere and shows the four figures", async () => {
  await welcomePage("");
  assert.deepEqual((await headings(page)).map(h => h.name), [DE("start.title"), DE("welcome.title")]);
  assert.deepEqual(await links(page), []);
  await page.waitFor("[...document.querySelectorAll('[data-figure]')].filter(f => f.querySelector('svg')).length === 4");
  assert.deepEqual(await byRole(page, "status"), [], "no tip figure without a profile");
});

test("an invalid profile id gets the welcome page without asking the server", async () => {
  await welcomePage("?id=ABC");
  assert.equal(app.requests.some(url => url.includes("/profiles/")), false);
});

test("an unknown profile id gets the welcome page, and its 404 is the only console error", async () => {
  allowMissing(app, "/app/profiles/zzzzzz.json", null, "the profile does not exist; the browser logs the failed request");
  await welcomePage("?id=zzzzzz");
  assert.equal(page.errors.length, 1);
  assert.match(page.errors[0], /404.*profiles\/zzzzzz\.json/);
});

test("the teacher sees every subject of the catalog, in catalog order", async () => {
  assert.deepEqual(await startPage(`?id=${TEACHER}`), subjectTitles(DE, catalog.subjects.map(s => s.id)));
});

test("a student sees only the subjects of the profile's modules", async () => {
  assert.deepEqual(await startPage(`?id=${STUDENT}`), subjectTitles(DE, ["math", "chemistry"]));
});

test("a profile without a module list gets a start page without subjects instead of a broken page", async () => {
  await app.open(`index.html?id=${WITHOUT_MODULES}`);
  await waitForRole(page, "heading", DE("start.title"));
  assert.deepEqual(await links(page), []);
});

test("?lang=en shows the English interface and marks the page as English", async () => {
  const names = await startPage(`?id=${STUDENT}&lang=en`);
  assert.deepEqual(names, subjectTitles(EN, ["math", "chemistry"]));
  assert.equal(await page.evaluate("document.documentElement.lang"), "en");
});

test("an English profile gets the English interface without ?lang=", async () => {
  assert.deepEqual(await startPage(`?id=${ENGLISH}`), subjectTitles(EN, ["math"]));
  assert.equal(await page.evaluate("document.documentElement.lang"), "en");
});

test("an unknown ?lang= falls back to the profile's language and is not carried into any link", async () => {
  await startPage(`?id=${STUDENT}&lang=xx`);
  assert.equal(await page.evaluate("document.documentElement.lang"), "de");
  const withXx = (await links(page)).filter(l => new URL(l.href).searchParams.has("lang"));
  assert.deepEqual(withXx, []);
});

// design/mascot.md: the title of greeting and tip is only the name; the figure adds the separator ": " itself.
// So a screen reader hears "Name: text", never "Name:: text".
const readAloud = () => page.evaluate("[...document.querySelectorAll('[role=status]')].map(s => s.textContent.trim()).find(Boolean) ?? ''");

test("the tip figure greets with the profile's name as title, read aloud without a doubled colon", async () => {
  await startPage(`?id=${STUDENT}`);
  await page.waitFor("[...document.querySelectorAll('[role=status]')].some(s => s.textContent.trim())");
  assert.equal(await readAloud(), `Testi: ${DE("mascot.greeting.hamster", { name: "Testi" })}`);
});

test("a tip is read aloud with the name as title and without a doubled colon", async () => {
  await startPage(`?id=${STUDENT}`);
  await page.waitFor("[...document.querySelectorAll('[role=status]')].some(s => s.textContent.trim())");
  const greeting = await readAloud();
  await click(page, "button", DE("mascot.open", { name: "Testi" }));
  await page.waitFor(`[...document.querySelectorAll('[role=status]')].some(s => s.textContent.trim() && s.textContent.trim() !== ${JSON.stringify(greeting)})`);
  const tip = await readAloud();
  assert.match(tip, /^Testi: \S/);
  assert.doesNotMatch(tip, /::/);
});

// side matters (the tip figure) must not stop the page from building
test("when the tip figure cannot be loaded, the start page still shows its subjects", () =>
  withApp({ overrides: { "/app/lib/hamster/": path.join(FIXTURES, "does-not-exist") } }, async without => {
    allowMissing(without, "/app/lib/hamster/", /^Error: mascot not loaded: hamster\b/, "the test takes the figure away; the page reports it");
    await without.open(`index.html?id=${STUDENT}`);
    await waitForRole(without.page, "link");
    assert.deepEqual((await links(without.page)).map(l => l.name), subjectTitles(DE, ["math", "chemistry"]));
    assert.ok(without.requests.some(url => url.includes("/app/lib/hamster/")), "the figure was not even requested: the test checks nothing");
  }));

// A chosen language whose texts cannot be loaded shows German and does not travel into the links
test("a chosen language whose texts cannot be loaded shows German and is not carried into any link", () =>
  withApp({
    files: { "/app/data/catalog.json": JSON.stringify(catalog) },
    overrides: { "/app/i18n/en.json": path.join(FIXTURES, "does-not-exist") },
  }, async without => {
    allowMissing(without, "/app/i18n/en.json", 'texts for "en" not loaded, German instead:', "the test takes the English texts away; the page says it shows German");
    await without.open(`index.html?id=${STUDENT}&lang=en`);
    await waitForRole(without.page, "link");
    assert.deepEqual((await links(without.page)).map(l => l.name), subjectTitles(DE, ["math", "chemistry"]));
    assert.equal(await without.page.evaluate("document.documentElement.lang"), "de");
    assert.ok((await links(without.page)).every(l => !new URL(l.href).searchParams.has("lang")));
  }));
