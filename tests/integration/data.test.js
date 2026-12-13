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
import { createTranslator, resolveTexts, I18N_MARKE } from "../../js/core/i18n.js";
import { MASCOT_TYPES } from "../../js/core/mascot.js";

const SLOTS = ["main", "aside"];

const repoFile = relative => path.join(REPO_ROOT, relative);
const readJson = relative => JSON.parse(fs.readFileSync(repoFile(relative), "utf8"));
const exists = relative => fs.existsSync(repoFile(relative));
const catalog = readJson("data/catalog.json");
// A draft may still lack content files; a published module needs all of them.
const hasContent = (modul, name) => !modul.draft || exists(contentPath(modul, name));

// Alle Texte stehen zentral in i18n/<sprache>.json; Datendateien sind sprachneutral („i18n:<schlüssel>“)
const STRINGS = Object.fromEntries(catalog.sprachen.map(lang => [lang, readJson(`i18n/${lang}.json`)]));
const DEFAULTS = STRINGS[catalog.standardSprache];
const translator = lang => createTranslator(STRINGS[lang], DEFAULTS);
const resolved = (relative, lang = catalog.standardSprache) => resolveTexts(readJson(relative), translator(lang));
// Inhaltsschlüssel beginnen mit dem Fach (oder „start.tipps“), alles andere ist Oberfläche
const FAECHER = catalog.faecher.map(fach => fach.id);
const isContentKey = key => FAECHER.includes(key.split(".")[0]) || key.startsWith("start.tipps.");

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

test("every content file of a published module exists and parses, one file for all languages", () => {
  for (const modul of catalog.module) {
    assert.ok(modul.sprachen.every(lang => catalog.sprachen.includes(lang)), modul.id);
    for (const name of contentNames(modul)) {
      if (hasContent(modul, name)) readJson(contentPath(modul, name));
    }
  }
  readJson("data/content/start/tipps.json");
});

test("every flashcard without its own accent names a rule card section of its module", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("lernkarten"))) {
    if (!hasContent(modul, "regelkarten") || !hasContent(modul, "lernkarten")) continue;
    const sectionIds = readJson(contentPath(modul, "regelkarten")).sections.map(section => section.id);
    for (const card of resolved(contentPath(modul, "lernkarten")).cards) {
      assert.ok(card.accent || sectionIds.includes(card.section), `${modul.id}: ${card.front}`);
    }
  }
});

