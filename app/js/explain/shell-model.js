import { chemistryTools, prepareChemistry, splitAfter } from "../engine/molecule.js";

// Atoms in the colours of their groups of substances (alkali, halogen), as in the other chemistry explanations.
// Shell model: the electrons wait in a row at the top and move into the atom shell by shell.
// group: main group in the periodic table (D.ROMAN writes it), gap: distance of the waiting electrons (sheet key)
const NA = { sym: "Na", tone: "alkali", z: 11, shells: [2, 8, 1], group: 1, gap: "gapNa" };
const CL = { sym: "Cl", tone: "halogen", z: 17, shells: [2, 8, 7], group: 17, gap: "gapCl" };
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// The atom keeps its size; on the phone the waiting electrons move closer together.
const PC = {
  // atom3d: centre and scale of the cut sphere; tags: label column (x of text, x of the bend, rows)
  atom3d: { x: 190, y: 175, s: 1, tags: { x: 358, bend: 330, size: 20, sub: 15, rows: { core: 62, shell: 150, valence: 222, outer: 284 }, wide: true } },
  cx: 300, poolY: 30, atomY: 178, gapNa: 24, gapCl: 22, k: 1.5,   // k: atom enlarged
  intro: { tile: [245, 24], scale: 1.1, number: 162, poolY: 214, gap: 30, count: 256 },
  pair: { x: [165, 435], y: 104, k: 1.2, lines: [248, 302], split: true },
  sum: { x: [165, 435], y: 20, w: 250, h: 300, atomY: 120, k: 1 }
};
const PHONE = {
  viewBox: "0 0 260 270",
  atom3d: { x: 70, y: 135, s: 0.5, tags: { x: 150, bend: 138, size: 13, sub: 11, rows: { core: 52, shell: 112, valence: 172, outer: 222 }, wide: false } },
  cx: 130, poolY: 30, atomY: 150, gapNa: 18, gapCl: 14, k: 1,
  intro: { tile: [80, 10], scale: 1, number: 136, poolY: 176, gap: 20, count: 214 },
  // two atoms side by side, the sentences below on two lines (after the „→“)
  pair: { x: [62, 198], y: 80, k: 0.8, lines: [178, 220], split: true, small: true },
  sum: { x: [66, 194], y: 10, w: 124, h: 250, atomY: 100, k: 0.75 }
};
function poolRow(D, M, n, gap) {
  const x0 = M.cx - (n - 1) * gap / 2;
  return Array.from({ length: n }, (_, k) => D.el("circle", { cx: x0 + k * gap, cy: M.poolY, r: 5, class: "e" }));
}

// sentence below the atom; on the phone broken after the „→“
const sentence = (D, M, text, attrs) => D.textLines(M.pair.split ? splitAfter(text, "→") : [text], attrs);

const occupancy = shells => shells.join(", ");

async function fly(D, A, from, target, ms) {
  const x0 = +from.getAttribute("cx"), y0 = +from.getAttribute("cy");
  const x1 = A.x + A.k * target.getAttribute("cx"), y1 = A.y + A.k * target.getAttribute("cy");
  await D.tween(ms, t => {
    from.setAttribute("cx", x0 + (x1 - x0) * t);
    from.setAttribute("cy", y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 30);
  });
  from.remove();
  target.setAttribute("r", 5);
}

// draw shell i and fill it with electrons from the row
async function fill(D, A, pool, i, ms) {
  const ring = A.rings[i];
  await D.tween(450, t => { ring.el.style.strokeDashoffset = ring.C * (1 - t); });
  for (const target of A.es[i]) {
    await fly(D, A, pool.shift(), target, ms);
  }
}

