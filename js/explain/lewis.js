import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";
import { ELEMENTS } from "../chemie/elements.js";

const SLOTS = [-90, 0, 90, 180, -45, 45, 135, 225];
const ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// Beschriftung „n Punkte: … Paare, … einzeln“ – erst ein Punkt pro Seite, dann Paare.
function dotCount(D, n) {
  if (n === 1) return D.t("oneDot");
  if (n === 8) return D.t("dotsFull");
  const pairs = Math.max(0, n - 4), singles = n - 2 * pairs;
  if (pairs === 0) return D.t("dotsSingles", { n: n, singles: singles });
  if (pairs === 1) return D.t("dotsOnePair", { n: n, singles: singles });
  return D.t("dotsPairs", { n: n, pairs: pairs, singles: singles });
}

const SIDE = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
function sideOffsets(side, k, R, d) {
  const sx = SIDE[side][0], sy = SIDE[side][1];
  if (k === 1) return [[sx * R, sy * R]];
  return sx === 0 ? [[-d, sy * R], [d, sy * R]] : [[sx * R, -d], [sx * R, d]];
}
function latom(D, x, y, sym, spec, o) {
  o = o || {};
  const R = o.R || 30, d = o.d || 8;
  const A = { x: x, y: y, R: R, dots: [], singles: [], pairs: [],
    sym: D.txt(sym, { class: "lsym", x: x, y: y, "font-size": o.size || 38 }) };
  spec.forEach(function (s) {
    const dots = sideOffsets(s.side, s.kind === "pair" ? 2 : 1, R, d).map(function (off) {
      const c = D.el("circle", { cx: x + off[0], cy: y + off[1], r: 5, class: "e" });
      c._off = off;
      A.dots.push(c);
      return c;
    });
    (s.kind === "pair" ? A.pairs : A.singles).push({ side: s.side, dots: dots });
  });
  A.moveTo = function (nx, ny) {
    A.x = nx; A.y = ny;
    A.sym.setAttribute("x", nx); A.sym.setAttribute("y", ny);
    A.dots.forEach(function (c) {
      if (!c._free) { c.setAttribute("cx", nx + c._off[0]); c.setAttribute("cy", ny + c._off[1]); }
    });
  };
  A.single = function (side) { return A.singles.find(function (s) { return s.side === side; }).dots[0]; };
  A.fade = function (op) { A.sym.setAttribute("opacity", op); A.dots.forEach(function (c) { c.setAttribute("opacity", op); }); };
  return A;
}
function moveAtoms(D, list, ms) {
  const from = list.map(function (m) { return [m.A.x, m.A.y]; });
  return D.tween(ms || 1000, function (t) {
    list.forEach(function (m, i) { m.A.moveTo(from[i][0] + (m.x - from[i][0]) * t, from[i][1] + (m.y - from[i][1]) * t); });
  });
}
function glide(D, dots, targets, ms) {
  const from = dots.map(function (c) { c._free = true; return [+c.getAttribute("cx"), +c.getAttribute("cy")]; });
  return D.tween(ms || 700, function (t) {
    dots.forEach(function (c, i) {
      c.setAttribute("cx", from[i][0] + (targets[i][0] - from[i][0]) * t);
      c.setAttribute("cy", from[i][1] + (targets[i][1] - from[i][1]) * t);
    });
  });
}
function pairMark(D, cx, cy, vertical) {
  const e = D.el("ellipse", { cx: cx, cy: cy, rx: vertical ? 11 : 19, ry: vertical ? 19 : 11, class: "pair", opacity: 0 });
  D.svg.insertBefore(e, D.svg.firstChild);
  return D.fadeIn(e);
}
function glowPulse(D, dots, times) {
  dots.forEach(function (c) { c.classList.add("glow"); });
  let p = Promise.resolve();
  for (let i = 0; i < (times || 2); i++) {
    p = p.then(function () {
      return D.tween(600, function (t) { dots.forEach(function (c) { c._r0 = c._r0 || +c.getAttribute("r"); c.setAttribute("r", c._r0 + 2.5 * Math.sin(Math.PI * t)); }); });
    });
  }
  return p;
}

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Lewis-Zeichen bleiben gleich groß; auf dem Handy stehen sie enger bzw. in zwei Reihen, lange Sätze umbrochen.
const PC = {
  cx: 300, wrap: 0,
  shell: { atom: 168, inner: 30, k: 1.6, wrap: 30 },   // Schalenmodell → Außenelektronen; Atom vergrößert, Satz zweizeilig
  dots: { atom: 150, R: 62, d: 14, size: 84, dot: 7, gap: 12, half: 10, note: 290 },   // N wird zum Lewis-Zeichen, groß; gap = Abstand Text–Punkt, half = halbe Texthöhe
  row: { big: [212, 60, 13, 64, 7], name: [312, "sym"], count: 340,   // Periode 2 Punkt für Punkt; big: y, R, d, Größe, Punkt
         mini: { x0: 180, pitch: 80, y: 30, R: 24, d: 5, size: 19, dot: 3.5, perRow: 4, rowGap: 58 } },   // kleine Reihe in zwei Reihen
  // zwei Reihen statt vier nebeneinander: Symbole größer; der Satz unten zweizeilig (am „·“)
  hands: { pos: [[190, 60], [410, 60], [190, 242], [410, 242]], R: 46, d: 10, size: 54, dot: 6, count: 76, note: 99, free: 400, freeSplit: true },
  pair: {                                               // H₂ und Cl₂
    h: { y: 92, from: [150, 450], to: [270, 330] }, shared: 138,
    cl: { y: 238, from: [130, 470], to: [252, 348] }, octet: 320
  },
  cl2: { y: [100, 256], x: [232, 368], title: 40, middle: 196, bondLabel: 26, end: 320 },   // weiter auseinander: „Bindung“ passt zwischen die Symbole
  nh3: { n: [300, 140], h: { right: [480, 376], left: [120, 224], bottom: [300, 216], bottomFrom: 300 }, name: 290, count: 316 }
};
const HANDY = {
  viewBox: "0 0 260 270",
  cx: 130, wrap: 32,
  shell: { atom: 140, inner: 22, k: 1, wrap: 32 },
  dots: { atom: 140, R: 42, d: 10, size: 56, dot: 5, gap: 12, half: 7, note: 252 },
  // kleine Reihe oben in zwei Zeilen zu je 4
  row: { big: [166, 44, 10, 58, 5], name: [234, "note text-bold"], count: 256,
         mini: { x0: 40, pitch: 60, y: 24, R: 20, d: 4, size: 16, dot: 2.6, perRow: 4, rowGap: 54 } },
  // N, O, F, Ne in zwei Reihen
  hands: { pos: [[65, 40], [195, 40], [65, 148], [195, 148]], R: 26, d: 7, size: 34, dot: 5, count: 44, note: 62, free: 250, freeSplit: false },
  pair: {
    h: { y: 60, from: [30, 230], to: [100, 160] }, shared: 104,
    cl: { y: 170, from: [40, 220], to: [82, 178] }, octet: 248
  },
  cl2: { y: [70, 190], x: [82, 178], title: 22, middle: 134, bondLabel: 26, end: 258 },
  nh3: { n: [130, 104], h: { right: [250, 200], left: [10, 48], bottom: [130, 180], bottomFrom: 262 }, name: 220, count: 254 }
};

