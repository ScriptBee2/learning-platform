// Level A: loading and filling in texts (app/js/core/i18n.js). The network is replaced, the translation is real.
import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveTexts } from "../../js/core/i18n.js";

// i18n.js keeps every language file it has loaded: every test gets a fresh copy of the module, so no test depends
// on what an earlier one loaded
let copy = 0;
const fresh = async () => (await import(`../../js/core/i18n.js?copy=${++copy}`)).loadTranslator;

// German and English text files as the app has them (the values are app texts)
const FILES = {
  "i18n/de.json": { step: "Schritt {n} von {total}", close: "Schließen" },
  "i18n/en.json": { step: "Step {n} of {total}" },
};

function network(t, files = FILES) {
  t.mock.method(globalThis, "fetch", async url => {
    const target = Object.keys(files).find(p => String(url).endsWith(p));
    return target ? { ok: true, json: async () => files[target] } : { ok: false, status: 404 };
  });
}

test("placeholders are filled in the chosen language", async t => {
  network(t);
  const loadTranslator = await fresh();
  assert.equal((await loadTranslator("en"))("step", { n: 2, total: 5 }), "Step 2 of 5");
});

test("a text missing in English comes from German", async t => {
  network(t);
  const loadTranslator = await fresh();
  assert.equal((await loadTranslator("en"))("close"), "Schließen");
});

test("a language without its own file shows German and says so in t.lang", async t => {
  network(t, { "i18n/de.json": FILES["i18n/de.json"] });
  t.mock.method(console, "warn", () => {});
  const loadTranslator = await fresh();
  const tr = await loadTranslator("fr");
  assert.equal(tr("close"), "Schließen");
  assert.equal(tr.lang, "de");
});

test("i18n:<key> in data is replaced at any depth, everything else stays as it is", () => {
  const t = key => ({ title: "Math", sentence: "Sentence" })[key];
  const data = { title: "i18n:title", list: ["i18n:sentence", "3 + 4", { deep: "i18n:title" }], number: 2, nothing: null, tex: "\\frac{1}{2}" };
  assert.deepEqual(resolveTexts(data, t), { title: "Math", list: ["Sentence", "3 + 4", { deep: "Math" }], number: 2, nothing: null, tex: "\\frac{1}{2}" });
});
