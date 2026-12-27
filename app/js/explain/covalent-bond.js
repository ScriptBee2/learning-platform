import { chemistryTools, prepareChemistry } from "../engine/molecule.js";

// Covalent bond, as the ionic bond: first in general (two non-metal atoms drawn as chlorine, named only by their kind
// in the first step), then the example water, the properties of substances made
// of molecules and the summary. The outer shells only cross a little (design: overlapping atoms).
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
const PC = {
  cx: 300,
  // first step: the two atoms apart, side by side
  apart: { pos: [[128, 160], [472, 160]], k: 1.4 },
  // sharing: they start apart and move together
  share: { cx: 300, cy: 160, k: 1.4, gap: 172 },
  angle: { one: 30 },
  // water: oxygen in the middle, a hydrogen on each side; the shells cross at ±cross (seen from oxygen), hR = shell of H
  water: { cross: 35, hR: 30 },
  example: { cx: 300, cy: 160, k: 1.3, apart: 170 },
  // molecules: water molecules moving about freely
  molecules: { s: 1, list: [[110, 90], [300, 70], [490, 100], [170, 220], [380, 200], [520, 260], [80, 290], [270, 300]] },
  // summary: three cards side by side, arrows between them; content in the middle, the name at the bottom
  sum: { w: 168, h: 170, cards: [[18, 90], [216, 90], [414, 90]], content: [84, 85], caption: [84, 148], anchor: "middle",
    arrows: [[201, 181], [399, 181]] }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130,
  // first step: the two atoms one above the other (the names would not fit side by side)
  apart: { pos: [[130, 52], [130, 172]], k: 0.6 },
  share: { cx: 130, cy: 135, k: 0.75, gap: 90 },
  angle: { one: 30 },
  water: { cross: 35, hR: 30 },
  example: { cx: 130, cy: 120, k: 0.75, apart: 95 },
  molecules: { s: 0.9, list: [[50, 40], [140, 30], [220, 60], [80, 120], [180, 140], [40, 210], [130, 230], [220, 220]] },
  // summary: the three cards one below the other, the name on the right
  sum: { w: 244, h: 80, cards: [[8, 6], [8, 95], [8, 184]], content: [74, 40], caption: [170, 47], anchor: "start", arrows: [] }
};
const ATOM = { valence: true };
const deg = Math.PI / 180;

