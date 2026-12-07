import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const linear = t => t;
const LONG = 600000;   // Teilchen laufen, bis man weiterklickt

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

const SCENES = [
  {
    // das Thermometer
    run: async function (D) {
      const marks = [
        { c: 0, text: D.t("freeze") }, { c: 20, text: D.t("room") },
        { c: 37, text: D.t("body") }, { c: 100, text: D.t("boil") }
      ];
      const thermo = D.thermometer(200, 20, 290, -10, 110, marks);
      const value = D.txt("", { class: "calc", x: 110, y: 160 });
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
      const box = { x: 150, y: 50, w: 300, h: 240 };
      D.vessel(box);
      const gas = D.particles(box, "gas", { n: 16 });
      gas.setHeat(0.4);
      D.txt(D.t("tiny"), { class: "note small", x: 300, y: 325 });
      await animate(D, [gas], () => 40);
    }
  },
  {
    // wärmer = schneller
    run: async function (D) {
      const box = { x: 80, y: 50, w: 300, h: 240 };
      D.vessel(box);
      const gas = D.particles(box, "gas", { n: 16 });
      const thermo = D.thermometer(470, 40, 270, 0, 100, [{ c: 10, text: D.t("cold") }, { c: 90, text: D.t("warm") }]);
      const heatAt = s => s < 1 ? 0 : s < 6 ? (s - 1) / 5 : s < 7 ? 1 : s < 10 ? 1 - (s - 7) / 3 * 0.8 : 0.2;
      await animate(D, [gas], s => 20 + 260 * heatAt(s), s => { const h = heatAt(s); gas.setHeat(h); thermo.set(h * 100); });
    }
  },
  {
    // fest, flüssig, gasförmig
    run: async function (D) {
      const boxes = [30, 220, 410].map(x => ({ x, y: 70, w: 160, h: 190 }));
      boxes.forEach(box => D.vessel(box));
      const solid = D.particles(boxes[0], "solid", { cols: 5, rows: 5, spacing: 26 });
      const liquid = D.particles(boxes[1], "liquid", { n: 18, fill: 0.55 });
      const gas = D.particles(boxes[2], "gas", { n: 8 });
      solid.setHeat(0); liquid.setHeat(0.45); gas.setHeat(1);
      [["solid", "ice"], ["liquid", "water"], ["gas", "steam"]].forEach(([state, example], k) => {
        D.txt(D.t(state), { class: "note note--big", x: boxes[k].x + 80, y: 50 });
        D.txt(D.t(example), { class: "note small", x: boxes[k].x + 80, y: 292 });
      });
      D.txt(D.t("warmer"), { class: "note small", x: 300, y: 325 });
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
      const box = { x: 100, y: 80, w: 400, h: 200 };
      const outline = D.el("rect", { class: "expand-outline", rx: 6 });
      const solid = D.particles(box, "solid", { cols: 8, rows: 4, spacing: 26 });
      const thermo = D.thermometer(540, 60, 250, 0, 100, []);
      const label = D.txt(D.t("cold"), { class: "note note--big", x: 300, y: 320 });
      const heatAt = s => s < 1 ? 0 : s < 5 ? (s - 1) / 4 : 1;
      await animate(D, [solid], s => 20 + 160 * heatAt(s), s => {
        const h = heatAt(s);
        solid.setHeat(h); solid.setSpacing(26 + 10 * h); thermo.set(h * 100);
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
      const box = { x: 170, y: 40, w: 220, h: 260 }, r = 8, bottom = box.y + box.h;
      D.vessel(box);
      // Eis: offenes Wabengitter (Sechsecke) – braucht mehr Platz als das Wasser
      const side = 30, w = Math.sqrt(3) * side, ice = [];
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
        D.el("line", { x1: box.x - 30, y1: y, x2: box.x + box.w + 30, y2: y, class: "level-line " + cls });
        D.txt(text, { class: "note small text-start", x: box.x + box.w + 36, y: y + 5 });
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
      D.fadeIn(D.txt(D.t("moreSpace"), { class: "note note--big", x: 280, y: 25, opacity: 0 }));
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
      const top = 70, bottom = 320;
      D.el("path", { d: `M20 ${top} L580 ${top} L560 ${bottom} L40 ${bottom} Z`, class: "water" });
      D.el("line", { x1: 20, y1: top, x2: 580, y2: top, class: "surface" });
      const ice = D.el("rect", { x: 20, y: top, width: 560, height: 0, class: "lake-ice" });
      D.txt(D.t("winterAir"), { class: "note text-start", x: 30, y: 40 });
      const fish = (x, y, flip) => {
        const g = D.el("g", { transform: `translate(${x} ${y}) scale(${flip ? -1 : 1} 1)` });
        D.el("ellipse", { cx: 0, cy: 0, rx: 22, ry: 11, class: "fish" }, g);
        D.el("path", { d: "M18 0 L34 -10 L34 10 Z", class: "fish" }, g);
        D.el("circle", { cx: -12, cy: -3, r: 2.5, class: "fish__eye" }, g);
        return g;
      };
      const fishes = [fish(200, 285, false), fish(380, 295, true)];
      await D.wait(600);
      await D.tween(2200, t => ice.setAttribute("height", 46 * t));
      D.fadeIn(D.txt(D.t("iceTop"), { class: "note note--big", x: 300, y: top + 30, opacity: 0 }));
      D.fadeIn(D.txt("0 °C", { class: "note text-start", x: 470, y: top + 70, opacity: 0 }));
      await D.wait(400);
      D.fadeIn(D.txt(D.t("bottom4"), { class: "note note--big text-start", x: 430, y: 300, opacity: 0 }));
      D.cheer();
      await D.tween(LONG, t => {
        const sec = t * LONG / 1000;
        fishes[0].setAttribute("transform", `translate(${200 + Math.sin(sec * 0.8) * 60} ${285 + Math.sin(sec * 1.7) * 4}) scale(${Math.cos(sec * 0.8) > 0 ? -1 : 1} 1)`);
        fishes[1].setAttribute("transform", `translate(${330 + Math.sin(sec * 0.6 + 2) * 50} ${292 + Math.sin(sec * 1.3) * 4}) scale(${Math.cos(sec * 0.6 + 2) > 0 ? -1 : 1} 1)`);
      }, linear);
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      const boxes = [{ x: 90, y: 70, w: 180, h: 200 }, { x: 330, y: 70, w: 180, h: 200 }];
      boxes.forEach(box => D.vessel(box));
      const cold = D.particles(boxes[0], "gas", { n: 12 }), warm = D.particles(boxes[1], "gas", { n: 12 });
      cold.setHeat(0); warm.setHeat(1);
      D.txt(D.t("cold"), { class: "note note--big", x: 180, y: 50 });
      D.txt(D.t("warm"), { class: "note note--big", x: 420, y: 50 });
      D.txt(D.t("slow"), { class: "note", x: 180, y: 305 });
      D.txt(D.t("fast"), { class: "note", x: 420, y: 305 });
      D.cheer();
      let last = 0;
      await D.tween(LONG, t => {
        const s = t * LONG / 1000, dt = Math.min(0.05, s - last); last = s;
        cold.step(dt, 25); warm.step(dt, 240);
      }, linear);
    }
  }
];

register("teilchen", {
  accent: "red",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
