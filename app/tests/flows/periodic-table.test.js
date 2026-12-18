// Level D: the topic page of the periodic table (design/periodic-table.md, app/js/engine/periodic-table.js and bond.js,
// app/lib/periodic-table/). Expected values come from data/chemistry/elements.json and the content files; the
// chemistry (shells, formulas) is worked out by hand. Focus and Escape of the element sheet: cross-page/dialogs.test.js.
// The classes used here (element-tile, category-chip, element-sheet__…, bond-film__…, periodic-table__notice) are the
// ones design/periodic-table.md names; tiles and chips are tapped with the mouse, as a student does.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, withApp, readJson, texts, waitForRole, click, tap, press, dialogs, OPEN_DIALOGS, settled } from "../harness/app.js";
import * as clock from "../harness/clock.js";

const DE = texts("de"), EN = texts("en");
const PAGE = "html/page.html?view=topic&module=chemistry-sec-2-periodic-table";
const TEXT = "chemistry.periodic-table.text.";
const data = readJson("data/chemistry/elements.json");
const elements = Object.entries(data.elements).map(([symbol, entry]) => ({ symbol, ...entry }));
const categories = Object.keys(data.categories);
const kebab = key => key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
const { outerExceptions } = readJson("data/content/chemistry/sec-2/periodic-table/periodic-table.json");
const MAIN_GROUPS = [1, 2, 13, 14, 15, 16, 17, 18];

let app, page;
before(async () => { app = await startApp(); page = app.page; });
after(() => app?.close());

const OPEN = OPEN_DIALOGS;
const tile = symbol => `button.element-tile[data-symbol="${symbol}"]`;

async function tablePage(query = "id=aaaaaa", p = page, a = app) {
  await a.open(`${PAGE}&${query}`);
  await p.waitFor(`document.querySelectorAll("button.element-tile").length === ${elements.length}`);
}
// opens the sheet of an element with a tap on its tile
async function openSheet(symbol, p = page) {
  await tap(p, tile(symbol));
  await p.waitFor(`${OPEN}.length === 1`);
}
// picks elements in the bond mode
async function pick(p, ...symbols) {
  for (const symbol of symbols) {
    await tap(p, tile(symbol));
    await p.waitFor(`document.querySelector(${JSON.stringify(tile(symbol))}).classList.contains("element-tile--selected")`);
  }
}
const sheetName = async () => (await dialogs(page)).map(d => d.name);
const inSheet = (expression, p = page) => p.evaluate(`(() => { const d = ${OPEN}[0]; return ${expression}; })()`);

test("the sheet of sodium shows its name and its shells 2 · 8 · 1", async () => {
  await tablePage();
  await openSheet("Na");
  assert.deepEqual(await sheetName(), [DE("chemistry.element.Na")]);
  // 11 electrons: 2 in the first shell, 8 in the second, 1 outer electron
  assert.equal(await inSheet(`d.querySelector(".element-sheet__shell-text").textContent.trim()`), "2 · 8 · 1");
});

test("a transition metal with an exception in the data shows that number of outer electrons", async () => {
  const [symbol, outer] = Object.entries(outerExceptions)[0];
  await tablePage();
  await openSheet(symbol);
  assert.equal(await inSheet(`d.querySelector(".element-sheet__shell-text b").textContent.trim()`), String(outer));
});

test("the arrow keys step to the element before and after; the focus goes back to the tile shown last", async () => {
  const sodium = elements.find(e => e.symbol === "Na");
  const byNumber = n => elements.find(e => e.number === n).symbol;
  await tablePage();
  await openSheet("Na");
  await press(page, "ArrowRight");
  await page.waitFor(`${OPEN}[0]?.textContent.includes(${JSON.stringify(DE(`chemistry.element.${byNumber(sodium.number + 1)}`))})`);
  assert.deepEqual(await sheetName(), [DE(`chemistry.element.${byNumber(sodium.number + 1)}`)]);
  await press(page, "ArrowLeft");
  await press(page, "ArrowLeft");
  await page.waitFor(`${OPEN}[0]?.textContent.includes(${JSON.stringify(DE(`chemistry.element.${byNumber(sodium.number - 1)}`))})`);
  assert.deepEqual(await sheetName(), [DE(`chemistry.element.${byNumber(sodium.number - 1)}`)]);
  await press(page, "Escape");
  await page.waitFor(`${OPEN}.length === 0`);
  await page.waitFor(`document.activeElement?.dataset.symbol === ${JSON.stringify(byNumber(sodium.number - 1))}`);
});

