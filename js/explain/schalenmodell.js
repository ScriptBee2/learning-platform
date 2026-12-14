import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";

// Schalenmodell: Die Elektronen warten oben in einer Reihe und wandern Schale für Schale ins Atom.
const NA = { sym: "Na", tone: "rose", z: 11, shells: [2, 8, 1] };
const CL = { sym: "Cl", tone: "green", z: 17, shells: [2, 8, 7] };
// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Das Atom bleibt gleich groß; auf dem Handy rücken die wartenden Elektronen enger zusammen.
const PC = {
  cx: 300, poolY: 30, atomY: 178, gapNa: 24, gapCl: 22, k: 1.5,   // k: Atom vergrößert
  intro: { tile: [255, 40], number: 158, poolY: 220, gap: 30, count: 262 },
  pair: { x: [165, 435], y: 118, k: 1.5, lines: [304, 332], split: false }
};
const HANDY = {
  viewBox: "0 0 260 270",
  cx: 130, poolY: 30, atomY: 150, gapNa: 18, gapCl: 14, k: 1,
  intro: { tile: [84, 12], number: 132, poolY: 170, gap: 20, count: 212 },
  // zwei Atome nebeneinander, die Sätze darunter zweizeilig (nach dem „→“)
  pair: { x: [66, 194], y: 88, k: 1, lines: [214, 246], split: true }
};
let M = PC;   // aktuelles Maßblatt, gesetzt von szenen()

function poolRow(D, n, gap) {
  const x0 = M.cx - (n - 1) * gap / 2;
  return Array.from({ length: n }, (_, k) => D.el("circle", { cx: x0 + k * gap, cy: M.poolY, r: 5, class: "e" }));
}

// Satz unter dem Atom; auf dem Handy nach dem „→“ umbrochen
function satz(D, text, attrs) {
  const node = D.txt(M.pair.split ? "" : text, attrs);
  if (M.pair.split) {
    const cut = text.indexOf("→"), lines = cut < 0 ? [text] : [text.slice(0, cut + 1).trim(), text.slice(cut + 1).trim()];
    lines.forEach((line, n) => { D.el("tspan", { x: attrs.x, dy: n ? "1.15em" : 0 }, node).textContent = line; });
  }
  return node;
}

function makeAtom(D, a, x, y, label, k) {
  return D.makeAtom(x, y, { sym: label || D.atomLabel(a.sym), tone: a.tone, shells: a.shells.map(n => ({ n })), k: k || M.k });
}

const belegung = (shells, upto) => shells.slice(0, upto).join(" · ");

// Bild bis vor Schale i: innere Schalen fertig, Rest wartet oben
function before(D, a, i) {
  const A = makeAtom(D, a, M.cx, M.atomY);
  A.sym.setAttribute("opacity", 1);
  A.core.setAttribute("transform", "scale(1)");
  for (let k = 0; k < i; k++) {
    A.rings[k].el.style.strokeDashoffset = 0;
    A.es[k].forEach(e => e.setAttribute("r", 5));
  }
  if (i > 0) A.setCount(belegung(a.shells, i));
  const rest = a.shells.slice(i).reduce((s, n) => s + n, 0);
  return { A, pool: poolRow(D, rest, M.gapNa) };
}

async function fly(D, A, from, target, ms) {
  const x0 = +from.getAttribute("cx"), y0 = +from.getAttribute("cy");
  const x1 = A.x + A.k * target.getAttribute("cx"), y1 = A.y + A.k * target.getAttribute("cy");
  await D.tween(ms, t => {
    from.setAttribute("cx", x0 + (x1 - x0) * t);
    from.setAttribute("cy", y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 30);
  });
  from.remove();
  target.setAttribute("r", 5);
}

// Schale i zeichnen und mit Elektronen aus der Reihe füllen
async function fill(D, A, pool, i, ms) {
  const ring = A.rings[i];
  await D.tween(450, t => { ring.el.style.strokeDashoffset = ring.C * (1 - t); });
  for (const target of A.es[i]) {
    await fly(D, A, pool.shift(), target, ms);
  }
}

const SCENES = [
  {
    run: async function (D) {
      const I = M.intro;
      const tile = D.el("g", { class: "pt on", "data-cat": "alkali", transform: "translate(" + I.tile[0] + " " + I.tile[1] + ") scale(1.9)" });
      D.el("rect", { width: 48, height: 48, rx: 7 }, tile);
      D.txt("11", { x: 10, y: 10, class: "pt-label" }, tile);
      D.txt("Na", { x: 24, y: 27, class: "pt-sym pt-sym--lg" }, tile);
      await D.fadeIn(D.txt(D.t("atomicNumber", { n: 11 }), { class: "note", x: M.cx, y: I.number, opacity: 0 }));
      await D.wait(400);
      const pool = poolRow(D, 11, I.gap).map(e => { e.setAttribute("cy", I.poolY); e.setAttribute("r", 0); return e; });
      const count = D.txt("", { class: "note", x: M.cx, y: I.count });
      for (let k = 0; k < pool.length; k++) {
        D.popElectron(pool[k]);
        count.textContent = D.t("electrons", { n: k + 1 });
        await D.wait(170);
      }
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 0);
      await D.popCore(A);
      await fill(D, A, pool, 0, 650);
      A.setCount(D.t("shellFull", { k: 1, n: 2 }), true);
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 1);
      await D.wait(300);
      await fill(D, A, pool, 1, 420);
      A.setCount(D.t("shellFull", { k: 2, n: 8 }), true);
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 2);
      await D.wait(300);
      await fill(D, A, pool, 2, 650);
      D.markOuter(A, 2);
      A.setCount(belegung(NA.shells, 3), true);
      D.sparkle(A.x, A.y, 70 * A.k);
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const A = makeAtom(D, CL, M.cx, M.atomY);
      const pool = poolRow(D, 17, M.gapCl);
      await D.popCore(A);
      for (let i = 0; i < 3; i++) {
        await fill(D, A, pool, i, 260);
        A.setCount(belegung(CL.shells, i + 1), i === 2);
      }
      D.markOuter(A, 2);
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const P = M.pair;
      const atoms = [[NA, P.x[0], "I"], [CL, P.x[1], "VII"]].map(([a, x, group]) => {
        const A = makeAtom(D, a, x, P.y, a.sym, P.k);
        D.showAll(A);
        D.markOuter(A, 2);
        A.setCount(belegung(a.shells, 3), true);
        return { A, a, group };
      });
      await D.wait(500);
      for (const { A, a, group } of atoms) {
        await D.fadeIn(satz(D, D.t("periodShells", { n: 3 }), { class: "note small", x: A.x, y: P.lines[0], opacity: 0 }));
        await D.fadeIn(satz(D, D.t("mainGroupOuter", { group, n: a.shells[2] }), { class: "note small", x: A.x, y: P.lines[1], opacity: 0 }));
      }
      D.cheer();
    }
  }
];

// dieselben Szenen mit dem Maßblatt der Bühne
const szenen = blatt => SCENES.map(scene => ({ run: D => { M = blatt; return scene.run(D); } }));

register("schalenmodell", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "113 0 375 307",
    "94 11 412 337",
    "94 11 412 337",
    "94 11 412 337",
    "94 11 412 337",
    "41 -36 528 432"
  ],
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