test("every game file names playable or announced games and has the content its games need", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("spiele"))) {
    for (const lang of modul.sprachen.filter(() => hasContent(modul, "spiele"))) {
      const { spiele, arten, versuche, sortierband } = resolved(contentPath(modul, "spiele"), lang);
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

test("every icon and explanation named in the catalog exists, and its texts resolve in each module language", () => {
  for (const entry of [...catalog.faecher, ...catalog.module]) assert.ok(exists(entry.icon), entry.icon);
  for (const modul of catalog.module) {
    for (const name of modul.explain) {
      assert.ok(exists(`js/explain/${name}.js`), name);
      for (const lang of modul.sprachen) resolved(`data/explain/${name}.json`, lang);
    }
  }
});

const dataFiles = () => fs.readdirSync(repoFile("data"), { recursive: true }).filter(name => name.endsWith(".json")).map(name => path.join("data", name));

test("there are no per-language copies: every data file serves all languages, texts live only in i18n/", () => {
  const languages = catalog.sprachen.join("|");
  for (const file of dataFiles()) assert.doesNotMatch(file, new RegExp(`\\.(${languages})\\.json$`), `${file}: texts belong in i18n/<sprache>.json`);
  for (const dir of ["data/i18n", "data/bilder"]) assert.ok(!exists(dir), `${dir} is replaced by i18n/`);
  assert.deepEqual(fs.readdirSync(repoFile("i18n")).sort(), catalog.sprachen.map(lang => `${lang}.json`).sort());
});

// Schlüssel, die Datendateien benutzen: „i18n:<schlüssel>“ als Wert und \htmlData{i18n=<schlüssel>}{} in Formeln
function dataKeys(value, keys = new Set()) {
  if (Array.isArray(value)) value.forEach(item => dataKeys(item, keys));
  else if (value && typeof value === "object") Object.values(value).forEach(item => dataKeys(item, keys));
  else if (typeof value === "string") {
    if (value.startsWith(I18N_MARKE)) keys.add(value.slice(I18N_MARKE.length));
    for (const [, key] of value.matchAll(/\\htmlData\{i18n=([^}]+)\}\{\}/g)) keys.add(key);
  }
  return keys;
}

test("every text key named in a data file exists in the default language", () => {
  for (const file of dataFiles()) {
    for (const key of dataKeys(readJson(file))) assert.ok(key in DEFAULTS, `${file}: ${key}`);
    assert.doesNotMatch(fs.readFileSync(repoFile(file), "utf8"), /\\htmlData\{(?!i18n=)/, `${file}: \\htmlData only for i18n keys`);
  }
});

test("every key of another language exists in the default language, and no content key is left unused", () => {
  for (const lang of catalog.sprachen) {
    for (const key of Object.keys(STRINGS[lang])) assert.ok(key in DEFAULTS, `${lang}: ${key} is not in ${catalog.standardSprache}.json`);
  }
  const used = new Set([...dataFiles().flatMap(file => [...dataKeys(readJson(file))]), ...svgKeys()]);
  const unused = Object.keys(DEFAULTS).filter(key => isContentKey(key) && !used.has(key) && !key.startsWith("mathe.formel."));
  assert.deepEqual(unused, [], "content keys nobody uses");
});

test("element names exist in every language for every element and category", () => {
  for (const lang of catalog.sprachen) {
    const names = resolved("data/chemie/elemente.json", lang);
    assert.deepEqual(Object.keys(names.elements).sort(), ELEMENTS.map(element => element.sym).sort(), lang);
    assert.deepEqual(Object.keys(names.categories).sort(), [...CATEGORY_KEYS].sort(), lang);
  }
});

test("every catalog text is a text key of the default language", () => {
  const texts = [
    ...catalog.faecher.flatMap(fach => [fach.titel, fach.text]),
    ...catalog.module.flatMap(modul => [modul.titel, modul.text, modul.seitentitel].filter(Boolean))
  ];
  for (const text of texts) assert.ok(text.startsWith(I18N_MARKE) && text.slice(I18N_MARKE.length) in DEFAULTS, JSON.stringify(text));
});

test("every mascot type has a greeting in every UI language", () => {
  for (const lang of catalog.sprachen) {
    for (const typ of MASCOT_TYPES) assert.ok(`mascot.greeting.${typ}` in STRINGS[lang], `${lang}: ${typ}`);
  }
});

test("every catalog language defines its own formula notation (decimal sign, division, kgV and ggT)", () => {
  for (const lang of catalog.sprachen) {
    for (const key of ["komma", "geteilt", "kgv", "ggt"]) assert.ok(`mathe.formel.${key}` in STRINGS[lang], `${lang}: mathe.formel.${key}`);
  }
});

test("every UI language has all interface keys of the default language", () => {
  const expected = Object.keys(DEFAULTS).filter(key => !isContentKey(key)).sort();
  for (const lang of catalog.sprachen) assert.deepEqual(Object.keys(STRINGS[lang]).filter(key => !isContentKey(key)).sort(), expected, lang);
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

function placeholdersOf(text) {
  return [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
}

// Platzhalter {name} haben Oberflächentexte, Seitentexte eigener Seiten und Beschriftungen der Erklärungen
// (andere Inhaltstexte enthalten TeX wie \frac{1}{2}, das sind keine Platzhalter)
const hasPlaceholders = key => !isContentKey(key) || /^\w+\.\w+\.text\./.test(key) || /\.erklaerung\.[^.]+\.beschriftung\./.test(key);

test("UI texts, page texts and explanation labels use the same placeholders in every language", () => {
  for (const lang of catalog.sprachen) {
    for (const [key, text] of Object.entries(STRINGS[lang]).filter(([key]) => hasPlaceholders(key))) {
      assert.deepEqual(placeholdersOf(text), placeholdersOf(DEFAULTS[key]), `${lang}: ${key}`);
    }
  }
});

function usedKeys(source, pattern) {
  return [...source.matchAll(pattern)].map(match => match[1]);
}

test("every text key used in code and markup exists in its text file", () => {
  const shared = DEFAULTS;
  for (const file of fs.readdirSync(repoFile("js"), { recursive: true }).filter(name => name.endsWith(".js") && !name.startsWith("explain"))) {
    const source = fs.readFileSync(repoFile(path.join("js", file)), "utf8");
    for (const key of usedKeys(source, /\bt\("([\w.]+)"[,)]/g)) assert.ok(key in shared, `${file}: ${key}`);
  }
  for (const modul of catalog.module) {
    for (const name of modul.explain) {
      const labels = resolved(`data/explain/${name}.json`).labels;
      const source = fs.readFileSync(repoFile(`js/explain/${name}.js`), "utf8");
      for (const key of usedKeys(source, /D\.t\("([\w.]+)"[,)]/g)) assert.ok(key in labels, `${name}: ${key}`);
    }
    const custom = modul.typen.find(entry => entry.typ === CUSTOM_TYP);
    if (!custom) continue;
    const pageTexts = { ...shared, ...resolved(contentPath(modul, "texte")) };
    const markup = fs.readFileSync(repoFile(custom.href), "utf8");
    const script = fs.readFileSync(repoFile(`js/${modul.fach}/${modul.thema}.js`), "utf8");
    const keys = [
      ...usedKeys(markup, /data-i18n(?:-html)?="([\w.]+)"/g),
      ...usedKeys(markup, /data-i18n-attr="([^"]+)"/g).flatMap(pairs => pairs.split(";").map(pair => pair.split(":")[1])),
      ...usedKeys(script, /\btexts\("([\w.]+)"[,)]/g)
    ];
    for (const key of keys) assert.ok(key in pageTexts, `${modul.id}: ${key}`);
  }
  // Vorlagen und Spiele: Texte über data-i18n, Schlüssel aus i18n/
  const markupFiles = [
    ...fs.readdirSync(repoFile("html/vorlagen")).map(file => path.join("html/vorlagen", file)),
    ...fs.readdirSync(repoFile("spiele"), { recursive: true }).filter(file => file.endsWith(".html")).map(file => path.join("spiele", file))
  ];
  for (const file of markupFiles) {
    const markup = fs.readFileSync(repoFile(file), "utf8");
    for (const key of usedKeys(markup, /data-i18n(?:-html)?="([\w.]+)"/g)) assert.ok(key in shared, `${file}: ${key}`);
  }
});

test("every custom module provides page texts", () => {
  for (const modul of catalog.module.filter(candidate => candidate.typen.some(entry => entry.typ === CUSTOM_TYP))) {
    assert.ok(contentNames(modul).includes("texte"), modul.id);
  }
});

// SVG-Bilder: ein Bild für alle Sprachen (js/core/bilder.js). Jeder Text ist leer und trägt data-i18n; die Wörter
// stehen nur in i18n/<sprache>.json unter <fach>.bild.<bild>.<n>.
const svgFiles = () => fs.readdirSync(repoFile("assets/bilder"), { recursive: true }).filter(name => name.endsWith(".svg"));
function svgKeys() {
  return svgFiles().flatMap(file => [...fs.readFileSync(repoFile(path.join("assets/bilder", file)), "utf8").matchAll(/data-i18n="([^"]+)"/g)].map(match => match[1]));
}

test("every text in an SVG picture is empty and has a key, and every language has all picture keys", () => {
  const used = new Set();
  for (const file of svgFiles()) {
    const source = fs.readFileSync(repoFile(path.join("assets/bilder", file)), "utf8");
    for (const [, attrs, text] of source.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)) {
      const key = attrs.match(/data-i18n="([^"]+)"/)?.[1];
      assert.ok(key, `${file}: text without data-i18n: ${text}`);
      assert.equal(text, "", `${file}: ${key} – the word belongs in i18n/, not in the picture`);
      assert.match(key, /^\w+\.bild\./, `${file}: ${key}`);
      used.add(key);
    }
    assert.doesNotMatch(source, /<(tspan|script)\b/, `${file}: no tspan or script (translation replaces the whole text)`);
  }
  const pictureKeys = Object.keys(DEFAULTS).filter(key => /^\w+\.bild\./.test(key));
  assert.deepEqual(pictureKeys.filter(key => !used.has(key)), [], "unused picture keys");
  for (const lang of catalog.sprachen) {
    for (const key of used) assert.ok(STRINGS[lang][key]?.trim(), `${lang}: ${key} is missing or empty`);
  }
});

test("every picture named in content exists, one file for all languages", () => {
  for (const modul of catalog.module) {
    for (const name of contentNames(modul).filter(candidate => exists(contentPath(modul, candidate)))) {
      const source = fs.readFileSync(repoFile(contentPath(modul, name)), "utf8");
      for (const [, src] of source.matchAll(/"(?:bild|src)": "(assets\/bilder\/[^"]+)"/g)) {
        assert.ok(exists(src), `${modul.id} ${name}: ${src}`);
        assert.doesNotMatch(src, /\.[a-z]{2}\.svg$/, `${modul.id}: ${src} (no per-language copies)`);
      }
    }
  }
});

test("every rule card shows only picture, rule sentence and examples – no typical mistakes (those belong in the quiz)", () => {
  for (const modul of catalog.module.filter(candidate => contentNames(candidate).includes("regelkarten"))) {
    if (!exists(contentPath(modul, "regelkarten"))) continue;
    for (const section of readJson(contentPath(modul, "regelkarten")).sections) {
      for (const rule of section.rules) assert.ok(!("mistake" in rule || "mistakes" in rule), `${modul.id}: ${rule.label}`);
    }
  }
});
