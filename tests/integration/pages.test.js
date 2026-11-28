import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { startStaticServer, REPO_ROOT } from "../harness/static-server.js";
import { launchBrowser } from "../harness/browser.js";

const TEACHER = "aaaaaa";
const STUDENT = "bbbbbb";
const ENGLISH_STUDENT = "cccccc";
const DRAFT_MODUL = "mathe-sek2-termumformung";
const HERO_READY = "document.querySelector('.hero__subtitle')";
const THEMA_READY = "document.querySelector('.card-chip')";
const CARDS_READY = "document.querySelector('.choice')";
const PAGE_SHOWN = "document.body.hidden === false";

let server, browser, page, fixtureDir;

before(async () => {
  fixtureDir = await fs.mkdtemp(path.join(os.tmpdir(), "learning-platform-catalog-"));
  const catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, "data/catalog.json"), "utf8"));
  catalog.module.find(modul => modul.id === DRAFT_MODUL).draft = true;
  const catalogFile = path.join(fixtureDir, "catalog.json");
  await fs.writeFile(catalogFile, JSON.stringify(catalog));
  server = await startStaticServer({
    overrides: {
      "/profiles/": path.join(REPO_ROOT, "tests/fixtures/profiles"),
      "/data/catalog.json": catalogFile
    }
  });
  browser = await launchBrowser();
  page = browser.page;
});

after(async () => {
  await browser.close();
  await server.close();
  await fs.rm(fixtureDir, { recursive: true, force: true });
});

async function visit(pathAndQuery, readyExpression) {
  await page.goto(server.url(pathAndQuery));
  await page.waitFor(readyExpression);
}

function texts(selector) {
  return page.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map(node => node.textContent.trim())`);
}

function cardTitles() {
  return texts(".choice__title");
}

function isShown(selector) {
  return page.evaluate(`!!document.querySelector(${JSON.stringify(selector)}) && !document.querySelector(${JSON.stringify(selector)}).hidden`);
}

function assertNoErrors() {
  assert.deepEqual(page.errors, []);
}

test("without a profile ID the start page asks for the personal link and shows no subjects", async () => {
  await visit("index.html", HERO_READY);
  assert.deepEqual(await texts(".hero__subtitle"), ["Bitte verwende deinen persönlichen Link."]);
  assert.deepEqual(await cardTitles(), []);
  assertNoErrors();
});

test("an unknown profile ID gets the same welcome page, and its 404 is the only console error", async () => {
  await visit("?zzzzzz", HERO_READY);
  assert.deepEqual(await texts(".hero__subtitle"), ["Bitte verwende deinen persönlichen Link."]);
  assert.equal(page.errors.length, 1);
  assert.match(page.errors[0], /404.*profiles\/zzzzzz\.json/);
});

test("the teacher sees every subject and module, the draft module marked as draft", async () => {
  await visit(`?${TEACHER}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), ["Mathe", "Chemie"]);
  await visit(`html/page.html?view=hub&fach=mathe&id=${TEACHER}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), ["Grundlagen", "Termumformung"]);
  assert.deepEqual(await texts(".choice .badge"), ["Jetzt starten", "Entwurf"]);
  assertNoErrors();
});

test("a student sees only the profile's modules, and a listed draft stays hidden", async () => {
  await visit(`?${STUDENT}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), ["Mathe", "Chemie"]);
  await visit(`html/page.html?view=hub&fach=mathe&id=${STUDENT}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), ["Grundlagen"]);
  await visit(`html/page.html?view=hub&fach=chemie&id=${STUDENT}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), ["Bindungsarten"]);
  assertNoErrors();
});

test("every link on start, hub, topic and custom pages keeps the profile ID", async () => {
  const pages = [
    [`?${TEACHER}`, CARDS_READY],
    [`html/page.html?view=hub&fach=chemie&id=${TEACHER}`, CARDS_READY],
    [`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${TEACHER}`, THEMA_READY],
    [`html/bindungsarten.html?id=${TEACHER}`, PAGE_SHOWN]
  ];
  for (const [pathAndQuery, ready] of pages) {
    await visit(pathAndQuery, ready);
    const hrefs = await page.evaluate("[...document.querySelectorAll('a')].map(a => a.href)");
    assert.ok(hrefs.length > 0);
    for (const href of hrefs) assert.equal(new URL(href).searchParams.get("id"), TEACHER, href);
  }
});

test("modules outside the profile show the not-unlocked message, also for custom pages", async () => {
  for (const pathAndQuery of [`html/page.html?view=thema&modul=${DRAFT_MODUL}&id=${STUDENT}`, `html/periodensystem.html?id=${STUDENT}`]) {
    await visit(pathAndQuery, HERO_READY);
    assert.deepEqual(await texts(".hero__subtitle"), ["Dieses Thema ist für dich nicht freigeschaltet."], pathAndQuery);
  }
  assertNoErrors();
});

