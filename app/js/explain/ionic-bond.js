import { chemistryTools, prepareChemistry } from "../engine/molecule.js";

// Ionic bond, as the octet rule: first in general (a metal atom and a non-metal atom, drawn as sodium and chlorine),
// then the example table salt, the properties of salts and the summary.
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270). On the phone the two atoms stand
// one above the other: the electron leaves sodium at the bottom and lands in the free place on top of chlorine.
const PC = {
  cx: 300, k: 1.3,
  na: { x: 150, y: 150 }, cl: { x: 450, y: 150 }, eAngle: 0, seat: 180, lift: 70,
  charge: { na: [38, -38], cl: [46, -52] },
  // all around: one cation in the middle, four anions, arrows between them
  around: { y: 170, d: 112, rNa: 26, rCl: 30 },
  // example: the two atoms small on the left, the lattice on the right
  example: { k: 0.72, na: { x: 80, y: 170 }, cl: { x: 215, y: 170 }, lift: 40, arrow: { x: 300, y: 176, sign: "→" },
    grid: { x: 380, y: 118, cols: 4, rows: 3, pitch: 52, rNa: 16, rCl: 21, pad: 38 } },
  // brittle: the upper rows slide by one place (Cl⁻ larger than Na⁺)
  brittle: { y: 71, cols: 6, rows: 4, pitch: 66, rNa: 20, rCl: 27, shifted: 2 },
  // summary: three cards side by side, arrows between them; content in the middle, the name at the bottom
  sum: { w: 168, h: 170, cards: [[18, 90], [216, 90], [414, 90]], content: [84, 85], caption: [84, 148], anchor: "middle",
    arrows: [[201, 181], [399, 181]] }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, k: 0.6,
  na: { x: 130, y: 48 }, cl: { x: 130, y: 172 }, eAngle: 90, seat: -90, lift: 0,
  charge: { na: [34, -24], cl: [44, -30] },
  around: { y: 135, d: 92, rNa: 20, rCl: 24 },
  example: { k: 0.5, na: { x: 70, y: 46 }, cl: { x: 190, y: 46 }, lift: 20, arrow: { x: 130, y: 122, sign: "↓" },
    grid: { x: 76, y: 160, cols: 4, rows: 3, pitch: 36, rNa: 11, rCl: 15, pad: 26 } },
  brittle: { y: 60, cols: 4, rows: 4, pitch: 50, rNa: 15, rCl: 20, shifted: 2 },
  // summary: the three cards one below the other, the name on the right (a long name on two lines)
  sum: { w: 244, h: 80, cards: [[8, 6], [8, 95], [8, 184]], content: [74, 40], caption: [170, 47], anchor: "start", arrows: [], lines: true }
};
const ATOM = { valence: true };
const NA_SHELLS = M => [{ n: 2 }, { n: 8 }, { n: 1, angles: [M.eAngle] }];
// seven valence electrons of chlorine around the free place
const CL_SHELLS = M => [{ n: 2 }, { n: 8 }, { n: 7, angles: [45, 90, 135, 180, 225, 270, 315].map(a => M.seat + a) }];

