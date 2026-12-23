// Level B, in the browser: the contract between the topic page and its building blocks (app/js/pages/topic.js).
// A main part exports MAIN { tab: { label, icon }, hint, frame: "scroll" | "fit", notice? } and mount(); a panel exports
// PANEL { key, title, icon, accent?, start?, bottombarLabel?, bottombarAccent? } and mount(). The page shows the
// texts of these fields without asking (tab, hint, title, start button), so every key must exist in every language.
// The engines are imported in the page (some read window when loading), the list comes from the folder js/engine/.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { startApp, readJson, APP } from "../harness/app.js";

const ENGINES = fs.readdirSync(path.join(APP, "js/engine")).filter(f => f.endsWith(".js")).sort();
const languages = readJson("data/catalog.json").languages.map(lang => [lang, readJson(`i18n/${lang}.json`)]);
const MAIN_FIELDS = ["tab", "hint", "frame", "notice"];
const PANEL_FIELDS = ["key", "title", "icon", "accent", "start", "bottombarLabel", "bottombarAccent"];

let app, contracts;
before(async () => {
  app = await startApp();
  await app.open("tests/harness/blank.html");
  contracts = await app.page.evaluate(`(async () => {
    const { ICONS } = await import("/app/js/core/icons.js");
    const out = { icons: Object.keys(ICONS), engines: {} };
    for (const file of ${JSON.stringify(ENGINES)}) {
      const module = await import("/app/js/engine/" + file);
      out.engines[file] = { MAIN: module.MAIN ?? null, PANEL: module.PANEL ?? null, mount: typeof module.mount };
    }
    return out;
  })()`);
});
after(() => app?.close());

const mains = () => Object.entries(contracts.engines).filter(([, e]) => e.MAIN);
const panels = () => Object.entries(contracts.engines).filter(([, e]) => e.PANEL);

test("the engines are found: at least two main parts and five panels", () => {
  assert.ok(mains().length >= 2, `main parts: ${mains().map(([f]) => f)}`);
  assert.ok(panels().length >= 5, `panels: ${panels().map(([f]) => f)}`);
});

test("every main part has MAIN with tab and frame (hint optional, design/topic-page.md), and a mount function", () => {
  const wrong = [];
  for (const [file, { MAIN, mount }] of mains()) {
    if (mount !== "function") wrong.push(`${file}: no mount()`);
    for (const field of Object.keys(MAIN)) if (!MAIN_FIELDS.includes(field)) wrong.push(`${file}: unknown field ${field}`);
    if (typeof MAIN.tab?.label !== "string") wrong.push(`${file}: tab.label missing`);
    if (!contracts.icons.includes(MAIN.tab?.icon)) wrong.push(`${file}: tab.icon "${MAIN.tab?.icon}" is not an icon`);
    // without a hint the page shows none (design/topic-page.md: e.g. the mock test)
    if (!["undefined", "string"].includes(typeof MAIN.hint)) wrong.push(`${file}: hint is not a text key`);
    if (!["scroll", "fit"].includes(MAIN.frame)) wrong.push(`${file}: frame "${MAIN.frame}" is neither scroll nor fit`);
    if (!["undefined", "boolean"].includes(typeof MAIN.notice)) wrong.push(`${file}: notice is not true/false`);
  }
  assert.deepEqual(wrong, []);
});

test("every panel has PANEL with its own key, a title and a known icon, and a mount function", () => {
  const wrong = [];
  const keys = panels().map(([, e]) => e.PANEL.key);
  for (const [file, { PANEL, mount }] of panels()) {
    if (mount !== "function") wrong.push(`${file}: no mount()`);
    for (const field of Object.keys(PANEL)) if (!PANEL_FIELDS.includes(field)) wrong.push(`${file}: unknown field ${field}`);
    if (typeof PANEL.key !== "string" || keys.filter(k => k === PANEL.key).length > 1) wrong.push(`${file}: key "${PANEL.key}" missing or twice`);
    if (typeof PANEL.title !== "string") wrong.push(`${file}: title missing`);
    if (!contracts.icons.includes(PANEL.icon)) wrong.push(`${file}: icon "${PANEL.icon}" is not an icon`);
  }
  assert.deepEqual(wrong, []);
});

test("every text of MAIN and PANEL exists in every language", () => {
  const keys = [
    ...mains().flatMap(([file, { MAIN }]) => [[file, MAIN.tab?.label], [file, MAIN.hint]]),
    ...panels().flatMap(([file, { PANEL }]) => [[file, PANEL.title], [file, PANEL.start], [file, PANEL.bottombarLabel]]),
  ].filter(([, key]) => key);
  const missing = languages.flatMap(([lang, texts]) => keys.filter(([, key]) => !(key in texts)).map(([file, key]) => `${lang}: ${key} (${file})`));
  assert.deepEqual(missing, []);
});
