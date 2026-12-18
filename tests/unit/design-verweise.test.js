// Die Design-Richtlinien sind geteilt: der Kern DESIGN.md und eine Datei je Baustein in design/.
// Verweise zwischen ihnen sind Markdown-Links; jeder muss auf eine Datei und, wenn er einen Anker hat, auf eine Überschrift zeigen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const wurzel = new URL("../../", import.meta.url);
const lies = pfad => readFileSync(new URL(pfad, wurzel), "utf8");
const bausteine = readdirSync(new URL("design", wurzel)).filter(n => n.endsWith(".md")).sort().map(n => "design/" + n);
const alle = ["DESIGN.md", ...bausteine];

// Anker wie auf GitHub: klein, Satzzeichen weg, Leerzeichen zu „-“; gleiche Überschriften bekommen -1, -2 …
function anker(md) {
  const ohneCode = md.replace(/^```[\s\S]*?^```/gm, "");
  const gesehen = new Map();
  return new Set([...ohneCode.matchAll(/^#{1,6} (.+)$/gm)].map(([, titel]) => {
    const basis = titel.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
    const n = gesehen.get(basis) ?? 0;
    gesehen.set(basis, n + 1);
    return n ? `${basis}-${n}` : basis;
  }));
}

function ziel(von, link) {
  const [pfad, frag] = link.split("#");
  const datei = pfad ? new URL(pfad, new URL(von, wurzel)).pathname.slice(wurzel.pathname.length) : von;
  return { datei, frag };
}

test("every link between the design files points to an existing file and heading", () => {
  const kaputt = [];
  for (const von of alle) {
    const md = lies(von).replace(/^```[\s\S]*?^```/gm, "");
    for (const [, link] of md.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/.test(link)) continue;
      const { datei, frag } = ziel(von, link);
      if (!datei.endsWith(".md")) continue;
      if (!existsSync(new URL(datei, wurzel))) { kaputt.push(`${von}: ${link} (Datei fehlt)`); continue; }
      if (frag && !anker(lies(datei)).has(decodeURIComponent(frag))) kaputt.push(`${von}: ${link} (Überschrift fehlt)`);
    }
  }
  assert.deepEqual(kaputt, [], "kaputte Verweise:\n" + kaputt.join("\n"));
});

test("design files refer to each other by link, not by section number", () => {
  const nummern = alle.flatMap(f => [...lies(f).matchAll(/Abschnitte? \d+/g)].map(([t]) => `${f}: ${t}`));
  assert.deepEqual(nummern, [], "Verweise mit Nummer: " + nummern.join(", "));
});

test("the core's reading table names every design file, and only existing ones", () => {
  const tabelle = lies("DESIGN.md").split("## Was lesen?")[1]?.split("\n## ")[0] ?? "";
  const genannt = new Set([...tabelle.matchAll(/`(design\/[\w-]+\.md)`/g)].map(([, f]) => f));
  assert.deepEqual([...genannt].filter(f => !bausteine.includes(f)), [], "Tabelle „Was lesen?“ nennt Dateien, die es nicht gibt");
  assert.deepEqual(bausteine.filter(f => !genannt.has(f)), [], "Tabelle „Was lesen?“ fehlt eine Datei");
});

test("every design file starts with a title and a link back to the core", () => {
  const ohne = bausteine.filter(f => !/^# .+\n\n.*\]\(\.\.\/DESIGN\.md\)/.test(lies(f)));
  assert.deepEqual(ohne, [], "ohne Titel oder Verweis auf den Kern: " + ohne.join(", "));
});

test("every design file says where its contents come from (line „Inhalte“)", () => {
  const ohne = bausteine.filter(f => !/^\*\*Inhalte:\*\* \S/m.test(lies(f).split("\n## ")[0]));
  assert.deepEqual(ohne, [], "ohne Zeile „Inhalte“ im Kopf: " + ohne.join(", "));
});
