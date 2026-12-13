import { test } from "node:test";
import assert from "node:assert/strict";
import { createCatalog, modulId, contentPath, contentLanguage, customTyp } from "../../js/core/catalog.js";

const grundlagen = {
  id: "mathe-sek2-grundlagen", fach: "mathe", stufe: "sek2", thema: "grundlagen", sprachen: ["de", "en"],
  typen: [{ typ: "regelkarten", slot: "main" }]
};
const bindungsarten = {
  id: "chemie-sek2-bindungsarten", fach: "chemie", stufe: "sek2", thema: "bindungsarten", sprachen: ["de"],
  typen: [{ typ: "custom", href: "html/bindungsarten.html", inhalte: ["quiz"] }]
};

test("the module ID is derived from fach, stufe and thema", () => {
  assert.equal(modulId(grundlagen), "mathe-sek2-grundlagen");
});

test("content paths follow fach/stufe/thema/typ.json, one file for all languages", () => {
  assert.equal(contentPath(grundlagen, "uebungen"), "data/content/mathe/sek2/grundlagen/uebungen.json");
});

test("a missing content language falls back to the module's first language", () => {
  assert.equal(contentLanguage(grundlagen, "en"), "en");
  assert.equal(contentLanguage(bindungsarten, "en"), "de");
});

test("only custom modules have a custom typ", () => {
  assert.equal(customTyp(grundlagen), null);
  assert.equal(customTyp(bindungsarten).href, "html/bindungsarten.html");
});

test("the catalog finds faecher and modules by ID", () => {
  const catalog = createCatalog({ faecher: [{ id: "mathe" }, { id: "chemie" }], module: [grundlagen, bindungsarten] });
  assert.equal(catalog.findFach("chemie").id, "chemie");
  assert.equal(catalog.findModul("mathe-sek2-grundlagen"), grundlagen);
  assert.equal(catalog.findModul("unknown"), null);
  assert.deepEqual(catalog.moduleOfFach("chemie"), [bindungsarten]);
});
