// The views the appearance tests look at (cross-page/design-computed.test.js, cross-page/layout.test.js): every page
// kind and the dialogs on top of it, each on the PC and on the phone. A new page kind or dialog is added here.
import { readJson, texts, resolver, waitForRole, click, tap, focusOn, press, settled, OPEN_DIALOGS } from "./app.js";

const DE = texts("de");
const tx = resolver(DE);
const MATH = "data/content/math/sec-2/basics";
const TOPIC = "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa";
const TABLE = "html/page.html?view=topic&module=chemistry-sec-2-periodic-table&id=aaaaaa";
const GAMES = "html/page.html?view=topic&module=german-os-grade-5-basics&id=aaaaaa";
const PHYSICS = "html/page.html?view=topic&module=physics-os-grade-6-basics&id=aaaaaa";
const ruleLabel = () => tx(readJson(`${MATH}/rule-cards.json`).sections[0].rules[0].label);
const flashcard = () => tx(readJson(`${MATH}/flashcards.json`).cards[0].front);
const oneDialog = page => page.waitFor(`${OPEN_DIALOGS}.length === 1`);

export const DEVICES = [["PC", 1280, 800], ["phone", 390, 844]];

// [name, page in app/, how to get there after loading (page, device) → promise]
export const VIEWS = [
  ["welcome page", "index.html", page => waitForRole(page, "heading")],
  ["start page", "index.html?id=aaaaaa", page => waitForRole(page, "link")],
  ["not unlocked", "html/page.html?view=topic&module=does-not-exist&id=aaaaaa", page => waitForRole(page, "heading", DE("start.title"))],
  ["subject page", "html/page.html?view=subject&subject=math&id=aaaaaa", page => waitForRole(page, "link")],
  ["topic page", TOPIC, page => waitForRole(page, "heading")],
  // on the phone the chapters start closed (design/topic-page.md): open the first one
  ["rule card", TOPIC, async (page, device) => {
    if (device === "phone") await tap(page, ".rule-section__head");
    await click(page, "button", ruleLabel(), { prefix: true });
    await oneDialog(page);
  }],
  // on the phone the flashcards are a view of the bottom bar
  ["flashcard", TOPIC, async (page, device) => {
    if (device === "phone") await click(page, "button", DE("flashcards.title"));
    await focusOn(page, "button", flashcard());
    await press(page, "Enter");
    await oneDialog(page);
  }],
  ["exercise start", TOPIC, async (page, device) => {
    await click(page, "button", device === "phone" ? DE("exercises.title") : DE("exercises.start"));
    await oneDialog(page);
  }],
  ["quiz start", TOPIC, async (page, device) => {
    await click(page, "button", device === "phone" ? DE("quiz.title") : DE("quiz.start"));
    await oneDialog(page);
  }],
  ["topic page physics", PHYSICS, page => waitForRole(page, "heading")],
  ["game choice", GAMES, async (page, device) => {
    await click(page, "button", device === "phone" ? DE("games.panel-title") : DE("games.open"));
    await page.waitFor(`${OPEN_DIALOGS}.length === 1 && ${OPEN_DIALOGS}[0].querySelector(".game-grid")?.childElementCount > 0`);
  }],
  ["periodic table", TABLE, page => page.waitFor(`document.querySelectorAll("button.element-tile").length > 100`)],
  ["element sheet", TABLE, async page => {
    await page.waitFor(`document.querySelectorAll("button.element-tile").length > 100`);
    await tap(page, 'button.element-tile[data-symbol="Na"]');
    await oneDialog(page);
  }],
];

// opens a view on a device: size, page, the steps to the view
export async function openView(app, [, target, reach], [device, width, height]) {
  await app.page.viewport(width, height);
  await app.open(target);
  await reach(app.page, device);
  await settled(app.page);
}
