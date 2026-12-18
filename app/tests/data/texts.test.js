// Level B: every text app/ shows exists in every language.
// Important because t() shows the key when a text is missing and only warns in the console (app/js/core/i18n.js),
// and a language without the text falls back to German without a word: without this test only the student sees it.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT, readJson } from "../harness/app.js";

const APP = path.join(REPO_ROOT, "app");
const IMAGES = path.join(APP, "assets/images");

// Folders with texts of their own, checked by their own tests: the stages of the explanations read labels with D.t
// (data/explanations.test.js), the periodic table library has its own t with a prefix (data/periodic-table.test.js)
const OWN_TEXTS = [path.join(APP, "js/explain"), path.join(APP, "lib/periodic-table"), path.join(APP, "lib/katex")];

function files(folder, ending = /\.(js|html)$/) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(e => {
    const target = path.join(folder, e.name);
    if (e.isDirectory()) return e.name === "tests" || OWN_TEXTS.includes(target) ? [] : files(target, ending);
    return ending.test(e.name) ? [target] : [];
  });
}

// keys from markup and code: data-i18n, data-i18n-html, data-i18n-attr="attr:key;…", t("…"), t.raw("…"), t(`…${x}…`)
function usedKeys() {
  const fixed = new Map(), templates = new Map();
  const remember = (map, key, file) => map.set(key, path.relative(REPO_ROOT, file));
  for (const file of files(APP)) {
    // comments do not count (examples like data-i18n-attr="alt:key" in a description)
    const text = fs.readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const [, key] of text.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) remember(fixed, key, file);
    for (const [, pairs] of text.matchAll(/data-i18n-attr="([^"]+)"/g))
      for (const pair of pairs.split(";")) { const key = pair.split(":")[1]?.trim(); if (key) remember(fixed, key, file); }
    for (const [, key] of text.matchAll(/\bt(?:\.raw)?\(\s*["']([\w.-]+)["']/g)) remember(fixed, key, file);
    // a key that starts with a variable (`${TEXT}…`) has no fixed start to check
    for (const [, start] of text.matchAll(/\bt(?:\.raw)?\(\s*`([\w.-]+)\$\{/g)) remember(templates, start, file);
  }
  return { fixed, templates };
}

const catalog = readJson("data/catalog.json");
const languages = catalog.languages.map(lang => [lang, readJson(`i18n/${lang}.json`)]);

test("app/ uses some text keys at all (the key reader works)", () => {
  assert.ok(usedKeys().fixed.size >= 10, "too few keys found: the reader misses something");
});

test("every text key used in app/ exists in every language", () => {
  const { fixed } = usedKeys();
  const missing = languages.flatMap(([lang, texts]) =>
    [...fixed].filter(([key]) => !(key in texts)).map(([key, file]) => `${lang}: ${key} (${file})`));
  assert.deepEqual(missing, []);
});

// Composed keys (`mascot.greeting.${type}`) cannot be checked one by one; at least one text with this start must
// exist in every language, and every language has the same endings.
test("every composed text key used in app/ has the same texts in every language", () => {
  const { templates } = usedKeys();
  const errors = [];
  for (const [start, file] of templates) {
    const endings = languages.map(([lang, texts]) => [lang, Object.keys(texts).filter(k => k.startsWith(start)).sort()]);
    for (const [lang, list] of endings) {
      if (!list.length) errors.push(`${lang}: no text starts with ${start} (${file})`);
      else if (list.join() !== endings[0][1].join()) errors.push(`${lang}: other texts than ${endings[0][0]} for ${start}…`);
    }
  }
  assert.deepEqual(errors, []);
});

// Pictures get their labels through data-i18n (inlineSvg translates them when inserting). The reader above does
// not see these keys, because the pictures are not in js/ or html/.
test("every data-i18n key in the images of app/assets/images exists in every language", () => {
  const used = new Map();
  for (const file of files(IMAGES, /\.svg$/)) {
    const text = fs.readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
    for (const [, key] of text.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.set(key, path.relative(APP, file));
  }
  assert.ok(used.size >= 10, "too few keys found in the pictures: the reader misses something");
  const missing = languages.flatMap(([lang, texts]) =>
    [...used].filter(([key]) => !(key in texts)).map(([key, file]) => `${lang}: ${key} (${file})`));
  assert.deepEqual(missing, []);
});

// ---------- i18n:<key> in the data (app/data) ----------
// Every reference must exist in German. In the other languages too, except in the modules listed here, which have
// German content only so far; a module on this list that is translated after all makes the test red (list out of date).
// [module id from data/catalog.json, reason]
const GERMAN_ONLY = [
  ["german-os-grade-5-basics", "German lessons, content not translated yet (decision open)"],
  ["physics-os-grade-6-basics", "content not translated yet (decision open)"],
  ["physics-os-grade-6-motion", "content not translated yet (decision open)"],
];

function references(value, found = []) {
  if (typeof value === "string" && value.startsWith("i18n:")) found.push(value.slice(5));
  else if (value && typeof value === "object") Object.values(value).forEach(v => references(v, found));
  return found;
}
// module of a data file: data/content/<subject>/<level>/<topic>/… belongs to the module with these three fields
const moduleOf = file => {
  const [, subject, level, topic] = path.relative(path.join(APP, "data"), file).split(path.sep);
  if (path.relative(path.join(APP, "data"), file).split(path.sep)[0] !== "content") return null;
  return catalog.modules.find(m => m.subject === subject && m.level === level && m.topic === topic)?.id ?? null;
};
const dataFiles = files(path.join(APP, "data"), /\.json$/).map(file => ({ file, module: moduleOf(file), keys: references(JSON.parse(fs.readFileSync(file, "utf8"))) }));

test("the data of app/data uses i18n references at all (the reader works)", () => {
  assert.ok(dataFiles.reduce((n, f) => n + f.keys.length, 0) > 1000, "too few i18n: references found");
  assert.ok(dataFiles.some(f => f.module), "no data file belongs to a module: the module reader misses something");
});

test("every i18n reference in app/data exists in every language (German-only modules listed with a reason)", () => {
  const germanOnly = new Set(GERMAN_ONLY.map(([id]) => id));
  const missing = [];
  for (const [lang, texts] of languages) for (const { file, module, keys } of dataFiles) {
    if (lang !== "de" && germanOnly.has(module)) continue;
    const absent = [...new Set(keys.filter(key => !(key in texts)))];
    if (absent.length) missing.push(`${lang}: ${path.relative(APP, file)}: ${absent.length} missing, e.g. ${absent.slice(0, 3).join(", ")}`);
  }
  assert.deepEqual(missing, []);
});

test("the list of German-only modules is up to date: every entry is a module and still lacks other languages", () => {
  const stale = [];
  for (const [id] of GERMAN_ONLY) {
    if (!catalog.modules.some(m => m.id === id)) { stale.push(`${id}: no such module in data/catalog.json`); continue; }
    const keys = dataFiles.filter(f => f.module === id).flatMap(f => f.keys);
    for (const [lang, texts] of languages.filter(([lang]) => lang !== "de"))
      if (keys.every(key => key in texts)) stale.push(`${id}: translated into ${lang}, remove it from the list`);
  }
  assert.deepEqual(stale, []);
});
