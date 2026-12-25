import { chemistryTools, prepareChemistry, splitAfter } from "../engine/molecule.js";

// Atoms in the colours of their groups of substances (tone: alkali, halogen, noble-gas, nonmetal), as in periods.
// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// On the phone two atoms side by side are scaled down (k), names and count lines keep full size (makeAtom).
const PC = {
  cx: 300, single: 150, singleK: 1.5,                   // single atom enlarged
  ion: { x: [150, 450], y: 150, k: 1.3, step: 40, attract: 300, split: true },
  // share: the two outer shells cross at ±angle (Cl 30°: only a narrow overlap, H 45°)
  share: { cy: 160, gap: { Cl: 172, H: 150 }, k: { Cl: 1.4, H: 1.5 }, angle: { Cl: 30, H: 45 } },
  // summary: goal, the 8, what it means, two cards side by side (ionic | covalent)
  sum: { goal: 38, eight: 132, means: [166], card: { y: 186, w: 220, h: 140, x: [70, 310] }, chip: 198, name: 254, lines: [282, 306] }
};
const PHONE = {
  viewBox: "0 0 260 270",
  cx: 130, single: 140, singleK: 1,
  ion: { x: [58, 202], y: 128, k: 0.7, step: 8, attract: 244, split: true },   // move only a little closer
  share: { cy: 120, gap: { Cl: 78, H: 80 }, k: { Cl: 0.75, H: 1 }, angle: { Cl: 30, H: 45 } },
  // summary: the sentence on two lines, the cards narrower
  sum: { goal: 24, eight: 92, means: [118, 138], card: { y: 152, w: 120, h: 112, x: [6, 134] }, chip: 162, name: 206, lines: [230, 250] }
};
// valence: inner electrons grey, valence electrons yellow, every electron above the lines (makeAtom)
const ATOM = { valence: true };

