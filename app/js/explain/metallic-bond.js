import { chemistryTools, prepareChemistry } from "../engine/molecule.js";

// Metallic bond, as the ionic bond: first in general (metal atoms, drawn as aluminium, named only by their kind),
// then the example aluminium (not sodium: that one belongs to table salt), the properties of metals and the summary.
// Atomic cores look like the ions of the ionic bond (light disc, ring, core with „+“); the electron gas is the frame
// around them (electron colour).
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270).
const PC = {
  cx: 300, k: 1.3,
  // first two steps: two atoms side by side; charge: where „3+“ stands, away: how far the electrons fly
  atoms: { pos: [[150, 150], [450, 150]], charge: [50, -46], away: 34 },
  // lattice of atomic cores in the electron gas
  grid: { cols: 5, rows: 3, pitch: 84, y: 86, r: 24, pad: 50 },
  // the pull: the core in the middle and the electrons in the four gaps around it
  centre: [2, 1],
  // example: the atom small on the left, the lattice on the right
  example: { x: 100, y: 170, k: 0.72, charge: [38, -32], away: 22, arrow: { x: 250, y: 176, sign: "→" },
    grid: { x: 340, y: 118, cols: 4, rows: 3, pitch: 52, r: 16, pad: 36 } },
  // properties: the upper rows slide by one place, the gas holds them
  slide: { cols: 6, rows: 4, pitch: 64, y: 74, r: 20, pad: 40, shifted: 2 },
  // summary: three cards side by side, arrows between them; content in the middle, the name at the bottom
  sum: { w: 168, h: 170, cards: [[18, 90], [216, 90], [414, 90]], content: [84, 85], caption: [84, 148], anchor: "middle",
    arrows: [[201, 181], [399, 181]] }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, k: 0.6,
  // the two atoms side by side, smaller (the names fit)
  atoms: { pos: [[65, 120], [195, 120]], charge: [30, -28], away: 14 },
  grid: { cols: 3, rows: 4, pitch: 62, y: 42, r: 18, pad: 36 },
  centre: [1, 1],
  // example: the atom on top, the lattice below
  example: { x: 130, y: 46, k: 0.5, charge: [26, -22], away: 14, arrow: { x: 130, y: 130, sign: "↓" },
    grid: { x: 76, y: 168, cols: 4, rows: 3, pitch: 36, r: 12, pad: 26 } },
  slide: { cols: 4, rows: 4, pitch: 46, y: 62, r: 15, pad: 30, shifted: 2 },
  // summary: the three cards one below the other, the name on the right
  sum: { w: 244, h: 80, cards: [[8, 6], [8, 95], [8, 184]], content: [74, 40], caption: [146, 47], anchor: "start", arrows: [] }
};
const ATOM = { valence: true };

