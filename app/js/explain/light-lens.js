import { drawTools } from "../engine/draw.js";

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
const PC = {
  axis: 170, lensX: 260, half: 110,          // optical axis, centre of the lens, half the lens height
  thick: 44, focal: 150,                     // thickness in the middle and matching focal length
  thickRange: [30, 64, 44],                  // thicker = stronger: from, to, back to
  heights: [-80, -40, 0, 40, 80],            // heights of the parallel rays above/below the axis
  x: [20, 580],                              // axis and rays from … to
  thickLabel: 40, thinLabel: 24, thickDy: 24,
  // own crops, all in the proportions of the stage (600 : 340), so the stage keeps its height in every step
  idea: "30 25 468 265",                     // step 1 and start of step 2: crop around the lens
  focus: { box: "20 25 540 306", dy: 58 },   // steps 3 and 7: lens, focus and focal length, "focus" lower, below the rays
  crop: { stronger: "0 31 530 300", sun: "15 20 490 278" },   // steps 4 and 5: only the used part of the stage
  // "bends twice": height of the ray, slope in the glass and after it (exaggerated so the bends show),
  // width of the zoom crop, font size relative to the full stage width
  kink: { h: -60, inner: 0.3, outside: 0.8, w: 110, fs: 20, full: 600 },
  sun: { x: 40, r: 18, rayX: 70 }, paperLabel: 92, hotLabel: 60,
  magnifier: {                               // the magnifier enlarges
    lensX: 260, near: 80, size: 40, eye: { x: 555, y: 240 }, end: 560,
    bigSeen: { x: 20, dy: 50, cls: "note small text-start" }   // one line below "ant", left-aligned
  }
};
const PHONE = {
  viewBox: "0 0 260 270",
  axis: 125, lensX: 85, half: 80,
  thick: 30, focal: 100,
  thickRange: [20, 44, 30],
  heights: [-56, -28, 0, 28, 56],
  x: [8, 252],
  thickLabel: 32, thinLabel: 18, thickDy: 22,
  kink: { h: -42, inner: 0.3, outside: 0.8, w: 80, fs: 14, full: 260 },
  idea: "0 21 200 208",
  focus: { box: null, dy: 28 },              // phone: rays reach the edge, no crop
  crop: {},
  sun: { x: 22, r: 12, rayX: 44 }, paperLabel: 92, hotLabel: 40,
  magnifier: {                               // lens further right, otherwise the magnified image lies outside
    lensX: 140, near: 53, size: 26, eye: { x: 236, y: 196 }, end: 250,
    bigSeen: { x: 8, dy: 44, cls: "note small text-start" }   // one line lower, left-aligned
  }
};

