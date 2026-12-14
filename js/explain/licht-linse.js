import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
const PC = {
  axis: 170, lensX: 260, half: 110,          // optische Achse, Linsenmitte, halbe Linsenhöhe
  thick: 44, focal: 150,                     // Dicke in der Mitte und passende Brennweite
  thickRange: [30, 64, 44],                  // dicker = stärker: von, bis, zurück auf
  heights: [-80, -40, 0, 40, 80],            // Höhen der parallelen Strahlen über/unter der Achse
  x: [20, 580],                              // Achse und Strahlen von … bis
  thickLabel: 40, thinLabel: 18, bendIn: -20,
  sun: { x: 40, r: 18, rayX: 70 }, paperLabel: 92, hotLabel: 60,
  magnifier: {                               // die Lupe vergrößert
    lensX: 260, near: 80, size: 40, eye: { x: 555, y: 240 }, end: 560,
    bigSeen: { x: 20, dy: 50, cls: "note small text-start" }   // eine Zeile unter „Ameise“, links bündig
  }
};
const HANDY = {
  viewBox: "0 0 260 270",
  axis: 125, lensX: 85, half: 80,
  thick: 30, focal: 100,
  thickRange: [20, 44, 30],
  heights: [-56, -28, 0, 28, 56],
  x: [8, 252],
  thickLabel: 32, thinLabel: 14, bendIn: -32,   // „Knick 1“ weiter links, sonst auf dem Linsenrand
  sun: { x: 22, r: 12, rayX: 44 }, paperLabel: 92, hotLabel: 40,
  magnifier: {                               // Linse weiter rechts, sonst liegt das vergrößerte Bild außerhalb
    lensX: 140, near: 53, size: 26, eye: { x: 236, y: 196 }, end: 250,
    bigSeen: { x: 8, dy: 44, cls: "note small text-start" }   // eine Zeile tiefer, links bündig
  }
};

function szenen(M) {
  const AXIS = M.axis, LENS_X = M.lensX, HALF = M.half, THICK = M.thick, FOCAL = M.focal;
  const FOCAL_PER_THICK = THICK * FOCAL;     // dickere Linse → kürzere Brennweite
  const [X0, X1] = M.x;

  function rays(D, focal, thick, ms, parent) {
    return Promise.all(M.heights.map(h => D.beamPath(D.lensRay(X0, AXIS + h, LENS_X, AXIS, focal, thick, HALF, X1), ms, parent)));
  }

  function focusPoint(D, focal, text, parent, lensX = LENS_X) {
    const x = lensX + focal;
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

  return [
    {
      // eine Linse ist in der Mitte dicker
      run: async function (D) {
        D.axis(AXIS, X0, X1);
        const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        lens.setAttribute("opacity", 0);
        await D.fadeIn(lens, 700);
        D.fadeIn(D.txt(D.t("thick"), { class: "note label-start", x: LENS_X + M.thickLabel, y: AXIS + 5, opacity: 0 }));
        await D.wait(400);
        D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + M.thinLabel, y: AXIS - HALF + 18, opacity: 0 }));
        D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + M.thinLabel, y: AXIS + HALF - 6, opacity: 0 }));
      }
    },
    {
      // ein Strahl knickt zweimal
      run: async function (D) {
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        const points = D.lensRay(X0, AXIS + M.heights[0], LENS_X, AXIS, FOCAL, THICK, HALF, X1);
        await D.beamPath(points, 1600);
        D.fadeIn(D.txt(D.t("bendIn"), { class: "note small", x: points[1].x + M.bendIn, y: points[1].y - 14, opacity: 0 }));
        D.fadeIn(D.txt(D.t("bendOut"), { class: "note small label-start", x: points[2].x + 12, y: points[2].y - 14, opacity: 0 }));
      }
    },
    {
      // alle treffen sich im Brennpunkt
      run: async function (D) {
        D.axis(AXIS, X0, X1);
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
        D.axis(AXIS, X0, X1);
        const live = D.el("g", {});
        const draw = thick => {
          while (live.firstChild) live.removeChild(live.firstChild);
          const focal = FOCAL_PER_THICK / thick;
          D.lens(LENS_X, AXIS, HALF, thick, "", live);
          rays(D, focal, thick, 0, live);
          focusPoint(D, focal, D.t("focus"), live);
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
      // Sonne + Lupe = heiß
      run: async function (D) {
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
      // die Lupe vergrößert
      run: async function (D) {
        const G = M.magnifier, LX = G.lensX;
        D.axis(AXIS, X0, X1);
        D.lens(LX, AXIS, HALF, THICK, D.t("magnifier"));
        focusPoint(D, FOCAL, undefined, undefined, LX);
        const near = G.near, size = G.size;                          // Gegenstand näher als der Brennpunkt
        const imageDist = 1 / (1 / FOCAL - 1 / near);                // negativ: Bild auf derselben Seite
        const imageX = LX + imageDist, imageSize = size * -imageDist / near;
        const tip = { x: LX - near, y: AXIS - size }, seenTip = { x: imageX, y: AXIS - imageSize };
        D.objectArrow(tip.x, AXIS, size, "real");
        D.txt(D.t("small"), { class: "note small", x: tip.x, y: AXIS + 24 });
        D.eye(G.eye, { x: LX, y: AXIS });
        // Strahl 1: parallel zur Achse, dann durch den Brennpunkt; Strahl 2: durch die Mitte, gerade
        const hit1 = { x: LX, y: tip.y }, end1 = { x: G.end, y: AXIS + (G.end - LX - FOCAL) * size / FOCAL };
        const end2 = { x: G.end, y: AXIS + (G.end - LX) * size / near };
        await Promise.all([D.beamPath([tip, hit1, end1], 1200), D.beamPath([tip, { x: LX, y: AXIS }, end2], 1200)]);
        await D.wait(300);
        // das Auge verfolgt beide Strahlen geradeaus zurück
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
      // das Wichtigste
      run: async function (D) {
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        await rays(D, FOCAL, THICK, 0);
        focusPoint(D, FOCAL, D.t("focus"));
        focalLength(D, FOCAL, D.t("focalLength"));
        D.cheer();
      }
    }
  ];
}

register("licht-linse", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
