import { register } from "../engine/explainer.js";
import { bildEinsetzen } from "../core/bilder.js";
// Gemeinsames Werkzeug der Bruch-Erklärungen (brueche-*.js): Rechnungen mit eingefärbten Zahlen und
// echten Bruchstrichen, die Gleichheitszeichen untereinander, dazu das Bausteinbild der Lochkarte.
// Die erste Zeile zeigt die Aufgabe, in allen weiteren ist grau, was gerade nicht interessiert.
// Farbig ist in jeder Zeile nur, was gerade wichtig ist: rot = Klammer, grün = Zähler, lila = Nenner,
// blau = Erweitern und Kürzen, gelb = Kehrwert. Lila und blau nie im selben Bruch (zu ähnlich).
// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270). Schriftgrößen stehen im CSS (.rechnung, .bruch).
const PC = {
  breite: 600, cx: 300, mitte: 170,
  zeile: { abstand: 92, abstandLang: 78, rand: 70 },   // rand: Platz oben und unten zusammen, wenn viele Zeilen
  bruch: { dz: 21, dzLang: 17, rand: 8, luecke: 10 },   // Zähler/Nenner über/unter dem Strich, Strich länger als die Zahl, Abstand am =
  bild: { breite: 560 }
};
const HANDY = {
  viewBox: "0 0 260 270",
  breite: 260, cx: 130, mitte: 135,
  zeile: { abstand: 64, abstandLang: 60, rand: 50 },
  bruch: { dz: 15, dzLang: 13, rand: 5, luecke: 7 },
  bild: { breite: 250 }
};

const STUFE = { k: "st-k", p: "st-p", m: "st-m", s: "st-s", y: "st-y", d: "st-d" };   // d: dunkel, wichtig aber ohne Farbe

// Ein Bruch: Zähler und Nenner als Text oder Liste von Stücken, z. B. br("3", [["p", "4"]])
export const br = (z, n) => ({ z, n });

// Ein Stück Text, farbige Teile als tspan: "3 + " oder [["m", " · 2"], "4"]
function text(D, parent, attrs, teile) {
  const node = D.txt("", attrs, parent);
  for (const teil of typeof teile === "string" ? [teile] : teile) {
    if (typeof teil === "string") D.el("tspan", {}, node).textContent = teil;
    else D.el("tspan", { class: STUFE[teil[0]] }, node).textContent = teil[1];
  }
  return node;
}

// Stücke nebeneinander ab x: Text, farbiges Stück ["m", " · "] oder Bruch. Gibt die Breite zurück.
function setze(D, M, parent, x0, y, stuecke, lang, grau) {
  const B = M.bruch, klasse = (lang ? " rechnung--lang" : "") + (grau ? " aus" : "");
  const farbig = teile => typeof teile !== "string" && teile.some(t => typeof t !== "string");
  let x = x0;
  for (const stueck of stuecke) {
    if (stueck && stueck.z) {
      const dz = lang ? B.dzLang : B.dz;
      const z = text(D, parent, { x: 0, y: y - dz, class: "bruch" + klasse }, stueck.z);
      const n = text(D, parent, { x: 0, y: y + dz, class: "bruch" + klasse }, stueck.n);
      const breite = Math.max(z.getComputedTextLength(), n.getComputedTextLength()) + 2 * B.rand;
      z.setAttribute("x", x + breite / 2);
      n.setAttribute("x", x + breite / 2);
      D.el("line", { x1: x, x2: x + breite, y1: y, y2: y, class: "bruchstrich" + (grau && !farbig(stueck.z) && !farbig(stueck.n) ? " aus" : "") }, parent);
      x += breite;
    } else {
      const t = text(D, parent, { x, y, class: "rechnung rechnung--term" + klasse }, typeof stueck === "string" ? stueck : [stueck]);
      x += t.getComputedTextLength();
    }
  }
  return x - x0;
}

// Eine Zeile. Das erste "=" steht mittig auf x = 0, links und rechts davon gleich viel Luft.
// Ein führendes "= " heißt: Die Zeile setzt die Rechnung fort. Eine Zeile ohne "=" beginnt dort,
// wo die Terme der anderen Zeilen beginnen, damit alles untereinander steht.
function zeile(D, M, g, y, stuecke, lang, grau) {
  const node = D.el("g", { opacity: 0 }, g);
  const teile = stuecke.slice();
  if (typeof teile[0] === "string" && teile[0].startsWith("= ")) teile.splice(0, 1, "=", teile[0].slice(2));
  const i = teile.indexOf("=");
  const gleich = D.txt("=", { x: 0, y, class: "rechnung" + (lang ? " rechnung--lang" : "") }, node);
  const halb = gleich.getComputedTextLength() / 2 + M.bruch.luecke;
  if (i < 0) {
    gleich.remove();
    setze(D, M, node, halb, y, teile, lang, grau);
    return node;
  }
  const links = D.el("g", {}, node);
  const breite = setze(D, M, links, 0, y, teile.slice(0, i), lang, grau);
  links.setAttribute("transform", "translate(" + (-halb - breite) + " 0)");
  setze(D, M, node, halb, y, teile.slice(i + 1).filter(t => t !== ""), lang, grau);
  return node;
}

// Zeilen untereinander, eine nach der anderen. Der ganze Block steht mittig auf der Bühne;
// bei vielen Zeilen rücken sie zusammen, damit alles auf die Bühne passt.
// Grau ist alles Ungefärbte ab der zweiten Zeile; normal: Nummern der Zeilen, die nicht grau werden.
async function rechnung(D, M, zeilen, lang, normal = [0]) {
  const abstand = Math.min(lang ? M.zeile.abstandLang : M.zeile.abstand, (2 * M.mitte - M.zeile.rand) / Math.max(1, zeilen.length - 1));
  const y0 = M.mitte - abstand * (zeilen.length - 1) / 2;
  const g = D.el("g", {});
  const knoten = zeilen.map((z, i) => zeile(D, M, g, y0 + i * abstand, z, lang, !normal.includes(i)));
  const box = g.getBBox();
  g.setAttribute("transform", "translate(" + (M.cx - box.x - box.width / 2) + " 0)");
  for (const k of knoten) {
    await D.fadeIn(k, 420);
    await D.wait(450);
  }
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
export function bruchErklaerung(id, szenen) {
  const lauf = M => szenen.map(szene => ({
    run: D => szene({
      rechnung: (zeilen, lang, normal) => rechnung(D, M, zeilen, lang, normal),
      bild: name => bild(D, M, name),
      cheer: () => D.cheer()
    })
  }));
  register(id, { accent: "green", scenes: lauf(PC), handy: { viewBox: HANDY.viewBox, scenes: lauf(HANDY) } });
}