function scenes(M) {
  const CX = M.cx, k = M.k;

  // the general steps: a metal atom and a non-metal atom (drawn as sodium and chlorine, named only by their kind)
  function atoms(D, animate) {
    const na = D.makeAtom(M.na.x, M.na.y, { ...ATOM, sym: D.t("metalAtom"), tone: "alkali", shells: NA_SHELLS(M), k });
    const cl = D.makeAtom(M.cl.x, M.cl.y, { ...ATOM, sym: D.t("nonmetalAtom"), tone: "halogen", shells: CL_SHELLS(M), seats: [M.seat], k });
    return { na, cl, built: animate ? Promise.all([D.buildAtom(na, true), D.buildAtom(cl, true)]) : (D.showAll(na), D.showAll(cl), null) };
  }

  // a point on the outer shell of atom a
  const onShell = (D, a, kk, angle) => {
    const r = D.SHELL_RADII[3] * kk, rad = angle * Math.PI / 180;
    return [a.x + Math.cos(rad) * r, a.y + Math.sin(rad) * r];
  };
  // put the arrived electron into the free place of chlorine
  function land(D, b) {
    b.seats[0].remove();
    const landed = D.el("circle", { r: 5, class: "e" }, b.eg);
    landed._r = D.SHELL_RADII[3]; b.setAngle(landed, M.seat);
  }
  // the electron flies from atom a to the free place of atom b, in an arc of height lift
  async function transfer(D, a, b, kk, lift) {
    const e = a.es[2][0], from = onShell(D, a, kk, M.eAngle), to = onShell(D, b, kk, M.seat);
    e.remove();
    const fly = D.el("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
    await D.tween(1400, t => {
      fly.setAttribute("cx", from[0] + (to[0] - from[0]) * t);
      fly.setAttribute("cy", from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * lift);
    });
    fly.remove();
    land(D, b);
    await D.tween(600, t => { a.rings[2].el.setAttribute("opacity", 1 - t); });
    D.markOuter(a, 1);
  }

  // level 1 atoms · 2 electron moves over · 3 charges
  async function ionScene(D, level) {
    const { na, cl, built } = atoms(D, level === 1);
    if (built) await built;
    D.markOuter(na, 2); D.markOuter(cl, 2);
    if (level === 1) {
      await D.fadeIn(cl.seats[0]);
      na.face("sad"); cl.face("sad");
      D.calm();
      return;
    }
    if (level === 2) {
      cl.seats[0].setAttribute("opacity", 1);
      na.face("sad"); cl.face("sad");
      await D.wait(900);
      await transfer(D, na, cl, k, M.lift);
    } else {
      na.es[2][0].remove(); land(D, cl);
      na.rings[2].el.setAttribute("opacity", 0);
      D.markOuter(na, 1);
    }
    na.face("happy"); cl.face("happy");
    if (level === 2) { D.cheer(); return; }
    const C = M.charge;
    const plus = D.txt("+", { class: "charge tone-alkali", x: na.x + C.na[0], y: na.y + C.na[1], opacity: 0 });
    const minus = D.txt("−", { class: "charge tone-halogen", x: cl.x + C.cl[0], y: cl.y + C.cl[1], opacity: 0 });
    D.fadeIn(plus); await D.fadeIn(minus);
    D.cheer();
  }

  const ion = (D, x, y, na, r) => D.ion(x, y, { tone: na ? "alkali" : "halogen", sign: na ? "+" : "-", r });

  // cols × rows ions, Na⁺ and Cl⁻ in turn
  function lattice(D, x0, y0, cols, rows, pitch, rNa, rCl) {
    const all = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const na = (r + c) % 2 === 0;
      const g = ion(D, x0 + c * pitch, y0 + r * pitch, na, na ? rNa : rCl);
      g._r = r; all.push(g);
    }
    return all;
  }

  return [
    { run: D => ionScene(D, 1) },
    { run: D => ionScene(D, 2) },
    { run: D => ionScene(D, 3) },
    {
      // the pull works in every direction: one cation, anions all around
      run: async D => {
        const A = M.around, dirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
        const arrows = dirs.map(a => D.pull(CX, A.y, a, A.rNa + 8, A.d - A.rCl - 8));
        ion(D, CX, A.y, true, A.rNa);
        dirs.forEach(a => ion(D, CX + Math.cos(a) * A.d, A.y + Math.sin(a) * A.d, false, A.rCl));
        await D.wait(500);
        for (const ar of arrows) { D.fadeIn(ar); await D.wait(150); }
        D.cheer();
      }
    },
    {
      // the example: sodium gives its electron to chlorine, then many ions form the lattice
      run: async D => {
        const E = M.example, kk = E.k;
        const na = D.makeAtom(E.na.x, E.na.y, { ...ATOM, sym: "Na", tone: "alkali", shells: NA_SHELLS(M), k: kk });
        const cl = D.makeAtom(E.cl.x, E.cl.y, { ...ATOM, sym: "Cl", tone: "halogen", shells: CL_SHELLS(M), seats: [M.seat], k: kk });
        await Promise.all([D.buildAtom(na, true), D.buildAtom(cl, true)]);
        D.markOuter(na, 2); D.markOuter(cl, 2);
        cl.seats[0].setAttribute("opacity", 1);
        await D.wait(600);
        await transfer(D, na, cl, kk, E.lift);
        na.sym.textContent = "Na⁺"; cl.sym.textContent = "Cl⁻";
        na.face("happy"); cl.face("happy");
        await D.wait(500);
        D.txt(E.arrow.sign, { class: "note text-bold", x: E.arrow.x, y: E.arrow.y });
        const G = E.grid, box = D.latticeFrame(G.x, G.y, G.cols, G.rows, G.pitch, G.pad);
        const ions = lattice(D, G.x, G.y, G.cols, G.rows, G.pitch, G.rNa, G.rCl);
        box.setAttribute("opacity", 0); ions.forEach(g => g.setAttribute("opacity", 0));
        D.fadeIn(box);
        for (const g of ions) { D.fadeIn(g); await D.wait(60); }
        D.cheer();
      }
    },
    {
      // brittle: the upper rows slide by one place, equal charges come on top of each other and push apart
      run: async D => {
        const P = M.brittle, x0 = CX - (P.cols - 1) * P.pitch / 2 - P.pitch / 2;
        const ions = lattice(D, x0, P.y, P.cols, P.rows, P.pitch, P.rNa, P.rCl);
        await D.wait(1200);
        const top = ions.filter(g => g._r < P.shifted);
        await D.tween(1200, t => top.forEach(g => g.setAttribute("transform", `translate(${g._x + P.pitch * t} ${g._y})`)));
        const yb = P.y + (P.shifted - 0.5) * P.pitch;
        for (let c = 1; c < P.cols; c++) D.fadeIn(D.pull(x0 + c * P.pitch, yb, Math.PI / 2, -15, 15));
        D.cheer();
      }
    },
    {
      // summary: atoms → ions → lattice
      run: async D => {
        const U = M.sum;
        U.cards.forEach(([x, y]) => D.el("rect", { x, y, width: U.w, height: U.h, rx: 14, class: "sum-card" }));
        const c = U.cards.map(([x, y]) => [x + U.content[0], y + U.content[1]]);
        D.txt("Na  +  Cl", { class: "note text-bold", x: c[0][0], y: c[0][1] - 6 });
        D.txt("− e⁻  →", { class: "note small", x: c[0][0], y: c[0][1] + 22 });
        ion(D, c[1][0] - 30, c[1][1] - 2, true, 20); ion(D, c[1][0] + 30, c[1][1] - 2, false, 24);
        lattice(D, c[2][0] - 48, c[2][1] - 18, 4, 2, 32, 11, 14);
        U.arrows.forEach(([x, y]) => D.txt("→", { class: "note text-bold", x, y }));
        const cls = "note text-bold" + (U.anchor === "start" ? " text-start" : "");
        const names = [D.t("atoms"), D.t("ions"), U.lines ? D.t("latticeLines").split("|") : D.t("lattice")];
        names.forEach((t, i) => {
          const at = { class: cls, x: U.cards[i][0] + U.caption[0], y: U.cards[i][1] + U.caption[1] };
          if (Array.isArray(t)) D.textLines(t, at, { middle: true }); else D.txt(t, at);
        });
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
