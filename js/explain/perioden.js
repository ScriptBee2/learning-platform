import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";
import { ELEMENTS } from "../chemie/elements.js";

const SLOTS = [-90, 0, 90, 180, -45, 45, 135, 225];

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Auf dem Handy: Periodensystem kleiner (ohne Symbole), Atome verkleinert (k), Namen in voller Größe.
const PC = {
  cx: 300, table: { y: 52 }, note: 312, wrap: 0, staggerGroups: false,
  alkali: { x: [110, 300, 490], y: 140, k: 1, tag: 30, fullName: true, countBelow: null },
  row: { w: 48, gap: 8, y0: 18, atom: [300, 172] },
  find: {                                    // Periode und Hauptgruppe ablesen (Chlor)
    table: { cell: 14, gap: 2, y: 26 }, periodAt: "left", groupY: 14,
    atom: [170, 232], k: 1, lines: { x: 268, y: [218, 252] }, split: false
  }
};
const HANDY = {
  viewBox: "0 0 260 270",
  cx: 130, table: { cell: 11, gap: 2, x: 22, y: 40, symbols: false }, note: 178, wrap: 30,
  staggerGroups: true,                       // Hauptgruppen-Nummern abwechselnd in zwei Höhen: sonst zu eng
  // Li, Na, K verkleinert nebeneinander, nur das Symbol darunter
  alkali: { x: [36, 118, 212], y: 112, k: 0.55, tag: 30, fullName: false, countBelow: [214, 244] },
  row: { w: 28, gap: 3, y0: 14, atom: [130, 136] },
  find: {
    table: { cell: 11, gap: 2, x: 8, y: 26, symbols: false }, periodAt: "below", groupY: 16,
    atom: [62, 188], k: 0.7, lines: { x: 124, y: [168, 220] }, split: true
  }
};

const ALKALI = [
  { sym: "Li", shells: [{ n: 2 }, { n: 1, angles: [0] }] },
  { sym: "Na", shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] },
  { sym: "K",  shells: [{ n: 2 }, { n: 8 }, { n: 8 }, { n: 1, angles: [0] }] }
];

// Atom um k verkleinern; Name und Zählzeile bleiben in voller Schriftgröße unter dem kleineren Atom
function verkleinern(A, k, labelR) {
  if (k === 1) return;
  A.g.setAttribute("transform", "translate(" + A.x + " " + A.y + ") scale(" + k + ")");
  [[A.sym, 28], [A.count, 47]].forEach(function ([node, dy]) {
    node.setAttribute("transform", "scale(" + 1 / k + ")");
    node.setAttribute("y", labelR * k + dy);
  });
}

// Text in Zeilen zu höchstens max Zeichen (an Wortgrenzen); max 0: eine Zeile
function zeilen(D, text, attrs, max) {
  if (!max || text.length <= max) return D.txt(text, attrs);
  const node = D.txt("", attrs), lines = [];
  text.split(" ").forEach(function (word) {
    const last = lines.length - 1;
    if (last >= 0 && (lines[last] + " " + word).length <= max) lines[last] += " " + word;
    else lines.push(word);
  });
  lines.forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : (-(lines.length - 1) * 0.6) + "em" }, node).textContent = line;
  });
  return node;
}

// zweizeilig nach dem „→“
function pfeilZeilen(D, text, attrs) {
  const node = D.txt("", attrs), cut = text.indexOf("→");
  [text.slice(0, cut + 1).trim(), text.slice(cut + 1).trim()].forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : 0 }, node).textContent = line;
  });
  return node;
}

