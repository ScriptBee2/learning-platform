import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "../harness/static-server.js";
import { modulId, contentPath, contentNames, CUSTOM_TYP } from "../../js/core/catalog.js";
import { ENGINES } from "../../js/engine/registry.js";
import { GAMES } from "../../js/engine/spiele.js";
import { VERSUCH_IDS } from "../../spiele/forscherlabor/forscherlabor-versuche.js";

const WORD_GAMES = ["wortfangen", "wortrennen"];
import { PROFILE_ID_PATTERN } from "../../js/core/profile.js";
import { ELEMENTS, CATEGORY_KEYS } from "../../js/chemie/elements.js";
import { LANGUAGE_MACROS } from "../../js/core/math.js";
import { MASCOT_TYPES } from "../../js/core/mascot.js";

const SLOTS = ["main", "aside"];

const repoFile = relative => path.join(REPO_ROOT, relative);
const readJson = relative => JSON.parse(fs.readFileSync(repoFile(relative), "utf8"));
const exists = relative => fs.existsSync(repoFile(relative));
const catalog = readJson("data/catalog.json");
// A draft may still lack content files; a published module needs all of them.
const hasContent = (modul, name, lang) => !modul.draft || exists(contentPath(modul, name, lang));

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
      else assert.ok(entry.typ in ENGINES, `${modul.id}: ${entry.typ}`);
      if (entry.slot) assert.ok(SLOTS.includes(entry.slot), `${modul.id}: ${entry.slot}`);
    }
  }
});

test("every content file of a published module exists, and every existing one parses, in each of the module's languages", () => {
  for (const modul of catalog.module) {
    assert.ok(modul.sprachen.every(lang => catalog.sprachen.includes(lang)), modul.id);
    for (const name of contentNames(modul)) {
      for (const lang of modul.sprachen) {
        if (hasContent(modul, name, lang)) readJson(contentPath(modul, name, lang));
      }
    }
  }
  for (const lang of catalog.start.sprachen) readJson(`data/content/start/tipps.${lang}.json`);
});

test("every flashcard without its own accent names a rule card section of its module", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("lernkarten"))) {
    for (const lang of modul.sprachen.filter(lang => hasContent(modul, "regelkarten", lang) && hasContent(modul, "lernkarten", lang))) {
      const sectionIds = readJson(contentPath(modul, "regelkarten", lang)).sections.map(section => section.id);
      for (const card of readJson(contentPath(modul, "lernkarten", lang)).cards) {
        assert.ok(card.accent || sectionIds.includes(card.section), `${modul.id}: ${card.front}`);
      }
    }
  }
});

test("every game file names playable or announced games and has the content its games need", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("spiele"))) {
    for (const lang of modul.sprachen.filter(lang => hasContent(modul, "spiele", lang))) {
      const { spiele, arten, versuche, sortierband } = readJson(contentPath(modul, "spiele", lang));
      const ids = spiele.map(spiel => spiel.id);
      assert.equal(new Set(ids).size, ids.length, `${modul.id}: game IDs are unique`);
      for (const spiel of spiele) {
        assert.ok(spiel.soon || Object.hasOwn(GAMES, spiel.id), `${modul.id}: no game ${spiel.id}, mark it "soon"`);
        for (const key of ["titel", "icon", "accent"]) assert.ok(spiel[key], `${modul.id}: ${spiel.id}.${key}`);
      }
      // Wort-Spiele: mindestens zwei Wortarten mit Wörtern (Spiele brauchen Störwörter)
      if (ids.some(id => WORD_GAMES.includes(id))) {
        assert.ok(Object.keys(arten ?? {}).length >= 2, `${modul.id}: games need at least two word classes`);
        for (const [key, art] of Object.entries(arten)) {
          for (const field of ["label", "hint", "accent"]) assert.ok(art[field], `${modul.id}: ${key}.${field}`);
          assert.ok(art.words.length > 0, `${modul.id}: ${key} has words`);
        }
      }
      // Forscher-Labor: jeder Versuch hat eine Zeichnung, Texte und mindestens zwei Antworten
      if (ids.includes("forscherlabor")) {
        assert.ok(versuche?.length > 0, `${modul.id}: forscherlabor needs versuche`);
        for (const versuch of versuche) {
          assert.ok(VERSUCH_IDS.includes(versuch.id), `${modul.id}: no drawing for experiment ${versuch.id}`);
          for (const field of ["name", "frage", "warum"]) assert.ok(versuch[field], `${modul.id}: ${versuch.id}.${field}`);
          assert.ok(versuch.antworten.length >= 2, `${modul.id}: ${versuch.id} needs answers`);
        }
      }
      // Sortierband: jedes Thema hat mindestens zwei Kisten mit Farbe und Dingen (Name und Bild)
      if (ids.includes("sortierband")) {
        assert.ok(sortierband?.length > 0, `${modul.id}: sortierband needs topics`);
        for (const thema of sortierband) {
          assert.ok(thema.name && thema.kisten?.length >= 2, `${modul.id}: topic ${thema.name} needs at least two boxes`);
          for (const kiste of thema.kisten) {
            assert.ok(kiste.name && kiste.farbe && kiste.dinge?.length > 0, `${modul.id}: ${thema.name}/${kiste.name}`);
            for (const ding of kiste.dinge) assert.ok(ding.name && ding.icon, `${modul.id}: ${thema.name}/${kiste.name} item`);
          }
        }
      }
    }
  }
});

