import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Die Szenen sind dieselben, nur Lage und Größe kommen aus dem Maßblatt.
const PC = {
  hit: { x: 300, y: 270 },          // Auftreffpunkt auf dem Spiegel
  len: 230,                         // Länge der Strahlen
  torchGap: 22,                     // Taschenlampe sitzt etwas hinter dem Strahlanfang
  mirror: [90, 510],                // Spiegel von … bis
  mirrorName: null,                 // null: Name rechts neben dem Spiegel
  lot: 240, arc: 62,
  degree: { dx: 34, dy: -76 },      // „45°“ über den Bögen
  names: { in: { x: -120, y: -18, cls: "note" }, out: { x: 125, y: -18, cls: "note" } },
  ball: { r: 12, floorName: { x: 544, y: 12 } },
  rough: {                          // glatt oder rau
    y: 270, mirror: [30, 270], mirrorName: { x: 150, y: 40 }, paper: [330, 570, 8],
    smooth: [110, 150, 190], smoothRay: { dx: 80, dy: 160 },
    hits: [[400, 0], [450, 4], [500, -2]], scale: 1,
    scatter: [[[-70, 120], [-10, 90]], [[60, 140], [100, 200]], [[-110, 200], [30, 170]]]
  },
  rule: { lines: false, x: 300, y: 330 }, // Merksatz in einer Zeile unter dem Spiegel
  ruleLot: 240, ruleMirrorName: true
};
const HANDY = {
  viewBox: "0 0 260 270",
  hit: { x: 130, y: 200 },
  len: 120,
  torchGap: 22,
  mirror: [15, 245],
  mirrorName: { x: 205, y: 248 },   // Name unter dem Spiegel, rechts
  lot: 140, arc: 40,
  degree: { dx: 95, dy: -168 },     // „45°“ oben in den Ecken: dort ist bei jedem Winkel frei
  // Namen der Winkel klein und außen, links bzw. rechts vom Bogen
  names: { in: { x: -126, y: -10, cls: "note small text-start" }, out: { x: 126, y: -10, cls: "note small text-end" } },
  ball: { r: 8, floorName: { x: 205, y: 36 } },
  rough: {
    y: 200, mirror: [10, 120], mirrorName: { x: 65, y: 48 }, paper: [140, 250, 8],
    smooth: [40, 65, 90], smoothRay: { dx: 40, dy: 90 },
    hits: [[165, 0], [195, 4], [225, -2]], scale: 0.5,
    scatter: [[[-70, 120], [-10, 90]], [[60, 140], [100, 200]], [[-110, 200], [30, 170]]]
  },
  rule: { lines: true, x: 130, y: 24 }, // Merksatz zweizeilig oben, passt sonst nicht in die Breite
  ruleLot: 110, ruleMirrorName: false
};

