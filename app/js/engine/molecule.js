// Toolbox for chemistry explanations: atoms in the shell model, a small periodic table, Lewis symbols.
// Colours come from classes (tone-…, pt …) in css/engine/explainer.css; no text here.
import { loadElements, elementName } from "./elements.js";
import { categoryClass } from "../../lib/periodic-table/periodic-table.js";

const SHELL_RADII = [0, 22, 40, 58, 76];
const ROMAN = { 1: "I", 2: "II", 13: "III", 14: "IV", 15: "V", 16: "VI", 17: "VII", 18: "VIII" };
const MAIN_GROUPS = [1, 2, 13, 14, 15, 16, 17, 18];
// angles of the outer electrons when they come one by one: first one per side, then the second of each side
const SLOTS = [-90, 0, 90, 180, -45, 45, 135, 225];

// Lines of a text, for SVG text that has to break (pure, without drawing):
// wrapWords(text, max): at word boundaries, at most max characters a line; max 0 or a short text: one line.
// splitAfter(text, signs): two lines after the first of the signs (the sign stays at the end of line 1), otherwise one.
export function wrapWords(text, max) {
  if (!max || text.length <= max) return [text];
  const lines = [];
  for (const word of text.split(" ")) {
    const last = lines.length - 1;
    if (last >= 0 && (lines[last] + " " + word).length <= max) lines[last] += " " + word;
    else lines.push(word);
  }
  return lines;
}
export function splitAfter(text, signs) {
  const at = Math.min(...[...signs].map(sign => text.indexOf(sign)).filter(i => i >= 0));
  return Number.isFinite(at) ? [text.slice(0, at + 1).trim(), text.slice(at + 1).trim()] : [text];
}

// prepare of an explanation: the elements and their names in the language of the page
export async function prepareChemistry(t) {
  const elements = await loadElements();
  const elementNames = Object.fromEntries(elements.map(e => [e.symbol, elementName(e.symbol, t)]));
  return { elements, elementNames };
}

