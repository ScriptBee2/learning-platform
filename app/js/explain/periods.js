import { chemistryTools, prepareChemistry } from "../engine/molecule.js";
import { categoryClass } from "../../lib/periodic-table/periodic-table.js";

const SLOTS = [-90, 0, 90, 180, -45, 45, 135, 225];

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// On the phone: periodic table smaller (without symbols), atoms scaled down (k), names in full size.
const PC = {
  cx: 300, table: { compact: true, cell: 32, gap: 3, y: 36 }, note: 322, noteSplit: true, wrap: 0, staggerGroups: false,   // main groups only, large boxes with symbol
  alkali: { x: [118, 300, 482], y: 140, k: 1.2, note: 340, tag: 30, fullName: true, countBelow: null },
  row: { w: 52, gap: 8, y0: 18, atom: [300, 196], k: 1.6 },   // atom enlarged, names keep normal size
  find: {                                    // read period and main group (chlorine)
    table: { compact: true, cell: 18, gap: 2, y: 26 }, periodAt: "left", groupY: 14,
    atom: [170, 252], k: 1, lines: { x: 262, y: [216, 282] }, split: true   // two lines, otherwise the long line runs out on the right
  }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, table: { cell: 11, gap: 2, x: 22, y: 40, symbols: false }, note: 178, wrap: 30,
  staggerGroups: true,                       // main group numbers alternating at two heights: too tight otherwise
  // Li, Na, K scaled down side by side, only the symbol below
  alkali: { x: [36, 118, 212], y: 112, k: 0.55, tag: 30, fullName: false, countBelow: [214, 244] },
  row: { w: 28, gap: 3, y0: 14, atom: [130, 136], k: 1 },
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

// scale the atom down by k; name and count line keep full font size below the smaller atom
function shrink(A, k, labelR) {
  if (k === 1) return;
  A.g.setAttribute("transform", "translate(" + A.x + " " + A.y + ") scale(" + k + ")");
  [[A.sym, 28], [A.count, 52]].forEach(function ([node, dy]) {
    node.setAttribute("transform", "scale(" + 1 / k + ")");
    node.setAttribute("y", labelR * k + dy);
  });
}

// text in lines of at most max characters (at word boundaries); max 0: one line
function rowList(D, lines, attrs) {
  const node = D.txt("", attrs);
  lines.forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : (-(lines.length - 1) * 0.6) + "em" }, node).textContent = line;
  });
  return node;
}
function rows(D, text, attrs, max) {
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

// two lines after the „→“
function arrowRows(D, text, attrs) {
  const node = D.txt("", attrs), cut = text.indexOf("→");
  [text.slice(0, cut + 1).trim(), text.slice(cut + 1).trim()].forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : 0 }, node).textContent = line;
  });
  return node;
}

