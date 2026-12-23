import { chemistryTools, prepareChemistry, splitAfter, wrapWords } from "../engine/molecule.js";
import { categoryClass } from "../../lib/periodic-table/periodic-table.js";

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// On the phone: periodic table smaller (without symbols), atoms scaled down (k), names in full size.
const PC = {
  cx: 300, table: { compact: true, cell: 32, gap: 3, y: 36 }, note: 322, noteSplit: true, wrap: 0, staggerGroups: false,   // main groups only, large boxes with symbol
  alkali: { x: [118, 300, 482], y: 140, k: 1.2, note: 326, tag: 30, fullName: true, countBelow: null },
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
    atom: [62, 188], k: 0.7, lines: { x: 120, y: [168, 220] }, split: true
  }
};

const ALKALI = [
  { sym: "Li", shells: [{ n: 2 }, { n: 1, angles: [0] }] },
  { sym: "Na", shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] },
  { sym: "K",  shells: [{ n: 2 }, { n: 8 }, { n: 8 }, { n: 1, angles: [0] }] }
];

function scenes(M) {
  const AL = M.alkali;
  function makeAlkali(D, i) {
    const a = ALKALI[i];
    // scaled by k; name and count line keep full font size, below the largest shell (76)
    return D.makeAtom(AL.x[i], AL.y, { sym: AL.fullName ? D.atomLabel(a.sym) : a.sym, tone: "alkali", shells: a.shells, labelR: 76, k: AL.k });
  }

  return [
    {
      run: async D => {
        const T = D.miniTable({ ...M.table, transitionText: D.t("transitionGroups") });
        const labels = T.rowLabels();
        for (let p = 1; p <= 7; p++) {
          T.mark(c => c.period === p, "row");
          D.fadeIn(labels[p - 1], 300);
          await D.wait(650);
        }
        T.mark(() => false, "row");
        const book = D.t("readLikeBook");                      // PC: two lines, break after the colon
        D.fadeIn(D.textLines(M.noteSplit ? splitAfter(book, ":") : wrapWords(book, M.wrap),
          { class: "note", x: M.cx, y: M.note, opacity: 0 }, { middle: true }));
        D.calm();
      }
    },
    {
      run: async D => {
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
      run: async D => {
        const T = D.miniTable({ ...M.table, transitionText: D.t("transitionGroups") });
        const labels = T.groupLabels();
        if (M.staggerGroups) labels.forEach((label, i) => { if (i > 1 && i % 2) label.setAttribute("y", T.y0 - 22); });
        T.mark(c => !c.main, "dim");
        const MAIN = D.MAIN_GROUPS;
        for (let i = 0; i < MAIN.length; i++) {
          T.mark(c => c.main && MAIN.indexOf(c.group) <= i, "col");
          D.fadeIn(labels[i], 300);
          await D.wait(450);
        }
        const groups = D.t("mainGroupsNote"), dot = groups.indexOf(" · ");
        D.fadeIn(D.textLines(M.noteSplit && dot > 0              // PC: two lines, break at the middle dot
          ? [groups.slice(0, dot), groups.slice(dot + 3)] : wrapWords(groups, M.wrap),
        { class: "note", x: M.cx, y: M.note, opacity: 0 }, { middle: true }));
        D.calm();
      }
    },
    {
      run: async D => {
        const row = D.elements.filter(e => e.period === 2).sort((a, b) => a.number - b.number);
        const ROM = D.MAIN_GROUPS.map(group => D.ROMAN[group]);
        const R = M.row, w = R.w, gap = R.gap, x0 = (2 * M.cx - (8 * w + 7 * gap)) / 2, y0 = R.y0;
        const [ax, ay] = R.atom;
        const cells = row.map((e, i) => {
          const g = D.el("g", { class: "pt", "data-category": categoryClass(e.category), transform: "translate(" + (x0 + i * (w + gap)) + " " + y0 + ")" });
          D.el("rect", { width: w, height: w, rx: 7 }, g);
          D.txt(e.symbol, { x: w / 2, y: w / 2 + 1, class: "pt-sym pt-sym--lg" }, g);
          D.txt(ROM[i], { x: w / 2, y: w + 16, class: "pt-label pt-label--row" }, g);
          return g;
        });
        let A = null;
        for (let k = 1; k <= 8; k++) {
          const e = row[k - 1];
          cells.forEach((g, i) => { g.classList.toggle("on", i < k - 1); g.classList.toggle("hot", i === k - 1); });
          if (A) A.g.remove();
          // enlarged by k; name and count line keep their size, below the glowing ring
          A = D.makeAtom(ax, ay, { sym: D.atomLabel(e.symbol), tone: e.category, k: R.k,
            shells: [{ n: 2 }, { n: k, angles: D.SLOTS.slice(0, k) }] });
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
      run: async D => {
        const atoms = ALKALI.map((a, i) => {
          const A = makeAlkali(D, i);
          D.showAll(A);
          D.markOuter(A, a.shells.length - 1);
          // on the phone „1 outer electron“ does not fit below each atom: once below
          if (!AL.countBelow) A.setCount(D.t("oneOuterElectron"), true);
          return A;
        });
        if (AL.countBelow) {
          D.fadeIn(D.txt(D.t("oneOuterElectron"), { class: "note text-bold count full", x: M.cx, y: AL.countBelow[0], opacity: 0 }));
          D.fadeIn(D.textLines(wrapWords(D.t("alkaliMetals"), M.wrap), { class: "note", x: M.cx, y: AL.countBelow[1], opacity: 0 }, { middle: true }));
        } else {
          D.fadeIn(D.txt(D.t("alkaliMetals"), { class: "note", x: M.cx, y: AL.note, opacity: 0 }));
        }
        await D.wait(500);
        for (let i = 0; i < 3; i++) {
          await D.tween(700, t => {
            const r = 5 + 3 * Math.sin(Math.PI * t);
            atoms.forEach(A => { A.es[A.es.length - 1][0].setAttribute("r", r); });
          });
          await D.wait(250);
        }
        D.cheer();
      }
    },
    {
      run: async D => {
        const F = M.find;
        const T = D.miniTable({ ...F.table, symbols: false });   // cells too small for the word „transition groups“
        const cl = T.cellAt("Cl");
        const rowY = T.y0 + 2 * T.pitch + T.cell / 2 + 1;
        const colX = cl.x + T.cell / 2;
        T.mark(c => c.period === 3, "row");
        const periodLabel = F.periodAt === "left"
          ? { class: "note small text-row text-end", x: T.x0 - 10, y: rowY, "dominant-baseline": "central", opacity: 0 }
          : { class: "note small text-row text-start", x: T.x0, y: T.y0 + 7 * T.pitch + 12, opacity: 0 };   // below the table
        await D.fadeIn(D.txt(D.t("period", { n: 3 }), periodLabel));
        await D.wait(500);
        T.mark(c => c.group === 17, "col");
        const groupLabel = F.periodAt === "left"
          ? { class: "note small text-col", x: colX, y: F.groupY, opacity: 0 }
          : { class: "note small text-col text-end", x: colX + 8, y: F.groupY, opacity: 0 };   // ends above the column
        await D.fadeIn(D.txt(D.t("mainGroup", { group: D.ROMAN[17] }), groupLabel));
        await D.wait(600);
        const A = D.makeAtom(F.atom[0], F.atom[1], { sym: D.atomLabel("Cl"), tone: "halogen", shells: [{ n: 2 }, { n: 8 }, { n: 7 }], k: F.k });
        await D.buildAtom(A, true);
        D.markOuter(A, 2);
        const line = text => (F.split ? splitAfter(text, "→") : [text]);   // two lines after the „→“
        const l1 = D.textLines(line(D.t("periodShells", { n: 3 })), { class: "note text-row text-bold text-start", x: F.lines.x, y: F.lines.y[0], opacity: 0 });
        const l2 = D.textLines(line(D.t("mainGroupOuter", { group: D.ROMAN[17], n: 7 })), { class: "note text-col text-bold text-start", x: F.lines.x, y: F.lines.y[1], opacity: 0 });
        await D.fadeIn(l1);
        await D.fadeIn(l2);
        D.cheer();
      }
    }
  ];
}

export default {
  accent: "cyan",
  tools: chemistryTools,
  prepare: prepareChemistry,
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
