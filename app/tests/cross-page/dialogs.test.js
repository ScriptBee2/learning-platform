// Level E: rules for every dialog of app/ (DESIGN.md, accessibility: focus on the × when opening, in views without
// × on the first choice; start screen of quiz and exercise: first chip; Escape closes). Plus what every keyboard user
// needs: Tab stays inside the dialog, and after closing the focus is back where it came from.
// New kinds of dialog are added to DIALOGS.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, readJson, texts, resolver, waitForRole, click, press, focusedName, focusOn, OPEN_DIALOGS, settled } from "../harness/app.js";

const DE = texts("de");
const tx = resolver(DE);
const FOLDER = "data/content/math/sec-2/basics";
const TOPIC = "html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa";
// topic page with games; playable are the games of the data that are not "soon" (the packages are in js/engine/games.js)
const GAMES = "html/page.html?view=topic&module=german-os-grade-5-basics&id=aaaaaa";
const PLAYABLE = readJson("data/content/german/os-grade-5/basics/games.json").games.filter(game => !game.soon);
const PERIODIC_TABLE = "html/page.html?view=topic&module=chemistry-sec-2-periodic-table&id=aaaaaa";
const SODIUM = { symbol: "Na", ...readJson("data/chemistry/elements.json").elements.Na };
const rule = tx(readJson(`${FOLDER}/rule-cards.json`).sections[0].rules[0].label);
const flashcard = tx(readJson(`${FOLDER}/flashcards.json`).cards[0].front);
// start screen (design/learning-window.md): focus on the first chip; without chips (quiz) on the first level that has
// questions. The exercises have the chip "all topics" first; the levels in their order easy, medium, hard.
const LEVELS = ["easy", "medium", "hard"];
const firstQuizLevel = LEVELS.find(level => readJson(`${FOLDER}/quiz.json`).questions.some(q => q.level === level));

