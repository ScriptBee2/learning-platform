import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { startStaticServer, REPO_ROOT } from "../harness/static-server.js";
import { launchBrowser } from "../harness/browser.js";
import { createTranslator, resolveTexts } from "../../js/core/i18n.js";

const TEACHER = "aaaaaa";
const STUDENT = "bbbbbb";
const ENGLISH_STUDENT = "cccccc";
const FISH_STUDENT = "dddddd";
const TURTLE_STUDENT = "eeeeee";
const DRAFT_MODUL = "mathe-sek2-termumformung";
const HERO_READY = "document.querySelector('.hero__subtitle, .willkommen__satz')";
const THEMA_READY = "document.querySelector('.card-box__card')";
const CARDS_READY = "document.querySelector('.choice')";
const PAGE_SHOWN = "document.body.hidden === false";

let server, browser, page, catalog, uiTexts;

// Sprachneutrale Datei mit den Texten einer Sprache (Fehlendes aus Deutsch), wie die Seite sie lädt
async function resolvedFile(relative, lang) {
  const read = async file => JSON.parse(await fs.readFile(path.join(REPO_ROOT, file), "utf8"));
  const t = createTranslator(await read(`i18n/${lang}.json`), await read("i18n/de.json"));
  return resolveTexts(await read(relative), t);
}

before(async () => {
  catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, "data/catalog.json"), "utf8"));
  uiTexts = { en: JSON.parse(await fs.readFile(path.join(REPO_ROOT, "i18n/en.json"), "utf8")) };
  const draftModul = catalog.module.find(modul => modul.id === DRAFT_MODUL);
  draftModul.draft = true;
  draftModul.sprachen = ["de"];
  server = await startStaticServer({
    overrides: { "/profiles/": path.join(REPO_ROOT, "tests/fixtures/profiles") },
    files: { "/data/catalog.json": JSON.stringify(catalog) }
  });
  browser = await launchBrowser();
  page = browser.page;
});