function scenes(M) {
  const AXIS = M.axis, LENS_X = M.lensX, HALF = M.half, THICK = M.thick, FOCAL = M.focal;
  const FOCAL_PER_THICK = THICK * FOCAL;     // thicker lens → shorter focal length
  const [X0, X1] = M.x;

  function rays(D, focal, thick, ms, parent) {
    return Promise.all(M.heights.map(h => D.beamPath(D.lensRay(X0, AXIS + h, LENS_X, AXIS, focal, thick, HALF, X1), ms, parent)));
  }

  function focusPoint(D, focal, text, parent, lensX = LENS_X, dy = 28) {
    const x = lensX + focal;
    D.el("circle", { cx: x, cy: AXIS, r: 6, class: "focus" }, parent);
    if (text) D.txt(text, { class: "note small", x, y: AXIS + dy }, parent);
  }

  // distance lens–focus with a double arrow
  function focalLength(D, focal, text, parent) {
    const y = AXIS + HALF + 18, x2 = LENS_X + focal;
    D.el("line", { x1: LENS_X, y1: y, x2, y2: y, class: "dimension" }, parent);
    D.el("line", { x1: LENS_X, y1: y - 6, x2: LENS_X, y2: y + 6, class: "dimension" }, parent);
    D.el("line", { x1: x2, y1: y - 6, x2, y2: y + 6, class: "dimension" }, parent);
    if (text) D.txt(text, { class: "note small", x: (LENS_X + x2) / 2, y: y + 22 }, parent);
  }

  return [
    {
      // a lens is thicker in the middle
      run: async function (D) {
        D.svg.setAttribute("viewBox", M.idea);
        D.axis(AXIS, X0, X1);
        const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        lens.setAttribute("opacity", 0);
        await D.fadeIn(lens, 700);
        D.fadeIn(D.txt(D.t("thick"), { class: "note text-start", x: LENS_X + M.thickLabel, y: AXIS + M.thickDy, opacity: 0 }));   // below the axis, not on the line
        await D.wait(400);
        D.fadeIn(D.txt(D.t("thin"), { class: "note text-start", x: LENS_X + M.thinLabel, y: AXIS - HALF + 18, opacity: 0 }));
        D.fadeIn(D.txt(D.t("thin"), { class: "note text-start", x: LENS_X + M.thinLabel, y: AXIS + HALF - 6, opacity: 0 }));
      }
    },
    {
      // a ray bends twice: first show it whole, then zoom in on the lens
      run: async function (D) {
        const K = M.kink;
        D.svg.setAttribute("viewBox", M.idea);
        D.axis(AXIS, X0, X1);
        const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        // lens edge at height y (Bézier as in D.lens): front −, back +
        const edge = (y, side) => { const u = (y - AXIS + HALF) / (2 * HALF); return LENS_X + side * 2 * u * (1 - u) * THICK; };
        const y0 = AXIS + K.h, front = { x: edge(y0, -1), y: y0 };
        let a = 0, b = 4 * THICK;                                   // find the way through the glass up to the back edge
        for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (front.x + m < edge(y0 + K.inner * m, 1)) ? a = m : b = m; }
        const back = { x: front.x + a, y: y0 + K.inner * a };
        const points = [{ x: X0, y: y0 }, front, back, { x: X1, y: back.y + K.outside * (X1 - back.x) }];
        const ray = await D.beamPath(points, 1600);
        ray.style.strokeDasharray = ray.style.strokeDashoffset = "";   // dash animation done: otherwise it cuts the ray off while zooming
        await D.wait(500);
        D.fadeOut(lens.querySelector("text"), 300);   // "converging lens" would be huge in the crop
        // crop around both bends, in the aspect ratio of the stage; lines keep their width while zooming
        const [vx, vy, vw, vh] = D.svg.getAttribute("viewBox").split(" ").map(Number);
        const w = K.w, h = w * vh / vw, zoom = K.full / w;
        const cx = (points[1].x + points[2].x) / 2, cy = (points[1].y + points[2].y) / 2;
        const target = [cx - w / 2, cy - h / 2, w, h];
        D.svg.querySelectorAll("line, path, polyline").forEach(e => e.setAttribute("vector-effect", "non-scaling-stroke"));
        await D.tween(1400, t => {
          const k = D.ease.io(t);
          D.svg.setAttribute("viewBox", [vx, vy, vw, vh].map((a, i) => a + (target[i] - a) * k).join(" "));
        });
        // mark the bends, shrink the text against the zoom so it looks normal size
        const size = { style: "font-size: " + K.fs / zoom + "px" };
        for (const p of [points[1], points[2]]) D.fadeIn(D.el("circle", { cx: p.x, cy: p.y, r: 7 / zoom, class: "kink", opacity: 0 }));
        D.fadeIn(D.txt(D.t("bendIn"), { class: "note small text-end", x: points[1].x - 8 / zoom, y: points[1].y - 12 / zoom, opacity: 0, ...size }));
        await D.wait(500);
        D.fadeIn(D.txt(D.t("bendOut"), { class: "note small text-start", x: points[2].x + 12 / zoom, y: points[2].y - 14 / zoom, opacity: 0, ...size }));
      }
    },
    {
      // all meet in the focus
      run: async function (D) {
        if (M.focus.box) D.svg.setAttribute("viewBox", M.focus.box);
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        await rays(D, FOCAL, THICK, 1600);
        focusPoint(D, FOCAL, D.t("focus"), undefined, LENS_X, M.focus.dy);
        D.cheer();
      }
    },
    {
      // thicker = stronger: the focal length gets shorter
      run: async function (D) {
        if (M.crop.stronger) D.svg.setAttribute("viewBox", M.crop.stronger);
        D.axis(AXIS, X0, X1);
        const live = D.el("g", {});
        const draw = thick => {
          while (live.firstChild) live.removeChild(live.firstChild);
          const focal = FOCAL_PER_THICK / thick;
          D.lens(LENS_X, AXIS, HALF, thick, "", live);
          rays(D, focal, thick, 0, live);
          focusPoint(D, focal, D.t("focus"), live, LENS_X, M.focus.dy);
          focalLength(D, focal, D.t("focalLength"), live);
        };
        const [from, to, back] = M.thickRange;
        draw(from);
        await D.wait(600);
        await D.tween(1800, t => draw(from + (to - from) * t));
        await D.wait(600);
        await D.tween(1500, t => draw(to - (to - back) * t));
      }
    },
    {
      // sun + magnifier = hot
      run: async function (D) {
        if (M.crop.sun) D.svg.setAttribute("viewBox", M.crop.sun);
        D.sun(M.sun.x, AXIS, M.sun.r);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("magnifier"));
        D.el("rect", { x: LENS_X + FOCAL - 2, y: AXIS - 70, width: 10, height: 140, class: "paper" });
        D.txt(D.t("paper"), { class: "note small", x: LENS_X + FOCAL + 4, y: AXIS + M.paperLabel });
        await Promise.all(M.heights.map(h => D.beamPath(D.lensRay(M.sun.rayX, AXIS + h, LENS_X, AXIS, FOCAL, THICK, HALF, LENS_X + FOCAL), 1300)));
        D.fadeIn(D.txt(D.t("hot"), { class: "note hot-label", x: LENS_X + FOCAL + M.hotLabel, y: AXIS + 5, opacity: 0 }));
        await D.hotSpot(LENS_X + FOCAL, AXIS, 3000);
      }
    },
    {
      // the magnifier enlarges
      run: async function (D) {
        const G = M.magnifier, LX = G.lensX;
        D.axis(AXIS, X0, X1);
        D.lens(LX, AXIS, HALF, THICK, D.t("magnifier"));
        focusPoint(D, FOCAL, D.t("focus"), undefined, LX);
        const near = G.near, size = G.size;                          // object closer than the focus
        const imageDist = 1 / (1 / FOCAL - 1 / near);                // negative: image on the same side
        const imageX = LX + imageDist, imageSize = size * -imageDist / near;
        const tip = { x: LX - near, y: AXIS - size }, seenTip = { x: imageX, y: AXIS - imageSize };
        D.objectArrow(tip.x, AXIS, size, "real");
        D.txt(D.t("small"), { class: "note small", x: tip.x, y: AXIS + 24 });
        D.eye(G.eye, { x: LX, y: AXIS });
        // ray 1: parallel to the axis, then through the focus; ray 2: through the middle, straight
        const hit1 = { x: LX, y: tip.y }, end1 = { x: G.end, y: AXIS + (G.end - LX - FOCAL) * size / FOCAL };
        const end2 = { x: G.end, y: AXIS + (G.end - LX) * size / near };
        await Promise.all([D.beamPath([tip, hit1, end1], 1200), D.beamPath([tip, { x: LX, y: AXIS }, end2], 1200)]);
        await D.wait(300);
        // the eye follows both rays straight back
        for (const from of [hit1, { x: LX, y: AXIS }]) {
          const back = D.el("line", { x1: from.x, y1: from.y, x2: from.x, y2: from.y, class: "sight-line" });
          await D.tween(600, t => { back.setAttribute("x2", from.x + (seenTip.x - from.x) * t); back.setAttribute("y2", from.y + (seenTip.y - from.y) * t); });
        }
        const seen = D.objectArrow(seenTip.x, AXIS, imageSize, "seen");
        seen.setAttribute("opacity", 0);
        await D.fadeIn(seen, 600);
        const B = G.bigSeen;
        D.fadeIn(D.txt(D.t("bigSeen"), { class: B.cls, x: B.x ?? seenTip.x, y: AXIS + B.dy, opacity: 0 }));
        D.cheer();
      }
    },
    {
      // the key point
      run: async function (D) {
        if (M.focus.box) D.svg.setAttribute("viewBox", M.focus.box);
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        await rays(D, FOCAL, THICK, 0);
        focusPoint(D, FOCAL, D.t("focus"), undefined, LENS_X, M.focus.dy);
        focalLength(D, FOCAL, D.t("focalLength"));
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
