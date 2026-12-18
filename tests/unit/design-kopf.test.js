// Der YAML-Kopf in DESIGN.md (Design-Werte für Werkzeuge) muss zu den CSS-Variablen passen: die CSS ist die Quelle,
// der Kopf eine Abschrift. Wer in css/theme.css oder css/base.css etwas ändert, zieht den Kopf im selben Commit nach.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const datei = pfad => readFileSync(new URL("../../" + pfad, import.meta.url), "utf8");

// Variablen im :root-Block einer CSS-Datei → { name: wert }
function rootVariablen(css) {
  const start = css.indexOf(":root {");
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map(([, name, wert]) => [name, wert.trim()]));
}

// Der Kopf hat nur zwei Ebenen unter den Gruppen (Gruppe → Schlüssel → Eigenschaft) und Werte in "…"
function kopf(md) {
  assert.ok(md.startsWith("---\n"), "DESIGN.md beginnt nicht mit einem YAML-Kopf (---)");
  const zeilen = md.slice(4, md.indexOf("\n---\n", 4)).split("\n");
  const daten = {};
  let gruppe, schluessel;
  for (const zeile of zeilen) {
    if (!zeile.trim() || zeile.trimStart().startsWith("#")) continue;
    const [, einzug, name, rest] = /^( *)([\w-]+):\s*(.*)$/.exec(zeile) ?? [];
    assert.ok(name, "Zeile im Kopf nicht lesbar: " + zeile);
    const wert = rest.replace(/^"(.*)"$/, "$1");
    if (einzug.length === 0) { gruppe = name; daten[gruppe] = rest ? wert : {}; }
    else if (einzug.length === 2) { schluessel = name; daten[gruppe][name] = rest ? wert : {}; }
    else daten[gruppe][schluessel][name] = wert;
  }
  return daten;
}

