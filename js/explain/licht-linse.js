import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
const PC = {
  axis: 170, lensX: 260, half: 110,          // optische Achse, Linsenmitte, halbe Linsenhöhe
  thick: 44, focal: 150,                     // Dicke in der Mitte und passende Brennweite
  thickRange: [30, 64, 44],                  // dicker = stärker: von, bis, zurück auf
  heights: [-80, -40, 0, 40, 80],            // Höhen der parallelen Strahlen über/unter der Achse
  x: [20, 580],                              // Achse und Strahlen von … bis
  thickLabel: 40, thinLabel: 24, thickDy: 24,
  idee: "100 0 400 340",                     // Schritt 1 und Anfang von Schritt 2: Ausschnitt um die Linse
  brennpunkt: { box: "100 0 400 340", dy: 58 },   // Schritt 3 und 7: derselbe Ausschnitt, „Brennpunkt“ tiefer, unter den Strahlen
  ausschnitt: { staerker: "30 31 490 278", sonne: "15 20 490 278" },   // Schritt 4 und 5: nur der genutzte Teil der Bühne
  // „knickt zweimal“: Höhe des Strahls, Steigung im Glas und danach (übertrieben, damit man die Knicke sieht),
  // Breite des Zoom-Ausschnitts, Schriftgröße bezogen auf die volle Bühnenbreite
  knick: { h: -60, innen: 0.3, aussen: 0.8, w: 110, fs: 20, voll: 600 },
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
  thickLabel: 32, thinLabel: 18, thickDy: 22,
  knick: { h: -42, innen: 0.3, aussen: 0.8, w: 80, fs: 14, voll: 260 },
  idee: "0 21 200 208",
  brennpunkt: { box: null, dy: 28 },         // Handy: Strahlen reichen bis an den Rand, kein Ausschnitt
  ausschnitt: {},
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

  function focusPoint(D, focal, text, parent, lensX = LENS_X, dy = 28) {
    const x = lensX + focal;
    D.el("circle", { cx: x, cy: AXIS, r: 6, class: "focus" }, parent);
    if (text) D.txt(text, { class: "note small", x, y: AXIS + dy }, parent);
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
        D.svg.setAttribute("viewBox", M.idee);
        D.axis(AXIS, X0, X1);
        const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        lens.setAttribute("opacity", 0);
        await D.fadeIn(lens, 700);
        D.fadeIn(D.txt(D.t("thick"), { class: "note label-start", x: LENS_X + M.thickLabel, y: AXIS + M.thickDy, opacity: 0 }));   // unter der Achse, nicht auf der Linie
        await D.wait(400);
        D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + M.thinLabel, y: AXIS - HALF + 18, opacity: 0 }));
        D.fadeIn(D.txt(D.t("thin"), { class: "note label-start", x: LENS_X + M.thinLabel, y: AXIS + HALF - 6, opacity: 0 }));
      }
    },
    {
      // ein Strahl knickt zweimal: erst ganz zeigen, dann an die Linse heranzoomen
      run: async function (D) {
        const K = M.knick;
        D.svg.setAttribute("viewBox", M.idee);
        D.axis(AXIS, X0, X1);
        const lens = D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        // Linsenrand in Höhe y (Bézier wie D.lens): vorne −, hinten +
        const rand = (y, seite) => { const u = (y - AXIS + HALF) / (2 * HALF); return LENS_X + seite * 2 * u * (1 - u) * THICK; };
        const y0 = AXIS + K.h, vorne = { x: rand(y0, -1), y: y0 };
        let a = 0, b = 4 * THICK;                                   // Strecke im Glas bis zum hinteren Rand suchen
        for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (vorne.x + m < rand(y0 + K.innen * m, 1)) ? a = m : b = m; }
        const hinten = { x: vorne.x + a, y: y0 + K.innen * a };
        const points = [{ x: X0, y: y0 }, vorne, hinten, { x: X1, y: hinten.y + K.aussen * (X1 - hinten.x) }];
        const strahl = await D.beamPath(points, 1600);
        strahl.style.strokeDasharray = strahl.style.strokeDashoffset = "";   // Strich-Animation fertig: sonst schneidet sie den Strahl beim Zoomen ab
        await D.wait(500);
        D.fadeOut(lens.querySelector("text"), 300);   // „Sammellinse“ wäre im Ausschnitt riesig
        // Ausschnitt um beide Knicke, im Seitenverhältnis der Bühne; Linien behalten beim Zoomen ihre Breite
        const [vx, vy, vw, vh] = D.svg.getAttribute("viewBox").split(" ").map(Number);
        const w = K.w, h = w * vh / vw, zoom = K.voll / w;
        const cx = (points[1].x + points[2].x) / 2, cy = (points[1].y + points[2].y) / 2;
        const ziel = [cx - w / 2, cy - h / 2, w, h];
        D.svg.querySelectorAll("line, path, polyline").forEach(e => e.setAttribute("vector-effect", "non-scaling-stroke"));
        await D.tween(1400, t => {
          const k = D.ease.io(t);
          D.svg.setAttribute("viewBox", [vx, vy, vw, vh].map((a, i) => a + (ziel[i] - a) * k).join(" "));
        });
        // Knickstellen markieren, Schrift gegen den Zoom verkleinern, damit sie normal groß erscheint
        const groesse = { style: "font-size: " + K.fs / zoom + "px" };
        for (const p of [points[1], points[2]]) D.fadeIn(D.el("circle", { cx: p.x, cy: p.y, r: 7 / zoom, class: "knick", opacity: 0 }));
        D.fadeIn(D.txt(D.t("bendIn"), { class: "note small text-end", x: points[1].x - 8 / zoom, y: points[1].y - 12 / zoom, opacity: 0, ...groesse }));
        await D.wait(500);
        D.fadeIn(D.txt(D.t("bendOut"), { class: "note small text-start", x: points[2].x + 12 / zoom, y: points[2].y - 14 / zoom, opacity: 0, ...groesse }));
      }
    },
    {
      // alle treffen sich im Brennpunkt
      run: async function (D) {
        if (M.brennpunkt.box) D.svg.setAttribute("viewBox", M.brennpunkt.box);
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        await rays(D, FOCAL, THICK, 1600);
        focusPoint(D, FOCAL, D.t("focus"), undefined, LENS_X, M.brennpunkt.dy);
        focalLength(D, FOCAL, D.t("focalLength"));
        D.cheer();
      }
    },
    {
      // dicker = stärker
      run: async function (D) {
        if (M.ausschnitt.staerker) D.svg.setAttribute("viewBox", M.ausschnitt.staerker);
        D.axis(AXIS, X0, X1);
        const live = D.el("g", {});
        const draw = thick => {
          while (live.firstChild) live.removeChild(live.firstChild);
          const focal = FOCAL_PER_THICK / thick;
          D.lens(LENS_X, AXIS, HALF, thick, "", live);
          rays(D, focal, thick, 0, live);
          focusPoint(D, focal, D.t("focus"), live, LENS_X, M.brennpunkt.dy);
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
        if (M.ausschnitt.sonne) D.svg.setAttribute("viewBox", M.ausschnitt.sonne);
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
        if (M.brennpunkt.box) D.svg.setAttribute("viewBox", M.brennpunkt.box);
        D.axis(AXIS, X0, X1);
        D.lens(LENS_X, AXIS, HALF, THICK, D.t("lens"));
        await rays(D, FOCAL, THICK, 0);
        focusPoint(D, FOCAL, D.t("focus"), undefined, LENS_X, M.brennpunkt.dy);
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