function scenes(M) {
  const CX = M.cx, k = M.k;

  // aluminium: three valence electrons (top, lower right, lower left)
  const VALENCE = [-90, 30, 150];
  const aluminium = (D, x, y, kk, sym) => D.makeAtom(x, y, { ...ATOM, sym, tone: "metal", shells: [{ n: 2 }, { n: 8 }, { n: 3, angles: VALENCE }], k: kk });

  // the three valence electrons leave outwards and stay free; the outer ring goes, the charge „3+“ comes
  async function release(D, A, kk, charge, away) {
    const r = D.SHELL_RADII[3] * kk;
    const free = A.es[2].map((e, i) => {
      const a = VALENCE[i] * Math.PI / 180;
      e.remove();
      const n = D.el("circle", { cx: A.x + Math.cos(a) * r, cy: A.y + Math.sin(a) * r, r: 5, class: "e" });
      n._a = a; n._r = r;
      return n;
    });
    await D.tween(1000, t => free.forEach(n => {
      n.setAttribute("cx", A.x + Math.cos(n._a) * (n._r + away * t));
      n.setAttribute("cy", A.y + Math.sin(n._a) * (n._r + away * t));
    }));
    await D.tween(600, t => { A.rings[2].el.setAttribute("opacity", 1 - t); });
    D.markOuter(A, 1);
    await D.fadeIn(D.txt("3+", { class: "charge tone-metal", x: A.x + charge[0], y: A.y + charge[1], opacity: 0 }));
    A.face("happy");
    return free;
  }

  // atomic cores in a lattice, one electron in each gap between four cores and one above and below every second column
  function lattice(D, x0, y0, G, withFrame = true) {
    const frame = withFrame ? D.latticeFrame(x0, y0, G.cols, G.rows, G.pitch, G.pad) : null;
    const cores = [], es = [];
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
      const g = D.ion(x0 + c * G.pitch, y0 + r * G.pitch, { tone: "metal", sign: "+", r: G.r });
      g._r = r; g._c = c; cores.push(g);
    }
    const s = G.r / 24;
    for (let r = 0; r < G.rows - 1; r++) for (let c = 0; c < G.cols - 1; c++)
      es.push(D.el("circle", { cx: x0 + (c + 0.5) * G.pitch, cy: y0 + (r + 0.5) * G.pitch, r: 5 * s, class: "e" }));
    for (let c = 0; c < G.cols - 1; c += 2) [y0 - G.pitch * 0.45, y0 + (G.rows - 0.55) * G.pitch]
      .forEach(y => es.push(D.el("circle", { cx: x0 + (c + 0.5) * G.pitch, cy: y, r: 5 * s, class: "e" })));
    es.forEach(e => { e._x = +e.getAttribute("cx"); e._y = +e.getAttribute("cy"); });
    return { frame, cores, es };
  }

  // the electrons wander a little in the gas (they are free); dx: they drift that far to the right meanwhile
  function wander(D, es, ms, amp, dx = 0) {
    const phase = es.map((_, i) => i * 2.1);
    return D.tween(ms, t => es.forEach((e, i) => {
      const a = phase[i] + t * 9;
      e.setAttribute("cx", e._x + dx * t + Math.cos(a) * amp);
      e.setAttribute("cy", e._y + Math.sin(a * 1.3) * amp * 0.8);
    }));
  }

  const bigX0 = () => CX - (M.grid.cols - 1) * M.grid.pitch / 2;

  return [
    {
      // two metal atoms, each with few valence electrons
      run: async D => {
        const A = M.atoms;
        const atoms = A.pos.map(([x, y]) => aluminium(D, x, y, k, D.t("metalAtom")));
        await Promise.all(atoms.map(a => D.buildAtom(a, true)));
        atoms.forEach(a => { D.markOuter(a, 2); a.face("sad"); });
        D.calm();
      }
    },
    {
      // every metal atom gives its valence electron away, but no atom takes it: atomic cores and free electrons
      run: async D => {
        const A = M.atoms;
        const atoms = A.pos.map(([x, y]) => aluminium(D, x, y, k, ""));
        atoms.forEach(a => { D.showAll(a); D.markOuter(a, 2); a.face("sad"); });
        await D.wait(800);
        await Promise.all(atoms.map(a => release(D, a, k, A.charge, A.away)));
        atoms.forEach(a => { a.sym.textContent = D.t("core"); D.fadeIn(a.sym); });
        D.cheer();
      }
    },
    {
      // many atomic cores, the free electrons between them: the electron gas
      run: async D => {
        const { frame, es } = lattice(D, bigX0(), M.grid.y, M.grid);
        frame.setAttribute("opacity", 0);
        D.fadeIn(frame);
        await wander(D, es, 5000, 10);
      }
    },
    {
      // cores and gas attract each other: arrows from the core in the middle to the electrons around it
      run: async D => {
        const G = M.grid, x0 = bigX0(), [cc, cr] = M.centre;
        lattice(D, x0, G.y, G);
        const x = x0 + cc * G.pitch, y = G.y + cr * G.pitch, half = G.pitch / 2, d = Math.hypot(half, half);
        await D.wait(500);
        for (const a of [-135, -45, 45, 135]) { D.fadeIn(D.pull(x, y, a * Math.PI / 180, G.r + 3, d - 8)); await D.wait(150); }
        D.cheer();
      }
    },
    {
      // the example aluminium: its three valence electrons go into the gas, Al³⁺ cores in the metal lattice
      run: async D => {
        const E = M.example;
        const al = aluminium(D, E.x, E.y, E.k, "Al");
        await D.buildAtom(al, true);
        D.markOuter(al, 2); al.face("sad");
        await D.wait(500);
        await release(D, al, E.k, E.charge, E.away);
        al.sym.textContent = "Al³⁺";
        await D.wait(400);
        D.txt(E.arrow.sign, { class: "note text-bold", x: E.arrow.x, y: E.arrow.y });
        const G = E.grid, { frame, cores, es } = lattice(D, G.x, G.y, G);
        [frame, ...cores, ...es].forEach(n => n.setAttribute("opacity", 0));
        D.fadeIn(frame);
        for (const g of cores) { D.fadeIn(g); await D.wait(60); }
        es.forEach(e => D.fadeIn(e));
        await wander(D, es, 3000, 6);
        D.cheer();
      }
    },
    {
      // properties: the electrons drift through the metal (current), then a layer slides and the gas still holds it
      run: async D => {
        const P = M.slide, x0 = CX - (P.cols - 1) * P.pitch / 2 - P.pitch / 2;
        const frameBox = { cols: P.cols + 1, rows: P.rows, pitch: P.pitch, pad: P.pad };
        D.latticeFrame(x0, P.y, frameBox.cols, frameBox.rows, frameBox.pitch, frameBox.pad);
        const { cores, es } = lattice(D, x0, P.y, P, false);
        await wander(D, es, 2400, 6, 30);
        es.forEach(e => { e._x += 30; });
        const top = cores.filter(g => g._r < P.shifted);
        await D.tween(1400, t => top.forEach(g => g.moveTo(x0 + g._c * P.pitch + P.pitch * t, g._y)));
        await wander(D, es, 1600, 6);
        D.cheer();
      }
    },
    {
      // summary: atoms → atomic cores and free electrons → metal lattice in the electron gas
      run: async D => {
        const U = M.sum;
        U.cards.forEach(([x, y]) => D.el("rect", { x, y, width: U.w, height: U.h, rx: 14, class: "sum-card" }));
        const c = U.cards.map(([x, y]) => [x + U.content[0], y + U.content[1]]);
        D.txt("Al", { class: "note text-bold", x: c[0][0], y: c[0][1] - 6 });
        D.txt("− 3 e⁻  →", { class: "note small", x: c[0][0], y: c[0][1] + 22 });
        D.ion(c[1][0] - 16, c[1][1] - 2, { tone: "metal", sign: "+", r: 22 });
        [-22, -6, 10].forEach(dy => D.el("circle", { cx: c[1][0] + 30, cy: c[1][1] + dy, r: 5, class: "e" }));
        lattice(D, c[2][0] - 42, c[2][1] - 16, { cols: 4, rows: 2, pitch: 28, r: 10, pad: 18 });
        U.arrows.forEach(([x, y]) => D.txt("→", { class: "note text-bold", x, y }));
        const cls = "note text-bold" + (U.anchor === "start" ? " text-start" : "");
        [D.t("atoms"), D.t("cores"), D.t("lattice")].forEach((t, i) =>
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