function scenes(M) {
  const CX = M.cx;
  // on two lines after „:“ or „→“ (the sign stays at the end of the first line)
  const sentence = (D, text, attrs, split) => D.textLines(split ? splitAfter(text, ":→") : [text], attrs);

  function chlorine(D, x, y, o = {}) {
    return D.makeAtom(x, y, { ...ATOM, tone: "halogen", sym: "Cl",
      shells: [{ n: 2 }, { n: 8 }, { n: 7, angles: [-90, -45, 0, 45, 90, 135, 225] }], seats: [180], ...o });
  }

  // two atoms share a pair: they move together until their outer shells cross at ±angle, one electron of each
  // goes to a crossing point (bonding pair, green), both outer shells glow
  async function shareScene(D, o) {
    const S = M.share, cy = S.cy, k = S.k[o.sym], r = o.r, rk = r * k, gap = S.gap[o.sym], angle = S.angle[o.sym];
    const own = [];
    for (let j = 0; j < o.own; j++) own.push(70 + j * (220 / Math.max(1, o.own - 1)));
    const shellsL = o.inner.concat([{ r: r, n: o.own + 1, angles: own.concat([0]) }]);
    const shellsR = o.inner.concat([{ r: r, n: o.own + 1, angles: own.map(a => 180 - a).concat([180]) }]);
    const L = D.makeAtom(CX - gap, cy, { ...ATOM, sym: o.sym, tone: o.tone, shells: shellsL, dimInner: true, k });
    const Rt = D.makeAtom(CX + gap, cy, { ...ATOM, sym: o.sym, tone: o.tone, shells: shellsR, dimInner: true, k });
    await Promise.all([D.buildAtom(L, true), D.buildAtom(Rt, true)]);
    const top = o.inner.length;
    D.markOuter(L, top); D.markOuter(Rt, top);
    L.face("sad"); Rt.face("sad");
    await D.wait(1100);
    const half = rk * Math.cos(angle * Math.PI / 180);
    const l0 = L.x, r0 = Rt.x;
    await D.tween(1300, t => { L.moveTo(l0 + (CX - half - l0) * t, cy); Rt.moveTo(r0 + (CX + half - r0) * t, cy); });
    const eL = L.es[top][o.own], eR = Rt.es[top][o.own];
    eL.classList.add("bond"); eR.classList.add("bond");
    await D.tween(900, t => { L.setAngle(eL, -angle * t); Rt.setAngle(eR, 180 - angle * t); });
    const pair = D.el("ellipse", { cx: CX, cy: cy, rx: 12 * k, ry: rk * Math.sin(angle * Math.PI / 180) + 10 * k, class: "pair", opacity: 0 });
    D.svg.insertBefore(pair, D.svg.firstChild);
    await D.fadeIn(pair);
    const lbl = D.txt(D.t("sharedPair"), { class: "note small", x: CX, y: cy - rk - 28, opacity: 0 });   // distance to the ring
    D.fadeIn(lbl);
    L.face("happy"); Rt.face("happy");
    D.cheer();
  }

  // summary card: frame, chips (what happens to the electrons), name, examples
  function sumCard(D, x, name, chips, lines) {
    const U = M.sum, C = U.card, cx = x + C.w / 2, w = 56, gap = 8;
    D.el("rect", { x, y: C.y, width: C.w, height: C.h, rx: 14, class: "sum-card" });
    const start = cx - (chips.length * w + (chips.length - 1) * gap) / 2;
    chips.forEach((c, i) => {
      const x0 = start + i * (w + gap);
      D.el("rect", { x: x0, y: U.chip, width: w, height: 24, rx: 12, class: "sum-chip sum-chip--" + c.tone });
      if (c.pair) {
        D.el("line", { x1: x0 + 14, y1: U.chip + 12, x2: x0 + w - 14, y2: U.chip + 12, class: "sum-chip__pair sum-chip--" + c.tone });
        [x0 + 14, x0 + w - 14].forEach(px => D.el("circle", { cx: px, cy: U.chip + 12, r: 4, class: "sum-chip__dot sum-chip--" + c.tone }));
      } else D.txt(c.text, { class: "sum-chip__text sum-chip--" + c.tone, x: x0 + w / 2, y: U.chip + 17 });
    });
    D.txt(name, { class: "note text-bold", x: cx, y: U.name });
    lines.forEach((line, i) => D.txt(line, { class: "note small", x: cx, y: U.lines[i] }));
  }

  return [
    {
      // before: the build of an atom (chlorine, without its name), core red as the word „Atomkern“
      run: async D => {
        const cl = chlorine(D, CX, M.single, { sym: "", tone: "red", k: M.singleK, seats: [] });
        cl.face("neutral");
        await D.buildAtom(cl);
        D.markOuter(cl, 2);
        cl.face("sad");
        D.calm();
      }
    },
    {
      run: async D => {
        const ne = D.makeAtom(CX, M.single, { ...ATOM, sym: D.atomLabel("Ne"), tone: "noble-gas", shells: [{ n: 2 }, { n: 8 }], k: M.singleK });
        await D.buildAtom(ne);
        D.markOuter(ne, 1);
        ne.face("happy");
        D.sparkle(CX, M.single, 70 * M.singleK);
        D.cheer();
      }
    },
    {
      run: async D => {
        const cl = chlorine(D, CX, M.single, { sym: D.atomLabel("Cl"), k: M.singleK });
        cl.face("neutral");
        await D.buildAtom(cl);
        D.markOuter(cl, 2);
        await D.fadeIn(cl.seats[0]);
        cl.face("sad");
        D.calm();
      }
    },
    {
      // ionic bond: the electron flies from sodium to chlorine, then the charges, and plus and minus attract
      run: async D => {
        const I = M.ion, k = I.k;
        const na = D.makeAtom(I.x[0], I.y, { ...ATOM, sym: "Na", tone: "alkali", shells: [{ n: 2 }, { n: 8 }, { n: 1, angles: [0] }], k });
        const cl = chlorine(D, I.x[1], I.y, { k });
        await Promise.all([D.buildAtom(na, true), D.buildAtom(cl, true)]);
        D.markOuter(na, 2); D.markOuter(cl, 2);
        D.fadeIn(cl.seats[0]);
        na.face("sad"); cl.face("sad");
        await D.wait(1200);
        const e = na.es[2][0];
        const from = [na.x + D.SHELL_RADII[3] * k, na.y], to = [cl.x - D.SHELL_RADII[3] * k, cl.y];
        e.remove();
        const fly = D.el("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
        await D.tween(1400, t => {
          const x = from[0] + (to[0] - from[0]) * t, y = from[1] - Math.sin(Math.PI * t) * 70;
          fly.setAttribute("cx", x); fly.setAttribute("cy", y);
        });
        cl.seats[0].remove();
        fly.remove();
        const landed = D.el("circle", { r: 5, class: "e" }, cl.eg);
        landed._r = D.SHELL_RADII[3]; cl.setAngle(landed, 180);
        cl.face("happy");
        await D.tween(600, t => { na.rings[2].el.setAttribute("opacity", 1 - t); });
        D.markOuter(na, 1);
        na.face("happy");
        await D.wait(600);
        const plus = D.txt("+", { class: "charge tone-alkali", x: na.x + 38 * k, y: na.y - 38 * k, opacity: 0 });
        const minus = D.txt("−", { class: "charge tone-halogen", x: cl.x + 46 * k, y: cl.y - 52 * k, opacity: 0 });
        na.sym.textContent = "Na⁺"; cl.sym.textContent = "Cl⁻";
        D.fadeIn(plus); await D.fadeIn(minus);
        await D.wait(500);
        const nx0 = na.x, cx0 = cl.x;
        await D.tween(1100, t => {
          na.moveTo(nx0 + I.step * t, na.y); cl.moveTo(cx0 - I.step * t, cl.y);
          plus.setAttribute("x", na.x + 38 * k); minus.setAttribute("x", cl.x + 46 * k);
        }, D.ease.back);
        await D.fadeIn(sentence(D, D.t("attract"), { class: "note", x: CX, y: I.attract, opacity: 0 }, I.split));
        D.cheer();
      }
    },
    {
      run: async D => {
        await shareScene(D, { sym: "Cl", tone: "halogen", inner: [{ n: 2 }, { n: 8 }], r: D.SHELL_RADII[3], own: 6 });
      }
    },
    {
      run: async D => {
        await shareScene(D, { sym: "H", tone: "nonmetal", inner: [], r: 44, own: 0 });
      }
    },
    {
      run: async D => {
        const U = M.sum;
        D.txt(D.t("goal"), { class: "note text-bold", x: CX, y: U.goal });
        D.txt("8", { class: "octet-eight octet-eight--goal", x: CX, y: U.eight });
        const means = D.t("eightMeans");
        D.textLines(U.means.length > 1 ? splitAfter(means, "=") : [means], { class: "note", x: CX, y: U.means[0] });
        sumCard(D, U.card.x[0], D.t("ionic"), [{ text: "− e⁻", tone: "red" }, { text: "+ e⁻", tone: "green" }], ["Na → Na⁺", "Cl → Cl⁻"]);
        sumCard(D, U.card.x[1], D.t("covalent"), [{ pair: true, tone: "blue" }], ["Cl–Cl"]);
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