after(async () => {
  try {
    await browser.close();
  } finally {
    await server.close();
  }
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

function boxSizes(slot, stage) {
  return page.evaluate(`[${JSON.stringify(slot)}, ${JSON.stringify(slot + " ." + stage)}].map(selector => {
    const node = document.querySelector(selector);
    return [node.offsetWidth, node.offsetHeight];
  })`);
}

test("without a profile ID the start page explains NUBNUB and shows no subjects", async () => {
  await visit("index.html", HERO_READY);
  assert.deepEqual(await texts(".willkommen__satz"), ["Individuelles Lernen"]);
  assert.equal(await page.evaluate("document.querySelectorAll('.choices a').length"), 0);
  assertNoErrors();
});

test("an unknown profile ID gets the same welcome page, and its 404 is the only console error", async () => {
  await visit("?zzzzzz", HERO_READY);
  assert.deepEqual(await texts(".willkommen__satz"), ["Individuelles Lernen"]);
  assert.equal(page.errors.length, 1);
  assert.match(page.errors[0], /404.*profiles\/zzzzzz\.json/);
});

test("the teacher sees every subject and module of the catalog, drafts marked as draft", async () => {
  const strings = JSON.parse(await fs.readFile(path.join(REPO_ROOT, `i18n/${catalog.standardSprache}.json`), "utf8"));
  const german = value => resolveTexts(value, createTranslator(strings));
  const faecher = catalog.faecher.filter(fach => catalog.module.some(modul => modul.fach === fach.id));
  assert.ok(catalog.module.some(modul => modul.draft), "the catalog under test has a draft module");

  await visit(`?${TEACHER}`, CARDS_READY);
  assert.deepEqual(await cardTitles(), faecher.map(fach => german(fach.titel)));
  for (const fach of faecher) {
    await visit(`html/page.html?view=hub&fach=${fach.id}&id=${TEACHER}`, CARDS_READY);
    const cards = await page.evaluate("[...document.querySelectorAll('.choice')].map(card => " +
      "[card.querySelector('.choice__title').textContent.trim(), card.querySelector('.badge')?.textContent.trim() ?? null])");
    const expected = catalog.module.filter(modul => modul.fach === fach.id)
      .map(modul => [german(modul.titel), modul.draft ? "Entwurf" : null]);
    assert.deepEqual(cards, expected, fach.id);
  }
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
    [`html/periodensystem.html?id=${TEACHER}`, PAGE_SHOWN]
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
  assert.equal(await isShown("#rkOverlay"), true);
  assert.deepEqual(await texts("#rkTitle"), ["Punkt vor Strich"]);
  await page.pressKey("Escape");
  assert.equal(await isShown("#rkOverlay"), false);
  assertNoErrors();
});

test("an exercise set starts, shows its solution steps, and Escape steps back to the task and then closes", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}`, THEMA_READY);
  await page.click("#uebBtn");
  assert.deepEqual((await texts("#uebIntro .topic-chip")).slice(1), ["Rechenregeln", "Brüche", "Potenzen", "Wurzeln", "Binomische Formeln"]);
  await page.click("#uebIntro .level-card");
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

test("a flashcard's step-by-step button opens the explainer, back on step 1 returns to the card", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}`, THEMA_READY);
  await page.evaluate(`[...document.querySelectorAll(".card-box__card")].find(card => card.querySelector(".card-box__tab").textContent === "Binomische Formeln").click()`);
  await page.click("#cardBody [data-explain]");
  assert.equal(await isShown("#cardOverlay"), false);
  assert.equal(await isShown("#explOverlay"), true);
  assert.deepEqual(await texts("#explTitle"), ["Binomische Formeln"]);
  assert.equal(await page.evaluate("document.querySelector('.expl-dialog').classList.contains('accent-red')"), true);
  // auf Schritt 1 führt Zurück wieder zur Lernkarte
  assert.equal(await page.evaluate("document.getElementById('explPrev').disabled"), false);
  await page.click("#explPrev");
  assert.equal(await isShown("#explOverlay"), false);
  assert.equal(await isShown("#cardOverlay"), true);
  assertNoErrors();
});

test("an explainer deep link opens the explanation on the periodic table page", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}#lewis`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts("#explTitle"), ["Die Lewis-Schreibweise"]);
  assert.equal(await page.evaluate("document.body.hidden"), false);
  assertNoErrors();
});

test("a custom page links back to its hub with the profile ID and runs its quiz", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}`, PAGE_SHOWN);
  const back = new URL(await page.evaluate("document.querySelector('.back').href"));
  assert.equal(back.searchParams.get("fach"), "chemie");
  assert.equal(back.searchParams.get("id"), TEACHER);
  await page.click("#quizBtn");
  assert.deepEqual(await texts(".start__title"), ["Quiz"]);
  await page.click(".level-card");
  assert.equal(await page.evaluate("document.querySelectorAll('.lern-punkt').length"), 10);
  assert.equal(await page.evaluate("document.querySelector('.qz-chip')"), null);
  await page.click(".qz-opt[data-right]");
  assert.equal(await page.evaluate("document.querySelectorAll('.lern-punkt--ok').length"), 1);
  assertNoErrors();
});

test("an English profile gets English interface, content and explanations", async () => {
  await visit(`?${ENGLISH_STUDENT}`, CARDS_READY);
  assert.equal(await page.evaluate("document.documentElement.lang"), "en");
  assert.deepEqual(await texts(".hero__title"), [uiTexts.en["start.title"]]);
  assert.deepEqual(await cardTitles(), ["Maths"]);
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${ENGLISH_STUDENT}#binomische-formeln`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts(".panel__title"), ["Flashcards", "Exercises", "Quiz"]);
  assert.equal((await texts(".rule-section__title"))[0], "Rules of arithmetic");
  assert.deepEqual(await texts("#explTitle"), ["Binomial formulas"]);
  assertNoErrors();
});

