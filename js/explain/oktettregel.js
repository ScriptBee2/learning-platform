import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";

const SCENES = [
  {
    run: async function (D) {
      const cl = D.makeAtom(300, 150, { sym: D.atomLabel("Cl"), color: "#4ade80",
        shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }], seats: [180] });
      cl.face("neutral");
      await D.buildAtom(cl);
      D.markOuter(cl, 2);
      await D.fadeIn(cl.seats[0]);
      cl.face("sad");
      cl.setCount(D.t("outerShellSeven"));
      D.calm();
    }
  },
  {
    run: async function (D) {
      const ne = D.makeAtom(300, 150, { sym: D.atomLabel("Ne"), color: "#c084fc", shells: [{ n: 2 }, { n: 8 }] });
      await D.buildAtom(ne);
      D.markOuter(ne, 1);
      ne.face("happy");
      ne.setCount(D.t("outerShellFull"), true);
      D.sparkle(300, 150, 70);
      D.cheer();
    }
  },
  {
    run: async function (D) {
      const na = D.makeAtom(160, 150, { sym: "Na", color: "#fb7185", shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] });
      const cl = D.makeAtom(440, 150, { sym: "Cl", color: "#4ade80",
        shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }], seats: [180] });
      await Promise.all([D.buildAtom(na, true), D.buildAtom(cl, true)]);
      D.markOuter(na, 2); D.markOuter(cl, 2);
      D.fadeIn(cl.seats[0]);
      na.face("sad"); cl.face("sad");
      na.setCount(D.t("outer", { n: 1, cap: 8 })); cl.setCount(D.t("outer", { n: 7, cap: 8 }));
      await D.wait(1200);
      const e = na.es[2][0];
      const from = [na.x + D.R[3], na.y], to = [cl.x - D.R[3], cl.y];
      e.remove();
      const fly = D.el("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
      await D.tween(1400, function (t) {
        const x = from[0] + (to[0] - from[0]) * t, y = from[1] - Math.sin(Math.PI * t) * 70;
        fly.setAttribute("cx", x); fly.setAttribute("cy", y);
      });
      cl.seats[0].remove();
      fly.remove();
      const landed = D.el("circle", { r: 5, class: "e" }, cl.g);
      landed._r = D.R[3]; cl.setAngle(landed, 180);
      cl.face("happy"); cl.setCount(D.t("outerFull", { cap: 8 }), true);
      await D.tween(600, function (t) { na.rings[2].el.setAttribute("opacity", 1 - t); });
      D.markOuter(na, 1);
      na.face("happy"); na.setCount(D.t("outerFull", { cap: 8 }), true);
      D.cheer();
      await D.wait(600);
      const plus = D.txt("+", { class: "charge", x: na.x + 38, y: na.y - 38, fill: "#fb7185", opacity: 0 });
      const minus = D.txt("−", { class: "charge", x: cl.x + 46, y: cl.y - 52, fill: "#4ade80", opacity: 0 });
      na.sym.textContent = "Na⁺"; cl.sym.textContent = "Cl⁻";
      D.fadeIn(plus); await D.fadeIn(minus);
      await D.wait(500);
      const nx0 = na.x, cx0 = cl.x;
      await D.tween(1100, function (t) {
        na.moveTo(nx0 + 55 * t, na.y); cl.moveTo(cx0 - 55 * t, cl.y);
        plus.setAttribute("x", na.x + 38); minus.setAttribute("x", cl.x + 46);
      }, D.ease.back);
      const n1 = D.txt(D.t("attract"), { class: "note", x: 300, y: 320, opacity: 0 });
      D.fadeIn(n1);
    }
  },
  {
    run: async function (D) {
      await shareScene(D, { sym: "Cl", color: "#4ade80", inner: [{ n: 2 }, { n: 8 }], r: D.R[3], own: 6, cap: 8, gap: 200 });
    }
  },
  {
    run: async function (D) {
      await shareScene(D, { sym: "H", color: "#60a5fa", inner: [], r: 44, own: 0, cap: 2, gap: 150 });
    }
  },
  {
    run: async function (D) {
      D.txt("8", { x: 300, y: 150, "text-anchor": "middle", "font-size": 120, "font-weight": 900, fill: "#22d3ee", opacity: .9 });
      D.txt(D.t("satisfied"), { class: "note", x: 300, y: 190 });
      const ways = [[D.t("give"), "Na → Na⁺"], [D.t("take"), "Cl → Cl⁻"], [D.t("share"), "Cl–Cl"]];
      for (let i = 0; i < ways.length; i++) {
        const x = 120 + i * 180;
        const a = D.txt(ways[i][0], { class: "note", x: x, y: 250, opacity: 0 });
        const b = D.txt(ways[i][1], { class: "note small", x: x, y: 274, opacity: 0 });
        D.fadeIn(a); await D.fadeIn(b, 500);
      }
      D.cheer();
    }
  }
];

async function shareScene(D, o) {
  const cy = 160, r = o.r;
  const own = [];
  for (let k = 0; k < o.own; k++) own.push(70 + k * (220 / Math.max(1, o.own - 1)));
  const shellsL = o.inner.concat([{ r: r, n: o.own + 1, angles: own.concat([0]) }]);
  const shellsR = o.inner.concat([{ r: r, n: o.own + 1, angles: own.map(function (a) { return 180 - a; }).concat([180]) }]);
  const L = D.makeAtom(300 - o.gap, cy, { sym: o.sym, color: o.color, shells: shellsL, dimInner: true });
  const Rt = D.makeAtom(300 + o.gap, cy, { sym: o.sym, color: o.color, shells: shellsR, dimInner: true });
  await Promise.all([D.buildAtom(L, true), D.buildAtom(Rt, true)]);
  const top = o.inner.length;
  D.markOuter(L, top); D.markOuter(Rt, top);
  L.face("sad"); Rt.face("sad");
  L.setCount(D.t("outer", { n: o.own + 1, cap: o.cap })); Rt.setCount(D.t("outer", { n: o.own + 1, cap: o.cap }));
  const yCount = cy + r + 47;
  await D.wait(1100);
  const half = r * Math.cos(Math.PI / 4);
  const l0 = L.x, r0 = Rt.x;
  await D.tween(1300, function (t) { L.moveTo(l0 + (300 - half - l0) * t, cy); Rt.moveTo(r0 + (300 + half - r0) * t, cy); });
  const eL = L.es[top][o.own], eR = Rt.es[top][o.own];
  await D.tween(900, function (t) { L.setAngle(eL, -45 * t); Rt.setAngle(eR, 180 - 45 * t); });
  const pair = D.el("ellipse", { cx: 300, cy: cy, rx: 12, ry: half + 10, class: "pair", opacity: 0 });
  D.svg.insertBefore(pair, D.svg.firstChild);
  await D.fadeIn(pair);
  const lbl = D.txt(D.t("sharedPair"), { class: "note small", x: 300, y: cy - r - 16, opacity: 0 });
  D.fadeIn(lbl);
  L.face("happy"); Rt.face("happy");
  L.setCount(""); Rt.setCount("");
  const both = D.txt(o.own ? D.t("eachAtomOwnShared", { own: o.own, cap: o.cap }) : D.t("eachAtomShared", { cap: o.cap }),
    { class: "count full", x: 300, y: yCount });
  D.cheer();
  for (let i = 0; i < 4; i++) {
    D.markOuter(L, i % 2 ? -1 : top); D.markOuter(Rt, i % 2 ? top : -1);
    await D.wait(700);
  }
  D.markOuter(L, top); D.markOuter(Rt, top);
}

register("oktettregel", {
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: SCENES
});
