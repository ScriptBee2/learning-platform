import { register } from "../engine/explainer.js";
// Rechenreihenfolge mit eingefärbten Zahlen: jede Stufe hat eine Farbe (Klammer, Potenz, Punkt, Strich). Was eine
// Zeile gerade rechnet, und ihr Ergebnis, trägt die Farbe dieser Stufe. Jede Zeile rechnet nur eine Stufe.
// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270).
const PC = {
  cx: 300, mitte: 170,
  zeile: { abstand: 62, abstandLang: 50 },
  // Treppe: vier Stufen nebeneinander, jede tiefer
  treppe: { x0: 30, dx: 138, breite: 130, y0: 60, dy: 55, boden: 300, beschriftung: 34, quer: false }
};
const HANDY = {
  viewBox: "0 0 260 270",
  cx: 130, mitte: 135,
  zeile: { abstand: 46, abstandLang: 40 },
  // Treppe quer: vier Balken untereinander, jeder weiter rechts, Beschriftung im Balken
  treppe: { x0: 10, dx: 30, breite: 150, y0: 30, dy: 56, hoehe: 46, quer: true }
};
let M = PC;   // aktuelles Maßblatt, gesetzt von szenen()

const STUFE = { k: "st-k", p: "st-p", m: "st-m", s: "st-s" };

// Rechenzeile aus Stücken: ["= 3 + ", ["m", "4 · 2"]] – farbige Stücke als tspan mit der Klasse ihrer Stufe.
// Ein führendes "= " wird abgetrennt: das Gleichheitszeichen steht rechtsbündig in einer eigenen Spalte,
// der Term linksbündig daneben. So stehen alle Gleichheitszeichen und alle Terme untereinander.
function zeile(D, g, y, stuecke, lang) {
  const node = D.el("g", { opacity: 0 }, g);
  const klasse = "rechnung" + (lang ? " rechnung--lang" : "");
  const teile = stuecke.slice();
  if (typeof teile[0] === "string" && teile[0].startsWith("= ")) {
    D.txt("=", { x: 0, y, class: klasse + " rechnung--gleich" }, node);
    teile[0] = teile[0].slice(2);
  }
  const term = D.txt("", { x: 0, y, class: klasse + " rechnung--term" }, node);
  for (const stueck of teile) {
    if (typeof stueck === "string") D.el("tspan", {}, term).textContent = stueck;
    else D.el("tspan", { class: STUFE[stueck[0]] }, term).textContent = stueck[1];
  }
  return node;
}

// Zeilen untereinander, eine nach der anderen. Der ganze Block steht mittig auf der Bühne:
// alle Zeilen werden unsichtbar angelegt und vermessen, dann wird der Block verschoben.
async function rechnung(D, zeilen, lang) {
  const abstand = lang ? M.zeile.abstandLang : M.zeile.abstand;
  const y0 = M.mitte - abstand * (zeilen.length - 1) / 2;
  const g = D.el("g", {});
  const knoten = zeilen.map((z, i) => zeile(D, g, y0 + i * abstand, z, lang));
  const box = g.getBBox();
  g.setAttribute("transform", "translate(" + (M.cx - box.x - box.width / 2) + " 0)");
  for (const k of knoten) {
    await D.fadeIn(k, 420);
    await D.wait(450);
  }
}

async function scene1(D) {
  await rechnung(D, [["3 + ", ["m", "4 · 2"]], ["= 3", ["s", " + "], ["m", "8"]], ["= ", ["s", "11"]]]);
  D.cheer();
}

async function scene2(D) {
  await rechnung(D, [[["k", "(3 + 4)"], " · 2"], ["= ", ["k", "7"], ["m", " · "], "2"], ["= ", ["m", "14"]]]);
  D.cheer();
}

async function scene3(D) {
  await rechnung(D, [["2 · ", ["p", "3²"]], ["= 2", ["m", " · "], ["p", "9"]], ["= ", ["m", "18"]]]);
  D.cheer();
}

async function scene4(D) {
  await rechnung(D, [
    [["k", "(2 + 1)"], " · 3² − 4"],
    ["= ", ["k", "3"], " · ", ["p", "3²"], " − 4"],
    ["= ", ["k", "3"], ["m", " · "], ["p", "9"], " − 4"],
    ["= ", ["m", "27"], ["s", " − "], "4"],
    ["= ", ["s", "23"]]
  ], true);
  D.cheer();
}

// Merke: die vier Stufen als Treppe, von oben nach unten
async function scene5(D) {
  const T = M.treppe;
  const stufen = [["k", "klammern"], ["p", "potenzen"], ["m", "punkt"], ["s", "strich"]];
  for (let i = 0; i < stufen.length; i++) {
    const [stufe, wort] = stufen[i];
    const g = D.el("g", { opacity: 0 });
    const x = T.x0 + i * T.dx, y = T.y0 + i * T.dy;
    const h = T.quer ? T.hoehe : T.boden - y;
    D.el("rect", { x, y, width: T.breite, height: h, rx: 8, class: "stufe stufe--" + stufe }, g);
    D.txt((i + 1) + ". " + D.t(wort), { x: x + T.breite / 2, y: T.quer ? y + h / 2 : y + T.beschriftung, class: "stufe-name " + STUFE[stufe] }, g);
    await D.fadeIn(g, 380);
    await D.wait(200);
  }
  D.cheer();
}

// dieselben Szenen mit dem Maßblatt der Bühne
function szenen(blatt) {
  return [scene1, scene2, scene3, scene4, scene5].map(scene => ({ run: D => { M = blatt; return scene(D); } }));
}

register("rechenreihenfolge", {
  accent: "blue",
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
