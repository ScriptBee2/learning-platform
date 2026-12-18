// Level A: which language applies and which one is carried into the links (app/js/core/session.js).
// That a chosen language without a text file is not carried on is checked by flows/start.test.js (startSession is not exported).
import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseLanguage } from "../../js/core/session.js";

const catalog = { languages: ["de", "en"], defaultLanguage: "de" };
const params = query => new URLSearchParams(query);

test("a known ?lang= wins over the profile's language and is carried on", () => {
  assert.deepEqual(chooseLanguage(catalog, { language: "en" }, params("lang=de")), { lang: "de", chosen: "de" });
});

test("an unknown ?lang= falls back to the profile's language, then to the default, and is never carried on", () => {
  assert.deepEqual(chooseLanguage(catalog, { language: "en" }, params("lang=xx")), { lang: "en", chosen: null });
  assert.deepEqual(chooseLanguage(catalog, { language: "fr" }, params("lang=xx")), { lang: "de", chosen: null });
});

test("without a profile the default language is used", () => {
  assert.deepEqual(chooseLanguage(catalog, null, params("")), { lang: "de", chosen: null });
});