test("rule cards open their detail dialog, and Escape closes it", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}`, THEMA_READY);
  assert.deepEqual(await texts(".rule-section__title"), ["Rechenregeln", "Brüche", "Potenzen", "Wurzeln", "Binomische Formeln"]);
  await page.click(".rule-card");
  assert.equal(await isShown("#detailOverlay"), true);
  assert.deepEqual(await texts("#detailTitle"), ["Punkt vor Strich"]);
  await page.pressKey("Escape");
  assert.equal(await isShown("#detailOverlay"), false);
  assertNoErrors();
});

test("an exercise set starts, shows its solution steps, and Escape steps back to the task and then closes", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}`, THEMA_READY);
  assert.deepEqual((await texts("#uebTopic option")).slice(1), ["Rechenregeln", "Brüche", "Potenzen", "Wurzeln", "Binomische Formeln"]);
  await page.click("#uebBtn");
  assert.deepEqual(await texts("#uebCounter"), ["Aufgabe 1 von 8"]);
  await page.click("#uebSolutionBtn");
  assert.equal(await isShown("#uebSolutionStage"), true);
  assert.match((await texts("#uebStepNo"))[0], /^Schritt 1 von \d+$/);
  await page.pressKey("Escape");
  assert.equal(await isShown("#uebStage"), true);
  await page.pressKey("Escape");
  assert.equal(await isShown("#uebOverlay"), false);
  assertNoErrors();
});

test("a flashcard's step-by-step button opens the explainer in the explanation's accent", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}`, THEMA_READY);
  await page.evaluate(`[...document.querySelectorAll(".card-chip")].find(chip => chip.textContent === "Binomische Formeln").click()`);
  await page.click("#cardBody [data-explain]");
  assert.equal(await isShown("#cardOverlay"), false);
  assert.equal(await isShown("#explOverlay"), true);
  assert.deepEqual(await texts("#explTitle"), ["Binomische Formeln"]);
  assert.equal(await page.evaluate("document.querySelector('.expl-dialog').classList.contains('accent-red')"), true);
  assertNoErrors();
});

test("an explainer deep link opens the explanation on the periodic table page", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}#lewis`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts("#explTitle"), ["Die Lewis-Schreibweise"]);
  assert.equal(await page.evaluate("document.body.hidden"), false);
  assertNoErrors();
});

test("a custom page hides its link to a module the profile cannot see", async () => {
  await visit(`html/bindungsarten.html?id=${STUDENT}`, PAGE_SHOWN);
  assert.equal(await isShown("#oktettPanel"), false);
  await visit(`html/bindungsarten.html?id=${TEACHER}`, PAGE_SHOWN);
  assert.equal(await isShown("#oktettPanel"), true);
  assert.equal(new URL(await page.evaluate("document.getElementById('oktettLink').href")).hash, "#oktettregel");
  assertNoErrors();
});

test("a custom page links back to its hub with the profile ID and runs its quiz", async () => {
  await visit(`html/bindungsarten.html?id=${STUDENT}`, PAGE_SHOWN);
  const back = new URL(await page.evaluate("document.querySelector('.back').href"));
  assert.equal(back.searchParams.get("fach"), "chemie");
  assert.equal(back.searchParams.get("id"), STUDENT);
  await page.click("#quizBtn");
  assert.match((await texts("#quizCounter"))[0], /^Frage 1 von 10/);
  assertNoErrors();
});

test("an English profile gets the English interface, while untranslated content stays German", async () => {
  await visit(`?${ENGLISH_STUDENT}`, CARDS_READY);
  assert.equal(await page.evaluate("document.documentElement.lang"), "en");
  assert.deepEqual(await texts(".hero__title"), ["My Learning Centre"]);
  assert.deepEqual(await cardTitles(), ["Maths"]);
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${ENGLISH_STUDENT}`, THEMA_READY);
  assert.deepEqual(await texts(".panel__title"), ["Flashcards", "Exercises"]);
  assert.equal((await texts(".rule-section__title"))[0], "Rechenregeln");
  assertNoErrors();
});

test("switching explainer scenes mid-animation stops the old scene without errors", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}#perioden`, "document.getElementById('explOverlay')?.hidden === false");
  for (const button of ["#explNext", "#explNext", "#explNext", "#explAgain"]) await page.click(button);
  await new Promise(resolve => setTimeout(resolve, 1000));
  assert.match((await texts("#explStepNo"))[0], /^Schritt 4 von \d+$/);
  assertNoErrors();
});

test("an explainer deep link also opens on a topic page", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}#binomische-formeln`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts("#explTitle"), ["Binomische Formeln"]);
  assertNoErrors();
});

test("when the catalog cannot be loaded, the page says so in both languages instead of staying blank", async () => {
  const brokenDir = await fs.mkdtemp(path.join(os.tmpdir(), "learning-platform-broken-"));
  const brokenCatalog = path.join(brokenDir, "catalog.json");
  await fs.writeFile(brokenCatalog, "{ not json");
  const brokenServer = await startStaticServer({ overrides: { "/data/catalog.json": brokenCatalog } });
  try {
    await page.goto(brokenServer.url(`index.html?${TEACHER}`));
    await page.waitFor(HERO_READY);
    assert.match((await texts(".hero__subtitle"))[0], /^Die Seite konnte nicht geladen werden\..*The page could not be loaded\./);
    assert.equal(await page.evaluate("document.body.hidden"), false);
    assert.equal(page.errors.length, 1);
    assert.match(page.errors[0], /SyntaxError/);
  } finally {
    await brokenServer.close();
    await fs.rm(brokenDir, { recursive: true, force: true });
  }
});