// [name, opener (role, name, prefix, page, button in the first dialog), where the focus belongs: a name or a RegExp]
const DIALOGS = [
  ["rule card", ["button", rule, true], DE("common.close")],
  ["flashcard", ["button", flashcard, false], DE("common.close")],
  ["exercise window", ["button", DE("exercises.start"), false], DE("exercises.all-topics")],
  ["quiz window", ["button", DE("quiz.start"), false], new RegExp(`^${DE(`exercises.level.${firstQuizLevel}`).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)],
  // games (design/games.md): the choice and every playable game; a game opens through its post-it in the choice
  ["game choice", ["button", DE("games.open"), false, GAMES], DE("common.close")],
  // the game frame names no element for the focus (design/games.md), so the dialog itself gets it
  // (design/base-components.md, "Dialoge": "sonst auf den Dialog selbst"); its name is the game's title
  ...PLAYABLE.map(game => [`game ${game.id}`, ["button", DE("games.open"), false, GAMES, tx(game.title)], tx(game.title)]),
  // periodic table (design/periodic-table.md): the element sheet, opened from a tile (name: number, symbol, name)
  ["element sheet", ["button", `${SODIUM.number}${SODIUM.symbol}`, true, PERIODIC_TABLE], DE("common.close")],
];

let app, page;
before(async () => { app = await startApp(); page = app.page; });
after(() => app?.close());

const open = OPEN_DIALOGS;

// [role, name, prefix, page (else TOPIC), button in the first dialog that opens the actual dialog]
async function openDialog([role, name, prefix, target = TOPIC, then]) {
  await app.open(target);
  await waitForRole(page, role, name, { prefix });
  // with the keyboard: focus on the opener, Enter
  await focusOn(page, role, name, { prefix });
  const opener = await focusedName(page);
  await press(page, "Enter");
  await page.waitFor(`${open}.length === 1`);
  if (then) {
    const previous = await page.evaluate(`${open}[0].getAttribute("aria-labelledby") ?? ${open}[0].className`);
    await focusOn(page, "button", then);
    await press(page, "Enter");
    await page.waitFor(`${open}.length === 1 && (${open}[0].getAttribute("aria-labelledby") ?? ${open}[0].className) !== ${JSON.stringify(previous)}`);
  }
  // after closing the focus belongs where the student started
  return opener;
}

for (const [kind, openerSpec, expectedFocus] of DIALOGS) {
  test(`${kind}: opening puts the focus where DESIGN.md says`, async () => {
    await openDialog(openerSpec);
    await settled(page);   // the focus may move once more after opening (e.g. when the content arrives)
    const focused = (await focusedName(page)).replace(/\s+/g, " ");
    if (expectedFocus instanceof RegExp) assert.match(focused, expectedFocus);
    else assert.equal(focused, expectedFocus);
  });

  test(`${kind}: Tab and Shift+Tab keep the focus inside the dialog`, async () => {
    await openDialog(openerSpec);
    // The rest of the page is inert (design/base-components.md, "Dialoge"): after the last element of the dialog the
    // browser moves the focus out of the page (to its own bar; headless Chrome shows that as body), and the next Tab
    // comes back into the dialog. So body is fine for one step; an element outside, or body twice in a row, is not.
    const outside = [];
    for (const shift of [false, true]) {
      let before = "inside";
      for (let i = 0; i < 12; i++) {
        await press(page, "Tab", { shift });
        const where = await page.evaluate(`${open}.some(d => d.contains(document.activeElement)) ? "inside"
          : document.activeElement === document.body || !document.activeElement ? "out of the page" : "outside"`);
        if (where === "outside" || (where === "out of the page" && before !== "inside"))
          outside.push(`${shift ? "Shift+" : ""}Tab ${i + 1}: ${where} ${await focusedName(page)}`);
        before = where;
      }
    }
    assert.deepEqual(outside.slice(0, 3), []);
  });

  test(`${kind}: Escape closes it and the focus returns to what opened it`, async () => {
    const opener = await openDialog(openerSpec);
    await press(page, "Escape");
    await page.waitFor(`${open}.length === 0`);
    await settled(page);
    assert.equal(await focusedName(page), opener);
  });
}

test("quit question on the phone: the focus goes to 'Keep learning', Escape closes only the question, the quiz stays on its question", async () => {
  await page.viewport(390, 844);
  try {
    await app.open(TOPIC);
    await waitForRole(page, "button", DE("quiz.title"));
    await click(page, "button", DE("quiz.title"));
    await page.waitFor(`${open}.length === 1`);
    await click(page, "button", DE("exercises.level.easy"), { prefix: true });
    const question = () => page.evaluate(`${open}.map(d => d.innerText).join("\\n")`);
    const before = await question();
    await click(page, "button", DE("common.quit"));
    await page.waitFor(`document.querySelector("[role=alertdialog]")?.checkVisibility()`);
    assert.equal(await focusedName(page), DE("quiz.stay"));
    await press(page, "Escape");
    await page.waitFor(`!document.querySelector("[role=alertdialog]")?.checkVisibility()`);
    await settled(page);   // "stays open" only means something once the page has finished reacting
    assert.equal(await page.evaluate(`${open}.length`), 1, "the quiz must stay open");
    assert.equal(await question(), before, "the quiz is not on the same question");
  } finally {
    await page.viewport();
  }
});

// On the phone a learning window is a view over the page. It covers only the content (main, aside): head with back
// and home, the bottom bar and the tip mascot stay usable (design/base-components.md, "Dialoge"); what lies under
// the view does not.
test("phone view: Tab reaches head and bottom bar, nothing of the content under the view", async () => {
  await page.viewport(390, 844);
  try {
    await app.open(TOPIC);
    await waitForRole(page, "button", DE("quiz.title"));
    await click(page, "button", DE("quiz.title"));
    await page.waitFor(`${open}.length === 1`);
    const bar = [], head = [], under = [];
    let last = "dialog";
    for (let i = 0; i < 40; i++) {
      await press(page, "Tab");
      const where = await page.evaluate(`(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return "body";   // out of the page for one step (see the Tab test above)
        if (${open}.some(d => d.contains(el))) return "dialog";
        const name = (el.getAttribute("aria-label") || el.textContent.trim()).slice(0, 40);
        if (el.closest("nav")) return "bar:" + el.textContent.trim();
        if (el.closest(".topic-head")) return "head:" + name;
        if (el.closest("main, aside")) return "under:" + name;
        return "other:" + name;   // the tip mascot
      })()`);
      if (where.startsWith("bar:")) bar.push(where.slice(4));
      if (where.startsWith("head:")) head.push(where.slice(5));
      if (where.startsWith("under:")) under.push(where.slice(6));
      if (where === "body" && last === "body") under.push(`Tab ${i + 1}: body twice in a row, the focus is lost`);
      last = where;
    }
    assert.deepEqual(under, [], "focus on the content under the view");
    assert.ok(head.length >= 2, `back and home cannot be reached with Tab: ${head}`);
    assert.ok(bar.includes(DE("quiz.title")), `the bar cannot be reached with Tab: ${bar}`);
  } finally {
    await page.viewport();
  }
});
