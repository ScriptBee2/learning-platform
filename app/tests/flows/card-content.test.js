// Level D: what cards and tasks show, with our own content files instead of the real ones (so it is known what must
// be visible): points of the flashcard, a long back on the phone, a task as text with HTML, pictures that do not load.
// Design: design/cards.md ("Ergänzungen: Wort-Beispiele, Stichpunkte, Bilder der Lernkarte, Legende"), design/exercise.md
// ("Text-Aufgaben (Sprachen)").
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, texts, waitForRole, click, press, dialogs, focusOn, OPEN_DIALOGS, allowMissing } from "../harness/app.js";

const DE = texts("de");
const FOLDER = "/app/data/content/math/sec-2/basics";
const PAGE = "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa";
const PICTURE = "assets/images/math/multiply-before-add.svg";
const MISSING = "assets/images/math/does-not-exist.svg";

const POINTS = [{ term: "Term one", text: "first text" }, { term: "Term two", text: "second text" }, { term: "Term three", text: "third text" }];
const MANY = Array.from({ length: 30 }, (_, i) => ({ term: `Point ${i + 1}`, text: "a line that takes some room on a small screen" }));
const RULES = { sections: [{ id: "s1", title: "Chapter one", accent: "blue", rules: [
  { label: "Rule without picture", card: "a = a", image: MISSING, keyFact: "The key fact stays.", examples: [] },
] }] };
const CARDS = { cards: [
  { front: "Card with points", section: "s1", points: POINTS },
  { front: "Card with pictures", section: "s1", pictures: [{ src: PICTURE, caption: "Picture that loads" }, { src: MISSING, caption: "Picture that is missing" }] },
  { front: "Long card", section: "s1", points: MANY, explainBtn: "order-of-operations" },
] };
const TASKS = { tasks: [{ topic: "s1", level: "easy", questionHtml: "Write <b>three</b> words.", result: "done", solution: [] }] };

let app, page;
before(async () => {
  app = await startApp({ files: {
    [`${FOLDER}/rule-cards.json`]: JSON.stringify(RULES),
    [`${FOLDER}/flashcards.json`]: JSON.stringify(CARDS),
    [`${FOLDER}/exercises.json`]: JSON.stringify(TASKS),
  } });
  page = app.page;
});
after(() => app?.close());

const inDialog = expression => page.evaluate(`(() => { const d = ${OPEN_DIALOGS}[0]; return d ? ${expression} : null; })()`);
// the missing picture is in the log as a 404 and as a warning of the page; that is intended, nothing else is
function missingPictureAllowed() {
  allowMissing(app, `/app/${MISSING}`, `Error: 404 ${MISSING}`, "the test points a picture to a file that does not exist; the page reports the picture it left out");
}

async function topicPage() {
  missingPictureAllowed();   // the rule card of the chapter points to the missing picture on every visit
  await app.open(PAGE);
  await waitForRole(page, "heading", "Chapter one");
}
// on the phone the flashcards are a view of the bottom bar (design/topic-page.md, "Untere Leiste"): open it first
async function openCard(name, { phone = false } = {}) {
  await topicPage();
  if (phone) await click(page, "button", DE("flashcards.title"));
  await focusOn(page, "button", name);
  await press(page, "Enter");
  await page.waitFor(`${OPEN_DIALOGS}.length === 1`);
  assert.deepEqual((await dialogs(page)).map(d => d.name), [name]);
}

test("flashcard points: every point of the data shows its term in bold, then a colon and its text", async () => {
  await openCard("Card with points");
  const points = await inDialog(`[...d.querySelectorAll("li")].filter(li => li.querySelector("strong"))
    .map(li => [li.querySelector("strong").textContent.trim(), li.textContent.replace(/\\s+/g, " ").trim()])`);
  assert.deepEqual(points, POINTS.map(p => [p.term, `${p.term}: ${p.text}`]));
});

test("a flashcard picture that cannot be loaded is left out with its caption; the others stay, with a warning and no error", async () => {
  missingPictureAllowed();
  await openCard("Card with pictures");
  await page.waitFor(`${OPEN_DIALOGS}[0].querySelector("svg") && !${OPEN_DIALOGS}[0].innerText.includes("Picture that is missing")`);
  const text = await inDialog("d.innerText");
  assert.ok(text.includes("Picture that loads"), "the picture that loads has lost its caption");
  assert.ok(page.warnings.some(w => w.includes("does-not-exist")), `no warning: ${page.warnings}`);
});

test("a rule card picture that cannot be loaded is left out; the card shows the rest and closes as usual", async () => {
  missingPictureAllowed();
  await topicPage();
  await click(page, "button", "Rule without picture", { prefix: true });
  await page.waitFor(`${OPEN_DIALOGS}.length === 1`);
  await page.waitFor(`${OPEN_DIALOGS}[0].innerText.includes("The key fact stays.") && !${OPEN_DIALOGS}[0].querySelector("figure")`);
  assert.ok(page.warnings.some(w => w.includes("does-not-exist")), `no warning: ${page.warnings}`);
  await press(page, "Escape");
  await page.waitFor(`${OPEN_DIALOGS}.length === 0`);
});

test("on a phone a long flashcard back scrolls to its end, and its step-by-step button can be reached there", async () => {
  await page.viewport(390, 844);
  try {
    await openCard("Long card", { phone: true });
    const button = `${OPEN_DIALOGS}[0].querySelector("[data-explain]")`;
    const ok = await page.evaluate(`(() => {
      const b = ${button};
      if (!b) return "no button";
      b.scrollIntoView({ block: "end" });
      const r = b.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) return "outside the screen: " + r.top + "–" + r.bottom;
      const onTop = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return b.contains(onTop) ? "ok" : "covered by " + (onTop?.className || onTop?.tagName);
    })()`);
    assert.equal(ok, "ok");
    const last = await inDialog(`(() => { const li = [...d.querySelectorAll("li")].at(-1); li.scrollIntoView(); const r = li.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; })()`);
    assert.equal(last, true, "the last point cannot be reached");
  } finally {
    await page.viewport();
  }
});

test("a task given as questionHtml shows as text with its markup, without raw tags or a formula error", async () => {
  await topicPage();
  await click(page, "button", DE("exercises.start"));
  await click(page, "button", DE("exercises.level.easy"), { prefix: true });
  await page.waitFor(`${OPEN_DIALOGS}[0]?.innerText.includes("Write three words.")`);
  assert.equal(await inDialog(`[...d.querySelectorAll("b")].some(b => b.textContent === "three")`), true, "<b> did not arrive as bold text");
  assert.equal(await inDialog(`d.innerText.includes("<b>")`), false);
  assert.equal(await inDialog(`d.querySelector(".katex-error") === null`), true);
});
