import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const W = 600, H = 340, SURF = 170;
const HIT = { x: 300, y: SURF };       // Auftreffpunkt an der Wasseroberfläche
const N_WATER = 1.33;                  // Brechzahl von Wasser (wird nicht angezeigt)

function scene(D, withNormal) {
  D.water(SURF, W, H, D.t("air"), D.t("water"));
  if (withNormal) D.normalLine(HIT, 18, 330, D.t("normal"));
}

// Strahl aus der Luft mit Winkel deg zum Lot, im Wasser gebrochen; ms > 0 zeichnet nacheinander
async function lightIn(D, deg, parent, ms) {
  const start = D.fromNormal(HIT, deg, -1, 140), end = D.belowNormal(HIT, D.refracted(deg, N_WATER), 1, 175);
  D.torch(D.fromNormal(HIT, deg, -1, 162), HIT, parent);
  await D.beam(start, HIT, ms, parent); D.arrow(start, HIT, parent);
  await D.beam(HIT, end, ms, parent); D.arrow(HIT, end, parent);
}

function angles(D, deg, parent) {
  D.angleArc(HIT, deg, -1, 60, "in", parent);
  D.angleArc(HIT, D.refracted(deg, N_WATER), 1, 60, "out", parent, true);
}

// Bollerwagen: Achse der Länge AXLE, fährt in Richtung th (Winkel zum Lot, nach unten)
const AXLE = 70, ROAD_SPEED = 110, SAND_FACTOR = 0.55;
function cart(D, c, th, parent) {
  const g = D.el("g", { transform: `translate(${c.x} ${c.y}) rotate(${-th * 180 / Math.PI})` }, parent);
  D.el("rect", { x: -AXLE / 2 + 6, y: -40, width: AXLE - 12, height: 34, rx: 4, class: "cart" }, g);
  D.el("line", { x1: -AXLE / 2, y1: 0, x2: AXLE / 2, y2: 0, class: "cart__axle" }, g);
  D.el("circle", { cx: -AXLE / 2, cy: 0, r: 9, class: "cart__wheel" }, g);
  D.el("circle", { cx: AXLE / 2, cy: 0, r: 9, class: "cart__wheel" }, g);
}

