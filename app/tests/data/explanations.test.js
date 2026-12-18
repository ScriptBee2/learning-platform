// Level B: what the stages of the explanations (app/js/explain/<id>.js) need from the data.
// Every text a stage reads with D.t("…") is in the labels of its explanation and in every language.
// Every picture a stage puts on the stage exists as a file.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { APP, readJson } from "../harness/app.js";

const EXPLAIN_JS = path.join(APP, "js/explain");
const ids = fs.readdirSync(path.join(APP, "data/explain")).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5));
const languages = readJson("data/catalog.json").languages.map(lang => [lang, readJson(`i18n/${lang}.json`)]);
const code = id => fs.readFileSync(path.join(EXPLAIN_JS, `${id}.js`), "utf8").replace(/^\s*\/\/.*$/gm, "");
const exists = id => fs.existsSync(path.join(EXPLAIN_JS, `${id}.js`));

test("the reader finds the D.t keys of the stages at all", () => {
  const count = ids.filter(exists).flatMap(id => [...code(id).matchAll(/\bD\.t\(\s*"([\w-]+)"/g)]).length;
  assert.ok(count >= 20, `only ${count} D.t calls found: the reader misses something`);
});

test("every text a stage reads with D.t is a label of its explanation, in every language", () => {
  const missing = [];
  for (const id of ids.filter(exists)) {
    const labels = readJson(`data/explain/${id}.json`).labels ?? {};
    for (const [, key] of code(id).matchAll(/\bD\.t\(\s*"([\w-]+)"/g)) {
      if (!Object.hasOwn(labels, key)) { missing.push(`${id}: label ${key} missing`); continue; }
      const value = labels[key];
      if (typeof value === "string" && value.startsWith("i18n:"))
        for (const [lang, texts] of languages) if (!(value.slice(5) in texts)) missing.push(`${id}: ${lang} ${value.slice(5)}`);
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});

test("every picture a stage puts on the stage exists as a file", () => {
  const missing = [];
  for (const file of fs.readdirSync(EXPLAIN_JS).filter(f => f.endsWith(".js"))) {
    const text = fs.readFileSync(path.join(EXPLAIN_JS, file), "utf8");
    // pictures of the fraction explanations: R.image("name") → assets/images/math/<name>.svg (js/explain/fraction-calculation.js)
    for (const [, name] of text.matchAll(/\bR\.image\(\s*"([\w-]+)"\s*\)/g))
      if (!fs.existsSync(path.join(APP, `assets/images/math/${name}.svg`))) missing.push(`${file}: assets/images/math/${name}.svg`);
    // fixed paths: D.image(url("assets/…"))
    for (const [, target] of text.matchAll(/\bD\.image\(\s*url\(\s*"([^"]+)"\s*\)/g))
      if (!fs.existsSync(path.join(APP, target))) missing.push(`${file}: ${target}`);
  }
  assert.deepEqual(missing, []);
});
