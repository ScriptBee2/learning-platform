import { register } from "../engine/explainer.js";
import { chemieWerkzeug } from "../chemie/zeichnen.js";
import { ELEMENTS, loadElementNames } from "../chemie/elements.js";

function catColor(cat) {
  return getComputedStyle(document.documentElement).getPropertyValue("--c-" + cat).trim() || "#94a3b8";
}
function atomLabel(D, sym) {
  return sym + "  (" + D.names.elements[sym] + ")";
}

const SLOTS = [-90, 0, 90, 180, -45, 45, 135, 225];

const ALKALI = [
  { sym: "Li", x: 110, shells: [{ n: 2 }, { n: 1, angles: [0] }] },
  { sym: "Na", x: 300, shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] },
  { sym: "K",  x: 490, shells: [{ n: 2 }, { n: 8 }, { n: 8 }, { n: 1, angles: [0] }] }
];
const ALKALI_Y = 140;
function makeAlkali(D, a) {
  return D.makeAtom(a.x, ALKALI_Y, { sym: atomLabel(D, a.sym), color: catColor("alkali"), shells: a.shells, labelR: 76 });
}

const SCENES = [
  {
    run: async function (D) {
      const T = D.miniTable({ y: 52 });
      const labels = T.rowLabels();
      for (let p = 1; p <= 7; p++) {
        T.mark(function (c) { return c.period === p; }, "row");
        D.fadeIn(labels[p - 1], 300);
        await D.wait(650);
      }
      T.mark(function () { return false; }, "row");
      D.fadeIn(D.txt(D.t("readLikeBook"), { class: "note", x: 300, y: 312, opacity: 0 }));
      D.calm();
    }
  },
  {
    run: async function (D) {
      for (let i = 0; i < ALKALI.length; i++) {
        const a = ALKALI[i];
        const tag = D.txt(D.t("period", { n: i + 2 }), { class: "note small", x: a.x, y: 30, opacity: 0 });
        D.fadeIn(tag);
        const A = makeAlkali(D, a);
        await D.buildAtom(A, true);
        A.setCount(D.t("shells", { n: i + 2 }), true);
        await D.wait(300);
      }
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const T = D.miniTable({ y: 52 });
      const labels = T.groupLabels();
      T.mark(function (c) { return !c.main; }, "dim");
      const MAIN = [1, 2, 13, 14, 15, 16, 17, 18];
      for (let i = 0; i < MAIN.length; i++) {
        T.mark(function (c) { return c.main && MAIN.indexOf(c.group) <= i; }, "col");
        D.fadeIn(labels[i], 300);
        await D.wait(450);
      }
      D.fadeIn(D.txt(D.t("mainGroupsNote"), { class: "note", x: 300, y: 312, opacity: 0 }));
      D.calm();
    }
  },
  {
    run: async function (D) {
      const row = ELEMENTS.filter(function (e) { return e.period === 2; }).sort(function (a, b) { return a.z - b.z; });
      const ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
      const w = 48, gap = 8, x0 = (600 - (8 * w + 7 * gap)) / 2, y0 = 18;
      const cells = row.map(function (e, i) {
        const g = D.el("g", { class: "pt", "data-cat": e.cat, transform: "translate(" + (x0 + i * (w + gap)) + " " + y0 + ")" });
        D.el("rect", { width: w, height: w, rx: 7 }, g);
        D.txt(e.sym, { x: w / 2, y: w / 2 + 1, class: "pt-sym", style: "font-size: 16px" }, g);
        D.txt(ROM[i], { x: w / 2, y: w + 14, class: "pt-label" }, g);
        return g;
      });
      let A = null;
      for (let k = 1; k <= 8; k++) {
        const e = row[k - 1];
        cells.forEach(function (g, i) { g.classList.toggle("on", i < k - 1); g.classList.toggle("hot", i === k - 1); });
        if (A) A.g.remove();
        A = D.makeAtom(300, 172, { sym: atomLabel(D, e.sym), color: catColor(e.cat),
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
        if (k === 8) { A.face("happy"); D.sparkle(300, 172, 52); D.cheer(); }
        await D.wait(k === 1 ? 1300 : 1050);
      }
    }
  },
  {
    run: async function (D) {
      const atoms = ALKALI.map(function (a) {
        const A = makeAlkali(D, a);
        D.showAll(A);
        D.markOuter(A, a.shells.length - 1);
        A.setCount(D.t("oneOuterElectron"), true);
        return A;
      });
      D.fadeIn(D.txt(D.t("alkaliMetals"), { class: "note", x: 300, y: 312, opacity: 0 }));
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
      const T = D.miniTable({ cell: 14, gap: 2, y: 26, symbols: false });
      const cl = T.cellAt("Cl");
      const rowY = T.y0 + 2 * T.pitch + T.cell / 2 + 1;
      const colX = cl.x + T.cell / 2;
      T.mark(function (c) { return c.period === 3; }, "row");
      await D.fadeIn(D.txt(D.t("period", { n: 3 }), { class: "note small", x: T.x0 - 10, y: rowY, style: "fill: var(--pt-row); text-anchor: end; dominant-baseline: central", opacity: 0 }));
      await D.wait(500);
      T.mark(function (c) { return c.group === 17; }, "col");
      await D.fadeIn(D.txt(D.t("mainGroup", { group: "VII" }), { class: "note small", x: colX, y: 14, style: "fill: var(--pt-col)", opacity: 0 }));
      await D.wait(600);
      const A = D.makeAtom(170, 232, { sym: atomLabel(D, "Cl"), color: catColor("halogen"), shells: [{ n: 2 }, { n: 8 }, { n: 7 }] });
      await D.buildAtom(A, true);
      D.markOuter(A, 2);
      const l1 = D.txt(D.t("periodShells", { n: 3 }), { class: "note", x: 268, y: 218, style: "fill: var(--pt-row); font-weight: 700; text-anchor: start", opacity: 0 });
      const l2 = D.txt(D.t("mainGroupOuter", { group: "VII", n: 7 }), { class: "note", x: 268, y: 252, style: "fill: var(--pt-col); font-weight: 700; text-anchor: start", opacity: 0 });
      await D.fadeIn(l1);
      await D.fadeIn(l2);
      D.cheer();
    }
  }
];

register("perioden", {
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  next: "lewis",
  prepare: async lang => ({ names: await loadElementNames(lang) }),
  scenes: SCENES
});
