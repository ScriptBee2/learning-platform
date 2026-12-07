import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const WALL_X = 540, TOP = 20, BOTTOM = 320, MID = 170;
const LAMP = { x: 80, y: MID };

function room(D, lampText = D.t("lamp")) {
  D.wall(WALL_X, TOP, BOTTOM, D.t("wall"));
  return D.lamp(LAMP.x, LAMP.y, lampText);
}

const SCENES = [
  {
    // Licht geht geradeaus, in alle Richtungen
    run: async function (D) {
      const lamp = room(D);
      D.rays(lamp, -18, 18, 4.5, WALL_X, [], 1100);
    }
  },
  {
    // ein Ball steht im Weg: Strahlen enden an ihm
    run: async function (D) {
      const lamp = room(D);
      const ball = { x: 300, y: MID, r: 35 };
      D.rays(lamp, -18, 18, 3, WALL_X, [ball], 1100);
      D.ball(ball.x, ball.y, ball.r, D.t("ball"));
    }
  },
  {
    // dahinter: Schatten
    run: async function (D) {
      const lamp = room(D);
      const ball = { x: 300, y: MID, r: 35 };
      D.rays(lamp, -18, 18, 3, WALL_X, [ball], 0);
      const span = D.shadowSpan(lamp, ball, WALL_X);
      const cone = D.shadowCone(ball, span, WALL_X), dark = D.shade(WALL_X, span, "core");
      D.ball(ball.x, ball.y, ball.r, D.t("ball"));
      cone.setAttribute("opacity", 0); dark.setAttribute("opacity", 0);
      await D.wait(400);
      D.fadeIn(cone, 700); await D.fadeIn(dark, 700);
      const name = D.txt(D.t("shadow"), { class: "note", x: WALL_X - 50, y: MID + 5, opacity: 0 });
      D.fadeIn(name);
    }
  },
  {
    // näher an der Lampe: größerer Schatten
    run: async function (D) {
      const lamp = room(D);
      const live = D.el("g", {});
      const ball = D.ball(300, MID, 35, D.t("ball"));
      function draw() {
        while (live.firstChild) live.removeChild(live.firstChild);
        const span = D.shadowSpan(lamp, ball, WALL_X);
        D.rays(lamp, -18, 18, 3, WALL_X, [ball], 0, live);
        D.shadowCone(ball, span, WALL_X, live);
        D.shade(WALL_X, span, "core", live);
      }
      draw();
      await D.wait(700);
      await D.tween(1600, t => { ball.moveTo(300 - 80 * t); draw(); });
      D.fadeIn(D.txt(D.t("bigShadow"), { class: "note", x: WALL_X - 70, y: MID + 5, opacity: 0 }));
      D.cheer();
    }
  },
  {
    // zwei Lampen: Kern- und Halbschatten
    run: async function (D) {
      D.wall(WALL_X, TOP, BOTTOM, D.t("wall"));
      const l1 = D.lamp(80, 140), l2 = D.lamp(80, 200);
      const ball = { x: 330, y: MID, r: 40 };
      D.rays(l1, -14, 20, 4, WALL_X, [ball], 900);
      D.rays(l2, -20, 14, 4, WALL_X, [ball], 900);
      const s1 = D.shadowSpan(l1, ball, WALL_X), s2 = D.shadowSpan(l2, ball, WALL_X);
      const outer = [Math.min(s1[0], s2[0]), Math.max(s1[1], s2[1])], core = [Math.max(s1[0], s2[0]), Math.min(s1[1], s2[1])];
      const half = D.shade(WALL_X, outer, "half"), dark = D.shade(WALL_X, core, "core");
      D.ball(ball.x, ball.y, ball.r, D.t("ball"));
      half.setAttribute("opacity", 0); dark.setAttribute("opacity", 0);
      await D.wait(900);
      D.fadeIn(half, 600); await D.fadeIn(dark, 600);
      const labels = [
        D.txt(D.t("halfShadow"), { class: "note small", x: WALL_X - 56, y: outer[0] + 14, opacity: 0 }),
        D.txt(D.t("coreShadow"), { class: "note", x: WALL_X - 56, y: MID + 5, opacity: 0 }),
        D.txt(D.t("halfShadow"), { class: "note small", x: WALL_X - 56, y: outer[1] - 4, opacity: 0 })
      ];
      for (const lbl of labels) await D.fadeIn(lbl, 350);
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      const parts = [[D.t("sumLight"), 120], ["+", 215], [D.t("sumBody"), 310], ["=", 400], [D.t("shadow"), 480]];
      for (const [text, x] of parts) await D.fadeIn(D.txt(text, { class: "note", x, y: MID + 5, opacity: 0 }), 350);
      D.cheer();
    }
  }
];

register("licht-schatten", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