const theme = rootVariablen(datei("css/theme.css"));
const base = rootVariablen(datei("css/base.css"));
const design = kopf(datei("DESIGN.md"));
const istFarbwert = wert => /^(#[0-9a-fA-F]{3,8}|rgba?\([^()]*\))$/.test(wert);
const ohneAnfuehrung = wert => wert.replace(/["']/g, "");

// Beide Richtungen: jeder Wert im Kopf steht so in der CSS, und jede Variable der Gruppe steht im Kopf
function gleich(gruppe, erwartet, dateiName) {
  assert.deepEqual(Object.keys(design[gruppe] ?? {}).sort(), Object.keys(erwartet).sort(),
    `DESIGN.md › ${gruppe}: andere Schlüssel als in ${dateiName}`);
  for (const [name, wert] of Object.entries(erwartet))
    assert.equal(design[gruppe][name], wert, `DESIGN.md › ${gruppe}.${name} ≠ --${name} in ${dateiName}`);
}

test("DESIGN.md has a name and a description in its YAML head", () => {
  assert.ok(design.name, "name fehlt");
  assert.ok(design.description, "description fehlt");
});

test("colors in the DESIGN.md head match the literal colors in css/theme.css", () => {
  gleich("colors", Object.fromEntries(Object.entries(theme).filter(([, wert]) => istFarbwert(wert))), "css/theme.css");
});

test("rounded and spacing in the DESIGN.md head match css/base.css", () => {
  const mit = vorsilbe => Object.fromEntries(Object.entries(base).filter(([name]) => name.startsWith(vorsilbe)));
  gleich("rounded", mit("r-"), "css/base.css");
  gleich("spacing", mit("sp-"), "css/base.css");
});

test("typography in the DESIGN.md head matches font and font sizes in css/base.css", () => {
  const groessen = Object.keys(base).filter(name => name.startsWith("fs-"));
  assert.deepEqual(Object.keys(design.typography ?? {}).sort(), groessen.sort(), "DESIGN.md › typography: andere Schlüssel als --fs-* in css/base.css");
  for (const name of groessen) {
    assert.equal(design.typography[name].fontSize, base[name], `DESIGN.md › typography.${name}.fontSize ≠ --${name}`);
    assert.equal(ohneAnfuehrung(design.typography[name].fontFamily), ohneAnfuehrung(base.font), `DESIGN.md › typography.${name}.fontFamily ≠ --font`);
  }
});

// Jede Variable, die der Text von DESIGN.md nennt, muss es im Code geben (in CSS gesetzt oder aus JS gesetzt).
// Gezählt werden Namen in `…` oder var(…); Namen mit „…“ (z. B. `--c-…-text`) stehen für eine Gruppe und werden nicht geprüft.
import { readdirSync } from "node:fs";

function dateien(ordner, endungen) {
  const raus = [];
  for (const eintrag of readdirSync(new URL("../../" + ordner, import.meta.url), { withFileTypes: true })) {
    const pfad = `${ordner}/${eintrag.name}`;
    if (eintrag.isDirectory()) { if (eintrag.name !== "katex" && eintrag.name !== "dev") raus.push(...dateien(pfad, endungen)); }
    else if (endungen.some(e => eintrag.name.endsWith(e))) raus.push(pfad);
  }
  return raus;
}

// Variablen-Tabellen der Bausteine (| `.klasse` oder `:root` | `--variable` | …) legen Sollwerte fest; ihre Variablen
// gelten als bekannt. Alle anderen Variablen, die der Text nennt, muss es im Code geben.
function tabellenVariablen(text) {
  return new Set([...text.matchAll(/^\|\s*`[.:][^`]*`\s*\|\s*`--([a-z][a-z0-9-]*)`/gm)].map(([, name]) => name));
}

// Die Design-Richtlinien: der Kern DESIGN.md und die Baustein-Dateien in design/
const designText = () => [datei("DESIGN.md").replace(/^---\n[\s\S]*?\n---\n/, ""),
  ...readdirSync(new URL("../../design", import.meta.url)).filter(n => n.endsWith(".md")).sort().map(n => datei("design/" + n))].join("\n");

test("every CSS variable named in the design guidelines exists in the code or in a variable table", () => {
  const text = designText();
  const genannt = new Set([...text.matchAll(/(?<=[`(])--([a-z][a-z0-9-]*[a-z0-9])(?![a-z0-9-]*…)/g)].map(([, name]) => name));
  const code = ["css", "lib", "spiele", "js"].flatMap(o => dateien(o, [".css", ".js", ".html"])).map(datei).join("\n");
  const gesetzt = new Set([...code.matchAll(/--([a-z][a-z0-9-]*)\s*["']?\s*[:,]/g)].map(([, name]) => name));
  const tabelle = tabellenVariablen(text);
  // Namen aus der Spalte „Variable“ der Abstandstabellen (rand-…, abstand-…, einrueckung-…, platz-…) gelten ebenfalls als bekannt
  for (const [, zelle] of text.matchAll(/^\|[^|\n]*\|([^|\n]*)\|/gm)) for (const [name] of zelle.matchAll(/\b(?:rand|abstand|einrueckung|platz)-[a-z0-9-]*[a-z0-9]/g)) tabelle.add(name);
  const fehlt = [...genannt].filter(name => !gesetzt.has(name) && !tabelle.has(name) && !/^(sp|r|fs|z|c|st|ico|shadow|wood|karo)-?$/.test(name));
  assert.deepEqual(fehlt, [], `Die Design-Dateien nennen Variablen, die es weder im Code noch in einer Variablen-Tabelle gibt: ${fehlt.map(n => "--" + n).join(", ")}`);
});

test("every variable of a design variable table is defined only once", () => {
  const text = designText();
  const zeilen = [...text.matchAll(/^\|\s*`([.:][^`]*)`\s*\|\s*`--([a-z][a-z0-9-]*)`/gm)].map(([, klasse, name]) => klasse + " " + name);
  const doppelt = zeilen.filter((z, i) => zeilen.indexOf(z) !== i);
  assert.deepEqual(doppelt, [], "doppelt in den Variablen-Tabellen: " + doppelt.join(", "));
});

