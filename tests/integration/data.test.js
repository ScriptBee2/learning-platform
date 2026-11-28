import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "../harness/static-server.js";
import { modulId, contentPath, CUSTOM_TYP } from "../../js/core/catalog.js";
import { PROFILE_ID_PATTERN } from "../../js/core/profile.js";

const ENGINE_TYPEN = ["regelkarten", "lernkarten", "uebungen", "tipps"];
const SLOTS = ["main", "aside"];
const SUPPORTED_MASKOTTCHEN = ["hamster"];

const repoFile = relative => path.join(REPO_ROOT, relative);
const readJson = relative => JSON.parse(fs.readFileSync(repoFile(relative), "utf8"));
const exists = relative => fs.existsSync(repoFile(relative));
const catalog = readJson("data/catalog.json");

function filesOf(modul) {
  const custom = modul.typen.find(entry => entry.typ === CUSTOM_TYP);
  return custom ? custom.inhalte : modul.typen.map(entry => entry.typ);
}

test("every module ID is derived from fach, stufe and thema and is unique", () => {
  const ids = catalog.module.map(modul => modul.id);
  for (const modul of catalog.module) assert.equal(modul.id, modulId(modul));
  assert.equal(new Set(ids).size, ids.length);
});

test("every module belongs to a known fach and uses only known typen and slots", () => {
  for (const modul of catalog.module) {
    assert.ok(catalog.faecher.some(fach => fach.id === modul.fach), modul.id);
    for (const entry of modul.typen) {
      if (entry.typ === CUSTOM_TYP) assert.ok(exists(entry.href), entry.href);
      else assert.ok(ENGINE_TYPEN.includes(entry.typ), `${modul.id}: ${entry.typ}`);
      if (entry.slot) assert.ok(SLOTS.includes(entry.slot), `${modul.id}: ${entry.slot}`);
    }
  }
});

test("every content file exists and parses in each of the module's languages", () => {
  for (const modul of catalog.module) {
    assert.ok(modul.sprachen.every(lang => catalog.sprachen.includes(lang)), modul.id);
    for (const name of filesOf(modul)) {
      for (const lang of modul.sprachen) readJson(contentPath(modul, name, lang));
    }
  }
  for (const lang of catalog.start.sprachen) readJson(`data/content/start/tipps.${lang}.json`);
});

test("every icon and explanation named in the catalog exists", () => {
  for (const entry of [...catalog.faecher, ...catalog.module]) assert.ok(exists(entry.icon), entry.icon);
  for (const modul of catalog.module) {
    for (const name of modul.explain) assert.ok(exists(`js/explain/${name}.js`), name);
  }
});

test("every localized catalog text has the default language", () => {
  const texts = [
    ...catalog.faecher.flatMap(fach => [fach.titel, fach.text]),
    ...catalog.module.flatMap(modul => [modul.titel, modul.text, modul.seitentitel].filter(Boolean))
  ];
  for (const text of texts) assert.ok(text[catalog.standardSprache], JSON.stringify(text));
});

test("every UI language has exactly the keys of the default language", () => {
  const expected = Object.keys(readJson(`data/i18n/${catalog.standardSprache}.json`)).sort();
  for (const lang of catalog.sprachen) assert.deepEqual(Object.keys(readJson(`data/i18n/${lang}.json`)).sort(), expected, lang);
});

test("every profile has a valid ID, known modules, a supported language and mascot", () => {
  for (const dir of ["profiles", "tests/fixtures/profiles"]) {
    for (const file of fs.readdirSync(repoFile(dir))) {
      const profile = readJson(`${dir}/${file}`);
      assert.match(path.basename(file, ".json"), PROFILE_ID_PATTERN, file);
      for (const id of profile.module) assert.ok(id === "*" || catalog.module.some(modul => modul.id === id), `${file}: ${id}`);
      assert.ok(catalog.sprachen.includes(profile.sprache), file);
      assert.ok(SUPPORTED_MASKOTTCHEN.includes(profile.maskottchen.typ), file);
      assert.ok(profile.maskottchen.name, file);
    }
  }
});
