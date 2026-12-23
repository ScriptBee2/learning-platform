import { chemistryTools, prepareChemistry, splitAfter } from "../engine/molecule.js";

// Atoms in the colours of their groups of substances (alkali, halogen), as in the other chemistry explanations.
// Shell model: the electrons wait in a row at the top and move into the atom shell by shell.
// group: main group in the periodic table (D.ROMAN writes it), gap: distance of the waiting electrons (sheet key)
const NA = { sym: "Na", tone: "alkali", z: 11, shells: [2, 8, 1], group: 1, gap: "gapNa" };
const CL = { sym: "Cl", tone: "halogen", z: 17, shells: [2, 8, 7], group: 17, gap: "gapCl" };
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// The atom keeps its size; on the phone the waiting electrons move closer together.
const PC = {
  cx: 300, poolY: 30, atomY: 178, gapNa: 24, gapCl: 22, k: 1.5,   // k: atom enlarged
  intro: { tile: [255, 40], number: 158, poolY: 220, gap: 30, count: 262 },
  pair: { x: [165, 435], y: 118, k: 1.5, lines: [304, 332], split: false }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, poolY: 30, atomY: 150, gapNa: 18, gapCl: 14, k: 1,
  intro: { tile: [84, 12], number: 132, poolY: 170, gap: 20, count: 212 },
  // two atoms side by side, the sentences below on two lines (after the „→“)
  pair: { x: [66, 194], y: 88, k: 1, lines: [214, 246], split: true }
};
function poolRow(D, M, n, gap) {
  const x0 = M.cx - (n - 1) * gap / 2;
  return Array.from({ length: n }, (_, k) => D.el("circle", { cx: x0 + k * gap, cy: M.poolY, r: 5, class: "e" }));
}

// sentence below the atom; on the phone broken after the „→“
const sentence = (D, M, text, attrs) => D.textLines(M.pair.split ? splitAfter(text, "→") : [text], attrs);

function makeAtom(D, M, a, x, y, label, k) {
  return D.makeAtom(x, y, { sym: label || D.atomLabel(a.sym), tone: a.tone, shells: a.shells.map(n => ({ n })), k: k || M.k });
}

const occupancy = (shells, upto) => shells.slice(0, upto).join(" · ");

// picture up to shell i: inner shells done, the rest waits at the top
function before(D, M, a, i) {
  const A = makeAtom(D, M, a, M.cx, M.atomY);
  A.sym.setAttribute("opacity", 1);
  A.core.setAttribute("transform", "scale(1)");
  for (let k = 0; k < i; k++) {
    A.rings[k].el.style.strokeDashoffset = 0;
    A.es[k].forEach(e => e.setAttribute("r", 5));
  }
  if (i > 0) A.setCount(occupancy(a.shells, i));
  const rest = a.shells.slice(i).reduce((s, n) => s + n, 0);
  return { A, pool: poolRow(D, M, rest, M[a.gap]) };
}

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

const scenes = M => [
  {
    run: async D => {
      const I = M.intro;
      const tile = D.el("g", { class: "pt on", "data-category": "alkali", transform: "translate(" + I.tile[0] + " " + I.tile[1] + ") scale(1.9)" });
      D.el("rect", { width: 48, height: 48, rx: 7 }, tile);
      D.txt("11", { x: 10, y: 10, class: "pt-label" }, tile);
      D.txt("Na", { x: 24, y: 27, class: "pt-sym pt-sym--lg" }, tile);
      await D.fadeIn(D.txt(D.t("atomicNumber", { n: 11 }), { class: "note", x: M.cx, y: I.number, opacity: 0 }));
      await D.wait(400);
      const pool = poolRow(D, M, 11, I.gap).map(e => { e.setAttribute("cy", I.poolY); e.setAttribute("r", 0); return e; });
      const count = D.txt("", { class: "note", x: M.cx, y: I.count });
      for (let k = 0; k < pool.length; k++) {
        D.popElectron(pool[k]);
        count.textContent = D.t("electrons", { n: k + 1 });
        await D.wait(170);
      }
      D.calm();
    }
  },
  {
    run: async D => {
      const { A, pool } = before(D, M, NA, 0);
      await D.popCore(A);
      await fill(D, A, pool, 0, 650);
      A.setCount(D.t("shellFull", { k: 1, n: 2 }), true);
      D.calm();
    }
  },
  {
    run: async D => {
      const { A, pool } = before(D, M, NA, 1);
      await D.wait(300);
      await fill(D, A, pool, 1, 420);
      A.setCount(D.t("shellFull", { k: 2, n: 8 }), true);
      D.calm();
    }
  },
  {
    run: async D => {
      const { A, pool } = before(D, M, NA, 2);
      await D.wait(300);
      await fill(D, A, pool, 2, 650);
      D.markOuter(A, 2);
      A.setCount(occupancy(NA.shells, 3), true);
      D.sparkle(A.x, A.y, 70 * A.k);
      D.cheer();
    }
  },
  {
    run: async D => {
      const A = makeAtom(D, M, CL, M.cx, M.atomY);
      const pool = poolRow(D, M, 17, M[CL.gap]);
      await D.popCore(A);
      for (let i = 0; i < 3; i++) {
        await fill(D, A, pool, i, 260);
        A.setCount(occupancy(CL.shells, i + 1), i === 2);
      }
      D.markOuter(A, 2);
      D.cheer();
    }
  },
  {
    run: async D => {
      const P = M.pair;
      const atoms = [[NA, P.x[0]], [CL, P.x[1]]].map(([a, x]) => {
        const A = makeAtom(D, M, a, x, P.y, a.sym, P.k);
        D.showAll(A);
        D.markOuter(A, 2);
        A.setCount(occupancy(a.shells, 3), true);
        return { A, a };
      });
      await D.wait(500);
      for (const { A, a } of atoms) {
        const shells = a.shells.length;
        await D.fadeIn(sentence(D, M, D.t("periodShells", { shells, n: shells }), { class: "note small", x: A.x, y: P.lines[0], opacity: 0 }));
        await D.fadeIn(sentence(D, M, D.t("mainGroupOuter", { group: D.ROMAN[a.group], n: a.shells[shells - 1] }), { class: "note small", x: A.x, y: P.lines[1], opacity: 0 }));
      }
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
