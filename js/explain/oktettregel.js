import { register } from "../engine/explainer.js";
import { chemieWerkzeug, prepareChemie } from "../chemie/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Auf dem Handy sind zwei Atome nebeneinander verkleinert (k), Namen und Zählzeilen bleiben voll groß.
const PC = {
  cx: 300, single: 150, singleK: 1.5,                   // einzelnes Atom vergrößert
  ion: { x: [150, 450], y: 150, k: 1.3, step: 40, attract: 330, split: true },
  share: { cy: 160, gap: { Cl: 172, H: 150 }, k: { Cl: 1.4, H: 1.5 }, split: false },
  sum: { eight: 150, satisfied: 190, cols: true, a: 250, b: 274 }
};
const HANDY = {
  viewBox: "0 0 260 270",
  cx: 130, single: 140, singleK: 1,
  ion: { x: [58, 202], y: 128, k: 0.7, step: 8, attract: 244, split: true },   // rücken nur ein Stück zusammen
  share: { cy: 120, gap: { Cl: 78, H: 80 }, k: { Cl: 0.75, H: 1 }, split: true },
  // die drei Wege untereinander: Wort rechtsbündig, Beispiel daneben
  sum: { eight: 100, satisfied: 136, cols: false, rows: [182, 214, 246], a: 118, b: 134 }
};

// Atom um k verkleinern oder vergrößern; Name und Zählzeile bleiben in voller Schriftgröße darunter
// (beim Vergrößern 10 Einheiten mehr Abstand, damit der Name unter dem Leuchtring steht)
function verkleinern(A, k) {
  if (k === 1) return;
  const labelR = A.rings[A.rings.length - 1].r + (k > 1 ? 10 / k : 0);
  const place = () => A.g.setAttribute("transform", "translate(" + A.x + " " + A.y + ") scale(" + k + ")");
  const move = A.moveTo;
  A.moveTo = (nx, ny) => { move(nx, ny); place(); };
  place();
  [[A.sym, 28], [A.count, 52]].forEach(([node, dy]) => {
    node.setAttribute("transform", "scale(" + 1 / k + ")");
    node.setAttribute("y", labelR * k + dy);
  });
}

// zweizeilig nach „:“ oder „→“ (das Zeichen bleibt am Ende der ersten Zeile)
function zweiZeilen(D, text, attrs) {
  const m = text.match(/^(.*?[:→])\s+(.*)$/);
  if (!m) return D.txt(text, attrs);
  const node = D.txt("", attrs);
  [m[1], m[2]].forEach((line, n) => { D.el("tspan", { x: attrs.x, dy: n ? "1.2em" : 0 }, node).textContent = line; });
  return node;
}

