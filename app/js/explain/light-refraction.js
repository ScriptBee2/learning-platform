import { drawTools, linear, splitTwo } from "../engine/draw.js";

const N_WATER = 1.33;                  // refractive index of water (not shown)

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
const PC = {
  w: 600, h: 340, surf: 170, hitX: 300,
  lot: [18, 330],
  ray: { in: 140, torch: 162, out: 175 }, arc: 60,
  glass: {                              // the pencil in the glass
    x: 200, y: 40, w: 200, h: 290, water: 150,
    // part under water: starts as the straight continuation (low), then looks bent towards the surface (lowTo)
    pencil: [230, 20, 290], low: [359, 300], lowTo: [392, 270],
    label: { x: 420, y: 155, cls: "note text-start" }
  },
  cart: {                               // hand cart
    scale: 1, speed: 110, start: { x: 120, y: 30 }, stopY: 300,
    road: { x: 80, cls: "note small" }
  },
  vertical: { torch: 38, start: 60, end: 320 },
  eyeScene: {                           // that is why the pencil looks bent
    top: { x: 150, y: 40 }, tip: { x: 250, y: 300 }, eye: { x: 540, y: 60 },
    seen: { dx: 40, dy: 4, lines: false }, really: { dx: -20, dy: 24 },   // right of the ray, not on it
    normal: 60                                                           // normal at the exit: this far up, half as far down
  },
  rule: { x: 420, y: 300, cls: "note text-start" }                       // right of the end of the ray
};
const PHONE = {
  viewBox: "0 0 260 270",
  w: 260, h: 270, surf: 120, hitX: 130,
  lot: [12, 262],
  ray: { in: 95, torch: 117, out: 140 }, arc: 40,
  glass: {
    x: 70, y: 30, w: 120, h: 196, water: 105,
    pencil: [88, 12, 124], low: [163, 205], lowTo: [182, 188],
    label: { x: 130, y: 254, cls: "note" }   // below the glass instead of beside it
  },
  cart: {
    scale: 0.7, speed: 80, start: { x: 40, y: 25 }, stopY: 245,
    road: { x: 8, cls: "note small text-start" }
  },
  vertical: { torch: 38, start: 60, end: 262 },
  eyeScene: {
    top: { x: 70, y: 22 }, tip: { x: 118, y: 236 }, eye: { x: 222, y: 42 },
    seen: { dx: 40, dy: 0, lines: true }, really: { dx: -20, dy: 24 },  // right of the ray, not on it
    normal: 40
  },
  rule: { x: 205, y: 258, cls: "note" }  // below the end of the ray
};

// hand cart: axle of length 70, drives in direction th (angle to the normal, downwards); k shrinks it
const AXLE = 70;
function cart(D, c, th, k, parent) {
  const g = D.el("g", { transform: `translate(${c.x} ${c.y}) rotate(${-th * 180 / Math.PI}) scale(${k})` }, parent);
  D.el("rect", { x: -AXLE / 2 + 6, y: -40, width: AXLE - 12, height: 34, rx: 4, class: "cart" }, g);
  D.el("line", { x1: -AXLE / 2, y1: 0, x2: AXLE / 2, y2: 0, class: "cart__axle" }, g);
  D.el("circle", { cx: -AXLE / 2, cy: 0, r: 9, class: "cart__wheel" }, g);
  D.el("circle", { cx: AXLE / 2, cy: 0, r: 9, class: "cart__wheel" }, g);
}

const SAND_FACTOR = 0.55;

