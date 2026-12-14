import { ELEMENTS, loadElementNames } from "./elements.js";

const SHELL_RADII = [0, 22, 40, 58, 76];
const ROMAN = { 1: "I", 2: "II", 13: "III", 14: "IV", 15: "V", 16: "VI", 17: "VII", 18: "VIII" };

export async function prepareChemie(lang) {
  return { names: await loadElementNames(lang) };
}

export function chemieWerkzeug({ el, txt, tween, wait, pol, ease, names }) {
  const back = ease.back;

  function makeAtom(x, y, o) {
    // o.k: Atom vergrößern/verkleinern; Name und Zählzeile bleiben in normaler Schriftgröße
    const k = o.k || 1, lage = (nx, ny) => "translate(" + nx + " " + ny + ")" + (k === 1 ? "" : " scale(" + k + ")");
    const g = el("g", { class: "tone-" + o.tone, transform: lage(x, y) });
    const A = { g, x, y, k, rings: [], es: [], seats: [] };
    o.shells.forEach((s, i) => {
      const r = s.r || SHELL_RADII[i + 1];
      const dim = o.dimInner && i < o.shells.length - 1;
      const ring = el("circle", { r, class: "ring" + (dim ? " dim" : "") }, g);
      const C = 2 * Math.PI * r;
      ring.style.strokeDasharray = C;
      ring.style.strokeDashoffset = C;
      const angles = s.angles || Array.from({ length: s.n }, (_, k) => -90 + (s.n === 2 ? 180 : 360 / s.n) * k + (s.n === 8 ? 22.5 : 0));
      const es = angles.map(a => {
        const p = pol(r, a);
        const e = el("circle", { cx: p[0], cy: p[1], r: 0, class: "e", opacity: dim ? 0.3 : 1 }, g);
        e._a = a;
        e._r = r;
        return e;
      });
      A.rings.push({ el: ring, r, C });
      A.es.push(es);
    });
    (o.seats || []).forEach(a => {
      const r = A.rings[A.rings.length - 1].r, p = pol(r, a);
      A.seats.push(el("circle", { cx: p[0], cy: p[1], r: 5.5, class: "seat", opacity: 0 }, g));
    });
    const core = el("g", { transform: "scale(0)" }, g);
    el("circle", { r: 14, class: "atom-core" }, core);
    el("circle", { cx: -4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    el("circle", { cx: 4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    A.mouth = el("path", { d: "M-4 5 L4 5", class: "atom-mouth" }, core);
    A.core = core;
    const labelRadius = (o.labelR || A.rings[A.rings.length - 1].r) * k + (k > 1 ? 10 : 0);   // größer: unter dem Leuchtring
    const gegen = k === 1 ? {} : { transform: "scale(" + 1 / k + ")" };
    A.sym = txt(o.sym, { class: "sym", y: labelRadius + 28, opacity: 0, ...gegen }, g);
    A.count = txt("", { class: "count", y: labelRadius + 52, ...gegen }, g);   // Abstand reicht auch für 20 px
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
      g.setAttribute("transform", lage(nx, ny));
    };
    A.setAngle = (e, a) => {
      const p = pol(e._r, a);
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
  function markOuter(A, i) {
    A.rings.forEach((r, k) => r.el.classList.toggle("outer", k === i));
  }

  function miniTable(o = {}) {
    // kompakt: nur die Hauptgruppen (I, II | III bis VIII), dazwischen ein gestrichelter Platzhalter „Nebengruppen“
    const cell = o.cell || 28, gap = o.gap == null ? 3 : o.gap, pitch = cell + gap;
    const LUECKE = 2.6, spalten = o.kompakt ? 8 + LUECKE : 18;
    const spalte = group => !o.kompakt ? group : group <= 2 ? group : group - 10 + LUECKE;
    const x0 = o.x == null ? (600 - spalten * pitch + gap) / 2 : o.x;
    const y0 = o.y == null ? 40 : o.y;
    const g = el("g", { class: "pt-table" + (o.kompakt ? " pt-table--kompakt" : "") });
    const cells = [];
    if (o.kompakt) {
      const nx = x0 + 2 * pitch, nw = (LUECKE - 0.2) * pitch - gap, ny = y0 + 3 * pitch, nh = 4 * pitch - gap;
      el("rect", { x: nx + 0.1 * pitch, y: ny, width: nw, height: nh, rx: 5, class: "pt-neben" }, g);
      if (o.nebenText) txt(o.nebenText, { x: nx + 0.1 * pitch + nw / 2, y: ny + nh / 2, class: "pt-neben__text" }, g);
    }
    ELEMENTS.forEach(e => {
      let col, row;
      if (o.kompakt && !(e.group > 0 && (e.group <= 2 || e.group >= 13))) return;
      if (e.group > 0) { col = spalte(e.group); row = e.period; }
      else if (o.fBlock) { col = 3 + (e.z - (e.cat === "lanthan" ? 57 : 89)); row = e.cat === "lanthan" ? 8.4 : 9.4; }
      else return;
      const x = x0 + (col - 1) * pitch, y = y0 + (row - 1) * pitch;
      const cg = el("g", { class: "pt", "data-cat": e.cat, transform: "translate(" + x + " " + y + ")" }, g);
      el("rect", { width: cell, height: cell, rx: Math.max(2, cell / 7) }, cg);
      if (o.symbols !== false && cell >= 20) txt(e.sym, { x: cell / 2, y: cell / 2 + 1, class: "pt-sym" }, cg);
      cells.push({ g: cg, x, y, z: e.z, sym: e.sym, group: e.group, period: e.period, cat: e.cat, main: e.group > 0 && (e.group <= 2 || e.group >= 13) });
    });
    const T = { g, cells, pitch, x0, y0, cell };
    T.mark = (matches, cls) => cells.forEach(c => c.g.classList.toggle(cls, !!matches(c)));
    T.cellAt = sym => cells.find(c => c.sym === sym);
    T.center = c => [c.x + cell / 2, c.y + cell / 2];
    T.rowLabels = () => [1, 2, 3, 4, 5, 6, 7].map(p =>
      txt(String(p), { class: "pt-label", x: x0 - 10, y: y0 + (p - 1) * pitch + cell / 2 + 1, opacity: 0 }, g));
    T.groupLabels = () => [1, 2, 13, 14, 15, 16, 17, 18].map(group =>
      txt(ROMAN[group], { class: "pt-label", x: x0 + (spalte(group) - 1) * pitch + cell / 2, y: y0 - 10, opacity: 0 }, g));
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

  function atomLabel(sym) {
    return sym + "  (" + names.elements[sym] + ")";
  }

  return {
    R: SHELL_RADII, ROMAN, atomLabel,
    makeAtom, popCore, popElectron, drawShell, buildAtom, showAll, markOuter, miniTable, lewis, lewisPos
  };
}
