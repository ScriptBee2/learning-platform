// Level D: topic page (app/html/page.html?view=topic), the way a student learns: rule cards, flashcards with
// step by step, an exercise up to the result, the lock of the explanations.
// Escape and focus are checked in cross-page/dialogs.test.js for all dialogs. Expected values from the content
// files, i18n/ and the page.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, withApp, readJson, texts, resolver, headings, waitForRole, click, press, dialogs, focusOn, OPEN_DIALOGS } from "../harness/app.js";
import * as clock from "../harness/clock.js";

const MODULE = "math-sec-2-basics", FOLDER = "data/content/math/sec-2/basics";
const PAGE = `html/page.html?view=topic&module=${MODULE}&id=aaaaaa`;
const DE = texts("de");
const tx = resolver(DE);

const chapters = readJson(`${FOLDER}/rule-cards.json`).sections;
const firstRule = chapters[0].rules[0];
const firstFlashcard = tx(readJson(`${FOLDER}/flashcards.json`).cards[0].front);

let app, page;
before(async () => { app = await startApp(); page = app.page; });
after(() => app?.close());

async function topicPage() {
  await app.open(PAGE);
  await waitForRole(page, "heading", tx(chapters[0].title));
}
const waitForDialog = async name => {
  await page.waitFor(`${OPEN_DIALOGS}.length > 0`);
  if (name !== undefined) assert.deepEqual((await dialogs(page)).map(d => d.name), [name]);
};
const dialogText = () => page.evaluate(`${OPEN_DIALOGS}.map(d => d.innerText).join("\\n")`);

test("the topic page shows one chapter per rule card section, in the order of the content file", async () => {
  await topicPage();
  const h2 = (await headings(page)).filter(h => h.level === 2).map(h => h.name);
  assert.deepEqual(h2.slice(0, chapters.length), chapters.map(c => tx(c.title)));
});

test("a rule card opens as a dialog named after it and shows its rule sentence", async () => {
  await topicPage();
  await click(page, "button", tx(firstRule.label), { prefix: true });
  await waitForDialog(tx(firstRule.label));
  // the key fact as text: tags gone; formulas ($…$) are typeset by KaTeX, so only the text around them is compared
  const words = tx(firstRule.keyFact).replace(/<[^>]+>/g, "").split(/\$[^$]*\$/).map(part => part.trim()).filter(Boolean);
  assert.ok(words.length > 0, "the key fact has no text: the test checks nothing");
  const shown = await dialogText();
  assert.deepEqual(words.filter(part => !shown.includes(part)), [], "the card's key fact is missing in the dialog");
});

test("a flashcard's step-by-step explanation starts in the card, and back on step 1 returns to the card", async () => {
  await topicPage();
  // the cards in the box lie on top of each other: choose one as with the keyboard
  await focusOn(page, "button", firstFlashcard);
  await press(page, "Enter");
  await waitForDialog(firstFlashcard);
  await click(page, "button", DE("flashcards.explain"), { prefix: true });
  await waitForRole(page, "button", DE("common.next"));
  await click(page, "button", new RegExp(`${DE("common.back")}$`));
  await page.waitFor(`${OPEN_DIALOGS}.some(d => [...d.querySelectorAll("button")].some(b => b.checkVisibility() && b.textContent.trim().startsWith(${JSON.stringify(DE("flashcards.explain"))})))`);
  assert.deepEqual((await dialogs(page)).map(d => d.name), [firstFlashcard]);
});

test("an exercise round shows result and solution on request and ends with the result and the profile's figure", async () => {
  await topicPage();
  await click(page, "button", DE("exercises.start"));
  await waitForDialog(DE("exercises.title"));
  await click(page, "button", DE("exercises.level.easy"), { prefix: true });
  await click(page, "button", DE("exercises.show-result"));
  await click(page, "button", DE("exercises.show-solution"));
  await click(page, "button", DE("exercises.back-to-task"));
  await waitForRole(page, "button", DE("exercises.show-solution"));
  // number of tasks from the page ("Task 1 of N"), not from the test
  const counter = new RegExp(DE("exercises.counter", { n: "\\d+", total: "(\\d+)" }));
  const total = Number(counter.exec(await dialogText())[1]);
  // "Next" up to the second to last task, "Done" in the last one
  for (let i = 1; i < total; i++) {
    await waitForRole(page, "button", DE("common.next"));
    await click(page, "button", DE("common.next"));
  }
  await click(page, "button", DE("common.done"));
  await page.waitFor(`${OPEN_DIALOGS}.some(d => d.innerText.includes(${JSON.stringify(DE("exercises.all-done", { total }))}))`);
  // the profile's figure (teacher: Nacho) is in the result
  await page.waitFor(`${OPEN_DIALOGS}.some(d => d.querySelector("[class*=nacho] svg"))`);
});

// One explanation, one lock: button, [data-explain] and #hash never open the same explanation twice (app/js/pages/topic.js)
const EXPLANATION = readJson("data/catalog.json").modules.find(m => m.id === MODULE).explain[0];
const explanationTitle = tx(readJson(`data/explain/${EXPLANATION}.json`).title);

// The lock is checked after everything has had time to arrive: with the clock in a tab of its own, 5 s pass
// (loading the explanation and its stage included), only then the dialogs are counted.
test("an explanation linked with #id opens once; the same #id again while it is open does not open a second one", () =>
  withApp({}, async own => {
    await own.open(`${PAGE}#${EXPLANATION}`);
    await own.page.waitFor(`${OPEN_DIALOGS}.length === 1`);
    assert.deepEqual((await dialogs(own.page)).map(d => d.name), [explanationTitle]);
    await clock.install(own.page);
    await own.page.evaluate(`history.replaceState(null, "", location.pathname + location.search), location.hash = ${JSON.stringify(EXPLANATION)}`);
    await clock.advance(own.page, 5000);
    assert.deepEqual((await dialogs(own.page)).map(d => d.name), [explanationTitle]);
  }));

test("a double click on a flashcard's step-by-step button opens its explanation once", () =>
  withApp({}, async own => {
    const card = readJson(`${FOLDER}/flashcards.json`).cards.find(c => c.explainBtn);
    assert.ok(card, "no flashcard with a step-by-step button: the test checks nothing");
    const title = tx(readJson(`data/explain/${card.explainBtn}.json`).title);
    await own.open(PAGE);
    await waitForRole(own.page, "heading", tx(chapters[0].title));
    await focusOn(own.page, "button", tx(card.front));
    await press(own.page, "Enter");
    await own.page.waitFor(`${OPEN_DIALOGS}.length === 1`);
    // the button's middle, then two real clicks right after each other, as a double click
    const { x, y } = await own.page.evaluate(`(() => { const r = document.querySelector("[role=dialog] .sbs-button").getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await clock.install(own.page);
    for (const clickCount of [1, 2]) for (const type of ["mousePressed", "mouseReleased"])
      await own.page.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount });
    await clock.advance(own.page, 5000);
    const names = (await dialogs(own.page)).map(d => d.name);
    assert.equal(names.filter(n => n === title).length, 1, JSON.stringify(names));
  }));

test("a broken or unknown #hash leaves the topic page as it is: no dialog, no error display, no error", async () => {
  for (const hash of ["#%E0%A4%A", "#does-not-exist"]) {
    await app.open(PAGE + hash);
    await waitForRole(page, "heading", tx(chapters[0].title));
    assert.deepEqual(await dialogs(page), [], hash);
    assert.notEqual(await page.evaluate("document.body.dataset.state"), "error", hash);
  }
});
