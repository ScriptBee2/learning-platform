import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";

// Schalenmodell: Die Elektronen warten oben in einer Reihe und wandern Schale für Schale ins Atom.
const NA = { sym: "Na", tone: "rose", z: 11, shells: [2, 8, 1] };
const CL = { sym: "Cl", tone: "green", z: 17, shells: [2, 8, 7] };
const POOL_Y = 34, ATOM_Y = 188;

function poolRow(D, n, gap) {
  const x0 = 300 - (n - 1) * gap / 2;
  return Array.from({ length: n }, (_, k) => D.el("circle", { cx: x0 + k * gap, cy: POOL_Y, r: 5, class: "e" }));
}

function makeAtom(D, a, x, y, label) {
  return D.makeAtom(x, y, { sym: label || D.atomLabel(a.sym), tone: a.tone, shells: a.shells.map(n => ({ n })) });
}

const belegung = (shells, upto) => shells.slice(0, upto).join(" · ");

// Bild bis vor Schale i: innere Schalen fertig, Rest wartet oben
function before(D, a, i) {
  const A = makeAtom(D, a, 300, ATOM_Y);
  A.sym.setAttribute("opacity", 1);
  A.core.setAttribute("transform", "scale(1)");
  for (let k = 0; k < i; k++) {
    A.rings[k].el.style.strokeDashoffset = 0;
    A.es[k].forEach(e => e.setAttribute("r", 5));
  }
  if (i > 0) A.setCount(belegung(a.shells, i));
  const rest = a.shells.slice(i).reduce((s, n) => s + n, 0);
  return { A, pool: poolRow(D, rest, 24) };
}

async function fly(D, A, from, target, ms) {
  const x0 = +from.getAttribute("cx"), y0 = +from.getAttribute("cy");
  const x1 = A.x + +target.getAttribute("cx"), y1 = A.y + +target.getAttribute("cy");
  await D.tween(ms, t => {
    from.setAttribute("cx", x0 + (x1 - x0) * t);
    from.setAttribute("cy", y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 30);
  });
  from.remove();
  target.setAttribute("r", 5);
}

// Schale i zeichnen und mit Elektronen aus der Reihe füllen
async function fill(D, A, pool, i, ms) {
  const ring = A.rings[i];
  await D.tween(450, t => { ring.el.style.strokeDashoffset = ring.C * (1 - t); });
  for (const target of A.es[i]) {
    await fly(D, A, pool.shift(), target, ms);
  }
}

const SCENES = [
  {
    run: async function (D) {
      const tile = D.el("g", { class: "pt on", "data-cat": "alkali", transform: "translate(255 40) scale(1.9)" });
      D.el("rect", { width: 48, height: 48, rx: 7 }, tile);
      D.txt("11", { x: 10, y: 10, class: "pt-label" }, tile);
      D.txt("Na", { x: 24, y: 27, class: "pt-sym pt-sym--lg" }, tile);
      await D.fadeIn(D.txt(D.t("atomicNumber", { n: 11 }), { class: "note", x: 300, y: 158, opacity: 0 }));
      await D.wait(400);
      const pool = poolRow(D, 11, 30).map(e => { e.setAttribute("cy", 220); e.setAttribute("r", 0); return e; });
      const count = D.txt("", { class: "note", x: 300, y: 262 });
      for (let k = 0; k < pool.length; k++) {
        D.popElectron(pool[k]);
        count.textContent = D.t("electrons", { n: k + 1 });
        await D.wait(170);
      }
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 0);
      await D.popCore(A);
      await fill(D, A, pool, 0, 650);
      A.setCount(D.t("shellFull", { k: 1, n: 2 }), true);
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 1);
      await D.wait(300);
      await fill(D, A, pool, 1, 420);
      A.setCount(D.t("shellFull", { k: 2, n: 8 }), true);
      D.calm();
    }
  },
  {
    run: async function (D) {
      const { A, pool } = before(D, NA, 2);
      await D.wait(300);
      await fill(D, A, pool, 2, 650);
      D.markOuter(A, 2);
      A.setCount(belegung(NA.shells, 3), true);
      D.sparkle(A.x, A.y, 70);
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const A = makeAtom(D, CL, 300, ATOM_Y);
      const pool = poolRow(D, 17, 22);
      await D.popCore(A);
      for (let i = 0; i < 3; i++) {
        await fill(D, A, pool, i, 260);
        A.setCount(belegung(CL.shells, i + 1), i === 2);
      }
      D.markOuter(A, 2);
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const atoms = [[NA, 160, "I"], [CL, 440, "VII"]].map(([a, x, group]) => {
        const A = makeAtom(D, a, x, 130, a.sym);
        D.showAll(A);
        D.markOuter(A, 2);
        A.setCount(belegung(a.shells, 3), true);
        return { A, a, group };
      });
      await D.wait(500);
      for (const { A, a, group } of atoms) {
        await D.fadeIn(D.txt(D.t("periodShells", { n: 3 }), { class: "note small", x: A.x, y: 266, opacity: 0 }));
        await D.fadeIn(D.txt(D.t("mainGroupOuter", { group, n: a.shells[2] }), { class: "note small", x: A.x, y: 290, opacity: 0 }));
      }
      D.cheer();
    }
  }
];

register("schalenmodell", {
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: SCENES
});
