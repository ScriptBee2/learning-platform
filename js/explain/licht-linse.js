import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const AXIS = 170, LENS_X = 260, HALF = 110;   // optische Achse, Linsenmitte, halbe Linsenhöhe
const THICK = 44, FOCAL = 150;                // Dicke in der Mitte und passende Brennweite
const FOCAL_PER_THICK = THICK * FOCAL;        // dickere Linse → kürzere Brennweite
const HEIGHTS = [-80, -40, 0, 40, 80];        // Höhen der parallelen Strahlen über/unter der Achse

function rays(D, focal, thick, ms, parent) {
  return Promise.all(HEIGHTS.map(h => D.beamPath(D.lensRay(20, AXIS + h, LENS_X, AXIS, focal, thick, HALF, 580), ms, parent)));
}

function focusPoint(D, focal, text, parent) {
  const x = LENS_X + focal;
  D.el("circle", { cx: x, cy: AXIS, r: 6, class: "focus" }, parent);
  if (text) D.txt(text, { class: "note small", x, y: AXIS + 28 }, parent);
}

// Abstand Linse–Brennpunkt mit Doppelpfeil
function focalLength(D, focal, text, parent) {
  const y = AXIS + HALF + 18, x2 = LENS_X + focal;
  D.el("line", { x1: LENS_X, y1: y, x2, y2: y, class: "dimension" }, parent);
  D.el("line", { x1: LENS_X, y1: y - 6, x2: LENS_X, y2: y + 6, class: "dimension" }, parent);
  D.el("line", { x1: x2, y1: y - 6, x2, y2: y + 6, class: "dimension" }, parent);
  if (text) D.txt(text, { class: "note small", x: (LENS_X + x2) / 2, y: y + 22 }, parent);
}

const SCENES = [
  {
    // eine Linse ist in der Mitte dicker
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
      lens.setAttribute("opacity", 0);
      await D.fadeIn(lens, 700);
      D.fadeIn(D.txt(D.t("thick"), { class: "note label-start", x: LENS_X + 40, y: AXIS + 5, opacity: 0 }));
      await D.wait(400);
      D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + 18, y: AXIS - HALF + 18, opacity: 0 }));
      D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + 18, y: AXIS + HALF - 6, opacity: 0 }));
    }
  },
  {
    // ein Strahl knickt zweimal
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
      const points = D.lensRay(20, AXIS - 80, LENS_X, AXIS, FOCAL, THICK, HALF, 580);
      await D.beamPath(points, 1600);
      D.fadeIn(D.txt(D.t("bendIn"), { class: "note small", x: points[1].x - 20, y: points[1].y - 14, opacity: 0 }));
      D.fadeIn(D.txt(D.t("bendOut"), { class: "note small label-start", x: points[2].x + 12, y: points[2].y - 14, opacity: 0 }));
    }
  },
  {
    // alle treffen sich im Brennpunkt
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
      await rays(D, FOCAL, THICK, 1600);
      focusPoint(D, FOCAL, D.t("focus"));
      focalLength(D, FOCAL, D.t("focalLength"));
      D.cheer();
    }
  },
  {
    // dicker = stärker
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      const live = D.el("g", {});
      const draw = thick => {
        while (live.firstChild) live.removeChild(live.firstChild);
        const focal = FOCAL_PER_THICK / thick;
        D.lens(LENS_X, AXIS, HALF, thick, "", live);
        rays(D, focal, thick, 0, live);
        focusPoint(D, focal, D.t("focus"), live);
      };
      draw(30);
      await D.wait(600);
      await D.tween(1800, t => draw(30 + 34 * t));
      await D.wait(600);
      await D.tween(1500, t => draw(64 - 20 * t));
    }
  },
  {
    // Sonne + Lupe = heiß
    run: async function (D) {
      D.sun(40, AXIS, 18);
      D.lens(LENS_X, AXIS, HALF, THICK, D.t("magnifier"));
      D.el("rect", { x: LENS_X + FOCAL - 2, y: AXIS - 70, width: 10, height: 140, class: "paper" });
      D.txt(D.t("paper"), { class: "note small", x: LENS_X + FOCAL + 4, y: AXIS + 92 });
      await Promise.all(HEIGHTS.map(h => D.beamPath(D.lensRay(70, AXIS + h, LENS_X, AXIS, FOCAL, THICK, HALF, LENS_X + FOCAL), 1300)));
      D.fadeIn(D.txt(D.t("hot"), { class: "note hot-label", x: LENS_X + FOCAL + 60, y: AXIS + 5, opacity: 0 }));
      await D.hotSpot(LENS_X + FOCAL, AXIS, 3000);
    }
  },
  {
    // die Lupe vergrößert
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      D.lens(LENS_X, AXIS, HALF, THICK, D.t("magnifier"));
      focusPoint(D, FOCAL);
      const near = 80, size = 40;                                  // Gegenstand näher als der Brennpunkt
      const imageDist = 1 / (1 / FOCAL - 1 / near);                // negativ: Bild auf derselben Seite
      const imageX = LENS_X + imageDist, imageSize = size * -imageDist / near;
      const tip = { x: LENS_X - near, y: AXIS - size }, seenTip = { x: imageX, y: AXIS - imageSize };
      D.objectArrow(tip.x, AXIS, size, "real");
      D.txt(D.t("small"), { class: "note small", x: tip.x, y: AXIS + 24 });
      D.eye({ x: 555, y: 240 }, { x: LENS_X, y: AXIS });
      // Strahl 1: parallel zur Achse, dann durch den Brennpunkt; Strahl 2: durch die Mitte, gerade
      const hit1 = { x: LENS_X, y: tip.y }, end1 = { x: 560, y: AXIS + (560 - LENS_X - FOCAL) * size / FOCAL };
      const end2 = { x: 560, y: AXIS + (560 - LENS_X) * size / near };
      await Promise.all([D.beamPath([tip, hit1, end1], 1200), D.beamPath([tip, { x: LENS_X, y: AXIS }, end2], 1200)]);
      await D.wait(300);
      // das Auge verfolgt beide Strahlen geradeaus zurück
      for (const from of [hit1, { x: LENS_X, y: AXIS }]) {
        const back = D.el("line", { x1: from.x, y1: from.y, x2: from.x, y2: from.y, class: "sight-line" });
        await D.tween(600, t => { back.setAttribute("x2", from.x + (seenTip.x - from.x) * t); back.setAttribute("y2", from.y + (seenTip.y - from.y) * t); });
      }
      const seen = D.objectArrow(seenTip.x, AXIS, imageSize, "seen");
      seen.setAttribute("opacity", 0);
      await D.fadeIn(seen, 600);
      D.fadeIn(D.txt(D.t("bigSeen"), { class: "note small", x: seenTip.x, y: AXIS + 24, opacity: 0 }));
      D.cheer();
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      D.axis(AXIS, 20, 580);
      D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
      await rays(D, FOCAL, THICK, 0);
      focusPoint(D, FOCAL, D.t("focus"));
      focalLength(D, FOCAL, D.t("focalLength"));
      D.cheer();
    }
  }
];

register("licht-linse", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