function szenen(M) {
  const AL = M.alkali;
  function makeAlkali(D, i) {
    const a = ALKALI[i];
    const A = D.makeAtom(AL.x[i], AL.y, { sym: AL.fullName ? D.atomLabel(a.sym) : a.sym, tone: "alkali", shells: a.shells, labelR: 76 });
    verkleinern(A, AL.k, 76);
    return A;
  }

  return [
    {
      run: async function (D) {
        const T = D.miniTable(M.table);
        const labels = T.rowLabels();
        for (let p = 1; p <= 7; p++) {
          T.mark(function (c) { return c.period === p; }, "row");
          D.fadeIn(labels[p - 1], 300);
          await D.wait(650);
        }
        T.mark(function () { return false; }, "row");
        D.fadeIn(zeilen(D, D.t("readLikeBook"), { class: "note", x: M.cx, y: M.note, opacity: 0 }, M.wrap));
        D.calm();
      }
    },
    {
      run: async function (D) {
        for (let i = 0; i < ALKALI.length; i++) {
          const tag = D.txt(D.t("period", { n: i + 2 }), { class: "note small", x: AL.x[i], y: AL.tag, opacity: 0 });
          D.fadeIn(tag);
          const A = makeAlkali(D, i);
          await D.buildAtom(A, true);
          A.setCount(D.t("shells", { n: i + 2 }), true);
          await D.wait(300);
        }
        D.cheer();
      }
    },
    {
      run: async function (D) {
        const T = D.miniTable(M.table);
        const labels = T.groupLabels();
        if (M.staggerGroups) labels.forEach(function (label, i) { if (i > 1 && i % 2) label.setAttribute("y", T.y0 - 22); });
        T.mark(function (c) { return !c.main; }, "dim");
        const MAIN = [1, 2, 13, 14, 15, 16, 17, 18];
        for (let i = 0; i < MAIN.length; i++) {
          T.mark(function (c) { return c.main && MAIN.indexOf(c.group) <= i; }, "col");
          D.fadeIn(labels[i], 300);
          await D.wait(450);
        }
        D.fadeIn(zeilen(D, D.t("mainGroupsNote"), { class: "note", x: M.cx, y: M.note, opacity: 0 }, M.wrap));
        D.calm();
      }
    },
    {
      run: async function (D) {
        const row = ELEMENTS.filter(function (e) { return e.period === 2; }).sort(function (a, b) { return a.z - b.z; });
        const ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
        const R = M.row, w = R.w, gap = R.gap, x0 = (2 * M.cx - (8 * w + 7 * gap)) / 2, y0 = R.y0;
        const [ax, ay] = R.atom;
        const cells = row.map(function (e, i) {
          const g = D.el("g", { class: "pt", "data-cat": e.cat, transform: "translate(" + (x0 + i * (w + gap)) + " " + y0 + ")" });
          D.el("rect", { width: w, height: w, rx: 7 }, g);
          D.txt(e.sym, { x: w / 2, y: w / 2 + 1, class: "pt-sym pt-sym--lg" }, g);
          D.txt(ROM[i], { x: w / 2, y: w + 14, class: "pt-label" }, g);
          return g;
        });
        let A = null;
        for (let k = 1; k <= 8; k++) {
          const e = row[k - 1];
          cells.forEach(function (g, i) { g.classList.toggle("on", i < k - 1); g.classList.toggle("hot", i === k - 1); });
          if (A) A.g.remove();
          A = D.makeAtom(ax, ay, { sym: D.atomLabel(e.sym), tone: e.cat,
            shells: [{ n: 2 }, { n: k, angles: SLOTS.slice(0, k) }] });
          if (k === 1) await D.buildAtom(A, true);
          else {
            D.showAll(A);
            const newest = A.es[1][k - 1];
            newest.setAttribute("r", 0);
            await D.popElectron(newest);
          }
          D.markOuter(A, 1);
          A.setCount(k === 1 ? D.t("mainGroupOuterOne", { group: ROM[k - 1] }) : D.t("mainGroupOuterMany", { group: ROM[k - 1], n: k }), k === 8);
          if (k === 8) { A.face("happy"); D.sparkle(ax, ay, 52); D.cheer(); }
          await D.wait(k === 1 ? 1300 : 1050);
        }
      }
    },
    {
      run: async function (D) {
        const atoms = ALKALI.map(function (a, i) {
          const A = makeAlkali(D, i);
          D.showAll(A);
          D.markOuter(A, a.shells.length - 1);
          // auf dem Handy passt „1 Außenelektron“ nicht unter jedes Atom: einmal darunter
          if (!AL.countBelow) A.setCount(D.t("oneOuterElectron"), true);
          return A;
        });
        if (AL.countBelow) {
          D.fadeIn(D.txt(D.t("oneOuterElectron"), { class: "note text-bold count full", x: M.cx, y: AL.countBelow[0], opacity: 0 }));
          D.fadeIn(zeilen(D, D.t("alkaliMetals"), { class: "note", x: M.cx, y: AL.countBelow[1], opacity: 0 }, M.wrap));
        } else {
          D.fadeIn(D.txt(D.t("alkaliMetals"), { class: "note", x: M.cx, y: M.note, opacity: 0 }));
        }
        await D.wait(500);
        for (let i = 0; i < 3; i++) {
          await D.tween(700, function (t) {
            const r = 5 + 3 * Math.sin(Math.PI * t);
            atoms.forEach(function (A) { A.es[A.es.length - 1][0].setAttribute("r", r); });
          });
          await D.wait(250);
        }
        D.cheer();
      }
    },
    {
      run: async function (D) {
        const F = M.find;
        const T = D.miniTable({ ...F.table, symbols: false });
        const cl = T.cellAt("Cl");
        const rowY = T.y0 + 2 * T.pitch + T.cell / 2 + 1;
        const colX = cl.x + T.cell / 2;
        T.mark(function (c) { return c.period === 3; }, "row");
        const periodLabel = F.periodAt === "left"
          ? { class: "note small text-row text-end", x: T.x0 - 10, y: rowY, "dominant-baseline": "central", opacity: 0 }
          : { class: "note small text-row text-start", x: T.x0, y: T.y0 + 7 * T.pitch + 12, opacity: 0 };   // unter der Tabelle
        await D.fadeIn(D.txt(D.t("period", { n: 3 }), periodLabel));
        await D.wait(500);
        T.mark(function (c) { return c.group === 17; }, "col");
        const groupLabel = F.periodAt === "left"
          ? { class: "note small text-col", x: colX, y: F.groupY, opacity: 0 }
          : { class: "note small text-col text-end", x: colX + 8, y: F.groupY, opacity: 0 };   // endet über der Spalte
        await D.fadeIn(D.txt(D.t("mainGroup", { group: "VII" }), groupLabel));
        await D.wait(600);
        const A = D.makeAtom(F.atom[0], F.atom[1], { sym: D.atomLabel("Cl"), tone: "halogen", shells: [{ n: 2 }, { n: 8 }, { n: 7 }] });
        verkleinern(A, F.k, 58);
        await D.buildAtom(A, true);
        D.markOuter(A, 2);
        const line = F.split ? pfeilZeilen : function (D, text, attrs) { return D.txt(text, attrs); };
        const l1 = line(D, D.t("periodShells", { n: 3 }), { class: "note text-row text-bold text-start", x: F.lines.x, y: F.lines.y[0], opacity: 0 });
        const l2 = line(D, D.t("mainGroupOuter", { group: "VII", n: 7 }), { class: "note text-col text-bold text-start", x: F.lines.x, y: F.lines.y[1], opacity: 0 });
        await D.fadeIn(l1);
        await D.fadeIn(l2);
        D.cheer();
      }
    }
  ];
}

register("perioden", {
  accent: "cyan",
  breit: true,   // kleine Beschriftungen (Periodensystem, Schalen): Dialog bleibt 1180px
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