test("content missing in the requested language falls back to German under an English interface", async () => {
  await visit(`html/page.html?view=thema&modul=${DRAFT_MODUL}&id=${TEACHER}&lang=en`, THEMA_READY);
  assert.deepEqual(await texts(".panel__title"), ["Flashcards", "Exercises", "Quiz"]);
  assert.equal((await texts(".rule-section__title"))[0], "Ausklammern");
  assertNoErrors();
});

test("custom pages and their explanations render completely in English", async () => {
  // Erst der Deep Link mit #lewis, dann ohne: nur ein anderes #Fragment löst kein neues Laden aus
  await visit(`html/periodensystem.html?id=${TEACHER}&lang=en#lewis`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts("#explTitle"), ["Lewis notation"]);
  await visit(`html/periodensystem.html?id=${TEACHER}&lang=en`, PAGE_SHOWN);
  assert.deepEqual(await texts(".topbar__title"), ["Periodic table"]);
  assert.equal(await page.evaluate("!!document.querySelector('.back svg')"), true);
  await page.click("#quizBtn");
  await page.click(".level-card");
  // Die Frage steht in der englischen Quizdatei (nicht die deutsche als Ersatz). Fragen mit Bild (.qz-fig)
  // tragen Beschriftungen im SVG; verglichen wird nur der Fragetext.
  const plain = html => { const node = document.createElement("div"); node.innerHTML = html; node.querySelectorAll(".qz-fig").forEach(f => f.remove()); return node.textContent.trim(); };
  const shown = await page.evaluate(`(${plain})(document.querySelector('.qz-q').innerHTML)`);
  const english = await resolvedFile("data/content/chemie/sek2/periodensystem/quiz.json", "en");
  const englishTexts = await page.evaluate(`${JSON.stringify(english.fragen.map(frage => frage.q))}.map(${plain})`);
  assert.ok(englishTexts.includes(shown), `not an English question: ${shown}`);
  assertNoErrors();
});

test("switching explainer scenes mid-animation stops the old scene without errors", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}#perioden`, "document.getElementById('explOverlay')?.hidden === false");
  for (const button of ["#explNext", "#explNext", "#explNext", "#explAgain"]) await page.click(button);
  await page.waitFor("document.getElementById('explStage').childElementCount > 0");
  assert.match((await texts("#explStepNo"))[0], /^Schritt 4 von \d+$/);
  assertNoErrors();
});

test("an explainer deep link also opens on a topic page", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${STUDENT}#binomische-formeln`, "document.getElementById('explOverlay')?.hidden === false");
  assert.deepEqual(await texts("#explTitle"), ["Binomische Formeln"]);
  assertNoErrors();
});

test("when the catalog cannot be loaded, the page says so in both languages instead of staying blank", async () => {
  const brokenServer = await startStaticServer({ files: { "/data/catalog.json": "{ not json" } });
  try {
    await page.goto(brokenServer.url(`index.html?${TEACHER}`));
    await page.waitFor(HERO_READY);
    assert.match((await texts(".hero__subtitle"))[0], /^Die Seite konnte nicht geladen werden\..*The page could not be loaded\./);
    assert.equal(await page.evaluate("document.body.hidden"), false);
    assert.equal(page.errors.length, 1);
    assert.match(page.errors[0], /SyntaxError/);
  } finally {
    await brokenServer.close();
  }
});

test("each profile gets its own mascot: Nacho for the teacher, the hamster, the fish or the turtle for students", async () => {
  await visit(`?${TEACHER}`, "document.querySelector('.nacho-tip svg')");
  assert.equal(await page.evaluate("!!document.querySelector('.hamster-tip')"), false);
  await visit(`?${STUDENT}`, "document.querySelector('.hamster-tip svg')");
  assert.equal(await page.evaluate("!!document.querySelector('.nacho-tip')"), false);
  await visit(`?${FISH_STUDENT}`, "document.querySelector('.fisch-tip svg')");
  assert.equal(await page.evaluate("!!document.querySelector('.nacho-tip, .hamster-tip')"), false);
  await visit(`?${TURTLE_STUDENT}`, "document.querySelector('.schildkroete-tip svg')");
  assert.equal(await page.evaluate("!!document.querySelector('.nacho-tip, .hamster-tip, .fisch-tip')"), false);
  assertNoErrors();
});

