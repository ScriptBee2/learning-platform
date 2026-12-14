import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const linear = t => t;
const LONG = 600000;   // Teilchen laufen, bis man weiterklickt

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Auf dem Handy sind die Teilchen kleiner (r 7 statt 9), die Schrift bleibt gleich groß.
const PC = {
  r: 9,
  thermo: { x: 200, top: 20, bottom: 290, value: [110, 160] },   // das Thermometer
  tiny: { box: { x: 150, y: 50, w: 300, h: 240 }, n: 16, label: [300, 325] },
  warmer: { box: { x: 80, y: 50, w: 300, h: 240 }, n: 16, thermo: [470, 40, 270] },
  states: {                                         // fest, flüssig, gasförmig nebeneinander
    boxes: [30, 220, 410].map(x => ({ x, y: 70, w: 160, h: 190 })),
    solid: { cols: 5, rows: 5, spacing: 26 }, liquid: 18, gas: 8,
    name: (box) => ({ x: box.x + 80, y: 50, cls: "note note--big" }),
    example: (box) => ({ x: box.x + 80, y: 292, cls: "note small" }),
    hint: [300, 325]
  },
  expand: {
    box: { x: 100, y: 80, w: 400, h: 200 }, cols: 8, rows: 4, spacing: 26, grow: 10,
    thermo: [540, 60, 250], label: { x: 300, y: 320, cls: "note note--big" }
  },
  ice: {
    box: { x: 170, y: 40, w: 220, h: 260 }, r: 8, side: 30, over: 30, labelGap: 36,
    title: { x: 280, y: 25, cls: "note note--big" }
  },
  lake: {
    left: 20, right: 580, inset: 20, top: 70, bottom: 320, ice: 46,
    air: [30, 40], iceLabel: 30, zero: [470, 70], four: [430, 300],
    fish: [{ x: 200, y: 285, cx: 200, cy: 285, amp: 60 }, { x: 380, y: 295, cx: 330, cy: 292, amp: 50 }]
  },
  sum: {
    boxes: [{ x: 90, y: 70, w: 180, h: 200 }, { x: 330, y: 70, w: 180, h: 200 }], n: 12,
    name: [[180, 50], [420, 50]], word: [[180, 305], [420, 305]]
  }
};
const HANDY = {
  viewBox: "0 0 260 270",
  r: 7,
  thermo: { x: 40, top: 16, bottom: 236, value: [190, 262] },    // Gradzahl unten rechts
  tiny: { box: { x: 20, y: 20, w: 220, h: 200 }, n: 12, label: [130, 252] },
  warmer: { box: { x: 16, y: 24, w: 128, h: 210 }, n: 12, thermo: [180, 30, 214] },
  states: {                                         // untereinander, Namen links daneben
    boxes: [0, 1, 2].map(k => ({ x: 116, y: 12 + k * 82, w: 136, h: 62 })),
    solid: { cols: 5, rows: 2, spacing: 22 }, liquid: 8, gas: 5,
    name: (box) => ({ x: 8, y: box.y + 28, cls: "note note--big text-start" }),
    example: (box) => ({ x: 8, y: box.y + 50, cls: "note small text-start" }),
    hint: [130, 264]
  },
  expand: {
    box: { x: 10, y: 40, w: 190, h: 170 }, cols: 5, rows: 4, spacing: 22, grow: 8,
    thermo: [232, 40, 200], label: { x: 130, y: 255, cls: "note text-bold" }
  },
  ice: {
    box: { x: 30, y: 46, w: 150, h: 206 }, r: 6, side: 22, over: 20, labelGap: 26,
    title: { x: 130, y: 24, cls: "note text-bold" }
  },
  lake: {
    left: 6, right: 254, inset: 14, top: 60, bottom: 262, ice: 34,
    air: [12, 34], iceLabel: 24, zero: [190, 56], four: [190, 170],
    fish: [{ x: 70, y: 226, cx: 70, cy: 226, amp: 36 }, { x: 150, y: 244, cx: 130, cy: 242, amp: 24 }]
  },
  sum: {
    boxes: [{ x: 14, y: 40, w: 104, h: 180 }, { x: 142, y: 40, w: 104, h: 180 }], n: 9,
    name: [[66, 26], [194, 26]], word: [[66, 250], [194, 250]]
  }
};

