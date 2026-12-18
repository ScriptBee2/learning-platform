// Level B: the periodic table library (app/lib/periodic-table/) and its texts.
// The library stands on its own (design/periodic-table.md): no app code, no fetch; the page hands in data and texts.
// Every text the library asks for exists in every language, through the key table of the page (libTexts in
// js/engine/periodic-table.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { APP, readJson } from "../harness/app.js";

const LIB = path.join(APP, "lib/periodic-table");
const files = fs.readdirSync(LIB).filter(f => f.endsWith(".js"));
const code = file => fs.readFileSync(path.join(LIB, file), "utf8").replace(/^\s*\/\/.*$/gm, "");
const languages = readJson("data/catalog.json").languages.map(lang => [lang, readJson(`i18n/${lang}.json`)]);
const data = readJson("data/chemistry/elements.json");

// lib key → app key, as libTexts in js/engine/periodic-table.js maps them
const kebab = key => key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
function appKey(libKey) {
  const [head, ...rest] = libKey.split(".");
  if (head === "element") return `chemistry.element.${rest.join(".")}`;
  if (head === "category") return `chemistry.element-group.${kebab(rest.join("."))}`;
  return `chemistry.periodic-table.text.${libKey}`;
}

test("the library imports only its own files and loads nothing itself", () => {
  assert.ok(files.length >= 3, `only ${files.length} files in lib/periodic-table`);
  const problems = [];
  for (const file of files) {
    for (const [, from] of code(file).matchAll(/\bimport\b[^"'`]*["'`]([^"'`]+)["'`]/g))
      if (!/^\.\/[\w-]+\.js$/.test(from)) problems.push(`${file}: import ${from}`);
    if (/\bimport\s*\(/.test(code(file))) problems.push(`${file}: dynamic import`);
    if (/\bfetch\s*\(/.test(code(file))) problems.push(`${file}: fetch`);
  }
  assert.deepEqual(problems, []);
});

test("every text key the library uses exists in every language", () => {
  const fixed = new Set(), composed = new Set();
  for (const file of files) {
    for (const [, key] of code(file).matchAll(/\bt\(\s*["']([\w.-]+)["']/g)) fixed.add(key);
    for (const [, start] of code(file).matchAll(/\bt\(\s*`([\w.-]*)\$\{/g)) composed.add(start);
  }
  assert.ok(fixed.size >= 10, `only ${fixed.size} keys found: the reader misses something`);
  const missing = [];
  for (const [lang, texts] of languages) {
    for (const key of fixed) if (!(appKey(key) in texts)) missing.push(`${lang}: ${key} → ${appKey(key)}`);
    for (const start of composed) {
      if (start === "element." || start === "category.") continue;   // checked for every element and category below
      if (!Object.keys(texts).some(k => k.startsWith(appKey(start)))) missing.push(`${lang}: ${start}… → ${appKey(start)}…`);
    }
  }
  assert.deepEqual(missing, []);
});

test("every element and every category of elements.json has its name in every language", () => {
  const missing = [];
  for (const [lang, texts] of languages) {
    for (const symbol of Object.keys(data.elements)) if (!(appKey(`element.${symbol}`) in texts)) missing.push(`${lang}: ${symbol}`);
    for (const key of Object.keys(data.categories)) if (!(appKey(`category.${key}`) in texts)) missing.push(`${lang}: ${key}`);
  }
  assert.deepEqual(missing, []);
});
