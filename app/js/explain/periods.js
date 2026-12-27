import { chemistryTools, prepareChemistry } from "../engine/molecule.js";
import { url } from "../core/paths.js";

// The periodic table in the style of the flashcard (assets/images/chemistry/card-periods.svg): only the main groups
// I–VIII and a few periods, period orange, main group blue, metals purple, nonmetals green, electronegativity red.
// Colours come from classes (pt-card, trend-arrow) in css/engine/explainer.css.
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
const PC = {
  card: { x: 60, y: 56, w: 480, h: 228 },
  // small table at the top, Na and Cl as atoms below their boxes, the caption below the atom
  small: { x: 149, y: 38, w: 44, h: 34, g: 8 }, side: "left",
  atoms: { y: 256, k: 0.75, under: true, caption: [334], twoLines: false },
  big: { x: 143, y: 86, w: 44, h: 34, g: 8 }, metalNotes: { top: 50, bottom: 268 },
  en: { x: 123, y: 96, w: 44, h: 34, g: 8 }, enTop: 46,
  sum: { x: 91, y: 70, w: 46, h: 36, g: 8 }, sumTop: 22, shift: 62,
  arrow: { t: 13, head: 24, gap: 30, small: false },
  smallSymbols: false
};
const PHONE = {
  viewBox: "0 0 260 270",
  card: { x: 0, y: 70, w: 260, h: 124 },
  // labels below the table; atoms side by side, symbol and caption on two lines
  small: { x: 24, y: 30, w: 23, h: 18, g: 4 }, side: "below",
  atoms: { y: 184, k: 0.42, under: false, x: [70, 190], caption: [236, 254], twoLines: true },
  big: { x: 20, y: 52, w: 24, h: 22, g: 4 }, metalNotes: { top: 26, bottom: 176 },
  en: { x: 10, y: 60, w: 24, h: 22, g: 4 }, enTop: 30,
  sum: { x: 32, y: 52, w: 22, h: 20, g: 4 }, sumTop: 22, shift: 40,
  arrow: { t: 9, head: 16, gap: 18, small: true },
  smallSymbols: true
};

const ROWS = [
  ["H", "", "", "", "", "", "", "He"],
  ["Li", "Be", "B", "C", "N", "O", "F", "Ne"],
  ["Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"],
  ["K", "Ca", "Ga", "Ge", "As", "Se", "Br", "Kr"]
];
const ROW5 = ["Rb", "Sr", "In", "Sn", "Sb", "Te", "I", "Xe"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const METALS = ["Li", "Be", "Na", "Mg", "Al", "K", "Ca", "Ga", "Rb", "Sr", "In", "Sn"];
const NONMETALS = ["H", "He", "C", "N", "O", "F", "Ne", "P", "S", "Cl", "Ar", "Se", "Br", "Kr", "I", "Xe"];
// electronegativity (Pauling) of the main group elements in periods 1–4; noble gases have none
const EN = { H: 2.2, Li: 1.0, Be: 1.6, B: 2.0, C: 2.6, N: 3.0, O: 3.4, F: 4.0, Na: 0.9, Mg: 1.3, Al: 1.6, Si: 1.9, P: 2.2, S: 2.6, Cl: 3.2,
  K: 0.8, Ca: 1.0, Ga: 1.8, Ge: 2.0, As: 2.2, Se: 2.6, Br: 3.0 };
const enLevel = v => Math.min(5, 1 + Math.floor((v - 0.8) / 0.65));   // 0.8 … 4.0 in five shades
const NA = { sym: "Na", tone: "alkali", col: 0, shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] };
const CL = { sym: "Cl", tone: "halogen", col: 6, shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }] };

