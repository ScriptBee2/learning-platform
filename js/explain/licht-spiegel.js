import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const HIT = { x: 300, y: 270 };        // Auftreffpunkt auf dem Spiegel
const LEN = 230;                       // Länge der Strahlen
const TORCH_GAP = 22;                  // Taschenlampe sitzt etwas hinter dem Strahlanfang

function setup(D, withNormal, mitName = true) {
  D.mirror(90, 510, HIT.y, mitName ? D.t("mirror") : "");
  if (withNormal) D.normal(HIT, 240, D.t("normal"));
}

// ankommender und weggehender Strahl samt Pfeilen und Taschenlampe, Winkel deg zum Lot
function light(D, deg, parent) {
  const start = D.fromNormal(HIT, deg, -1, LEN), end = D.fromNormal(HIT, deg, 1, LEN);
  D.torch(D.fromNormal(HIT, deg, -1, LEN + TORCH_GAP), HIT, parent);
  D.beam(start, HIT, 0, parent); D.beam(HIT, end, 0, parent);
  D.arrow(start, HIT, parent); D.arrow(HIT, end, parent);
}

function angles(D, deg, parent) {
  D.angleArc(HIT, deg, -1, 62, "in", parent);
  D.angleArc(HIT, deg, 1, 62, "out", parent);
}

function degreeLabels(D, deg, parent) {
  const text = Math.round(deg) + "°";
  D.txt(text, { class: "note angle-label angle-label--in", x: HIT.x - 34, y: HIT.y - 76 }, parent);
  D.txt(text, { class: "note angle-label angle-label--out", x: HIT.x + 34, y: HIT.y - 76 }, parent);
}

const SCENES = [
  {
    // wie ein Ball
    run: async function (D) {
      D.el("rect", { x: 90, y: HIT.y, width: 420, height: 14, rx: 3, class: "floor" });
      D.txt(D.t("floor"), D.handy ? { class: "note small", x: 460, y: HIT.y + 44 } : { class: "note small", x: 544, y: HIT.y + 12 });   // Handy: große Schrift unter dem Boden
      const r = 12, top = { x: HIT.x, y: HIT.y - r };
      const start = D.fromNormal(top, 45, -1, LEN), end = D.fromNormal(top, 45, 1, LEN);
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
      setup(D, false);
      const start = D.fromNormal(HIT, 45, -1, LEN), end = D.fromNormal(HIT, 45, 1, LEN);
      D.torch(D.fromNormal(HIT, 45, -1, LEN + TORCH_GAP), HIT);
      await D.beam(start, HIT, 800); D.arrow(start, HIT);
      await D.beam(HIT, end, 800); D.arrow(HIT, end);
    }
  },
  {
    // das Lot
    run: async function (D) {
      setup(D, false);
      light(D, 45);
      const line = D.normal(HIT, 0);
      await D.tween(800, t => line.setAttribute("y2", HIT.y - 240 * t));
      D.fadeIn(D.txt(D.t("normal"), { class: "note small", x: HIT.x, y: HIT.y - 248, opacity: 0 }));
    }
  },
  {
    // zwei gleiche Winkel
    run: async function (D) {
      setup(D, true);
      light(D, 45);
      const inArc = D.angleArc(HIT, 45, -1, 62, "in"), outArc = D.angleArc(HIT, 45, 1, 62, "out");
      inArc.setAttribute("opacity", 0); outArc.setAttribute("opacity", 0);
      await D.wait(300);
      await D.fadeIn(inArc, 500);
      D.fadeIn(D.txt(D.t("incidence"), { class: "note angle-label angle-label--in", x: HIT.x - (D.handy ? 165 : 120), y: HIT.y - 18, opacity: 0 }));   // Handy: große Schrift weiter weg vom Bogen
      await D.wait(400);
      await D.fadeIn(outArc, 500);
      D.fadeIn(D.txt(D.t("reflection"), { class: "note angle-label angle-label--out", x: HIT.x + (D.handy ? 175 : 125), y: HIT.y - 18, opacity: 0 }));
      degreeLabels(D, 45);
      D.cheer();
    }
  },
  {
    // schräger rein, schräger raus
    run: async function (D) {
      setup(D, true);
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
      const y = 270;
      D.mirror(30, 270, y);
      D.txt(D.t("mirror"), { class: "note small", x: 150, y: y + (D.handy ? 58 : 40) });   // Handy: große Schrift unter der Schraffur
      D.rough(330, 570, y + 8, D.t("paper"));
      for (const x of [110, 150, 190]) {
        const hit = { x, y };
        D.beam({ x: x - 80, y: y - 160 }, hit, 600).then(() => D.beam(hit, { x: x + 80, y: y - 160 }, 600));
      }
      const scatter = [[[-70, 120], [-10, 90]], [[60, 140], [100, 200]], [[-110, 200], [30, 170]]];
      [[400, y], [450, y + 4], [500, y - 2]].forEach(([x, hy], i) => {
        const hit = { x, y: hy };
        D.beam({ x: x - 80, y: y - 164 }, hit, 600).then(() => {
          for (const [dx, dy] of scatter[i]) D.beam(hit, { x: x + dx, y: hy - dy }, 600);
        });
      });
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      setup(D, true, !D.handy);   // Handy: „Spiegel“ läge unter dem Spiegel genau auf dem Merksatz
      angles(D, 40);
      light(D, 40);
      D.fadeIn(D.txt(D.t("rule"), { class: "note rule-line", x: 300, y: 330, opacity: 0 }));
      D.cheer();
    }
  }
];

register("licht-spiegel", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