test("every icon and explanation named in the catalog exists, with texts in each module language", () => {
  for (const entry of [...catalog.faecher, ...catalog.module]) assert.ok(exists(entry.icon), entry.icon);
  for (const modul of catalog.module) {
    for (const name of modul.explain) {
      assert.ok(exists(`js/explain/${name}.js`), name);
      for (const lang of modul.sprachen) readJson(`data/explain/${name}.${lang}.json`);
    }
  }
});

function shapeOf(value) {
  if (Array.isArray(value)) return value.map(shapeOf);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map(key => [key, shapeOf(value[key])]));
  return typeof value;
}

function translatedFiles(dir) {
  return fs.readdirSync(repoFile(dir), { recursive: true })
    .filter(file => file.endsWith(`.${catalog.standardSprache}.json`))
    .map(file => path.join(dir, file));
}

test("every translation has exactly the structure of its default-language file", () => {
  for (const file of [...translatedFiles("data/content"), ...translatedFiles("data/explain"), ...translatedFiles("data/chemie")]) {
    const expected = shapeOf(readJson(file));
    for (const lang of catalog.sprachen.filter(lang => lang !== catalog.standardSprache)) {
      const translation = file.replace(`.${catalog.standardSprache}.json`, `.${lang}.json`);
      if (exists(translation)) assert.deepEqual(shapeOf(readJson(translation)), expected, translation);
    }
  }
});

test("element names exist in every language for every element and category", () => {
  for (const lang of catalog.sprachen) {
    const names = readJson(`data/chemie/elemente.${lang}.json`);
    assert.deepEqual(Object.keys(names.elements).sort(), ELEMENTS.map(element => element.sym).sort(), lang);
    assert.deepEqual(Object.keys(names.categories).sort(), [...CATEGORY_KEYS].sort(), lang);
  }
});

test("every localized catalog text has the default language", () => {
  const texts = [
    ...catalog.faecher.flatMap(fach => [fach.titel, fach.text]),
    ...catalog.module.flatMap(modul => [modul.titel, modul.text, modul.seitentitel].filter(Boolean))
  ];
  for (const text of texts) assert.ok(text[catalog.standardSprache], JSON.stringify(text));
});

test("every mascot type has a greeting in every UI language", () => {
  for (const lang of catalog.sprachen) {
    const strings = readJson(`data/i18n/${lang}.json`);
    for (const typ of MASCOT_TYPES) assert.ok(`mascot.greeting.${typ}` in strings, `${lang}: ${typ}`);
  }
});

test("every catalog language has formula macros", () => {
  for (const lang of catalog.sprachen) assert.ok(lang in LANGUAGE_MACROS, lang);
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
      assert.ok(MASCOT_TYPES.includes(profile.maskottchen.typ), file);
      assert.ok(profile.maskottchen.name, file);
    }
  }
});