function scenes(M) {
  const SURF = M.surf, HIT = { x: M.hitX, y: SURF };

  function scene(D, withNormal) {
    D.water(SURF, M.w, M.h, D.t("air"), D.t("water"));
    if (withNormal) D.normalLine(HIT, M.lot[0], M.lot[1], D.t("normal"));
  }

  // ray from the air at angle deg to the normal, refracted in the water; ms > 0 draws one after the other
  async function lightIn(D, deg, parent, ms) {
    const start = D.fromNormal(HIT, deg, -1, M.ray.in), end = D.belowNormal(HIT, D.refracted(deg, N_WATER), 1, M.ray.out);
    D.torch(D.fromNormal(HIT, deg, -1, M.ray.torch), HIT, parent);
    await D.beam(start, HIT, ms, parent); D.arrow(start, HIT, parent);
    await D.beam(HIT, end, ms, parent); D.arrow(HIT, end, parent);
  }

  function angles(D, deg, parent) {
    D.angleArc(HIT, deg, -1, M.arc, "in", parent);
    D.angleArc(HIT, D.refracted(deg, N_WATER), 1, M.arc, "out", parent, true);
  }

  return [
    {
      // the pencil in the glass
      run: async function (D) {
        const G = M.glass;
        D.el("rect", { x: G.x, y: G.y, width: G.w, height: G.h, rx: 10, class: "glass" });
        D.el("rect", { x: G.x + 3, y: G.water, width: G.w - 6, height: G.y + G.h - 3 - G.water, class: "water" });
        D.el("line", { x1: G.x + 3, y1: G.water, x2: G.x + G.w - 3, y2: G.water, class: "surface" });
        D.el("line", { x1: G.pencil[0], y1: G.pencil[1], x2: G.pencil[2], y2: G.water, class: "pencil" });
        const low = D.el("line", { x1: G.pencil[2], y1: G.water, x2: G.low[0], y2: G.low[1], class: "pencil" });
        await D.wait(900);
        await D.tween(900, t => {
          low.setAttribute("x2", G.low[0] + (G.lowTo[0] - G.low[0]) * t);
          low.setAttribute("y2", G.low[1] + (G.lowTo[1] - G.low[1]) * t);
        });
        D.fadeIn(D.txt(D.t("looksBent"), { class: G.label.cls, x: G.label.x, y: G.label.y, opacity: 0 }));
      }
    },
    {
      // like a hand cart: one wheel brakes first in the sand
      run: async function (D) {
        const C = M.cart;
        D.el("rect", { x: 0, y: 0, width: M.w, height: SURF, class: "road" });
        D.el("rect", { x: 0, y: SURF, width: M.w, height: M.h - SURF, class: "sand" });
        D.el("line", { x1: 0, y1: SURF, x2: M.w, y2: SURF, class: "sand-edge" });
        D.txt(D.t("road"), { class: C.road.cls, x: C.road.x, y: SURF - 12 });
        D.txt(D.t("sand"), { class: C.road.cls, x: C.road.x, y: SURF + 24 });
        let c = { ...C.start }, th = 50 * Math.PI / 180, path = `M${c.x} ${c.y}`, last = 0;
        const track = D.el("path", { d: path, class: "cart-track" }), live = D.el("g", {});
        const redraw = () => { while (live.firstChild) live.removeChild(live.firstChild); cart(D, c, th, C.scale, live); };
        redraw();
        await D.wait(500);
        const MS = 3600;
        await D.tween(MS, t => {
          const dt = (t - last) * MS / 1000; last = t;
          if (c.y > C.stopY) return;
          const dirX = Math.sin(th), dirY = Math.cos(th), perpY = -dirX;
          const speed = y => (y > SURF ? SAND_FACTOR : 1) * C.speed;
          const axle = AXLE * C.scale;
          const v1 = speed(c.y + perpY * axle / 2), v2 = speed(c.y - perpY * axle / 2);
          c = { x: c.x + dirX * (v1 + v2) / 2 * dt, y: c.y + dirY * (v1 + v2) / 2 * dt };
          th += (v2 - v1) / axle * dt;
          path += ` L${c.x} ${c.y}`;
          track.setAttribute("d", path);
          redraw();
        }, linear);
      }
    },
    {
      // light goes into the water
      run: async function (D) {
        scene(D, true);
        await lightIn(D, 55, undefined, 700);
      }
    },
    {
      // vertical: no bend
      run: async function (D) {
        scene(D, false);
        const V = M.vertical, start = { x: HIT.x, y: V.start }, end = { x: HIT.x, y: V.end };
        D.torch({ x: HIT.x, y: V.torch }, HIT);
        await D.beam(start, HIT, 600); D.arrow(start, HIT);
        await D.beam(HIT, end, 600); D.arrow(HIT, end);
      }
    },
    {
      // flatter in, bent more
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
      // that is why the pencil looks bent
      run: async function (D) {
        scene(D, false);
        const E = M.eyeScene, top = E.top, tip = E.tip, eyePos = E.eye;
        // find the exit point where the light from the tip, refracted, falls into the eye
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
        // the normal at the exit (the light bends away from it), its name on the left: the ray leaves to the right
        D.normalLine(exit, SURF - E.normal, SURF + E.normal / 2);
        D.txt(D.t("normal"), { class: "note small text-end", x: exit.x - 8, y: SURF - E.normal + 12 });
        await D.wait(400);
        await D.beam(tip, exit, 700); D.arrow(tip, exit);
        await D.beam(exit, eyePos, 700); D.arrow(exit, eyePos);
        await D.wait(300);
        // the eye extends the ray straight back
        const k = (tip.x - eyePos.x) / (exit.x - eyePos.x), seen = { x: tip.x, y: eyePos.y + (exit.y - eyePos.y) * k };
        const back = D.el("line", { x1: exit.x, y1: exit.y, x2: exit.x, y2: exit.y, class: "sight-line" });
        await D.tween(700, t => { back.setAttribute("x2", exit.x + (seen.x - exit.x) * t); back.setAttribute("y2", exit.y + (seen.y - exit.y) * t); });
        const ghost = D.el("line", { x1: cross.x, y1: SURF, x2: seen.x, y2: seen.y, class: "pencil pencil--seen", opacity: 0 });
        await D.fadeIn(ghost, 500);
        const seenAt = { class: "note small text-start", x: seen.x + E.seen.dx, y: seen.y + E.seen.dy, opacity: 0 };
        D.fadeIn(D.rows(E.seen.lines ? splitTwo(D.t("seenHere")) : [D.t("seenHere")], seenAt));
        D.fadeIn(D.txt(D.t("reallyHere"), { class: "note small", x: tip.x + E.really.dx, y: tip.y + E.really.dy, opacity: 0 }));
        D.cheer();
      }
    },
    {
      // the key point
      run: async function (D) {
        scene(D, true);
        angles(D, 50);
        await lightIn(D, 50, undefined, 0);
        D.fadeIn(D.txt(D.t("towardsNormal"), { class: M.rule.cls, x: M.rule.x, y: M.rule.y, opacity: 0 }));
        D.cheer();
      }
    }
  ];
}

export default {
  accent: "yellow",
  tools: drawTools,
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