const SCENES = [
  {
    // der Stift im Glas
    run: async function (D) {
      D.el("rect", { x: 200, y: 40, width: 200, height: 290, rx: 10, class: "glass" });
      D.el("rect", { x: 203, y: 150, width: 194, height: 177, class: "water" });
      D.el("line", { x1: 203, y1: 150, x2: 397, y2: 150, class: "surface" });
      D.el("line", { x1: 230, y1: 20, x2: 290, y2: 150, class: "pencil" });
      const low = D.el("line", { x1: 290, y1: 150, x2: 372, y2: 300, class: "pencil" });
      await D.wait(900);
      await D.tween(900, t => low.setAttribute("x2", 372 - 50 * t));
      D.fadeIn(D.txt(D.t("looksBent"), { class: "note label-start", x: 420, y: 155, opacity: 0 }));
    }
  },
  {
    // wie ein Bollerwagen: ein Rad bremst zuerst im Sand
    run: async function (D) {
      D.el("rect", { x: 0, y: 0, width: W, height: SURF, class: "road" });
      D.el("rect", { x: 0, y: SURF, width: W, height: H - SURF, class: "sand" });
      D.el("line", { x1: 0, y1: SURF, x2: W, y2: SURF, class: "sand-edge" });
      D.txt(D.t("road"), { class: "note small", x: 80, y: SURF - 12 });
      D.txt(D.t("sand"), { class: "note small", x: 80, y: SURF + 24 });
      let c = { x: 120, y: 30 }, th = 50 * Math.PI / 180, path = `M${c.x} ${c.y}`, last = 0;
      const track = D.el("path", { d: path, class: "cart-track" }), live = D.el("g", {});
      const redraw = () => { while (live.firstChild) live.removeChild(live.firstChild); cart(D, c, th, live); };
      redraw();
      await D.wait(500);
      const MS = 3600;
      await D.tween(MS, t => {
        const dt = (t - last) * MS / 1000; last = t;
        if (c.y > 300) return;
        const dirX = Math.sin(th), dirY = Math.cos(th), perpY = -dirX;
        const speed = y => (y > SURF ? SAND_FACTOR : 1) * ROAD_SPEED;
        const v1 = speed(c.y + perpY * AXLE / 2), v2 = speed(c.y - perpY * AXLE / 2);
        c = { x: c.x + dirX * (v1 + v2) / 2 * dt, y: c.y + dirY * (v1 + v2) / 2 * dt };
        th += (v2 - v1) / AXLE * dt;
        path += ` L${c.x} ${c.y}`;
        track.setAttribute("d", path);
        redraw();
      }, t => t);
    }
  },
  {
    // Licht geht ins Wasser
    run: async function (D) {
      scene(D, true);
      await lightIn(D, 55, undefined, 700);
    }
  },
  {
    // senkrecht: kein Knick
    run: async function (D) {
      scene(D, false);
      const start = { x: HIT.x, y: 60 }, end = { x: HIT.x, y: 320 };
      D.torch({ x: HIT.x, y: 38 }, HIT);
      await D.beam(start, HIT, 600); D.arrow(start, HIT);
      await D.beam(HIT, end, 600); D.arrow(HIT, end);
    }
  },
  {
    // flacher rein, stärker geknickt
    run: async function (D) {
      scene(D, true);
      const live = D.el("g", {});
      const draw = deg => { while (live.firstChild) live.removeChild(live.firstChild); angles(D, deg, live); lightIn(D, deg, live, 0); };
      draw(10);
      await D.wait(500);
      await D.tween(1800, t => draw(10 + 60 * t));
      await D.wait(500);
      await D.tween(1500, t => draw(70 - 30 * t));
    }
  },
  {
    // darum sieht der Stift geknickt aus
    run: async function (D) {
      scene(D, false);
      const top = { x: 150, y: 40 }, tip = { x: 250, y: 300 }, eyePos = { x: 540, y: 60 };
      // Austrittspunkt suchen, an dem das Licht von der Spitze gebrochen ins Auge fällt
      let lo = tip.x, hi = eyePos.x;
      for (let k = 0; k < 40; k++) {
        const x = (lo + hi) / 2;
        const sinWater = (x - tip.x) / Math.hypot(x - tip.x, SURF - tip.y);
        const sinAir = (eyePos.x - x) / Math.hypot(eyePos.x - x, eyePos.y - SURF);
        if (sinAir > N_WATER * sinWater) lo = x; else hi = x;
      }
      const exit = { x: (lo + hi) / 2, y: SURF };
      const cross = { x: top.x + (SURF - top.y) * (tip.x - top.x) / (tip.y - top.y), y: SURF };
      D.el("line", { x1: top.x, y1: top.y, x2: cross.x, y2: SURF, class: "pencil" });
      D.el("line", { x1: cross.x, y1: SURF, x2: tip.x, y2: tip.y, class: "pencil" });
      D.eye({ x: eyePos.x + 14, y: eyePos.y - 10 }, exit);
      await D.wait(400);
      await D.beam(tip, exit, 700); D.arrow(tip, exit);
      await D.beam(exit, eyePos, 700); D.arrow(exit, eyePos);
      await D.wait(300);
      // das Auge verlängert den Strahl geradeaus zurück
      const k = (tip.x - eyePos.x) / (exit.x - eyePos.x), seen = { x: tip.x, y: eyePos.y + (exit.y - eyePos.y) * k };
      const back = D.el("line", { x1: exit.x, y1: exit.y, x2: exit.x, y2: exit.y, class: "sight-line" });
      await D.tween(700, t => { back.setAttribute("x2", exit.x + (seen.x - exit.x) * t); back.setAttribute("y2", exit.y + (seen.y - exit.y) * t); });
      const ghost = D.el("line", { x1: cross.x, y1: SURF, x2: seen.x, y2: seen.y, class: "pencil pencil--seen", opacity: 0 });
      await D.fadeIn(ghost, 500);
      D.fadeIn(D.txt(D.t("seenHere"), { class: "note small label-start", x: seen.x + 18, y: seen.y + 4, opacity: 0 }));
      D.fadeIn(D.txt(D.t("reallyHere"), { class: "note small", x: tip.x - 20, y: tip.y + 24, opacity: 0 }));
      D.cheer();
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      scene(D, true);
      angles(D, 50);
      await lightIn(D, 50, undefined, 0);
      D.fadeIn(D.txt(D.t("towardsNormal"), { class: "note", x: 420, y: 300, opacity: 0 }));
      D.cheer();
    }
  }
];

register("licht-brechung", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
