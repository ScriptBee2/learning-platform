import { chemistryTools, prepareChemistry } from "../engine/molecule.js";

// Lewis notation, one example throughout: oxygen (2, 6), then water H₂O. Colours come from the classes
// (lewis-pair, lewis-bond, lewis-arrow, lewis-label); pairs are lines or two dots, single electrons dots.
// oxygen: pairs at the top and on the left, single electrons on the right and at the bottom (they bind the H atoms)
const O = { sym: "O", tone: "nonmetal", shells: [{ n: 2 }, { n: 6, angles: [-100, -80, 170, 190, 0, 90] }] };
const O_LEWIS = { pairs: ["top", "left"], singles: ["right", "bottom"] };
const SIDES = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
// atom: R distance of the electrons from the symbol, size font size of the symbol
const PC = {
  intro: { x: [180, 420], y: 160, atom: { R: 40, size: 60 }, head: 250, sub: 276, subLines: 1 },
  valence: { x: 300, y: 150, k: 1.6 },
  symbol: { atom: [170, 160], k: 1.4, arrow: [270, 340, 160], lewis: [440, 160], atomLewis: { R: 36, size: 52 }, label: 290 },
  water: {
    before: { o: [130, 130], h: [[210, 130], [130, 210]] }, arrow: [270, 330, 160],
    after: [410, 130], atom: { R: 32, size: 46 }, hAtom: { R: 26, size: 40 }, gap: 80, formula: [300, 300]
  },
  sum: { x: [190, 410], y: 50, w: 200, h: 240, o: [190, 150], water: [380, 120], atom: { R: 28, size: 40 }, gap: 70, name: 265 }
};
const PHONE = {
  viewBox: "0 0 260 270",
  small: true,
  intro: { x: [65, 195], y: 95, atom: { R: 28, size: 42 }, head: 165, sub: 186, subLines: 2 },
  valence: { x: 130, y: 120, k: 1.1 },
  symbol: { atom: [62, 115], k: 0.8, arrow: [118, 150, 115], lewis: [205, 115], atomLewis: { R: 26, size: 38 }, label: 200 },
  water: {
    before: { o: [40, 95], h: [[95, 95], [40, 150]] }, arrow: [122, 150, 122],
    after: [185, 95], atom: { R: 20, size: 30 }, hAtom: { R: 17, size: 26 }, gap: 52, formula: [130, 235]
  },
  sum: { x: [68, 192], y: 30, w: 116, h: 200, o: [68, 115], water: [170, 100], atom: { R: 20, size: 28 }, gap: 46, name: 210 }
};

// Lewis symbol: pairs as lines (or two dots), single dots
function symbol(D, x, y, sym, o = {}) {
  const R = o.R, r = R / 8;
  D.txt(sym, { x, y, class: "lsym", "font-size": o.size, "text-anchor": "middle" });
  (o.pairs || []).forEach(side => {
    const [dx, dy] = SIDES[side], half = R * 0.33;
    const px = x + dx * R, py = y + dy * R;
    if (o.dotPairs) [-1, 1].forEach(s => D.el("circle", { cx: px + (dy ? s * R * 0.16 : 0), cy: py + (dx ? s * R * 0.16 : 0), r, class: "e" }));
    else D.el("line", { x1: px - (dy ? half : 0), y1: py - (dx ? half : 0), x2: px + (dy ? half : 0), y2: py + (dx ? half : 0), class: "lewis-pair" });
  });
  (o.singles || []).forEach(side => {
    const [dx, dy] = SIDES[side];
    D.el("circle", { cx: x + dx * R, cy: y + dy * R, r, class: "e" });
  });
}
const link = (D, x1, y1, x2, y2) => D.el("line", { x1, y1, x2, y2, class: "lewis-bond" });
const arrow = (D, [x1, x2, y]) => D.el("path", { d: `M${x1} ${y} H${x2} M${x2 - 10} ${y - 8} L${x2} ${y} L${x2 - 10} ${y + 8}`, class: "lewis-arrow" });
const label = (D, M, x, y, text, mod) =>
  D.txt(text, { x, y, class: "lewis-label" + (mod ? " lewis-label--" + mod : "") + (M.small ? " lewis-label--small" : "") });