// Vorab: atom as a cut sphere (outer surface left, cut face with shells right), labelled with lines.
// The gradients only give the shape; their colours come from the classes of the stops (atom3d-stop--…).
const GRADIENTS = {
  shell: [{ cx: "30%", cy: "28%", r: "80%" }, [0, .5, 1]],
  cut: [{ cx: "40%", cy: "40%", r: "75%" }, [0, 1]],
  band: [{}, [.76, 1]],
  proton: [{ cx: "35%", cy: "30%", r: "70%" }, [0, .55, 1]],
  neutron: [{ cx: "35%", cy: "30%", r: "70%" }, [0, .55, 1]],
  electron: [{ cx: "35%", cy: "30%", r: "70%" }, [0, .6, 1]],
  valence: [{ cx: "35%", cy: "30%", r: "70%" }, [0, .55, 1]],
  shine: [{}, [0, .45, 1]]
};
function atom3d(D, M) {
  const A = M.atom3d, R = 118, k = 0.8, fx = R * 0.2;
  const defs = D.el("defs", {});
  Object.entries(GRADIENTS).forEach(([name, [attrs, offsets]]) => {
    const g = D.el("radialGradient", { id: "atom3d-" + name, ...attrs }, defs);
    offsets.forEach((offset, i) => D.el("stop", { offset, class: `atom3d-stop atom3d-stop--${name}-${i + 1}` }, g));
  });
  const blur = D.el("filter", { id: "atom3d-soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  D.el("feGaussianBlur", { stdDeviation: 5 }, blur);
  const paint = name => "url(#atom3d-" + name + ")";

  const g = D.el("g", { transform: `translate(${A.x} ${A.y}) scale(${A.s})` });
  const el = (n, a) => D.el(n, a, g);
  const ring = (r, cls, fill = "none") => el("ellipse", { cx: fx, cy: 0, rx: k * r, ry: r, fill, class: cls });
  el("ellipse", { cx: 6, cy: R + 8, rx: R * 0.9, ry: 12, class: "atom3d__shadow", filter: "url(#atom3d-soft)" });
  el("circle", { r: R, fill: paint("shell") });
  el("ellipse", { cx: -R * .55, cy: -R * .45, rx: 20, ry: 30, fill: paint("shine"), transform: `rotate(30 ${-R * .55} ${-R * .45})` });
  ring(R, "atom3d__band", paint("band"));
  ring(89, "atom3d__cut", paint("cut"));
  ring(74, "atom3d__shell");
  ring(44, "atom3d__shell");
  ring(104, "atom3d__glow");
  ring(104, "atom3d__valence");
  const nuc = [[-7, -9, "neutron"], [7, -9, "proton"], [-12, 2, "proton"], [0, -1, "neutron"], [12, 1, "neutron"], [-5, 10, "neutron"], [7, 10, "proton"], [-1, -14, "proton"], [0, 4, "proton"]];
  nuc.forEach(([x, y, t]) => el("circle", { cx: fx + x, cy: y, r: 8, fill: paint(t) }));
  nuc.filter(n => n[2] === "proton").forEach(([x, y]) => D.txt("+", { x: fx + x, y: y + 4, class: "atom3d__plus" }, g));
  const on = (r, deg) => [fx + k * r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
  const dot = (r, deg, fill, size = 6.5) => { const [x, y] = on(r, deg); el("circle", { cx: x, cy: y, r: size, fill }); };
  [-90, 90].forEach(d => dot(44, d, paint("electron")));
  for (let i = 0; i < 8; i++) dot(74, -67.5 + i * 45, paint("electron"));
  dot(104, 30, paint("valence"), 7.5);

  // labels: line from the bend to the part it names; the first line big, the others small
  const T = A.tags, at = ([x, y]) => [A.x + A.s * x, A.y + A.s * y];
  const tag = (row, target, kind, lines) => {
    const [tx, ty] = at(target);
    D.el("path", { d: `M${T.x - 6} ${row} H${T.bend} L${tx} ${ty}`, class: "atom3d-tag atom3d-tag--" + kind });
    lines.forEach(([key, mod], i) => D.txt(D.t(key), {
      x: T.x, y: row + 5 + (i ? T.size + 6 + (i - 1) * (T.sub + 6) : 0),
      class: `atom3d-tag__text atom3d-tag__text--${mod || kind}` + (i ? " atom3d-tag__text--sub" : "") + (T.wide ? "" : " atom3d-tag__text--small")
    }));
  };
  tag(T.rows.core, [fx + 10, -11], "core", [["atomCore"], ["protons", "proton"], ["neutrons", "neutron"]]);
  tag(T.rows.shell, on(74, 0), "shell", T.wide
    ? [["atomShellShells"], ["electronsSign", "shell-sub"]]
    : [["atomShell"], ["shellsBracket", "shell-sub"], ["electronsSign", "shell-sub"]]);
  tag(T.rows.valence, on(104, 30), "valence", [["valenceElectron"]]);
  tag(T.rows.outer, on(104, 75), "outer", [["valenceShell"]]);
}

// Besetzung der Schalen: the electrons wait in a row and move into the shells from the inside out;
// all stay yellow (it is about all electrons), the valence shell glows
async function occupy(D, M, a) {
  const A = D.makeAtom(M.cx, M.atomY, { sym: D.atomLabel(a.sym), tone: a.tone, shells: a.shells.map(n => ({ n })), k: M.k, valence: true });
  A.sym.setAttribute("opacity", 1);
  A.core.setAttribute("transform", "scale(1)");
  const yellow = () => A.es.flat().forEach(e => e.classList.remove("inner"));
  yellow();
  const pool = poolRow(D, M, a.z, M[a.gap]);
  for (let i = 0; i < a.shells.length; i++) await fill(D, A, pool, i, 260);
  D.markOuter(A, a.shells.length - 1);
  yellow();
  D.cheer();
}

const scenes = M => [
  // 1 Vorab: Atomaufbau
  { run: async D => { atom3d(D, M); D.calm(); } },
  // 2 Ordnungszahl = Elektronen
  {
    run: async D => {
      const I = M.intro;
      // the full tile, as in the periodic table: number, electronegativity, mass, symbol, name
      const na = D.elements.find(e => e.symbol === "Na"), lang = document.documentElement.lang || undefined;   // no language set: the browser default
      const num = (v, d) => v.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
      const tile = D.el("g", { class: "pt on", "data-category": "alkali", transform: "translate(" + I.tile[0] + " " + I.tile[1] + ") scale(" + I.scale + ")" });
      D.el("rect", { width: 100, height: 100, rx: 14 }, tile);
      D.txt(String(na.number), { x: 10, y: 22, class: "pt-tile__number" }, tile);
      D.txt(num(na.en, 2), { x: 10, y: 36, class: "pt-tile__en" }, tile);
      D.txt(num(na.mass, 2), { x: 90, y: 22, class: "pt-tile__mass" }, tile);
      D.txt("Na", { x: 50, y: 60, class: "pt-tile__sym" }, tile);
      D.txt(D.elementNames.Na, { x: 50, y: 90, class: "pt-tile__name" }, tile);
      D.txt(D.t("atomicNumber", { n: 11 }), { class: "note text-bold text-number", x: M.cx, y: I.number });
      poolRow(D, M, 11, I.gap).forEach(e => e.setAttribute("cy", I.poolY));
      D.txt(D.t("electrons", { n: 11 }), { class: "note text-bold text-electron", x: M.cx, y: I.count });
      D.calm();
    }
  },
  // 3 Besetzung der Schalen: the 11 electrons of step 2 move into the shells of sodium
  { run: D => occupy(D, M, NA) },
  // 4 Besetzung der Schalen: chlorine, same pattern
  { run: D => occupy(D, M, CL) },
  // 5 Prüfen im Periodensystem
  {
    run: async D => {
      const P = M.pair;
      [[NA, P.x[0]], [CL, P.x[1]]].forEach(([a, x]) => {
        const A = D.makeAtom(x, P.y, { sym: a.sym, tone: a.tone, shells: a.shells.map(n => ({ n })), k: P.k, valence: true });
        D.showAll(A);
        D.markOuter(A, 2);
        const shells = a.shells.length, outer = a.shells[shells - 1];
        const size = P.small ? " small" : "";
        sentence(D, M, D.t("periodShells", { shells, n: shells }), { class: "note text-bold text-row" + size, x, y: P.lines[0] });
        sentence(D, M, D.t(outer === 1 ? "valenceGroupOne" : "valenceGroup", { group: D.ROMAN[a.group], n: outer }), { class: "note text-bold text-col" + size, x, y: P.lines[1] });
      });
      D.cheer();
    }
  },
  // 6 Zusammenfassung
  {
    run: async D => {
      const U = M.sum;
      [[NA, U.x[0]], [CL, U.x[1]]].forEach(([a, x]) => {
        D.el("rect", { x: x - U.w / 2, y: U.y, width: U.w, height: U.h, rx: 14, class: "sum-card" });
        const A = D.makeAtom(x, U.atomY, { sym: D.atomLabel(a.sym), tone: a.tone, shells: a.shells.map(n => ({ n })), k: U.k, valence: true });
        D.showAll(A);
        D.markOuter(A, 2);
        A.setCount(occupancy(a.shells), true);
      });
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