function scenes(M) {
  const A = M.arrow;
  // the table in card style; look(sym, period, col) gives { cls, sym } for a box (cls: modifier of pt-card,
  // sym: modifier of the symbol or true) or nothing (grey box, no symbol)
  function table(D, T, o = {}) {
    const rows = o.rows || ROWS, px = T.w + T.g, py = T.h + T.g, groups = o.groups || [];
    const cx = col => T.x + col * px + T.w / 2, cy = row => T.y + row * py + T.h / 2;
    const pad = T.g / 2;   // frame line in the middle of the gap between the boxes
    groups.forEach(col => D.el("rect", { x: T.x + col * px - pad, y: T.y - 30, width: T.w + 2 * pad,
      height: rows.length * py + 30 - T.g + 4, rx: 8, class: "pt-card-frame pt-card-frame--group" }));
    ROMAN.forEach((r, col) => D.txt(r, { x: cx(col), y: T.y - 10,
      class: "pt-card__head" + (groups.includes(col) ? " pt-card__head--group" : "") + (M.smallSymbols ? " pt-card__head--small" : "") }));
    rows.forEach((row, r) => row.forEach((sym, col) => {
      if (!sym) return;
      const look = (o.look && o.look(sym, r + 1, col)) || {};
      D.el("rect", { x: T.x + col * px, y: T.y + r * py, width: T.w, height: T.h, rx: 5,
        class: "pt-card" + (look.cls ? " pt-card--" + look.cls : "") });
      if (look.sym) D.txt(sym, { x: cx(col), y: cy(r), class: "pt-card__sym" + (M.smallSymbols ? " pt-card__sym--small" : "")
        + (look.sym === true ? "" : " pt-card__sym--" + look.sym) });
    }));
    if (o.period) D.el("rect", { x: T.x - pad, y: T.y + (o.period - 1) * py - pad, width: 8 * px - T.g + 2 * pad, height: T.h + 2 * pad, rx: 8,
      class: "pt-card-frame pt-card-frame--period" });
    return { cx, cy, right: T.x + 8 * px - T.g, bottom: T.y + rows.length * py - T.g };
  }
  // a fat arrow from (x1, y1) to (x2, y2), the text along it, upright
  function trend(D, x1, y1, x2, y2, kind, text) {
    const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1), t = A.t, head = A.head;
    const g = D.el("g", { transform: `translate(${x1} ${y1}) rotate(${a})` });
    D.el("path", { d: `M0 ${-t} H${len - head} V${-t - head * 0.4} L${len} 0 L${len - head} ${t + head * 0.4} V${t} H0 Z`,
      class: "trend-arrow trend-arrow--" + kind }, g);
    const mid = (len - head) / 2;
    D.txt(text, { x: mid, y: 0, class: "trend-arrow__text" + (A.small ? " trend-arrow__text--small" : ""),
      transform: Math.abs(a) > 90 ? `rotate(180 ${mid} 0)` : "" }, g);
  }
  const note = (D, text, x, y, cls) => D.txt(text, { class: "note text-bold " + cls, x, y });

  // Na and Cl as atoms, each with its caption: below its box (PC) or side by side (phone)
  function atoms(D, t, caption, cls, o = {}) {
    const S = M.atoms;
    [NA, CL].forEach((a, i) => {
      const x = S.under ? t.cx(a.col) : S.x[i];
      const atom = D.makeAtom(x, S.y, { sym: "", tone: a.tone, shells: a.shells, k: S.k, ...o });
      D.showAll(atom);
      if (o.valence) D.markOuter(atom, 2);
      if (S.twoLines) {
        note(D, a.sym, x, S.caption[0], cls);
        D.txt(caption(a), { class: "note small " + cls, x, y: S.caption[1] });
      } else note(D, a.sym + ": " + caption(a), x, S.caption[0], cls);
    });
  }

  return [
    // before: the picture of the flashcard
    {
      run: async D => {
        const svg = await D.image(url("assets/images/chemistry/card-periods.svg"));
        if (svg) {
          const C = M.card;
          Object.entries({ x: C.x, y: C.y, width: C.w, height: C.h }).forEach(([k, v]) => svg.setAttribute(k, v));
          D.svg.append(svg);
        }
        D.calm();
      }
    },
    // period = shells: period 3 framed, Na and Cl with their three shells
    {
      run: async D => {
        const T = M.small;
        const t = table(D, T, { period: 3, look: (sym, p) => sym === "Na" || sym === "Cl" ? { cls: "period", sym: true } : p === 3 ? { cls: "period-light" } : null });
        if (M.side === "left") {
          note(D, D.t("periodName", { n: 3 }), T.x - 16, t.cy(2) - 2, "text-row text-end");
          D.txt(D.t("shellsEqual", { n: 3 }), { class: "note small text-row text-end", x: T.x - 16, y: t.cy(2) + 18 });
        } else note(D, D.t("periodName", { n: 3 }) + " " + D.t("shellsEqual", { n: 3 }), (T.x + t.right) / 2, t.bottom + 20, "text-row");
        atoms(D, t, () => D.t("shells", { n: 3 }), "text-row");
        D.cheer();
      }
    },
    // main group = valence electrons: groups I and VII framed, Na and Cl with their valence electrons
    {
      run: async D => {
        const T = M.small;
        const t = table(D, T, { groups: [NA.col, CL.col], look: (sym, p, col) => sym === "Na" || sym === "Cl" ? { cls: "group", sym: true }
          : col === NA.col || col === CL.col ? { cls: "group-light" } : null });
        atoms(D, t, a => a === NA ? D.t("valenceOne") : D.t("valenceMany", { n: 7 }), "text-col", { valence: true });
        D.cheer();
      }
    },
    // metals and nonmetals
    {
      run: async D => {
        const T = M.big;
        const t = table(D, T, { look: sym => METALS.includes(sym) ? { cls: "metal", sym: true }
          : NONMETALS.includes(sym) ? { cls: "nonmetal", sym: true } : { sym: "muted" } });
        D.txt(D.t("metalsWhere"), { class: "note text-bold text-metal text-start", x: T.x, y: M.metalNotes.bottom });
        D.txt(D.t("nonmetalsWhere"), { class: "note text-bold text-nonmetal text-end", x: t.right, y: M.metalNotes.top });
        D.calm();
      }
    },
    // electronegativity: the darker, the stronger; arrows to the right and upwards
    {
      run: async D => {
        const T = M.en;
        const t = table(D, T, { look: sym => EN[sym] == null ? { sym: "muted" }
          : { cls: "en-" + enLevel(EN[sym]), sym: enLevel(EN[sym]) > 3 ? true : "dark" } });
        trend(D, T.x, M.enTop, t.right, M.enTop, "en", D.t("enIncreases"));
        trend(D, t.right + A.gap, t.bottom, t.right + A.gap, T.y - 30, "en", D.t("increases"));
        D.calm();
      }
    },
    // summary: main group and period at the edges, metals and nonmetals parallel across the table,
    // electronegativity twice (below to the right, on the right upwards)
    {
      run: async D => {
        const T = M.sum;
        const t = table(D, T, { rows: ROWS.concat([ROW5]), look: sym => METALS.includes(sym) ? { cls: "metal-light" }
          : NONMETALS.includes(sym) ? { cls: "nonmetal-light" } : null });
        trend(D, T.x, M.sumTop, t.right, M.sumTop, "group", D.t("sumGroup"));
        trend(D, T.x - A.gap - 6, T.y, T.x - A.gap - 6, t.bottom, "period", D.t("sumPeriod"));
        const gx = t.cx(0), gy = t.cy(3), dx = t.cx(6) - gx, dy = t.cy(0) - 4 - gy;
        trend(D, gx, gy, gx + dx, gy + dy, "nonmetal", D.t("nonmetals"));
        const px = t.cx(7), py = gy + dy * (px - gx) / dx + M.shift;
        trend(D, px, py, px - dx, py - dy, "metal", D.t("metals"));
        trend(D, T.x, t.bottom + A.gap, t.right, t.bottom + A.gap, "en", D.t("electronegativity"));
        trend(D, t.right + A.gap, t.bottom, t.right + A.gap, T.y, "en", D.t("electronegativity"));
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
