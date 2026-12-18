// Level D: games (design/games.md, app/js/engine/games.js, app/lib/games/). Our own games.json for the choice;
// the content of the games (kinds) comes from the real data, so that a game really runs.
// Focus, Tab and Escape of the game dialogs are checked by cross-page/dialogs.test.js.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { startApp, withApp, readJson, texts, waitForRole, click, byRole, press, FIXTURES, OPEN_DIALOGS, allowMissing } from "../harness/app.js";
import * as clock from "../harness/clock.js";

const DE = texts("de");
const MODULE = "german-os-grade-5-basics";
const PAGE = `html/page.html?view=topic&module=${MODULE}&id=aaaaaa`;
const FILE = "/app/data/content/german/os-grade-5/basics/games.json";
const real = readJson("data/content/german/os-grade-5/basics/games.json");
const GAME = { id: "word-catch", title: "Game playable", icon: "A", accent: "blue" };
const OWN = { ...real, games: [
  GAME,
  { id: "word-race", title: "Game soon", icon: "B", accent: "amber", soon: true },
  { id: "does-not-exist", title: "Game unknown", icon: "C", accent: "green" },
  { id: "no-title", icon: "D" },
] };

const open = OPEN_DIALOGS;
const gameRequests = requests => requests.filter(url => url.includes("/app/lib/games/") && !/\/lib\/games\/[\w-]+\.(js|css)$/.test(url));

let app, page;
before(async () => { app = await startApp({ files: { [FILE]: JSON.stringify(OWN) } }); page = app.page; });
after(() => app?.close());

// our games.json has an entry without title on purpose: every topic page reports it
async function openTopic(a) {
  a.allow("warning", /^games: entry without id or title left out:/, "the own games.json has an entry without title on purpose");
  await a.open(PAGE);
}
async function openChoice(p = page, a = app) {
  await openTopic(a);
  await waitForRole(p, "button", DE("games.open"));
  await click(p, "button", DE("games.open"));
  await p.waitFor(`${open}.length === 1 && ${open}[0].querySelector(".game-grid")?.childElementCount > 0`);
}
// post-its of the choice: playable ones are buttons, "Soon" is not a button
const postits = (p = page) => p.evaluate(`[...${open}[0].querySelectorAll(".game-grid > *")].map(el => ({
  title: el.querySelector(".game-postit__title")?.textContent.trim(), button: el.tagName === "BUTTON",
  soon: el.textContent.includes(${JSON.stringify(DE("games.soon"))}) }))`);

test("the choice shows a playable post-it for a game with a package; 'soon' and unknown games show as 'Soon'; an entry without title is left out with a warning", async () => {
  await openChoice();
  assert.deepEqual(await postits(), [
    { title: "Game playable", button: true, soon: false },
    { title: "Game soon", button: false, soon: true },
    { title: "Game unknown", button: false, soon: true },
  ]);
  assert.ok(page.warnings.some(w => w.includes("without id or title")), `warnings: ${page.warnings}`);
});

test("a game is loaded only when it is chosen, and only that game", async () => {
  await openChoice();
  assert.deepEqual(gameRequests(app.requests), [], "the topic page loads games before one is chosen");
  await click(page, "button", "Game playable");
  await page.waitFor(`${open}.length === 1 && !${open}[0].querySelector(".game-grid")`);
  const loaded = gameRequests(app.requests);
  assert.ok(loaded.length > 0 && loaded.every(url => url.includes(`/lib/games/${GAME.id}/`)), JSON.stringify(loaded));
});

test("a game whose package cannot be loaded stays closed: the choice stays open, its post-it becomes 'Soon', a warning and no error", () =>
  withApp({ files: { [FILE]: JSON.stringify(OWN) }, overrides: { [`/app/lib/games/${GAME.id}/${GAME.id}.js`]: path.join(FIXTURES, "does-not-exist") } }, async without => {
    allowMissing(without, `/app/lib/games/${GAME.id}/${GAME.id}.js`, `game ${GAME.id} not loaded:`, "the test takes the game's package away; the page reports it");
    await openChoice(without.page, without);
    await click(without.page, "button", "Game playable");
    await without.page.waitFor(`${open}.length === 1 && [...${open}[0].querySelectorAll(".game-postit--soon")].length === 3`);
    assert.deepEqual((await postits(without.page))[0], { title: "Game playable", button: false, soon: true });
    assert.ok(without.page.warnings.some(w => w.includes(`game ${GAME.id} not loaded`)), `warnings: ${without.page.warnings}`);
  }));

test("on a phone a closed game brings the choice back; another tab of the bottom bar closes everything and the page is usable again", async () => {
  await page.viewport(390, 844);
  try {
    await openTopic(app);
    await waitForRole(page, "button", DE("games.panel-title"));
    await click(page, "button", DE("games.panel-title"));
    await page.waitFor(`${open}.length === 1 && ${open}[0].querySelector(".game-grid")`);
    await click(page, "button", "Game playable");
    await page.waitFor(`${open}.length === 1 && !${open}[0].querySelector(".game-grid")`);
    // the game closes by itself (before the round: Escape closes) → the choice comes back
    await press(page, "Escape");
    await page.waitFor(`${open}.length === 1 && ${open}[0].querySelector(".game-grid")`);
    // another tab: everything closed, nothing stays locked
    const tab = (await byRole(page, "button")).map(b => b.name).find(n => n === DE("exercises.title"));
    assert.ok(tab, "no tab 'Exercise' in the bar: the test checks nothing");
    await click(page, "button", tab);
    await page.waitFor(`${open}.every(d => !d.querySelector(".game-grid") && !d.closest(".overlay")?.querySelector("[class*=game]"))`);
    await click(page, "button", DE("games.panel-title"));
    await page.waitFor(`${open}.length === 1 && ${open}[0].querySelector(".game-grid")`);
    await press(page, "Escape");
    await page.waitFor(`${open}.length === 0`);
    assert.equal(await page.evaluate(`[...document.body.children].filter(el => el.inert).length`), 0, "something is still inert after closing");
    assert.equal(await page.evaluate(`document.querySelectorAll(".overlay").length`), 0, "an overlay is left over");
  } finally {
    await page.viewport();
  }
});

// with the clock, in a tab of its own (after the clock the time of a tab runs fast, see harness/clock.js)
// A timer or frame that still runs would change the game; sound cannot be heard here and is not checked
test("a closed game does not go on running: for a minute after closing nothing changes the game any more", () =>
  withApp({ files: { [FILE]: JSON.stringify(OWN) } }, async own => {
    const p = own.page;
    await openChoice(p, own);
    await click(p, "button", "Game playable");
    await waitForRole(p, "button", DE("games.start-cta"));
    await clock.install(p);
    await click(p, "button", DE("games.start-cta"));
    await clock.advance(p, 3000);   // the round runs
    // watch the game itself (even when it no longer hangs in the document); the page's tip mascot may go on talking
    await p.evaluate(`window.game = ${open}[0]`);
    await press(p, "Escape");        // during the round: cancel
    await clock.advance(p, 100);
    await press(p, "Escape");        // then: close
    await clock.advance(p, 100);
    assert.equal(await p.evaluate(`${open}.length`), 0, "the game is not closed");
    await p.evaluate(`window.changes = 0; new MutationObserver(list => (window.changes += list.length))
      .observe(window.game, { subtree: true, childList: true, attributes: true, characterData: true })`);
    await clock.advance(p, 60000);
    assert.equal(await p.evaluate("window.changes"), 0, "the game still changed after closing");
  }));
