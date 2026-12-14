import { register } from "../engine/explainer.js";
import { bildEinsetzen } from "../core/bilder.js";
import { katexRechnung } from "./katex-rechnung.js";
// Gemeinsames Werkzeug der Bruch-Erklärungen (brueche-*.js): Rechnungen mit eingefärbten Zahlen und
// echten Bruchstrichen, die Gleichheitszeichen untereinander, dazu das Bausteinbild der Lochkarte.
// Die erste Zeile zeigt die Aufgabe, in allen weiteren ist grau, was gerade nicht interessiert.
// Farbig ist in jeder Zeile nur, was gerade wichtig ist: rot = Klammer, grün = Zähler, lila = Nenner,
// blau = Erweitern und Kürzen, gelb = Kehrwert. Lila und blau nie im selben Bruch (zu ähnlich).
// Gesetzt mit KaTeX (katex-rechnung.js). Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270).
// Schriftgrößen stehen im CSS (.expl-rechnung).
const PC = {
  breite: 600, cx: 300, mitte: 170,
  bild: { breite: 560 }
};
const HANDY = {
  viewBox: "0 0 260 270",
  breite: 260, cx: 130, mitte: 135,
  bild: { breite: 250 }
};

// Ein Bruch: Zähler und Nenner als Text oder Liste von Stücken, z. B. br("3", [["p", "4"]])
export const br = (z, n) => ({ z, n });

// Zeilen untereinander mit KaTeX (siehe katex-rechnung.js). Grau ist alles Ungefärbte ab der zweiten Zeile;
// normal: Nummern der Zeilen, die nicht grau werden.
function rechnung(D, M, zeilen, lang, normal = [0]) {
  return katexRechnung(D, { breite: M.breite, hoehe: 2 * M.mitte }, zeilen, { lang, grauAb: i => !normal.includes(i) });
}

// Das Bausteinbild der Lochkarte, mittig auf der Bühne. Eingesetzt wie auf der Lochkarte (nicht als <image>),
// damit die Rechenzeichen im Bild übersetzt werden.
async function bild(D, M, name) {
  const fo = D.el("foreignObject", { x: 0, y: 0, width: M.breite, height: 2 * M.mitte, opacity: 0 });
  const huelle = document.createElement("div");
  huelle.className = "expl-bild";
  huelle.style.width = M.bild.breite + "px";
  const rahmen = document.createElement("div");
  rahmen.className = "expl-bild__rahmen";
  rahmen.append(huelle);
  fo.append(rahmen);
  await bildEinsetzen(huelle, "assets/bilder/mathe/" + name + ".svg");
  await D.fadeIn(fo, 500);
}

// Eine Bruch-Erklärung anmelden. Jede Szene bekommt R: rechnung(zeilen, lang, normal), bild(name), cheer()
export function bruchErklaerung(id, szenen, ausschnitte) {
  const lauf = M => szenen.map(szene => ({
    run: D => szene({
      rechnung: (zeilen, lang, normal) => rechnung(D, M, zeilen, lang, normal),
      bild: name => bild(D, M, name),
      cheer: () => D.cheer()
    })
  }));
  register(id, { accent: "green", ausschnitte, scenes: lauf(PC), handy: { viewBox: HANDY.viewBox, scenes: lauf(HANDY) } });
}