test("at the first and the last element there is no way further; the arrow key keeps the element", async () => {
  const first = elements.reduce((a, b) => (a.number < b.number ? a : b));
  const last = elements.reduce((a, b) => (a.number > b.number ? a : b));
  await tablePage();
  for (const [element, key, side] of [[first, "ArrowLeft", 0], [last, "ArrowRight", 1]]) {
    await openSheet(element.symbol);
    // design/periodic-table.md: the step button is hidden (visibility: hidden) when there is no element
    assert.equal(await inSheet(`getComputedStyle(d.querySelectorAll(".element-sheet__step")[${side}]).visibility`), "hidden", element.symbol);
    await press(page, key);
    await settled(page);   // nothing may happen: look only after the page has reacted
    assert.deepEqual(await sheetName(), [DE(`chemistry.element.${element.symbol}`)], element.symbol);
    await press(page, "Escape");
    await page.waitFor(`${OPEN}.length === 0`);
  }
});

test("numbers follow the language: German with a decimal comma, English with a decimal point", async () => {
  const facts = () => inSheet(`d.querySelector(".element-facts").textContent`);
  await tablePage("id=aaaaaa");
  await openSheet("Na");
  const german = await facts();
  await tablePage("id=aaaaaa&lang=en");
  await openSheet("Na");
  const english = await facts();
  assert.match(german, /\d,\d/);
  assert.doesNotMatch(german, /\d\.\d/);
  assert.match(english, /\d\.\d/);
  assert.ok(english.includes(EN(`${TEXT}detail.mass`)), "the English sheet is not in English");
});

test("a category chip fades exactly the tiles of the other categories; pressing it again lifts the filter", async () => {
  await tablePage();
  const names = await page.evaluate(`[...document.querySelectorAll("button.category-chip")].map(c => c.textContent.trim())`);
  assert.deepEqual(names, categories.map(key => DE(`chemistry.element-group.${kebab(key)}`)), "chips not in the order of elements.json");
  const key = categories[0];
  const chip = `[...document.querySelectorAll("button.category-chip")][0]`;
  await tap(page, "button.category-chip");
  await page.waitFor(`${chip}.getAttribute("aria-pressed") === "true"`);
  const faded = await page.evaluate(`[...document.querySelectorAll("button.element-tile.element-tile--faded")].length`);
  assert.equal(faded, elements.filter(e => e.category !== key).length);
  await tap(page, "button.category-chip");
  await page.waitFor(`document.querySelectorAll("button.category-chip[aria-pressed=true]").length === 0`);
  assert.equal(await page.evaluate(`document.querySelectorAll("button.element-tile--faded").length`), 0);
});

test("in the bond mode only main group elements can be picked; Na + Cl starts the film with NaCl", async () => {
  await tablePage();
  await click(page, "button", DE(`${TEXT}bond.title`));
  await page.waitFor(`document.querySelector("button.element-tile:disabled")`);
  const locked = await page.evaluate(`[...document.querySelectorAll("button.element-tile:disabled")].map(t => t.dataset.symbol).sort()`);
  assert.deepEqual(locked, elements.filter(e => !MAIN_GROUPS.includes(e.group)).map(e => e.symbol).sort());
  await pick(page, "Na", "Cl");
  await click(page, "button", DE(`${TEXT}bond.go`));
  await page.waitFor(`${OPEN}.length === 1`);
  // Na gives one electron, Cl takes one: NaCl
  assert.equal(await inSheet(`d.querySelector(".bond-film__formula").textContent.trim()`), "NaCl");
});

// with the clock, in a tab of its own (after the clock the time of a tab runs fast, see harness/clock.js)
test("a closed bond film changes nothing afterwards; finishing the bond mode unlocks every tile", () =>
  withApp({}, async own => {
    const p = own.page;
    await tablePage("id=aaaaaa", p, own);
    await click(p, "button", DE(`${TEXT}bond.title`));
    await p.waitFor(`document.querySelector("button.element-tile:disabled")`);
    await pick(p, "H", "O");
    await clock.install(p);
    await click(p, "button", DE(`${TEXT}bond.go`));
    await clock.advance(p, 100);
    await p.evaluate(`window.film = ${OPEN}[0]`);
    await clock.advance(p, 1500);   // the film is running
    await press(p, "Escape");
    await clock.advance(p, 100);
    assert.equal(await p.evaluate(`${OPEN}.length`), 0, "the film is not closed");
    await p.evaluate(`window.changes = 0; new MutationObserver(list => (window.changes += list.length))
      .observe(window.film, { subtree: true, childList: true, attributes: true, characterData: true })`);
    await clock.advance(p, 30000);
    assert.equal(await p.evaluate("window.changes"), 0, "the film went on after closing");
    await clock.uninstall(p);
    await click(p, "button", DE(`${TEXT}bond.finish`));
    await p.waitFor(`document.querySelectorAll("button.element-tile:disabled").length === 0`);
  }));