// lässt Teilchen laufen; speedAt(sekunden) liefert die Geschwindigkeit, onFrame(sekunden) für weitere Änderungen
function animate(D, groups, speedAt, onFrame) {
  let last = 0;
  return D.tween(LONG, t => {
    const seconds = t * LONG / 1000, dt = Math.min(0.05, seconds - last);
    last = seconds;
    if (onFrame) onFrame(seconds);
    for (const group of groups) group.step(dt, speedAt(seconds));
  }, linear);
}

function szenen(M) {
  const R = M.r;

  return [
    {
      // das Thermometer
      run: async function (D) {
        const T = M.thermo;
        const marks = [
          { c: 0, text: D.t("freeze") }, { c: 20, text: D.t("room") },
          { c: 37, text: D.t("body") }, { c: 100, text: D.t("boil") }
        ];
        const thermo = D.thermometer(T.x, T.top, T.bottom, -10, 110, marks);
        const value = D.txt("", { class: "calc", x: T.value[0], y: T.value[1] });
        thermo.set(-10);
        await D.wait(500);
        await D.tween(3000, t => { const c = -10 + 110 * t; thermo.set(c); value.textContent = Math.round(c) + " °C"; });
        await D.wait(300);
        await D.tween(1200, t => { const c = 100 - 80 * t; thermo.set(c); value.textContent = Math.round(c) + " °C"; });
      }
    },
    {
      // alles besteht aus Teilchen
      run: async function (D) {
        const box = M.tiny.box;
        D.vessel(box);
        const gas = D.particles(box, "gas", { n: M.tiny.n, r: R });
        gas.setHeat(0.4);
        D.txt(D.t("tiny"), { class: "note small", x: M.tiny.label[0], y: M.tiny.label[1] });
        await animate(D, [gas], () => 40);
      }
    },
    {
      // wärmer = schneller
      run: async function (D) {
        const W = M.warmer, box = W.box;
        D.vessel(box);
        const gas = D.particles(box, "gas", { n: W.n, r: R });
        const thermo = D.thermometer(W.thermo[0], W.thermo[1], W.thermo[2], 0, 100, [{ c: 10, text: D.t("cold") }, { c: 90, text: D.t("warm") }]);
        const heatAt = s => s < 1 ? 0 : s < 6 ? (s - 1) / 5 : s < 7 ? 1 : s < 10 ? 1 - (s - 7) / 3 * 0.8 : 0.2;
        await animate(D, [gas], s => 20 + 260 * heatAt(s), s => { const h = heatAt(s); gas.setHeat(h); thermo.set(h * 100); });
      }
    },
    {
      // fest, flüssig, gasförmig
      run: async function (D) {
        const S = M.states, boxes = S.boxes;
        boxes.forEach(box => D.vessel(box));
        const solid = D.particles(boxes[0], "solid", { ...S.solid, r: R });
        const liquid = D.particles(boxes[1], "liquid", { n: S.liquid, fill: 0.55, r: R });
        const gas = D.particles(boxes[2], "gas", { n: S.gas, r: R });
        solid.setHeat(0); liquid.setHeat(0.45); gas.setHeat(1);
        [["solid", "ice"], ["liquid", "water"], ["gas", "steam"]].forEach(([state, example], k) => {
          const name = S.name(boxes[k]), ex = S.example(boxes[k]);
          D.txt(D.t(state), { class: name.cls, x: name.x, y: name.y });
          D.txt(D.t(example), { class: ex.cls, x: ex.x, y: ex.y });
        });
        D.txt(D.t("warmer"), { class: "note small", x: S.hint[0], y: S.hint[1] });
        let last = 0;
        await D.tween(LONG, t => {
          const s = t * LONG / 1000, dt = Math.min(0.05, s - last); last = s;
          solid.step(dt, 40); liquid.step(dt, 40); gas.step(dt, 220);
        }, linear);
      }
    },
    {
      // warm braucht mehr Platz
      run: async function (D) {
        const E = M.expand;
        const outline = D.el("rect", { class: "expand-outline", rx: 6 });
        const solid = D.particles(E.box, "solid", { cols: E.cols, rows: E.rows, spacing: E.spacing, r: R });
        const thermo = D.thermometer(E.thermo[0], E.thermo[1], E.thermo[2], 0, 100, []);
        const label = D.txt(D.t("cold"), { class: E.label.cls, x: E.label.x, y: E.label.y });
        const heatAt = s => s < 1 ? 0 : s < 5 ? (s - 1) / 4 : 1;
        await animate(D, [solid], s => 20 + 160 * heatAt(s), s => {
          const h = heatAt(s);
          solid.setHeat(h); solid.setSpacing(E.spacing + E.grow * h); thermo.set(h * 100);
          const b = solid.bounds();
          outline.setAttribute("x", b.x - 8); outline.setAttribute("y", b.y - 8);
          outline.setAttribute("width", b.w + 16); outline.setAttribute("height", b.h + 16);
          if (h === 1 && label.textContent !== D.t("biggerWarm")) label.textContent = D.t("biggerWarm");
        });
      }
    },
    {
      // Wasser ist besonders: Eis braucht mehr Platz
      run: async function (D) {
        const I = M.ice, box = I.box, r = I.r, bottom = box.y + box.h;
        D.vessel(box);
        // Eis: offenes Wabengitter (Sechsecke) – braucht mehr Platz als das Wasser
        const side = I.side, w = Math.sqrt(3) * side, ice = [];
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 5; col++) {
            const cx = box.x + 14 + col * w + (row % 2) * w / 2, cy = bottom - 12 - row * 1.5 * side;
            for (const a of [90, 150]) {
              const p = { x: cx + Math.cos(a * Math.PI / 180) * side, y: cy - Math.sin(a * Math.PI / 180) * side };
              if (p.x > box.x + r && p.x < box.x + box.w - r && p.y < bottom - r) ice.push(p);
            }
          }
        }
        const iceTop = Math.min(...ice.map(p => p.y)) - r;
        const waterTop = bottom - (bottom - iceTop) * 0.72;
        const bonds = D.el("g", { opacity: 0 });
        ice.forEach((a, i) => ice.slice(i + 1).forEach(b => { if (Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - side) < 1) D.el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "ice-bond" }, bonds); }));
        const parts = ice.map(target => ({
          target, x: box.x + r + Math.random() * (box.w - 2 * r), y: waterTop + r + Math.random() * (bottom - waterTop - 2 * r),
          vx: Math.random() - 0.5, vy: Math.random() - 0.5, node: D.el("circle", { r, class: "particle", fill: D.heatColor(0.35) })
        }));
        const level = (y, text, cls) => {
          D.el("line", { x1: box.x - I.over, y1: y, x2: box.x + box.w + I.over, y2: y, class: "level-line " + cls });
          D.txt(text, { class: "note small text-start", x: box.x + box.w + I.labelGap, y: y + 5 });
        };
        level(waterTop, D.t("waterLevel"), "level-line--water");
        const draw = () => parts.forEach(p => { p.node.setAttribute("cx", p.x); p.node.setAttribute("cy", p.y); });
        let last = 0;
        // erst flüssig …
        await D.tween(2500, t => {
          const sec = t * 2.5, dt = sec - last; last = sec;
          for (const p of parts) {
            p.x += p.vx * 60 * dt; p.y += p.vy * 60 * dt;
            if (p.x < box.x + r || p.x > box.x + box.w - r) p.vx *= -1;
            if (p.y < waterTop + r || p.y > bottom - r) p.vy *= -1;
          }
          draw();
        }, linear);
        // … dann gefrieren: jedes Teilchen rückt auf seinen Platz im Wabengitter
        const start = parts.map(p => ({ x: p.x, y: p.y }));
        await D.tween(2200, t => { parts.forEach((p, k) => { p.x = start[k].x + (p.target.x - start[k].x) * t; p.y = start[k].y + (p.target.y - start[k].y) * t; p.node.setAttribute("fill", D.heatColor(0.35 * (1 - t))); }); draw(); });
        D.fadeIn(bonds, 500);
        level(iceTop, D.t("iceLevel"), "level-line--ice");
        D.fadeIn(D.txt(D.t("moreSpace"), { class: I.title.cls, x: I.title.x, y: I.title.y, opacity: 0 }));
        D.cheer();
        last = 0;
        await D.tween(LONG, t => {
          const sec = t * LONG / 1000;
          parts.forEach(p => { p.node.setAttribute("cx", p.target.x + Math.sin(sec * 9 + p.vx * 9) * 1.5); p.node.setAttribute("cy", p.target.y + Math.sin(sec * 11 + p.vy * 9) * 1.5); });
        }, linear);
      }
    },
    {
      // Seen frieren von oben zu
      run: async function (D) {
        const L = M.lake, top = L.top, bottom = L.bottom;
        D.el("path", { d: `M${L.left} ${top} L${L.right} ${top} L${L.right - L.inset} ${bottom} L${L.left + L.inset} ${bottom} Z`, class: "water" });
        D.el("line", { x1: L.left, y1: top, x2: L.right, y2: top, class: "surface" });
        const ice = D.el("rect", { x: L.left, y: top, width: L.right - L.left, height: 0, class: "lake-ice" });
        D.txt(D.t("winterAir"), { class: "note text-start", x: L.air[0], y: L.air[1] });
        const fish = (x, y, flip) => {
          const g = D.el("g", { transform: `translate(${x} ${y}) scale(${flip ? -1 : 1} 1)` });
          D.el("ellipse", { cx: 0, cy: 0, rx: 22, ry: 11, class: "fish" }, g);
          D.el("path", { d: "M18 0 L34 -10 L34 10 Z", class: "fish" }, g);
          D.el("circle", { cx: -12, cy: -3, r: 2.5, class: "fish__eye" }, g);
          return g;
        };
        const [f1, f2] = L.fish;
        const fishes = [fish(f1.x, f1.y, false), fish(f2.x, f2.y, true)];
        await D.wait(600);
        await D.tween(2200, t => ice.setAttribute("height", L.ice * t));
        D.fadeIn(D.txt(D.t("iceTop"), { class: "note note--big", x: (L.left + L.right) / 2, y: top + L.iceLabel, opacity: 0 }));
        D.fadeIn(D.txt("0 °C", { class: "note text-start", x: L.zero[0], y: top + L.zero[1], opacity: 0 }));
        await D.wait(400);
        D.fadeIn(D.txt(D.t("bottom4"), { class: "note note--big text-start", x: L.four[0], y: L.four[1], opacity: 0 }));
        D.cheer();
        await D.tween(LONG, t => {
          const sec = t * LONG / 1000;
          fishes[0].setAttribute("transform", `translate(${f1.cx + Math.sin(sec * 0.8) * f1.amp} ${f1.cy + Math.sin(sec * 1.7) * 4}) scale(${Math.cos(sec * 0.8) > 0 ? -1 : 1} 1)`);
          fishes[1].setAttribute("transform", `translate(${f2.cx + Math.sin(sec * 0.6 + 2) * f2.amp} ${f2.cy + Math.sin(sec * 1.3) * 4}) scale(${Math.cos(sec * 0.6 + 2) > 0 ? -1 : 1} 1)`);
        }, linear);
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        const U = M.sum, boxes = U.boxes;
        boxes.forEach(box => D.vessel(box));
        const cold = D.particles(boxes[0], "gas", { n: U.n, r: R }), warm = D.particles(boxes[1], "gas", { n: U.n, r: R });
        cold.setHeat(0); warm.setHeat(1);
        D.txt(D.t("cold"), { class: "note note--big", x: U.name[0][0], y: U.name[0][1] });
        D.txt(D.t("warm"), { class: "note note--big", x: U.name[1][0], y: U.name[1][1] });
        D.txt(D.t("slow"), { class: "note", x: U.word[0][0], y: U.word[0][1] });
        D.txt(D.t("fast"), { class: "note", x: U.word[1][0], y: U.word[1][1] });
        D.cheer();
        let last = 0;
        await D.tween(LONG, t => {
          const s = t * LONG / 1000, dt = Math.min(0.05, s - last); last = s;
          cold.step(dt, 25); warm.step(dt, 240);
        }, linear);
      }
    }
  ];
}

register("teilchen", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "46 6 394 322",
    "109 32 382 312",
    "62 -38 501 410",
    null,
    "143 18 429 351",
    "114 -7 398 325",
    null,
    "72 -15 456 373"
  ],
  accent: "red",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