function szenen(M) {
  const CX = M.cx;
  const satz = (D, text, attrs, split) => split ? zweiZeilen(D, text, attrs) : D.txt(text, attrs);

  async function shareScene(D, o) {
    const S = M.share, cy = S.cy, k = S.k[o.sym], r = o.r, rk = r * k, gap = S.gap[o.sym];
    const own = [];
    for (let j = 0; j < o.own; j++) own.push(70 + j * (220 / Math.max(1, o.own - 1)));
    const shellsL = o.inner.concat([{ r: r, n: o.own + 1, angles: own.concat([0]) }]);
    const shellsR = o.inner.concat([{ r: r, n: o.own + 1, angles: own.map(function (a) { return 180 - a; }).concat([180]) }]);
    const L = D.makeAtom(CX - gap, cy, { sym: o.sym, tone: o.tone, shells: shellsL, dimInner: true });
    const Rt = D.makeAtom(CX + gap, cy, { sym: o.sym, tone: o.tone, shells: shellsR, dimInner: true });
    verkleinern(L, k); verkleinern(Rt, k);
    await Promise.all([D.buildAtom(L, true), D.buildAtom(Rt, true)]);
    const top = o.inner.length;
    D.markOuter(L, top); D.markOuter(Rt, top);
    L.face("sad"); Rt.face("sad");
    L.setCount(D.t("outer", { n: o.own + 1, cap: o.cap })); Rt.setCount(D.t("outer", { n: o.own + 1, cap: o.cap }));
    const yCount = cy + rk + (k > 1 ? 10 : 0) + 66;   // mit Luft unter den Namen
    await D.wait(1100);
    const half = rk * Math.cos(Math.PI / 4);
    const l0 = L.x, r0 = Rt.x;
    await D.tween(1300, function (t) { L.moveTo(l0 + (CX - half - l0) * t, cy); Rt.moveTo(r0 + (CX + half - r0) * t, cy); });
    const eL = L.es[top][o.own], eR = Rt.es[top][o.own];
    await D.tween(900, function (t) { L.setAngle(eL, -45 * t); Rt.setAngle(eR, 180 - 45 * t); });
    const pair = D.el("ellipse", { cx: CX, cy: cy, rx: 12 * k, ry: half + 10 * k, class: "pair", opacity: 0 });
    D.svg.insertBefore(pair, D.svg.firstChild);
    await D.fadeIn(pair);
    const lbl = D.txt(D.t("sharedPair"), { class: "note small", x: CX, y: cy - rk - 28, opacity: 0 });   // Abstand zum Ring
    D.fadeIn(lbl);
    L.face("happy"); Rt.face("happy");
    L.setCount(""); Rt.setCount("");
    satz(D, o.own ? D.t("eachAtomOwnShared", { own: o.own, cap: o.cap }) : D.t("eachAtomShared", { cap: o.cap }),
      { class: "count full", x: CX, y: yCount }, S.split);
    D.cheer();
    for (let i = 0; i < 4; i++) {
      D.markOuter(L, i % 2 ? -1 : top); D.markOuter(Rt, i % 2 ? top : -1);
      await D.wait(700);
    }
    D.markOuter(L, top); D.markOuter(Rt, top);
  }

  return [
    {
      run: async function (D) {
        const cl = D.makeAtom(CX, M.single, { sym: D.atomLabel("Cl"), tone: "green",
          shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }], seats: [180] });
        verkleinern(cl, M.singleK);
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
        const ne = D.makeAtom(CX, M.single, { sym: D.atomLabel("Ne"), tone: "purple", shells: [{ n: 2 }, { n: 8 }] });
        verkleinern(ne, M.singleK);
        await D.buildAtom(ne);
        D.markOuter(ne, 1);
        ne.face("happy");
        ne.setCount(D.t("outerShellFull"), true);
        D.sparkle(CX, M.single, 70 * M.singleK);
        D.cheer();
      }
    },
    {
      run: async function (D) {
        const I = M.ion, k = I.k;
        const na = D.makeAtom(I.x[0], I.y, { sym: "Na", tone: "rose", shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }] });
        const cl = D.makeAtom(I.x[1], I.y, { sym: "Cl", tone: "green",
          shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }], seats: [180] });
        verkleinern(na, k); verkleinern(cl, k);
        await Promise.all([D.buildAtom(na, true), D.buildAtom(cl, true)]);
        D.markOuter(na, 2); D.markOuter(cl, 2);
        D.fadeIn(cl.seats[0]);
        na.face("sad"); cl.face("sad");
        na.setCount(D.t("outer", { n: 1, cap: 8 })); cl.setCount(D.t("outer", { n: 7, cap: 8 }));
        await D.wait(1200);
        const e = na.es[2][0];
        const from = [na.x + D.R[3] * k, na.y], to = [cl.x - D.R[3] * k, cl.y];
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
        const plus = D.txt("+", { class: "charge tone-rose", x: na.x + 38 * k, y: na.y - 38 * k, opacity: 0 });
        const minus = D.txt("−", { class: "charge tone-green", x: cl.x + 46 * k, y: cl.y - 52 * k, opacity: 0 });
        na.sym.textContent = "Na⁺"; cl.sym.textContent = "Cl⁻";
        D.fadeIn(plus); await D.fadeIn(minus);
        await D.wait(500);
        const nx0 = na.x, cx0 = cl.x;
        await D.tween(1100, function (t) {
          na.moveTo(nx0 + I.step * t, na.y); cl.moveTo(cx0 - I.step * t, cl.y);
          plus.setAttribute("x", na.x + 38 * k); minus.setAttribute("x", cl.x + 46 * k);
        }, D.ease.back);
        const n1 = satz(D, D.t("attract"), { class: "note", x: CX, y: I.attract, opacity: 0 }, I.split);
        D.fadeIn(n1);
      }
    },
    {
      run: async function (D) {
        await shareScene(D, { sym: "Cl", tone: "green", inner: [{ n: 2 }, { n: 8 }], r: D.R[3], own: 6, cap: 8 });
      }
    },
    {
      run: async function (D) {
        await shareScene(D, { sym: "H", tone: "blue", inner: [], r: 44, own: 0, cap: 2 });
      }
    },
    {
      run: async function (D) {
        const U = M.sum;
        D.txt("8", { class: "octet-eight", x: CX, y: U.eight });
        D.txt(D.t("satisfied"), { class: "note", x: CX, y: U.satisfied });
        const ways = [[D.t("give"), "Na → Na⁺"], [D.t("take"), "Cl → Cl⁻"], [D.t("share"), "Cl–Cl"]];
        for (let i = 0; i < ways.length; i++) {
          const a = U.cols
            ? D.txt(ways[i][0], { class: "note", x: 120 + i * 180, y: U.a, opacity: 0 })
            : D.txt(ways[i][0], { class: "note text-end", x: U.a, y: U.rows[i], opacity: 0 });
          const b = U.cols
            ? D.txt(ways[i][1], { class: "note small", x: 120 + i * 180, y: U.b, opacity: 0 })
            : D.txt(ways[i][1], { class: "note small text-start", x: U.b, y: U.rows[i], opacity: 0 });
          D.fadeIn(a); await D.fadeIn(b, 500);
        }
        D.cheer();
      }
    }
  ];
}

register("oktettregel", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "113 26 375 307",
    "113 4 375 307",
    "56 10 490 401",
    "32 -41 536 438",
    "70 -10 460 376",
    "59 -33 470 384"
  ],
  accent: "cyan",
  werkzeug: chemieWerkzeug,
  prepare: prepareChemie,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