test("on a phone the hint below the table shows only for 'main groups' outside the bond mode; another tab ends the bond mode", async () => {
  await page.viewport(390, 844);
  // the hint is p.periodic-table__notice below the table, not on top as on other pages (design/periodic-table.md)
  const hint = () => page.evaluate(`!!document.querySelector("p.periodic-table__notice")?.checkVisibility()`);
  const view = n => tap(page, ".view-switch__option", { index: n });
  try {
    await tablePage();
    assert.equal(await page.evaluate(`document.querySelector(".view-switch__option")?.getAttribute("aria-pressed")`), "true", "the phone does not start with 'main groups'");
    assert.equal(await hint(), true, "no hint with 'main groups'");
    await view(1);
    assert.equal(await hint(), false, "hint with 'all'");
    await view(0);
    assert.equal(await hint(), true, "no hint back with 'main groups'");
    await waitForRole(page, "button", DE(`${TEXT}bond.heading`));
    await click(page, "button", DE(`${TEXT}bond.heading`));
    await page.waitFor(`document.querySelector("button.element-tile:disabled")`);
    assert.equal(await hint(), false, "hint in the bond mode");
    await click(page, "button", DE(`${TEXT}bar.table`));
    await page.waitFor(`document.querySelectorAll("button.element-tile:disabled").length === 0`);
    assert.equal(await hint(), true, "no hint after the bond mode");
    assert.equal(await page.evaluate(`[...document.body.children].filter(el => el.inert).length`), 0);
    assert.equal(await page.evaluate(`${OPEN}.length`), 0);
  } finally {
    await page.viewport();
  }
});

test("a tooltip in the sheet opens on tap, stays open on a tap into its bubble and closes on a tap beside; Escape closes the tip first, then the sheet", async () => {
  await tablePage();
  await openSheet("Na");
  // a tip of the facts list: the tips in the corners of the element card overlap each other (reported to the app)
  const tip = `${OPEN}[0].querySelector(".element-facts__item.tip")`;
  const isOpen = () => page.evaluate(`${tip}.classList.contains("is-open")`);
  const becomes = (state, message) => page.waitFor(`${tip}.classList.contains("is-open") === ${state}`).catch(() => { throw new Error(message); });
  await tap(page, "[role=dialog] .element-facts__item.tip");
  await becomes(true, "tap does not open the tip");
  // a tap into the open bubble leaves it open (reading, selecting; design/base-components.md)
  await tap(page, "[role=dialog] .element-facts__item.tip.is-open .tip__bubble");
  await settled(page);
  assert.equal(await isOpen(), true, "a tap into the bubble closes the tip");
  await tap(page, "[role=dialog] h2");
  await becomes(false, "tap beside does not close the tip");
  await tap(page, "[role=dialog] .element-facts__item.tip");
  await becomes(true, "the second tap does not open the tip");
  await press(page, "Escape");
  await becomes(false, "Escape does not close the tip");
  await settled(page);
  assert.equal(await page.evaluate(`${OPEN}.length`), 1, "Escape closed the sheet together with the tip");
  await press(page, "Escape");
  await page.waitFor(`${OPEN}.length === 0`);
});

test("a pair without a bond (Ne + Cl) shows the stop view with its reason; 'pick others' closes it and keeps the picks", async () => {
  await tablePage();
  await click(page, "button", DE(`${TEXT}bond.title`));
  await page.waitFor(`document.querySelector("button.element-tile:disabled")`);
  await pick(page, "Ne", "Cl");
  await click(page, "button", DE(`${TEXT}bond.go`));
  await page.waitFor(`${OPEN}.length === 1`);
  // neon has a full outer shell with 8 outer electrons: it does not bond
  const title = DE(`${TEXT}film.stop.noble.title`, { el: DE("chemistry.element.Ne") });
  assert.equal(await inSheet(`d.querySelector(".bond-film__stop-title")?.textContent.trim()`), title);
  const reason = DE(`${TEXT}film.stop.noble.text`, { n: 8 });
  assert.ok((await inSheet("d.innerText")).includes(reason), `the reason is missing: ${reason}`);
  const again = DE(`${TEXT}film.stop.again`);
  await page.waitFor(`document.activeElement?.textContent.trim() === ${JSON.stringify(again)}`)
    .catch(() => { throw new Error("the focus is not on the button of the stop view"); });
  await click(page, "button", again);
  await page.waitFor(`${OPEN}.length === 0`);
  const selected = await page.evaluate(`[...document.querySelectorAll("button.element-tile--selected")].map(t => t.dataset.symbol).sort()`);
  assert.deepEqual(selected, ["Cl", "Ne"]);
});