// water: O in the middle, one H on the right and one below, each bound by a line
function water(D, x, y, atom, hAtom, gap) {
  symbol(D, x, y, "O", { ...atom, pairs: O_LEWIS.pairs });
  symbol(D, x + gap, y, "H", hAtom);
  symbol(D, x, y + gap, "H", hAtom);
  link(D, x + atom.R * 0.75, y, x + gap - hAtom.R * 0.75, y);
  link(D, x, y + atom.R * 0.75, x, y + gap - hAtom.R * 0.85);
}

const scenes = M => [
  // 1 Vorab: Punkte oder Striche? the oxygen atom with dots and with pairs as lines
  {
    run: async D => {
      const I = M.intro;
      symbol(D, I.x[0], I.y, "O", { ...I.atom, ...O_LEWIS, dotPairs: true });
      symbol(D, I.x[1], I.y, "O", { ...I.atom, ...O_LEWIS });
      label(D, M, I.x[0], I.head, D.t("dots"));
      label(D, M, I.x[0], I.sub, D.t("lewisStrict"), "sub");
      label(D, M, I.x[1], I.head, D.t("pairsAsLines"));
      const school = [D.t("schoolLewisStart"), D.t("schoolLewisEnd")];
      if (I.subLines === 1) label(D, M, I.x[1], I.sub, school.join(" "), "sub");
      else school.forEach((line, i) => label(D, M, I.x[1], I.sub + i * 14, line, "sub"));
      D.calm();
    }
  },
  // 2 Valenzelektronen
  {
    run: async D => {
      const V = M.valence;
      const A = D.makeAtom(V.x, V.y, { sym: D.atomLabel("O"), tone: O.tone, shells: O.shells, k: V.k, valence: true });
      D.showAll(A);
      D.markOuter(A, 1);
      A.setCount("2, 6", true);
      D.calm();
    }
  },
  // 3 Symbol und Punkte
  {
    run: async D => {
      const S = M.symbol;
      const A = D.makeAtom(S.atom[0], S.atom[1], { sym: "", tone: O.tone, shells: O.shells, k: S.k, valence: true });
      D.showAll(A);
      D.markOuter(A, 1);
      arrow(D, S.arrow);
      symbol(D, S.lewis[0], S.lewis[1], "O", { ...S.atomLewis, ...O_LEWIS, dotPairs: true });
      label(D, M, S.atom[0], S.label, D.t("shellModel"), "sub");
      label(D, M, S.lewis[0], S.label, D.t("lewisNotation"), "sub");
      D.calm();
    }
  },
  // 4 Bindung in Wasser (H₂O): the atoms apart, then bound
  {
    run: async D => {
      const W = M.water, [ox, oy] = W.before.o;
      symbol(D, ox, oy, "O", { ...W.atom, ...O_LEWIS });
      symbol(D, W.before.h[0][0], W.before.h[0][1], "H", { ...W.hAtom, singles: ["left"] });
      symbol(D, W.before.h[1][0], W.before.h[1][1], "H", { ...W.hAtom, singles: ["top"] });
      arrow(D, W.arrow);
      water(D, W.after[0], W.after[1], W.atom, W.hAtom, W.gap);
      label(D, M, W.formula[0], W.formula[1], "H₂O");
      D.cheer();
    }
  },
  // 5 Zusammenfassung
  {
    run: async D => {
      const U = M.sum;
      U.x.forEach(x => D.el("rect", { x: x - U.w / 2, y: U.y, width: U.w, height: U.h, rx: 14, class: "sum-card" }));
      symbol(D, U.o[0], U.o[1], "O", { ...U.atom, ...O_LEWIS });
      water(D, U.water[0], U.water[1], U.atom, { R: U.atom.R * 0.85, size: U.atom.size }, U.gap);
      label(D, M, U.x[0], U.name, D.t("oxygenAtom"), "sub");
      label(D, M, U.x[1], U.name, D.t("waterName"), "sub");
      D.cheer();
    }
  }
];

export default {
  accent: "cyan",
  tools: chemistryTools,
  prepare: prepareChemistry,
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