export function chemistryTools({ svg, el, txt, tween, wait, polar, ease, elements, elementNames }) {
  const back = ease.back;
  // o.valence (octet rule): electrons in their own layer above every line of every atom (moved to the end of the
  // drawing at each new atom), inner shells grey (class inner), the free place clearly (seat open)
  const electronLayer = () => {
    const layer = svg.querySelector(":scope > g.e-layer") || el("g", { class: "e-layer" });
    svg.appendChild(layer);
    return layer;
  };

  function makeAtom(x, y, o) {
    // o.k: atom larger or smaller; name and count line keep the normal font size
    const k = o.k || 1, place = (nx, ny) => "translate(" + nx + " " + ny + ")" + (k === 1 ? "" : " scale(" + k + ")");
    const g = el("g", { class: "tone-" + categoryClass(o.tone), transform: place(x, y) });
    const eg = o.valence ? el("g", { transform: place(x, y) }, electronLayer()) : g;
    const A = { g, eg, x, y, k, rings: [], es: [], seats: [], valence: !!o.valence };
    o.shells.forEach((s, i) => {
      const r = s.r || SHELL_RADII[i + 1];
      const dim = o.dimInner && i < o.shells.length - 1;
      const ring = el("circle", { r, class: "ring" + (dim ? " dim" : "") }, g);
      const C = 2 * Math.PI * r;
      ring.style.strokeDasharray = C;
      ring.style.strokeDashoffset = C;
      const angles = s.angles || Array.from({ length: s.n }, (_, k) => -90 + (s.n === 2 ? 180 : 360 / s.n) * k + (s.n === 8 ? 22.5 : 0));
      const es = angles.map(a => {
        const p = polar(r, a);
        const inner = o.valence && i < o.shells.length - 1;
        const e = o.valence
          ? el("circle", { cx: p[0], cy: p[1], r: 0, class: "e" + (inner ? " inner" : "") }, eg)
          : el("circle", { cx: p[0], cy: p[1], r: 0, class: "e", opacity: dim ? 0.3 : 1 }, g);
        e._a = a;
        e._r = r;
        return e;
      });
      A.rings.push({ el: ring, r, C });
      A.es.push(es);
    });
    (o.seats || []).forEach(a => {
      const r = A.rings[A.rings.length - 1].r, p = polar(r, a);
      A.seats.push(el("circle", { cx: p[0], cy: p[1], r: o.valence ? 6.5 : 5.5, class: "seat" + (o.valence ? " open" : ""), opacity: 0 }, eg));
    });
    const core = el("g", { transform: "scale(0)" }, g);
    el("circle", { r: 14, class: "atom-core" }, core);
    el("circle", { cx: -4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    el("circle", { cx: 4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    A.mouth = el("path", { d: "M-4 5 L4 5", class: "atom-mouth" }, core);
    A.core = core;
    const labelRadius = (o.labelR || A.rings[A.rings.length - 1].r) * k + (k > 1 ? 10 : 0);   // larger: below the glowing ring
    const counter = k === 1 ? {} : { transform: "scale(" + 1 / k + ")" };
    A.sym = txt(o.sym, { class: "sym", y: labelRadius + 28, opacity: 0, ...counter }, g);
    A.count = txt("", { class: "count", y: labelRadius + 52, ...counter }, g);   // enough room also for 20 px
    A.face = mood => {
      A.mouth.setAttribute("d", mood === "happy" ? "M-5 3 Q0 9 5 3" : mood === "sad" ? "M-5 7 Q0 1 5 7" : "M-4 5 L4 5");
    };
    A.setCount = (text, full) => {
      A.count.textContent = text;
      A.count.setAttribute("class", "count" + (full ? " full" : ""));
    };
    A.moveTo = (nx, ny) => {
      A.x = nx;
      A.y = ny;
      g.setAttribute("transform", place(nx, ny));
      if (eg !== g) eg.setAttribute("transform", place(nx, ny));
    };
    A.setAngle = (e, a) => {
      const p = polar(e._r, a);
      e._a = a;
      e.setAttribute("cx", p[0]);
      e.setAttribute("cy", p[1]);
    };
    return A;
  }

  async function popCore(A) {
    A.sym.setAttribute("opacity", 1);
    await tween(450, t => A.core.setAttribute("transform", "scale(" + t + ")"), back);
  }
  function popElectron(e) {
    return tween(260, t => e.setAttribute("r", Math.max(0, 5 * t)), back);
  }
  async function drawShell(A, i, stagger) {
    const ring = A.rings[i];
    await tween(500, t => { ring.el.style.strokeDashoffset = ring.C * (1 - t); });
    for (const e of A.es[i]) {
      popElectron(e);
      await wait(stagger == null ? 90 : stagger);
    }
    await wait(200);
  }
  async function buildAtom(A, fast) {
    await popCore(A);
    for (let i = 0; i < A.rings.length; i++) await drawShell(A, i, fast ? 30 : 90);
  }
  function showAll(A) {
    A.sym.setAttribute("opacity", 1);
    A.core.setAttribute("transform", "scale(1)");
    A.rings.forEach(r => { r.el.style.strokeDashoffset = 0; });
    A.es.forEach(es => es.forEach(e => e.setAttribute("r", 5)));
  }
  // ring i glows; with o.valence its electrons are the valence electrons (yellow), the ones inside grey
  function markOuter(A, i) {
    A.rings.forEach((r, k) => r.el.classList.toggle("outer", k === i));
    if (A.valence && i >= 0) A.es.forEach((es, k) => es.forEach(e => e.classList.toggle("inner", k < i)));
  }

  function miniTable(o = {}) {
    // compact: only the main groups (I, II | III to VIII), between them a dashed placeholder „transition groups“
    const cell = o.cell || 28, gap = o.gap == null ? 3 : o.gap, pitch = cell + gap;
    const GAP_COLUMNS = 2.6, columns = o.compact ? 8 + GAP_COLUMNS : 18;
    const column = group => !o.compact ? group : group <= 2 ? group : group - 10 + GAP_COLUMNS;
    const x0 = o.x == null ? (600 - columns * pitch + gap) / 2 : o.x;
    const y0 = o.y == null ? 40 : o.y;
    const g = el("g", { class: "pt-table" + (o.compact ? " pt-table--compact" : "") });
    const cells = [];
    if (o.compact) {
      const nx = x0 + 2 * pitch, nw = (GAP_COLUMNS - 0.2) * pitch - gap, ny = y0 + 3 * pitch, nh = 4 * pitch - gap;
      el("rect", { x: nx + 0.1 * pitch, y: ny, width: nw, height: nh, rx: 5, class: "pt-transition" }, g);
      if (o.transitionText) txt(o.transitionText, { x: nx + 0.1 * pitch + nw / 2, y: ny + nh / 2, class: "pt-transition__text" }, g);
    }
    elements.forEach(e => {
      let col, row;
      if (o.compact && !(e.group > 0 && (e.group <= 2 || e.group >= 13))) return;
      if (e.group > 0) { col = column(e.group); row = e.period; }
      else if (o.fBlock) { col = 3 + (e.number - (e.category === "lanthanoid" ? 57 : 89)); row = e.category === "lanthanoid" ? 8.4 : 9.4; }
      else return;
      const x = x0 + (col - 1) * pitch, y = y0 + (row - 1) * pitch;
      const cg = el("g", { class: "pt", "data-category": categoryClass(e.category), transform: "translate(" + x + " " + y + ")" }, g);
      el("rect", { width: cell, height: cell, rx: Math.max(2, cell / 7) }, cg);
      if (o.symbols !== false && cell >= 20) txt(e.symbol, { x: cell / 2, y: cell / 2 + 1, class: "pt-sym" }, cg);
      cells.push({ g: cg, x, y, number: e.number, symbol: e.symbol, group: e.group, period: e.period, category: e.category,
        main: e.group > 0 && (e.group <= 2 || e.group >= 13) });
    });
    const T = { g, cells, pitch, x0, y0, cell };
    T.mark = (matches, cls) => cells.forEach(c => c.g.classList.toggle(cls, !!matches(c)));
    T.cellAt = symbol => cells.find(c => c.symbol === symbol);
    T.center = c => [c.x + cell / 2, c.y + cell / 2];
    T.rowLabels = () => [1, 2, 3, 4, 5, 6, 7].map(p =>
      txt(String(p), { class: "pt-label", x: x0 - 10, y: y0 + (p - 1) * pitch + cell / 2 + 1, opacity: 0 }, g));
    T.groupLabels = () => [1, 2, 13, 14, 15, 16, 17, 18].map(group =>
      txt(ROMAN[group], { class: "pt-label", x: x0 + (column(group) - 1) * pitch + cell / 2, y: y0 - 10, opacity: 0 }, g));
    return T;
  }

  function lewisPos(i, n, R, d) {
    const side = i % 4;
    const onSide = (n > side ? 1 : 0) + (n > side + 4 ? 1 : 0);
    const offset = onSide === 2 ? (i < 4 ? -d : d) : 0;
    return [[offset, -R], [R, offset], [offset, R], [-R, offset]][side];
  }

  function lewis(x, y, sym, n, o = {}) {
    const R = o.R || 34, d = o.d || 8, dotR = o.dot || 5;
    const g = el("g", { transform: "translate(" + x + " " + y + ")" });
    const symbol = txt(sym, { class: "lsym", "font-size": o.size || 44 }, g);
    const L = { g, x, y, R, d, sym: symbol, dots: [] };
    for (let i = 0; i < n; i++) {
      const p = lewisPos(i, n, R, d);
      L.dots.push(el("circle", { cx: p[0], cy: p[1], r: o.hidden ? 0 : dotR, class: "e" }, g));
    }
    L.setSym = text => { symbol.textContent = text; };
    L.add = () => {
      const n2 = L.dots.length + 1;
      const moves = L.dots.map((c, i) => ({ c, from: [+c.getAttribute("cx"), +c.getAttribute("cy")], to: lewisPos(i, n2, R, d) }));
      const p = lewisPos(n2 - 1, n2, R, d);
      const added = el("circle", { cx: p[0], cy: p[1], r: 0, class: "e" }, g);
      L.dots.push(added);
      return Promise.all([
        tween(300, k => moves.forEach(m => {
          m.c.setAttribute("cx", m.from[0] + (m.to[0] - m.from[0]) * k);
          m.c.setAttribute("cy", m.from[1] + (m.to[1] - m.from[1]) * k);
        })),
        tween(260, k => added.setAttribute("r", Math.max(0, dotR * k)), back)
      ]);
    };
    return L;
  }

  // an ion or atomic core like the atoms of the bond film (ionic and metallic bond): light disc, full ring, coloured
  // core (tone), the charge sign ("+", "-" or none) as a white line in the middle. r = radius; everything grows with it
  function ion(x, y, o) {
    const r = o.r, k = r / 34, core = 13 * k + 4, h = core * 0.5;
    const g = el("g", { class: "tone-" + categoryClass(o.tone), transform: `translate(${x} ${y})` });
    el("circle", { r, class: "ion-bg" }, g);
    el("circle", { r, class: "ion-ring", "stroke-width": 3.2 * k + 0.6 }, g);
    el("circle", { r: core, class: "atom-core" }, g);
    if (o.sign) el("path", { d: `M${-h} 0 H${h}` + (o.sign === "+" ? ` M0 ${-h} V${h}` : ""), class: "ion-sign", "stroke-width": 2.6 * k + 1 }, g);
    g._x = x; g._y = y;
    g.moveTo = (nx, ny) => { g._x = nx; g._y = ny; g.setAttribute("transform", `translate(${nx} ${ny})`); };
    return g;
  }

  // a quiet arrow with heads at both ends (attraction, repulsion), from distance a to distance b from (x, y) in
  // direction angle (radians); starts hidden
  function pull(x, y, angle, a, b) {
    const c = Math.cos(angle), s = Math.sin(angle), h = 8;
    const p = d => [x + c * d, y + s * d];
    const [x1, y1] = p(a), [x2, y2] = p(b);
    const head = (px, py, dir) => `M${px - dir * c * h - s * h * 0.6} ${py - dir * s * h + c * h * 0.6} L${px} ${py} L${px - dir * c * h + s * h * 0.6} ${py - dir * s * h - c * h * 0.6}`;
    return el("path", { d: `M${x1} ${y1} L${x2} ${y2} ${head(x1, y1, -1)} ${head(x2, y2, 1)}`, class: "pull", opacity: 0 });
  }

  // the frame around a lattice of cols × rows (pitch apart, first centre at x0, y0), pad beyond the outer centres
  function latticeFrame(x0, y0, cols, rows, pitch, pad) {
    return el("rect", { x: x0 - pad, y: y0 - pad, width: (cols - 1) * pitch + 2 * pad, height: (rows - 1) * pitch + 2 * pad,
      rx: pad * 0.7, class: "lattice-frame" });
  }

  function atomLabel(sym) {
    return sym + "  (" + elementNames[sym] + ")";
  }

  // SVG text of several lines (from wrapWords, splitAfter or a list), each a tspan below the other;
  // middle: the block centred on attrs.y, otherwise line 1 on attrs.y
  function textLines(lines, attrs, { middle = false } = {}) {
    const node = txt(lines.length === 1 ? lines[0] : "", attrs);
    if (lines.length > 1) {
      lines.forEach((line, n) => {
        el("tspan", { x: attrs.x, dy: n ? "1.2em" : middle ? (-(lines.length - 1) * 0.6) + "em" : 0 }, node).textContent = line;
      });
    }
    return node;
  }

  return {
    SHELL_RADII, ROMAN, MAIN_GROUPS, SLOTS, atomLabel, textLines,
    makeAtom, popCore, popElectron, drawShell, buildAtom, showAll, markOuter, miniTable, lewis, lewisPos, ion, pull, latticeFrame
  };
}