// Satz in Zeilen zu höchstens max Zeichen; zuerst am „·“, sonst an Wortgrenzen; max 0: eine Zeile
function zeilenListe(D, lines, attrs) {
  const node = D.txt("", attrs);
  lines.forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : (-(lines.length - 1) * 0.6) + "em" }, node).textContent = line;
  });
  return node;
}
function zeilen(D, text, attrs, max) {
  if (!max || text.length <= max) return D.txt(text, attrs);
  let lines = text.split(" · ");
  if (lines.length < 2 || lines.some(function (l) { return l.length > max; })) {
    lines = [];
    text.split(" ").forEach(function (word) {
      const last = lines.length - 1;
      if (last >= 0 && (lines[last] + " " + word).length <= max) lines[last] += " " + word;
      else lines.push(word);
    });
  }
  const node = D.txt("", attrs);
  lines.forEach(function (line, n) {
    D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : (-(lines.length - 1) * 0.6) + "em" }, node).textContent = line;
  });
  return node;
}

function szenen(M) {
  const CX = M.cx;
  const say = function (D, text, attrs) { return zeilen(D, text, attrs, M.wrap); };

  function cl2(D, y) {
    const [xl, xr] = M.cl2.x;
    const L = latom(D, xl, y, "Cl", [{ side: "top", kind: "pair" }, { side: "left", kind: "pair" }, { side: "bottom", kind: "pair" }]);
    const Rr = latom(D, xr, y, "Cl", [{ side: "top", kind: "pair" }, { side: "right", kind: "pair" }, { side: "bottom", kind: "pair" }]);
    const bond = [D.el("circle", { cx: CX, cy: y - 8, r: 5, class: "e" }), D.el("circle", { cx: CX, cy: y + 8, r: 5, class: "e" })];
    return { L: L, R: Rr, bond: bond };
  }

  return [
  {
    run: async function (D) {
      const A = D.makeAtom(CX, M.shell.atom, { sym: D.atomLabel("N"), tone: "nichtmetall",
        shells: [{ n: 2 }, { n: 5, angles: SLOTS.slice(0, 5) }] });
      const k = M.shell.k;
      if (k !== 1) {                                          // Atom größer, Name und Zählzeile bleiben normal groß
        const r = A.rings[A.rings.length - 1].r + 10;
        A.g.setAttribute("transform", "translate(" + A.x + " " + A.y + ") scale(" + k + ")");
        [[A.sym, 28], [A.count, 52]].forEach(function ([node, dy]) {
          node.setAttribute("transform", "scale(" + 1 / k + ")");
          node.setAttribute("y", r * k + dy);
        });
      }
      await D.buildAtom(A);
      D.markOuter(A, 1);
      A.setCount(D.t("outerElectrons", { n: 5 }), true);
      await D.wait(900);
      await D.tween(900, function (t) {
        const op = 1 - 0.8 * t;
        A.rings[0].el.setAttribute("opacity", op);
        A.es[0].forEach(function (e) { e.setAttribute("opacity", op); });
      });
      D.fadeIn(zeilen(D, D.t("innerNotInvolved"), { class: "note small", x: CX, y: M.shell.inner, opacity: 0 }, M.shell.wrap));
      D.calm();
    }
  },
  {
    run: async function (D) {
      const Y = M.dots.atom;
      const A = D.makeAtom(CX, Y, { sym: "N", tone: "nichtmetall", shells: [{ n: 2 }, { n: 5, angles: SLOTS.slice(0, 5) }] });
      D.showAll(A);
      D.markOuter(A, 1);
      A.sym.setAttribute("opacity", 0);
      A.rings[0].el.setAttribute("opacity", 0.2);
      A.es[0].forEach(function (e) { e.setAttribute("opacity", 0.2); });
      await D.wait(800);
      const S = D.txt("N", { class: "lsym", x: CX, y: Y, "font-size": M.dots.size, opacity: 0 });
      const outer = A.es[1];
      const R = M.dots.R, d = M.dots.d, r0 = +outer[0].getAttribute("r");
      const from = outer.map(function (e) { return [+e.getAttribute("cx"), +e.getAttribute("cy")]; });
      const to = outer.map(function (e, i) { return D.lewisPos(i, 5, R, d); });
      await D.tween(1400, function (t) {
        A.core.setAttribute("opacity", 1 - t);
        A.rings[0].el.setAttribute("opacity", 0.2 * (1 - t));
        A.rings[1].el.setAttribute("opacity", 1 - t);
        A.es[0].forEach(function (e) { e.setAttribute("opacity", 0.2 * (1 - t)); });
        S.setAttribute("opacity", t);
        outer.forEach(function (e, i) {
          e.setAttribute("cx", from[i][0] + (to[i][0] - from[i][0]) * t);
          e.setAttribute("cy", from[i][1] + (to[i][1] - from[i][1]) * t);
          e.setAttribute("r", r0 + (M.dots.dot - r0) * t);
        });
      });
      // Beschriftungen: überall derselbe Abstand vom Punktrand (gap); oben/unten mittig, rechts/links bündig zum Punkt
      const sides = [D.t("top"), D.t("right"), D.t("bottom"), D.t("left")];
      const G = M.dots.gap, H = M.dots.half, aussen = R + M.dots.dot + G;
      const lage = [
        { x: CX, y: Y - aussen - H, cls: "" },
        { x: CX + aussen, y: Y, cls: " text-start" },
        { x: CX, y: Y + aussen + H, cls: "" },
        { x: CX - aussen, y: Y, cls: " text-end" }
      ];
      for (let i = 0; i < 4; i++) {
        D.fadeIn(D.txt(sides[i], { class: "note small" + lage[i].cls, x: lage[i].x, y: lage[i].y,
          "dominant-baseline": "central", opacity: 0 }), 300);
        await D.wait(250);
      }
      D.fadeIn(say(D, D.t("nitrogenLewis"), { class: "note", x: CX, y: M.dots.note, opacity: 0 }));
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const W = M.row, [by, bR, bd, bsize, bdot] = W.big, mini = W.mini;
      const row = ELEMENTS.filter(function (e) { return e.period === 2; }).sort(function (a, b) { return a.z - b.z; });
      const L = D.lewis(CX, by, "Li", 0, { R: bR, d: bd, size: bsize, dot: bdot });
      const name = D.txt("", { class: W.name[1], x: CX, y: W.name[0] });
      const count = D.txt("", { class: "count", x: CX, y: W.count });
      for (let k = 1; k <= 8; k++) {
        const e = row[k - 1];
        L.setSym(e.sym);
        name.textContent = D.t("elementMainGroup", { name: D.names.elements[e.sym], group: ROM[k - 1] });
        await L.add();
        count.textContent = dotCount(D, k);
        count.setAttribute("class", "count" + (k === 8 ? " full" : ""));
        D.lewis(mini.x0 + ((k - 1) % mini.perRow) * mini.pitch, mini.y + Math.floor((k - 1) / mini.perRow) * mini.rowGap, e.sym, k, { R: mini.R, d: mini.d, size: mini.size, dot: mini.dot });
        if (k === 8) D.cheer();
        await D.wait(k === 1 ? 1100 : 950);
      }
    }
  },
  {
    run: async function (D) {
      const H = M.hands;
      const list = [["N", 5], ["O", 6], ["F", 7], ["Ne", 8]];
      const syms = list.map(function (it, i) { return D.lewis(H.pos[i][0], H.pos[i][1], it[0], it[1], { R: H.R, d: H.d, size: H.size, dot: H.dot }); });
      await D.wait(600);
      for (let i = 0; i < list.length; i++) {
        const n = list[i][1], [x, y] = H.pos[i];
        const singles = syms[i].dots.filter(function (c, j) { return n <= (j % 4) + 4; });
        const k = singles.length;
        D.fadeIn(D.txt(k === 1 ? D.t("singleOne") : D.t("singleMany", { n: k }), { class: "count" + (k ? " full" : ""), x: x, y: y + H.count, opacity: 0 }), 300);
        D.fadeIn(D.txt(k === 0 ? D.t("noBond") : k === 1 ? D.t("bondOne") : D.t("bondMany", { n: k }), { class: "note small", x: x, y: y + H.note, opacity: 0 }), 300);
        if (k) await glowPulse(D, singles, 2); else await D.wait(900);
        singles.forEach(function (c) { c.setAttribute("r", H.dot); });
      }
      const frei = D.t("freeHand"), mitte = frei.indexOf(" · ");
      D.fadeIn(H.freeSplit && mitte > 0
        ? zeilenListe(D, [frei.slice(0, mitte), frei.slice(mitte + 3)], { class: "note", x: CX, y: H.free, opacity: 0 })
        : say(D, frei, { class: "note", x: CX, y: H.free, opacity: 0 }));
      D.calm();
    }
  },
  {
    run: async function (D) {
      const P = M.pair, hy = P.h.y, cy = P.cl.y;
      const H1 = latom(D, P.h.from[0], hy, "H", [{ side: "right", kind: "single" }], { R: 22, size: 32 });
      const H2 = latom(D, P.h.from[1], hy, "H", [{ side: "left", kind: "single" }], { R: 22, size: 32 });
      await D.wait(500);
      await moveAtoms(D, [{ A: H1, x: P.h.to[0], y: hy }, { A: H2, x: P.h.to[1], y: hy }], 900);
      await glide(D, [H1.single("right"), H2.single("left")], [[CX, hy - 8], [CX, hy + 8]], 600);
      await pairMark(D, CX, hy, true);
      D.fadeIn(say(D, D.t("sharedPairBond"), { class: "note small", x: CX, y: P.shared, opacity: 0 }));
      await D.wait(700);
      const C1 = latom(D, P.cl.from[0], cy, "Cl", [{ side: "top", kind: "pair" }, { side: "left", kind: "pair" }, { side: "bottom", kind: "pair" }, { side: "right", kind: "single" }]);
      const C2 = latom(D, P.cl.from[1], cy, "Cl", [{ side: "top", kind: "pair" }, { side: "right", kind: "pair" }, { side: "bottom", kind: "pair" }, { side: "left", kind: "single" }]);
      await D.wait(500);
      await moveAtoms(D, [{ A: C1, x: P.cl.to[0], y: cy }, { A: C2, x: P.cl.to[1], y: cy }], 1000);
      await glide(D, [C1.single("right"), C2.single("left")], [[CX, cy - 8], [CX, cy + 8]], 600);
      await pairMark(D, CX, cy, true);
      const o1 = D.el("circle", { cx: P.cl.to[0], cy: cy, r: 52, class: "octet", opacity: 0 });
      const o2 = D.el("circle", { cx: P.cl.to[1], cy: cy, r: 52, class: "octet", opacity: 0 });
      await D.fadeIn(o1); await D.wait(500); await D.fadeOut(o1, 300);
      await D.fadeIn(o2); await D.wait(500);
      await D.fadeIn(o1, 300);
      say(D, D.t("chlorineOctet"), { class: "count full", x: CX, y: P.octet });
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const K = M.cl2;
      D.txt(D.t("lewisNotation"), { class: "note small", x: CX, y: K.title });
      cl2(D, K.y[0]);
      const lbl = D.txt(D.t("lewisNotation"), { class: "note small", x: CX, y: K.middle });
      const m = cl2(D, K.y[1]);
      await D.wait(900);
      lbl.textContent = D.t("valenceFormula");
      lbl.setAttribute("style", "fill: var(--accent-text); font-weight: 700");
      function morph(dots, x1, y1, x2, y2) {
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
        const line = D.el("line", { x1: cx, y1: cy, x2: cx, y2: cy, class: "vline" });
        return D.tween(700, function (t) {
          dots.forEach(function (c) { c.setAttribute("r", 5 * (1 - t)); });
          line.setAttribute("x1", cx + (x1 - cx) * t); line.setAttribute("y1", cy + (y1 - cy) * t);
          line.setAttribute("x2", cx + (x2 - cx) * t); line.setAttribute("y2", cy + (y2 - cy) * t);
        });
      }
      const y = K.y[1], R = 30, Lh = 11, half = (K.x[1] - K.x[0]) / 2 - 22;
      await morph(m.bond, CX - half, y, CX + half, y);
      D.fadeIn(D.txt(D.t("bond"), { class: "note small", x: CX, y: y + K.bondLabel, opacity: 0 }), 300);
      await D.wait(500);
      const jobs = [];
      [m.L, m.R].forEach(function (A) {
        A.pairs.forEach(function (p) {
          if (p.side === "top")    jobs.push(morph(p.dots, A.x - Lh, y - R, A.x + Lh, y - R));
          if (p.side === "bottom") jobs.push(morph(p.dots, A.x - Lh, y + R, A.x + Lh, y + R));
          if (p.side === "left")   jobs.push(morph(p.dots, A.x - R, y - Lh, A.x - R, y + Lh));
          if (p.side === "right")  jobs.push(morph(p.dots, A.x + R, y - Lh, A.x + R, y + Lh));
        });
      });
      await Promise.all(jobs);
      D.fadeIn(D.txt(D.t("pairBecomesLine"), { class: "note", x: CX, y: K.end, opacity: 0 }));
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const Q = M.nh3, [nx, ny] = Q.n, Hs = Q.h;
      const N = latom(D, nx, ny, "N", [{ side: "top", kind: "pair" }, { side: "right", kind: "single" }, { side: "bottom", kind: "single" }, { side: "left", kind: "single" }], { R: 32, size: 44 });
      await D.wait(400);
      await glowPulse(D, [N.single("right"), N.single("bottom"), N.single("left")], 2);
      const HR = latom(D, Hs.right[0], ny, "H", [{ side: "left", kind: "single" }], { R: 22, size: 32 });
      const HB = latom(D, nx, Hs.bottomFrom, "H", [{ side: "top", kind: "single" }], { R: 22, size: 32 });
      const HL = latom(D, Hs.left[0], ny, "H", [{ side: "right", kind: "single" }], { R: 22, size: 32 });
      [HR, HB, HL].forEach(function (H) { H.fade(0); });
      await D.tween(500, function (t) { [HR, HB, HL].forEach(function (H) { H.fade(t); }); });
      await moveAtoms(D, [{ A: HR, x: Hs.right[1], y: ny }, { A: HB, x: nx, y: Hs.bottom[1] }, { A: HL, x: Hs.left[1], y: ny }], 1000);
      await Promise.all([
        glide(D, [N.single("right"), HR.single("left")], [[nx + 38, ny - 8], [nx + 38, ny + 8]], 600),
        glide(D, [N.single("bottom"), HB.single("top")], [[nx - 8, ny + 38], [nx + 8, ny + 38]], 600),
        glide(D, [N.single("left"), HL.single("right")], [[nx - 38, ny - 8], [nx - 38, ny + 8]], 600)
      ]);
      pairMark(D, nx + 38, ny, true); pairMark(D, nx, ny + 38, false); await pairMark(D, nx - 38, ny, true);
      await D.fadeIn(D.el("circle", { cx: nx, cy: ny, r: 48, class: "octet", opacity: 0 }));
      D.fadeIn(D.txt(D.t("ammonia"), { class: "sym", x: nx, y: Q.name, opacity: 0 }));
      say(D, D.t("ammoniaCount"), { class: "count full", x: nx, y: Q.count });
      D.cheer();
    }
  }
  ];
}

register("lewis", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "96 -14 409 335",
    "113 18 375 307",
    "72 -11 455 372",
    "32 -6 536 438",
    "81 2 438 358",
    "98 8 405 331",
    "70 20 460 376"
  ],
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