test("the exercise solution and the explainer use the profile's mascot as narrator", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${TEACHER}`, THEMA_READY);
  await page.click("#uebBtn");
  await page.click("#uebIntro .level-card");
  await page.click("#uebSolutionBtn");
  await page.waitFor("document.querySelector('#uebNarrator .nacho-stage svg')");
  await visit(`html/periodensystem.html?id=${TEACHER}#lewis`, "document.querySelector('#explNarrator .nacho-stage svg')");
  assertNoErrors();
});

test("the narrator fills its 64 px slot for every mascot", async () => {
  for (const [id, stage] of [[TEACHER, "nacho-stage"], [STUDENT, "hamster-stage"], [FISH_STUDENT, "fisch-stage"], [TURTLE_STUDENT, "schildkroete-stage"]]) {
    await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${id}#binomische-formeln`, `document.querySelector('#explNarrator .${stage} svg')`);
    assert.deepEqual(await boxSizes("#explNarrator", stage), [[64, 64], [64, 64]]);
    assertNoErrors();
    await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${id}`, THEMA_READY);
    await page.click("#uebBtn");
    await page.click("#uebIntro .level-card");
    await page.click("#uebSolutionBtn");
    await page.waitFor(`document.querySelector('#uebNarrator .${stage} svg')`);
    assert.deepEqual(await boxSizes("#uebNarrator", stage), [[64, 64], [64, 64]]);
    assertNoErrors();
  }
});

test("the game runner poses the turtle in place in its side view and falls back to existing clips for other mascots", async () => {
  await visit(`?${TURTLE_STUDENT}`, "document.querySelector('.schildkroete-tip svg')");
  const turtle = await page.evaluate(`(async () => {
    const { loadFigure, createMascot } = await import("./js/core/mascot.js");
    const el = Object.assign(document.createElement("div"), { style: "--mascot-size: 86px" });
    document.body.appendChild(el);
    const figur = createMascot(await loadFigure("schildkroete"), { typ: "schildkroete", name: "Testi" }, key => key).createRunner(el);
    figur.run();
    const done = await figur.jump(300);
    // ein neuer Clip mitten im alten: beide Promises erfüllen sich, das abgelöste mit false
    const replaced = figur.jump(600);
    const tripped = await figur.trip(200);
    const settled = [done, await replaced, tripped];
    const flipper = () => el.querySelector('[data-p="flip"]').getAttribute("transform");
    const flip = [flipper()];
    figur.face("left");
    flip.push(flipper());
    const side = !!el.querySelector('[data-p="eyeR"]') && !el.querySelector('[data-p="eyeL"]');
    const size = [el.querySelector("svg").clientWidth, el.querySelector("svg").clientHeight];
    const last = figur.jump(5000);
    figur.destroy();
    return { settled, flip, side, size, empty: el.innerHTML === "", afterDestroy: await last };
  })()`);
  assert.deepEqual(turtle, { settled: [true, false, true], flip: ["", "translate(200 0) scale(-1 1)"], side: true, size: [86, 86], empty: true, afterDestroy: false });
  const fallback = await page.evaluate(`(async () => {
    const { loadFigure, createMascot } = await import("./js/core/mascot.js");
    const el = document.body.appendChild(document.createElement("div"));
    const figur = createMascot(await loadFigure("hamster"), { typ: "hamster", name: "Dr. Hermann" }, key => key).createRunner(el, { shadow: false });
    figur.run();
    await figur.jump();
    const drawn = !!el.querySelector(".hamster-stage svg");
    const shadow = getComputedStyle(el.querySelector('[data-p="shadow"]')).display;
    figur.destroy();
    return { drawn, shadow };
  })()`);
  assert.deepEqual(fallback, { drawn: true, shadow: "none" });
  assertNoErrors();
});

test("finishing an exercise set shows the result with the profile's mascot", async () => {
  await visit(`html/page.html?view=thema&modul=mathe-sek2-grundlagen&id=${TEACHER}`, THEMA_READY);
  await page.click("#uebBtn");
  await page.click("#uebIntro .level-card");
  for (let i = 0; i < 8; i++) await page.click("#uebNext");
  await page.waitFor("document.querySelector('#uebMascotResult .nacho-stage svg')");
  assert.deepEqual(await texts("#uebMascotResult .nacho-label"), ["Perfekt!!!"]);
  assertNoErrors();
});

test("a custom page in another language than the interface loads the mascot library once", async () => {
  await visit(`html/periodensystem.html?id=${TEACHER}&lang=en`, PAGE_SHOWN);
  await page.click("#quizBtn");
  assert.equal(await page.evaluate("document.querySelectorAll('script[src*=\"nacho.js\"]').length"), 1);
  assert.equal(await page.evaluate("document.querySelectorAll('link[href*=\"nacho.css\"]').length"), 1);
  assertNoErrors();
});

const GAMES_PAGE = "html/page.html?view=thema&modul=deutsch-os-kl5-grundlagen&id=" + TEACHER;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const count = selector => page.evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`);

// Spiele sind Pakete: Templates und CSS lädt das Spiel selbst, das Fenster kann einen Augenblick später kommen
const GAME_WINDOWS = { wortfangen: "#spielGame", wortrennen: "#spielRennen", forscherlabor: "#spielLabor", sortierband: "#spielSortier" };

async function openGame(id) {
  await page.click("#spielOpen");
  assert.equal(await isShown("#spielChoose"), true);
  await page.click(`.spiel-postit[data-spiel="${id}"]`);
  assert.equal(await isShown("#spielChoose"), false);
  await page.waitFor(`document.querySelector('${GAME_WINDOWS[id]}:not([hidden]) .spiel-screen [data-action="start"]')`);
}

test("word catching stops for good when it is closed during the intro or cancelled mid-round", async () => {
  await visit(GAMES_PAGE, "document.getElementById('spielOpen')");
  await openGame("wortfangen");
  assert.equal(await isShown("#spielGame"), true);
  await page.click("#spielStart");
  assert.equal(await count(".wf-intro__art"), 1);
  await page.click("#spielClose");
  await pause(3200);
  assert.equal(await count(".wf-word"), 0, "no round starts after closing during the intro");

  await openGame("wortfangen");
  await page.click("#spielStart");
  await page.waitFor("document.querySelector('.wf-word')");
  await page.click("#spielAbbr");
  assert.equal(await count("#spielAgain"), 1);
  await pause(1500);
  assert.equal(await count(".wf-word"), 0, "no words rise after cancelling");
  assertNoErrors();
});

test("the word race stays on the cancel screen when cancelled right after an answer", async () => {
  await visit(GAMES_PAGE, "document.getElementById('spielOpen')");
  await openGame("wortrennen");
  assert.equal(await isShown("#spielRennen"), true);
  await page.click("#rStartBtn");
  assert.deepEqual(await texts("#rennenNo"), ["1 / 10"]);
  await page.click(".spiel-race-opt");
  await page.click("#rennenAbbr");
  await pause(1500);
  assert.equal(await count("#rAgain"), 1, "the cancel screen is still shown");
  assert.equal(await isShown("#rennenHurdle"), false);
  assert.deepEqual(await texts("#rennenNo"), ["1 / 10"], "no further hurdle came");
  assertNoErrors();
});

const PHYSIK_PAGE = "html/page.html?view=thema&modul=physik-os-kl6-grundlagen&id=" + TEACHER;

test("the research lab explains in the mascot's speech bubble and stays cancelled while it is reading time", async () => {
  await visit(PHYSIK_PAGE, "document.getElementById('spielOpen')");
  await openGame("forscherlabor");
  assert.equal(await isShown("#spielLabor"), true);
  await page.click("#lStartBtn");
  assert.ok(await count("#laborOpts .spiel-race-opt") >= 2);
  await page.click("#laborOpts [data-richtig]");
  await page.waitFor("document.querySelector('#laborMascot .is-open')");
  assert.deepEqual(await texts("#laborScore"), ["1"]);

  await page.click("#laborAbbr");
  await pause(8000);
  assert.equal(await count("#lAgain"), 1, "the cancel screen is still shown, no next experiment came");
  assert.equal(await isShown("#laborPlay"), false);
  assertNoErrors();
});

test("the sorting belt scores a drop into the right box and explains a wrong one", async () => {
  await visit(PHYSIK_PAGE, "document.getElementById('spielOpen')");
  await openGame("sortierband");
  await page.click("#sbStartBtn");
  // Teil per Zeiger-Ereignissen in eine Kiste ziehen: erst die richtige (aus den Spieldaten), dann eine falsche
  const dragInto = pickRight => page.evaluate(`(async () => {
    const { loadResolved } = await import("../js/core/i18n.js");
    const data = await loadResolved("data/content/physik/os-kl6/grundlagen/spiele.json", "de");
    const item = document.querySelector("#sortierHall .sb-item:not(.is-in):not(.is-falling)");
    const name = item.querySelector(".sb-item__name").textContent;
    const thema = data.sortierband.find(th => th.kisten.some(k => k.dinge.some(d => d.name === name)) &&
      [...document.querySelectorAll("#sortierBins .sb-bin")].every(bin => th.kisten.some(k => k.name === bin.dataset.kiste)));
    const right = thema.kisten.find(k => k.dinge.some(d => d.name === name)).name;
    const box = [...document.querySelectorAll("#sortierBins .sb-bin")].find(bin => (bin.dataset.kiste === right) === ${pickRight});
    const from = item.getBoundingClientRect(), to = box.getBoundingClientRect();
    const fire = (type, x, y) => item.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
    fire("pointerdown", from.left + 20, from.top + 20);
    fire("pointermove", to.left + to.width / 2, to.top + 30);
    fire("pointerup", to.left + to.width / 2, to.top + 30);
  })()`);
  await page.waitFor("document.querySelector('#sortierHall .sb-item')");
  await dragInto(true);
  assert.deepEqual(await texts("#sortierScore"), ["1"]);
  await page.waitFor("document.querySelectorAll('#sortierHall .sb-item:not(.is-in):not(.is-falling)').length > 0");
  await dragInto(false);
  assert.deepEqual(await texts("#sortierScore"), ["1"]);
  assert.equal(await isShown("#sortierNote"), true, "a wrong box shows the explanation note");

  await page.click("#sortierAbbr");
  assert.equal(await count("#sbAgain"), 1);
  assert.equal(await isShown("#sortierHall"), false);
  assertNoErrors();
});

test("on a phone a game takes over the games view of the bottom bar and 'All games' brings the chooser back", async () => {
  await page.viewport(390, 844);
  try {
    await visit(GAMES_PAGE, "document.querySelector('.leiste')");
    await page.click('.leiste__tab[data-ansicht="spiele"]');
    assert.equal(await isShown("#spielChoose.overlay--ansicht"), true);
    await page.click('.spiel-postit[data-spiel="wortfangen"]');
    await page.waitFor("!document.getElementById('spielGame').hidden");
    assert.equal(await isShown("#spielGame.overlay--ansicht"), true, "the game is the view now");
    assert.equal(await page.evaluate("document.querySelector('.leiste__tab[aria-current]').dataset.ansicht"), "spiele");
    assert.equal(await page.evaluate("getComputedStyle(document.querySelector('#spielGame .spiel-kopf__link--alle')).display === 'none'"), false);
    await page.click("#spielGame .spiel-kopf__link--alle");
    await pause(50);
    assert.equal(await isShown("#spielGame"), false);
    assert.equal(await isShown("#spielChoose.overlay--ansicht"), true, "back on the chooser");
    assert.equal(await page.evaluate("document.querySelector('.leiste__tab[aria-current]').dataset.ansicht"), "spiele");
    await page.click('.leiste__tab[data-ansicht="wissen"]');
    assert.equal(await count(".overlay--ansicht"), 0);
    assertNoErrors();
  } finally {
    await page.viewport();
  }
});

test("on a phone 'Stop' in a running quiz asks first, and only once an answer was given", async () => {
  await page.viewport(390, 844);
  try {
    await visit(GAMES_PAGE, "document.querySelector('.leiste')");
    await page.click('.leiste__tab[data-ansicht="quiz"]');
    await page.click(".overlay--ansicht .level-card:not(:disabled)");
    assert.equal(await count(".qz.is-laeuft"), 1);
    await page.click(".overlay--ansicht .lern-beenden");
    assert.equal(await count(".overlay--ansicht .level-card"), 3, "nothing answered yet: straight back to the levels");
    await page.click(".overlay--ansicht .level-card:not(:disabled)");
    await page.click(".overlay--ansicht .qz-opt:not([data-right])");
    assert.equal(await isShown(".overlay--ansicht .qz-next"), true, "wrong answer: only the round next button");
    await page.click(".overlay--ansicht .lern-beenden");
    assert.equal(await count(".lern-rueckfrage:not([hidden])"), 1);
    await page.click(".lern-rueckfrage:not([hidden]) [data-ref='bleiben']");
    assert.equal(await count(".lern-rueckfrage:not([hidden])"), 0);
    assert.equal(await count(".overlay--ansicht .qz-stage"), 1, "keep going stays on the question");
    await page.click(".overlay--ansicht .lern-beenden");
    await page.click(".lern-rueckfrage:not([hidden]) [data-ref='beenden']");
    assert.equal(await count(".overlay--ansicht .level-card"), 3);
    assert.equal(await count(".qz.is-laeuft"), 0);
    assertNoErrors();
  } finally {
    await page.viewport();
  }
});

test("on a phone the periodic table has the bottom bar, a main-groups switch, a way out of the bond film, and leaving 'Bond' ends the bond mode", async () => {
  await page.viewport(390, 844);
  try {
    await visit(`html/periodensystem.html?id=${TEACHER}`, "document.querySelector('.leiste') && document.querySelector('.element')");
    assert.deepEqual(await page.evaluate("[...document.querySelectorAll('.leiste__tab')].map(tab => tab.dataset.ansicht)"), ["wissen", "lernkarten", "quiz", "bindung"]);
    const sichtbar = "[...document.querySelectorAll('.element')].filter(cell => cell.offsetWidth > 0).length";
    assert.equal(await page.evaluate(sichtbar), 50, "main groups only: H and He, then 8 per period from 2 to 7");
    await page.click('.ps-modus [data-modus="alle"]');
    assert.equal(await page.evaluate(sichtbar), await count(".element"), "'All' shows every element");
    assert.equal(await page.evaluate("document.getElementById('psWerkzeug').contains(document.querySelector('.catbox'))"), true, "categories above the table");

    await page.click('.leiste__tab[data-ansicht="bindung"]');
    assert.equal(await isShown("#bondbar"), true);
    const tippe = sym => page.evaluate(`[...document.querySelectorAll('.element')].find(cell => cell.querySelector('.element__sym').textContent === '${sym}').click()`);
    await tippe("Na");
    await tippe("Cl");
    await page.click("#bondGo");
    assert.equal(await isShown("#bondOverlay"), true, "the film runs");
    await page.click(".bondfilm__beenden");
    assert.equal(await isShown("#bondOverlay"), false, "'Beenden' leaves the film at any time");
    assert.equal(await isShown("#bondbar"), true, "back to choosing elements");

    await page.click('.leiste__tab[data-ansicht="wissen"]');
    assert.equal(await isShown("#bondbar"), false, "bond mode ends when another view is chosen");
    assertNoErrors();
  } finally {
    await page.viewport();
  }
});
