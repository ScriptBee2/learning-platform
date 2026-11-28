import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveLanguage, localized, createTranslator } from "../../js/core/i18n.js";

const supported = ["de", "en"];

test("the URL language wins over the profile language", () => {
  assert.equal(resolveLanguage({ requested: "en", preferred: "de", supported, fallback: "de" }), "en");
});

test("the profile language is used when the URL names none or an unsupported one", () => {
  assert.equal(resolveLanguage({ requested: null, preferred: "en", supported, fallback: "de" }), "en");
  assert.equal(resolveLanguage({ requested: "fr", preferred: "en", supported, fallback: "de" }), "en");
});

test("without a usable language the fallback is used", () => {
  assert.equal(resolveLanguage({ requested: "fr", preferred: undefined, supported, fallback: "de" }), "de");
});

test("localized values pick the language, fall back, or pass plain strings through", () => {
  assert.equal(localized({ de: "Mathe", en: "Maths" }, "en", "de"), "Maths");
  assert.equal(localized({ de: "Mathe" }, "en", "de"), "Mathe");
  assert.equal(localized("Mathe", "en", "de"), "Mathe");
});

test("the translator fills parameters and falls back to the default language", () => {
  const t = createTranslator({ "step": "Step {n} of {total}" }, { "step": "Schritt {n} von {total}", "close": "Schließen" });
  assert.equal(t("step", { n: 2, total: 5 }), "Step 2 of 5");
  assert.equal(t("close"), "Schließen");
});

test("a translator can fall back to another translator", () => {
  const shared = createTranslator({ "common.close": "Close" });
  const page = createTranslator({ "title": "Types of bonds" }, shared);
  assert.equal(page("title"), "Types of bonds");
  assert.equal(page("common.close"), "Close");
  assert.throws(() => page("missing"), /Missing text: missing/);
});

test("a key missing in every language is an error", () => {
  const t = createTranslator({}, {});
  assert.throws(() => t("missing"), /Missing text: missing/);
});