function szenen(M) {
  const HIT = M.hit;

  function setup(D, lot) {
    D.mirror(M.mirror[0], M.mirror[1], HIT.y, D.t("mirror"), M.mirrorName);
    if (lot) D.normal(HIT, lot, D.t("normal"));
  }

  // ankommender und weggehender Strahl samt Pfeilen und Taschenlampe, Winkel deg zum Lot
  function light(D, deg, parent) {
    const start = D.fromNormal(HIT, deg, -1, M.len), end = D.fromNormal(HIT, deg, 1, M.len);
    D.torch(D.fromNormal(HIT, deg, -1, M.len + M.torchGap), HIT, parent);
    D.beam(start, HIT, 0, parent); D.beam(HIT, end, 0, parent);
    D.arrow(start, HIT, parent); D.arrow(HIT, end, parent);
  }

  function angles(D, deg, parent) {
    D.angleArc(HIT, deg, -1, M.arc, "in", parent);
    D.angleArc(HIT, deg, 1, M.arc, "out", parent);
  }

  function degreeLabels(D, deg, parent) {
    const text = Math.round(deg) + "°";
    D.txt(text, { class: "note angle-label angle-label--in", x: HIT.x - M.degree.dx, y: HIT.y + M.degree.dy }, parent);
    D.txt(text, { class: "note angle-label angle-label--out", x: HIT.x + M.degree.dx, y: HIT.y + M.degree.dy }, parent);
  }

  return [
    {
      // wie ein Ball
      run: async function (D) {
        D.el("rect", { x: M.mirror[0], y: HIT.y, width: M.mirror[1] - M.mirror[0], height: 14, rx: 3, class: "floor" });
        D.txt(D.t("floor"), { class: "note small", x: M.ball.floorName.x, y: HIT.y + M.ball.floorName.y });
        const r = M.ball.r, top = { x: HIT.x, y: HIT.y - r };
        const start = D.fromNormal(top, 45, -1, M.len), end = D.fromNormal(top, 45, 1, M.len);
        const trail = D.el("path", { d: "", class: "bounce-trail" });
        const ball = D.el("circle", { cx: start.x, cy: start.y, r, class: "bounce-ball" });
        let path = `M${start.x} ${start.y}`;
        const fly = (a, b) => D.tween(900, t => {
          const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
          ball.setAttribute("cx", x); ball.setAttribute("cy", y);
          trail.setAttribute("d", path + ` L${x} ${y}`);
        });
        await fly(start, top);
        path += ` L${top.x} ${top.y}`;
        await fly(top, end);
      }
    },
    {
      // Licht trifft den Spiegel
      run: async function (D) {
        setup(D, 0);
        const start = D.fromNormal(HIT, 45, -1, M.len), end = D.fromNormal(HIT, 45, 1, M.len);
        D.torch(D.fromNormal(HIT, 45, -1, M.len + M.torchGap), HIT);
        await D.beam(start, HIT, 800); D.arrow(start, HIT);
        await D.beam(HIT, end, 800); D.arrow(HIT, end);
      }
    },
    {
      // das Lot
      run: async function (D) {
        setup(D, 0);
        light(D, 45);
        const line = D.normal(HIT, 0);
        await D.tween(800, t => line.setAttribute("y2", HIT.y - M.lot * t));
        D.fadeIn(D.txt(D.t("normal"), { class: "note small", x: HIT.x, y: HIT.y - M.lot - 8, opacity: 0 }));
      }
    },
    {
      // zwei gleiche Winkel
      run: async function (D) {
        setup(D, M.lot);
        light(D, 45);
        const inArc = D.angleArc(HIT, 45, -1, M.arc, "in"), outArc = D.angleArc(HIT, 45, 1, M.arc, "out");
        inArc.setAttribute("opacity", 0); outArc.setAttribute("opacity", 0);
        await D.wait(300);
        await D.fadeIn(inArc, 500);
        const N = M.names;
        D.fadeIn(D.txt(D.t("incidence"), { class: N.in.cls + " angle-label angle-label--in", x: HIT.x + N.in.x, y: HIT.y + N.in.y, opacity: 0 }));
        await D.wait(400);
        await D.fadeIn(outArc, 500);
        D.fadeIn(D.txt(D.t("reflection"), { class: N.out.cls + " angle-label angle-label--out", x: HIT.x + N.out.x, y: HIT.y + N.out.y, opacity: 0 }));
        degreeLabels(D, 45);
        D.cheer();
      }
    },
    {
      // schräger rein, schräger raus
      run: async function (D) {
        setup(D, M.lot);
        const live = D.el("g", {});
        const draw = deg => {
          while (live.firstChild) live.removeChild(live.firstChild);
          angles(D, deg, live); light(D, deg, live); degreeLabels(D, deg, live);
        };
        draw(20);
        await D.wait(500);
        await D.tween(1500, t => draw(20 + 45 * t));
        await D.wait(400);
        await D.tween(1500, t => draw(65 - 35 * t));
      }
    },
    {
      // glatt oder rau
      run: async function (D) {
        const R = M.rough, y = R.y, k = R.scale;
        D.mirror(R.mirror[0], R.mirror[1], y);
        D.txt(D.t("mirror"), { class: "note small", x: R.mirrorName.x, y: y + R.mirrorName.y });
        D.rough(R.paper[0], R.paper[1], y + R.paper[2], D.t("paper"));
        for (const x of R.smooth) {
          const hit = { x, y };
          D.beam({ x: x - R.smoothRay.dx, y: y - R.smoothRay.dy }, hit, 600).then(() => D.beam(hit, { x: x + R.smoothRay.dx, y: y - R.smoothRay.dy }, 600));
        }
        R.hits.forEach(([x, dy], i) => {
          const hit = { x, y: y + dy };
          D.beam({ x: x - R.smoothRay.dx, y: y - R.smoothRay.dy - 4 * k }, hit, 600).then(() => {
            for (const [sx, sy] of R.scatter[i]) D.beam(hit, { x: x + sx * k, y: hit.y - sy * k }, 600);
          });
        });
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        D.mirror(M.mirror[0], M.mirror[1], HIT.y, M.ruleMirrorName ? D.t("mirror") : "", M.mirrorName);
        D.normal(HIT, M.ruleLot, D.t("normal"));
        angles(D, 40);
        light(D, 40);
        const text = D.t("rule");
        if (M.rule.lines) {
          // zweizeilig: vor dem „=“ umbrechen
          const node = D.txt("", { class: "note rule-line", x: M.rule.x, y: M.rule.y, opacity: 0 });
          text.split(/\s*=\s*/).forEach((teil, n) => {
            const tspan = D.el("tspan", { x: M.rule.x, dy: n === 0 ? 0 : "1.2em" }, node);
            tspan.textContent = (n === 0 ? "" : "= ") + teil;
          });
          D.fadeIn(node);
        } else {
          D.fadeIn(D.txt(text, { class: "note rule-line", x: M.rule.x, y: M.rule.y, opacity: 0 }));
        }
        D.cheer();
      }
    }
  ];
}

register("licht-spiegel", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "76 -23 509 416",
    "74 -30 513 419",
    "74 -59 513 419",
    "74 -59 513 419",
    null,
    null,
    "74 -39 513 419"
  ],
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