function scenes(M) {
  const CX = M.cx;

  // oxygen: two pairs (top, bottom) and one single electron on each side, beside it a free place (seats)
  function oxygen(D, x, y, k, sym, seats) {
    return D.makeAtom(x, y, { ...ATOM, tone: "nonmetal", sym, k, dimInner: true, seats: seats ? [-15, 195] : [],
      shells: [{ n: 2 }, { n: 6, angles: [-105, -75, 75, 105, 15, 165] }] });
  }
  // hydrogen: one shell, its electron towards oxygen (side +1: right of oxygen), the free place beside it
  function hydrogen(D, x, y, k, r, sym, side, seat) {
    const toward = side > 0 ? 180 : 0;
    return D.makeAtom(x, y, { ...ATOM, tone: "nonmetal", sym, k, seats: seat ? [toward - 15 * side] : [],
      shells: [{ r, n: 1, angles: [toward + 15 * side] }] });
  }

  // where hydrogen stands so that the shells cross at ±cross seen from oxygen, and the angle of the lower crossing
  // point seen from hydrogen (right side; the left side is mirrored)
  function crossing(r1, r2, cross) {
    const px = r1 * Math.cos(cross * deg), py = r1 * Math.sin(cross * deg);
    const d = px + Math.sqrt(r2 * r2 - py * py);
    return { d, atH: Math.atan2(py, px - d) / deg };
  }

  // oxygen and the two hydrogens move together; each pair: the oxygen electron to the upper crossing point,
  // the hydrogen electron to the lower one; a light field around each shared pair
  async function shareWater(D, O, Hs, W, animate) {
    const r1 = D.SHELL_RADII[2] * W.k, r2 = W.hR * W.k, c = crossing(r1, r2, W.cross);
    const starts = Hs.map(H => H.x);
    const move = t => Hs.forEach((H, i) => H.moveTo(starts[i] + (O.x + (i ? 1 : -1) * c.d - starts[i]) * t, O.y));
    if (animate) await D.tween(1300, move); else move(1);
    const oBond = [O.es[1][5], O.es[1][4]], hBond = Hs.map(H => H.es[0][0]);
    [...oBond, ...hBond].forEach(e => e.classList.add("bond"));
    const oTo = [180 + W.cross, -W.cross], hTo = [180 - c.atH, c.atH];
    const oFrom = oBond.map(e => e._a), hFrom = hBond.map(e => e._a);
    const turn = t => {
      oBond.forEach((e, i) => O.setAngle(e, oFrom[i] + (oTo[i] - oFrom[i]) * t));
      hBond.forEach((e, i) => Hs[i].setAngle(e, hFrom[i] + (hTo[i] - hFrom[i]) * t));
    };
    if (animate) await D.tween(900, turn); else turn(1);
    const px = r1 * Math.cos(W.cross * deg), py = r1 * Math.sin(W.cross * deg);
    const fields = [-1, 1].map(side => {
      const f = D.el("ellipse", { cx: O.x + side * px, cy: O.y, rx: 9 * W.k, ry: py + 8 * W.k, class: "pair", opacity: 0 });
      D.svg.insertBefore(f, D.svg.firstChild);
      return f;
    });
    if (animate) await Promise.all(fields.map(f => D.fadeIn(f))); else fields.forEach(f => f.setAttribute("opacity", 1));
    [O, ...Hs].forEach(a => a.face("happy"));
  }

  // the three atoms of water, apart (with names and free places) or moved together
  async function waterAtoms(D, W, names, seats) {
    const O = oxygen(D, W.cx, W.cy, W.k, names[1], seats);
    const Hs = [-1, 1].map((side, i) => hydrogen(D, W.cx + side * W.apart, W.cy, W.k, W.hR, names[i ? 2 : 0], side, seats));
    await Promise.all([O, ...Hs].map(a => D.buildAtom(a, true)));
    D.markOuter(O, 1); Hs.forEach(H => D.markOuter(H, 0));
    [O, ...Hs].forEach(a => a.face("sad"));
    return { O, Hs };
  }

  // two chlorine atoms (own valence electrons that stay, bonding electrons each), centred on cx, gap apart, or at
  // at.pos
  function pairAtoms(D, o, at) {
    const r = D.SHELL_RADII[o.shell];
    const angles = o.ownAngles.concat(o.bondAngles);
    const shellsL = o.inner.concat([{ r, n: angles.length, angles }]);
    const shellsR = o.inner.concat([{ r, n: angles.length, angles: angles.map(a => 180 - a) }]);
    const common = { ...ATOM, tone: o.tone, dimInner: true, k: at.k, sym: o.sym || "" };
    const [pl, pr] = at.pos || [[at.cx - at.gap, at.cy], [at.cx + at.gap, at.cy]];
    const L = D.makeAtom(pl[0], pl[1], { ...common, shells: shellsL, seats: o.seatsL || [] });
    const R = D.makeAtom(pr[0], pr[1], { ...common, shells: shellsR, seats: o.seatsR || [] });
    return { L, R, r, top: o.inner.length };
  }
  const CL = { tone: "halogen", shell: 3, inner: [{ n: 2 }, { n: 8 }], ownAngles: [70, 114, 158, 202, 246, 290], bondAngles: [0] };

  // they move together until the outer shells cross at ±angle; the two bonding electrons go to the crossing points
  async function share(D, L, R, r, top, angle, at) {
    const rk = r * at.k, half = rk * Math.cos(angle * deg), l0 = L.x, r0 = R.x;
    await D.tween(1300, t => { L.moveTo(l0 + (at.cx - half - l0) * t, at.cy); R.moveTo(r0 + (at.cx + half - r0) * t, at.cy); });
    const eL = L.es[top].at(-1), eR = R.es[top].at(-1), a0 = eL._a, b0 = eR._a;
    [eL, eR].forEach(e => e.classList.add("bond"));
    await D.tween(900, t => { L.setAngle(eL, a0 + (-angle - a0) * t); R.setAngle(eR, b0 + (180 - angle - b0) * t); });
    const pair = D.el("ellipse", { cx: at.cx, cy: at.cy, rx: 12 * at.k, ry: rk * Math.sin(angle * deg) + 10 * at.k, class: "pair", opacity: 0 });
    D.svg.insertBefore(pair, D.svg.firstChild);
    await D.fadeIn(pair);
    L.face("happy"); R.face("happy");
  }

  // level 1: two non-metal atoms apart (drawn as chlorine), a free place on each, named by their kind ·
  // 2: they move together and share a pair, without names
  async function nonmetalScene(D, level) {
    const { L, R, r, top } = pairAtoms(D, { ...CL, sym: level === 1 ? D.t("nonmetalAtom") : "",
      seatsL: level === 1 ? [-30] : [], seatsR: level === 1 ? [210] : [] }, level === 1 ? M.apart : M.share);
    await Promise.all([D.buildAtom(L, true), D.buildAtom(R, true)]);
    D.markOuter(L, top); D.markOuter(R, top);
    L.face("sad"); R.face("sad");
    if (level === 1) {
      await Promise.all([D.fadeIn(L.seats[0]), D.fadeIn(R.seats[0])]);
      D.calm();
      return;
    }
    await D.wait(800);
    await share(D, L, R, r, top, M.angle.one, M.share);
    D.cheer();
  }

  // a water molecule: the oxygen disc, the two smaller hydrogen discs below it at an angle, the shared pairs green
  function waterMolecule(D, x, y, s, tilt) {
    const g = D.el("g", { transform: `translate(${x} ${y}) rotate(${tilt})` });
    const rO = 20 * s, rH = 13 * s, d = 24 * s;
    [-52, 52].forEach(a => {
      const hx = Math.sin(a * deg) * d, hy = Math.cos(a * deg) * d;
      g.appendChild(D.ion(hx, hy, { tone: "nonmetal", r: rH }));
    });
    g.appendChild(D.ion(0, 0, { tone: "nonmetal", r: rO }));
    [-52, 52].forEach(a => {
      const ex = Math.sin(a * deg) * rO * 0.92, ey = Math.cos(a * deg) * rO * 0.92;
      [-1, 1].forEach(j => D.el("circle", { cx: ex + j * 3 * Math.cos(a * deg), cy: ey - j * 3 * Math.sin(a * deg), r: 3 * s, class: "e bond" }, g));
    });
    g._x = x; g._y = y; g._tilt = tilt;
    return g;
  }

  const W = M.water;

  return [
    { run: D => nonmetalScene(D, 1) },
    { run: D => nonmetalScene(D, 2) },
    {
      // the example water: oxygen shares one pair with each hydrogen
      run: async D => {
        const E = M.example, at = { ...W, cx: E.cx, cy: E.cy, k: E.k, apart: E.apart };
        const { O, Hs } = await waterAtoms(D, at, ["H", "O", "H"], false);
        await D.wait(500);
        await shareWater(D, O, Hs, at, true);
        D.cheer();
      }
    },
    {
      // substances of molecules: the molecules hold each other only weakly and move about freely
      run: async D => {
        const Q = M.molecules;
        const all = Q.list.map(([x, y], i) => waterMolecule(D, x, y, Q.s, (i * 67) % 360));
        await D.tween(5000, t => all.forEach((g, i) => {
          const a = i * 1.7 + t * 7;
          g.setAttribute("transform", `translate(${g._x + Math.cos(a) * 14} ${g._y + Math.sin(a * 1.3) * 10}) rotate(${g._tilt + t * 60})`);
        }));
        D.cheer();
      }
    },
    {
      // summary: atoms → molecule → its formula
      run: async D => {
        const U = M.sum;
        U.cards.forEach(([x, y]) => D.el("rect", { x, y, width: U.w, height: U.h, rx: 14, class: "sum-card" }));
        const c = U.cards.map(([x, y]) => [x + U.content[0], y + U.content[1]]);
        D.txt("H + O + H", { class: "note text-bold", x: c[0][0], y: c[0][1] + 6 });
        waterMolecule(D, c[1][0], c[1][1] - 14, 1.3, 0);
        D.txt("H₂O", { class: "lsym", x: c[2][0], y: c[2][1] - 2, "font-size": 40 });
        U.arrows.forEach(([x, y]) => D.txt("→", { class: "note text-bold", x, y }));
        const cls = "note text-bold" + (U.anchor === "start" ? " text-start" : "");
        [D.t("atoms"), D.t("molecule"), D.t("water")].forEach((t, i) =>
          D.txt(t, { class: cls, x: U.cards[i][0] + U.caption[0], y: U.cards[i][1] + U.caption[1] }));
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