function scenes(M) {
  const AL = M.alkali;
  function makeAlkali(D, i) {
    const a = ALKALI[i];
    const A = D.makeAtom(AL.x[i], AL.y, { sym: AL.fullName ? D.atomLabel(a.sym) : a.sym, tone: "alkali", shells: a.shells, labelR: 76 });
    shrink(A, AL.k, AL.k > 1 ? 76 + 10 / AL.k : 76);   // larger: names below the glowing ring
    return A;
  }

  return [
    {
      run: async function (D) {
        const T = D.miniTable({ ...M.table, transitionText: D.t("transitionGroups") });
        const labels = T.rowLabels();
        for (let p = 1; p <= 7; p++) {
          T.mark(function (c) { return c.period === p; }, "row");
          D.fadeIn(labels[p - 1], 300);
          await D.wait(650);
        }
        T.mark(function () { return false; }, "row");
        const book = D.t("readLikeBook"), at = book.indexOf(": ");
        D.fadeIn(M.noteSplit && at > 0                         // PC: two lines, break after the colon
          ? rowList(D, [book.slice(0, at + 1), book.slice(at + 2)], { class: "note", x: M.cx, y: M.note, opacity: 0 })
          : rows(D, book, { class: "note", x: M.cx, y: M.note, opacity: 0 }, M.wrap));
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
        const T = D.miniTable({ ...M.table, transitionText: D.t("transitionGroups") });
        const labels = T.groupLabels();
        if (M.staggerGroups) labels.forEach(function (label, i) { if (i > 1 && i % 2) label.setAttribute("y", T.y0 - 22); });
        T.mark(function (c) { return !c.main; }, "dim");
        const MAIN = [1, 2, 13, 14, 15, 16, 17, 18];
        for (let i = 0; i < MAIN.length; i++) {
          T.mark(function (c) { return c.main && MAIN.indexOf(c.group) <= i; }, "col");
          D.fadeIn(labels[i], 300);
          await D.wait(450);
        }
        const groups = D.t("mainGroupsNote"), dot = groups.indexOf(" · ");
        D.fadeIn(M.noteSplit && dot > 0                      // PC: two lines, break at the middle dot
          ? rowList(D, [groups.slice(0, dot), groups.slice(dot + 3)], { class: "note", x: M.cx, y: M.note, opacity: 0 })
          : rows(D, groups, { class: "note", x: M.cx, y: M.note, opacity: 0 }, M.wrap));
        D.calm();
      }
    },
    {
      run: async function (D) {
        const row = D.elements.filter(function (e) { return e.period === 2; }).sort(function (a, b) { return a.number - b.number; });
        const ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
        const R = M.row, w = R.w, gap = R.gap, x0 = (2 * M.cx - (8 * w + 7 * gap)) / 2, y0 = R.y0;
        const [ax, ay] = R.atom;
        const cells = row.map(function (e, i) {
          const g = D.el("g", { class: "pt", "data-category": categoryClass(e.category), transform: "translate(" + (x0 + i * (w + gap)) + " " + y0 + ")" });
          D.el("rect", { width: w, height: w, rx: 7 }, g);
          D.txt(e.symbol, { x: w / 2, y: w / 2 + 1, class: "pt-sym pt-sym--lg" }, g);
          D.txt(ROM[i], { x: w / 2, y: w + 16, class: "pt-label pt-label--row" }, g);
          return g;
        });
        let A = null;
        for (let k = 1; k <= 8; k++) {
          const e = row[k - 1];
          cells.forEach(function (g, i) { g.classList.toggle("on", i < k - 1); g.classList.toggle("hot", i === k - 1); });
          if (A) A.g.remove();
          A = D.makeAtom(ax, ay, { sym: D.atomLabel(e.symbol), tone: e.category,
            shells: [{ n: 2 }, { n: k, angles: SLOTS.slice(0, k) }] });
          shrink(A, R.k, A.rings[A.rings.length - 1].r + 10);   // +10: name below the glowing ring, not on it
          if (k === 1) await D.buildAtom(A, true);
          else {
            D.showAll(A);
            const newest = A.es[1][k - 1];
            newest.setAttribute("r", 0);
            await D.popElectron(newest);
          }
          D.markOuter(A, 1);
          A.setCount(k === 1 ? D.t("mainGroupOuterOne", { group: ROM[k - 1] }) : D.t("mainGroupOuterMany", { group: ROM[k - 1], n: k }), k === 8);
          if (k === 8) { A.face("happy"); D.sparkle(ax, ay, 52 * R.k); D.cheer(); }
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
          // on the phone „1 outer electron“ does not fit below each atom: once below
          if (!AL.countBelow) A.setCount(D.t("oneOuterElectron"), true);
          return A;
        });
        if (AL.countBelow) {
          D.fadeIn(D.txt(D.t("oneOuterElectron"), { class: "note text-bold count full", x: M.cx, y: AL.countBelow[0], opacity: 0 }));
          D.fadeIn(rows(D, D.t("alkaliMetals"), { class: "note", x: M.cx, y: AL.countBelow[1], opacity: 0 }, M.wrap));
        } else {
          D.fadeIn(D.txt(D.t("alkaliMetals"), { class: "note", x: M.cx, y: AL.note || M.note, opacity: 0 }));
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
        const T = D.miniTable({ ...F.table, symbols: false, transitionText: F.table.compact && F.table.cell >= 24 ? D.t("transitionGroups") : "" });
        const cl = T.cellAt("Cl");
        const rowY = T.y0 + 2 * T.pitch + T.cell / 2 + 1;
        const colX = cl.x + T.cell / 2;
        T.mark(function (c) { return c.period === 3; }, "row");
        const periodLabel = F.periodAt === "left"
          ? { class: "note small text-row text-end", x: T.x0 - 10, y: rowY, "dominant-baseline": "central", opacity: 0 }
          : { class: "note small text-row text-start", x: T.x0, y: T.y0 + 7 * T.pitch + 12, opacity: 0 };   // below the table
        await D.fadeIn(D.txt(D.t("period", { n: 3 }), periodLabel));
        await D.wait(500);
        T.mark(function (c) { return c.group === 17; }, "col");
        const groupLabel = F.periodAt === "left"
          ? { class: "note small text-col", x: colX, y: F.groupY, opacity: 0 }
          : { class: "note small text-col text-end", x: colX + 8, y: F.groupY, opacity: 0 };   // ends above the column
        await D.fadeIn(D.txt(D.t("mainGroup", { group: "VII" }), groupLabel));
        await D.wait(600);
        const A = D.makeAtom(F.atom[0], F.atom[1], { sym: D.atomLabel("Cl"), tone: "halogen", shells: [{ n: 2 }, { n: 8 }, { n: 7 }] });
        shrink(A, F.k, 58);
        await D.buildAtom(A, true);
        D.markOuter(A, 2);
        const line = F.split ? arrowRows : function (D, text, attrs) { return D.txt(text, attrs); };
        const l1 = line(D, D.t("periodShells", { n: 3 }), { class: "note text-row text-bold text-start", x: F.lines.x, y: F.lines.y[0], opacity: 0 });
        const l2 = line(D, D.t("mainGroupOuter", { group: "VII", n: 7 }), { class: "note text-col text-bold text-start", x: F.lines.x, y: F.lines.y[1], opacity: 0 });
        await D.fadeIn(l1);
        await D.fadeIn(l2);
        D.cheer();
      }
    }
  ];
}

export default {
  // crop per PC scene (null = whole stage), measured on the used area
  viewBoxes: [
    "89 20 409 334",
    "49 -66 544 445",
    "87 4 427 349",
    "50 -29 500 409",
    "29 -35 568 464",
    "46 -18 461 377"
  ],
  accent: "cyan",
  tools: chemistryTools,
  prepare: prepareChemistry,
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