function placeholdersOf(strings) {
  return Object.fromEntries(Object.entries(strings).map(([key, text]) =>
    [key, [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()]));
}

function textFiles(lang) {
  return [
    `data/i18n/${lang}.json`,
    ...catalog.module.filter(modul => contentNames(modul).includes("texte")).map(modul => contentPath(modul, "texte", lang)),
    ...catalog.module.flatMap(modul => modul.explain).map(name => `data/explain/${name}.${lang}.json`)
  ];
}

function stringsOf(file) {
  const json = readJson(file);
  return file.startsWith("data/explain/") ? json.labels : json;
}

test("UI texts, page texts and explanation labels use the same placeholders in every language", () => {
  const defaults = textFiles(catalog.standardSprache);
  for (const lang of catalog.sprachen) {
    textFiles(lang).forEach((file, i) => assert.deepEqual(placeholdersOf(stringsOf(file)), placeholdersOf(stringsOf(defaults[i])), file));
  }
});

function usedKeys(source, pattern) {
  return [...source.matchAll(pattern)].map(match => match[1]);
}

test("every text key used in code and markup exists in its text file", () => {
  const shared = readJson(`data/i18n/${catalog.standardSprache}.json`);
  for (const file of fs.readdirSync(repoFile("js"), { recursive: true }).filter(name => name.endsWith(".js") && !name.startsWith("explain"))) {
    const source = fs.readFileSync(repoFile(path.join("js", file)), "utf8");
    for (const key of usedKeys(source, /\bt\("([\w.]+)"[,)]/g)) assert.ok(key in shared, `${file}: ${key}`);
  }
  for (const modul of catalog.module) {
    for (const name of modul.explain) {
      const labels = readJson(`data/explain/${name}.${catalog.standardSprache}.json`).labels;
      const source = fs.readFileSync(repoFile(`js/explain/${name}.js`), "utf8");
      for (const key of usedKeys(source, /D\.t\("([\w.]+)"[,)]/g)) assert.ok(key in labels, `${name}: ${key}`);
    }
    const custom = modul.typen.find(entry => entry.typ === CUSTOM_TYP);
    if (!custom) continue;
    const pageTexts = { ...shared, ...readJson(contentPath(modul, "texte", catalog.standardSprache)) };
    const markup = fs.readFileSync(repoFile(custom.href), "utf8");
    const script = fs.readFileSync(repoFile(`js/${modul.fach}/${modul.thema}.js`), "utf8");
    const keys = [
      ...usedKeys(markup, /data-t(?:-html)?="([\w.]+)"/g),
      ...usedKeys(markup, /data-t-attr="([^"]+)"/g).flatMap(pairs => pairs.split(";").map(pair => pair.split(":")[1])),
      ...usedKeys(script, /\btexts\("([\w.]+)"[,)]/g)
    ];
    for (const key of keys) assert.ok(key in pageTexts, `${modul.id}: ${key}`);
  }
});

test("every custom module provides page texts", () => {
  for (const modul of catalog.module.filter(candidate => candidate.typen.some(entry => entry.typ === CUSTOM_TYP))) {
    assert.ok(contentNames(modul).includes("texte"), modul.id);
  }
});

// SVG-Bilder: ein Bild für alle Sprachen (js/core/bilder.js). Texte über data-t, Wörter in data/bilder/<sprache>.json.
const decodeXml = text => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const svgFiles = () => fs.readdirSync(repoFile("assets/bilder"), { recursive: true }).filter(name => name.endsWith(".svg"));

test("every text in an SVG picture has a key whose German text matches, and every language has all picture keys", () => {
  const standard = readJson(`data/bilder/${catalog.standardSprache}.json`);
  const used = new Set();
  for (const file of svgFiles()) {
    const source = fs.readFileSync(repoFile(path.join("assets/bilder", file)), "utf8");
    for (const [, attrs, text] of source.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)) {
      const key = attrs.match(/data-t="([^"]+)"/)?.[1];
      assert.ok(key, `${file}: text without data-t: ${text}`);
      assert.equal(standard[key], decodeXml(text), `${file}: ${key}`);
      used.add(key);
    }
    assert.doesNotMatch(source, /<(tspan|script)\b/, `${file}: no tspan or script (translation replaces the whole text)`);
  }
  assert.deepEqual(Object.keys(standard).filter(key => !used.has(key)), [], "unused picture keys");
  for (const lang of catalog.sprachen) {
    const strings = readJson(`data/bilder/${lang}.json`);
    assert.deepEqual(Object.keys(strings).sort(), Object.keys(standard).sort(), lang);
    for (const [key, text] of Object.entries(strings)) assert.ok(text.trim(), `${lang}: ${key} is empty`);
  }
});

test("every picture named in content exists, one file for all languages", () => {
  for (const modul of catalog.module) {
    for (const lang of modul.sprachen) {
      for (const name of contentNames(modul).filter(candidate => hasContent(modul, candidate, lang) && exists(contentPath(modul, candidate, lang)))) {
        const source = fs.readFileSync(repoFile(contentPath(modul, name, lang)), "utf8");
        for (const [, src] of source.matchAll(/"(?:bild|src)": "(assets\/bilder\/[^"]+)"/g)) {
          assert.ok(exists(src), `${modul.id} ${name}.${lang}: ${src}`);
          assert.doesNotMatch(src, /\.[a-z]{2}\.svg$/, `${modul.id}: ${src} (no per-language copies)`);
        }
      }
    }
  }
});

test("every rule card shows only picture, rule sentence and examples – no typical mistakes (those belong in the quiz)", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("regelkarten"))) {
    for (const lang of modul.sprachen.filter(lang => hasContent(modul, "regelkarten", lang) && exists(contentPath(modul, "regelkarten", lang)))) {
      for (const section of readJson(contentPath(modul, "regelkarten", lang)).sections) {
        for (const rule of section.rules) assert.ok(!("mistake" in rule || "mistakes" in rule), `${modul.id} ${lang}: ${rule.label}`);
      }
    }
  }
});
