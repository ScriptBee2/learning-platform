import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270). Die Szenen sind dieselben,
// nur Lage und Größe kommen aus dem Maßblatt. Auf dem Handy ist die Bühne schmaler gezeichnet,
// dadurch wird die Schrift dort von selbst groß genug.
const PC = {
  wallX: 540, top: 20, bottom: 320, mid: 170, lampX: 80,
  rays: { fan: [-18, 18, 4.5], ball: [-18, 18, 3] },
  ball: { x: 300, r: 35 }, ballTo: 220,
  twoLamps: { dy: 30, wallX: 540, ball: { x: 330, r: 40 }, up: [-14, 20, 4], down: [-20, 14, 4] },
  shadowLabel: { x: -50, cls: "note" }, bigLabel: { x: -70, cls: "note" },
  halfLabel: { x: -56, cls: "note small", core: "note" },
  sum: (D, mid) => [[D.t("sumLight"), 120, mid + 5], ["+", 215, mid + 5], [D.t("sumBody"), 310, mid + 5], ["=", 400, mid + 5], [D.t("shadow"), 480, mid + 5]]
};
const HANDY = {
  viewBox: "0 0 260 270",
  wallX: 220, top: 16, bottom: 226, mid: 121, lampX: 34,
  rays: { fan: [-28, 28, 8], ball: [-28, 28, 7] },   // weniger Strahlen als am PC, sonst wird es auf der kleinen Bühne ein Brei
  ball: { x: 120, r: 24 }, ballTo: 96,
  // zwei Lampen: Wand weiter links, die Namen der Schatten stehen rechts neben ihr
  twoLamps: { dy: 24, wallX: 140, ball: { x: 92, r: 15 }, up: [-36, 48, 12], down: [-48, 36, 12] },
  // Beschriftungen enden vor der Wand; „großer Schatten“ zweizeilig
  shadowLabel: { x: -6, cls: "note small text-end" }, bigLabel: { x: -6, cls: "note small text-end", zweizeilig: true },
  halfLabel: { x: 30, cls: "note small text-start", core: "note small text-start" },
  sum: (D, mid) => [[D.t("sumLight"), 130, mid - 40], ["+ " + D.t("sumBody"), 130, mid + 5], ["= " + D.t("shadow"), 130, mid + 50]]
};

function room(D, M, lampText = D.t("lamp")) {
  D.wall(M.wallX, M.top, M.bottom, D.t("wall"));
  return D.lamp(M.lampX, M.mid, lampText);
}

// Text, auf Wunsch an Leerzeichen auf zwei Zeilen verteilt
function label(D, text, x, y, cls, zweizeilig) {
  const node = D.txt(zweizeilig ? "" : text, { class: cls, x, y, opacity: 0 });
  if (zweizeilig) {
    const [erste, ...rest] = text.split(" ");
    for (const [k, zeile] of [erste, rest.join(" ")].entries()) {
      const tspan = D.el("tspan", { x, dy: k === 0 ? "-0.55em" : "1.15em" }, node);
      tspan.textContent = zeile;
    }
  }
  return node;
}

function szenen(M) {
  return [
    {
      // Licht geht geradeaus, in alle Richtungen
      run: async function (D) {
        const lamp = room(D, M);
        D.rays(lamp, ...M.rays.fan, M.wallX, [], 1100);
      }
    },
    {
      // ein Ball steht im Weg: Strahlen enden an ihm
      run: async function (D) {
        const lamp = room(D, M);
        const ball = { x: M.ball.x, y: M.mid, r: M.ball.r };
        D.rays(lamp, ...M.rays.ball, M.wallX, [ball], 1100);
        D.ball(ball.x, ball.y, ball.r, D.t("ball"));
      }
    },
    {
      // dahinter: Schatten
      run: async function (D) {
        const lamp = room(D, M);
        const ball = { x: M.ball.x, y: M.mid, r: M.ball.r };
        D.rays(lamp, ...M.rays.ball, M.wallX, [ball], 0);
        const span = D.shadowSpan(lamp, ball, M.wallX);
        const cone = D.shadowCone(ball, span, M.wallX), dark = D.shade(M.wallX, span, "core");
        D.ball(ball.x, ball.y, ball.r, D.t("ball"));
        cone.setAttribute("opacity", 0); dark.setAttribute("opacity", 0);
        await D.wait(400);
        D.fadeIn(cone, 700); await D.fadeIn(dark, 700);
        D.fadeIn(label(D, D.t("shadow"), M.wallX + M.shadowLabel.x, M.mid + 5, M.shadowLabel.cls));
      }
    },
    {
      // näher an der Lampe: größerer Schatten
      run: async function (D) {
        const lamp = room(D, M);
        const live = D.el("g", {});
        const ball = D.ball(M.ball.x, M.mid, M.ball.r, D.t("ball"));
        function draw() {
          while (live.firstChild) live.removeChild(live.firstChild);
          const span = D.shadowSpan(lamp, ball, M.wallX);
          D.rays(lamp, ...M.rays.ball, M.wallX, [ball], 0, live);
          D.shadowCone(ball, span, M.wallX, live);
          D.shade(M.wallX, span, "core", live);
        }
        draw();
        await D.wait(700);
        await D.tween(1600, t => { ball.moveTo(M.ball.x - (M.ball.x - M.ballTo) * t); draw(); });
        D.fadeIn(label(D, D.t("bigShadow"), M.wallX + M.bigLabel.x, M.mid + 5, M.bigLabel.cls, M.bigLabel.zweizeilig));
        D.cheer();
      }
    },
    {
      // zwei Lampen: Kern- und Halbschatten
      run: async function (D) {
        const T = M.twoLamps;
        D.wall(T.wallX, M.top, M.bottom, D.t("wall"));
        const l1 = D.lamp(M.lampX, M.mid - T.dy), l2 = D.lamp(M.lampX, M.mid + T.dy);
        const ball = { x: T.ball.x, y: M.mid, r: T.ball.r };
        D.rays(l1, ...T.up, T.wallX, [ball], 900);
        D.rays(l2, ...T.down, T.wallX, [ball], 900);
        const s1 = D.shadowSpan(l1, ball, T.wallX), s2 = D.shadowSpan(l2, ball, T.wallX);
        const outer = [Math.min(s1[0], s2[0]), Math.max(s1[1], s2[1])], core = [Math.max(s1[0], s2[0]), Math.min(s1[1], s2[1])];
        const half = D.shade(T.wallX, outer, "half"), dark = D.shade(T.wallX, core, "core");
        D.ball(ball.x, ball.y, ball.r, D.t("ball"));
        half.setAttribute("opacity", 0); dark.setAttribute("opacity", 0);
        await D.wait(900);
        D.fadeIn(half, 600); await D.fadeIn(dark, 600);
        const x = T.wallX + M.halfLabel.x;
        const labels = [
          label(D, D.t("halfShadow"), x, outer[0] + 14, M.halfLabel.cls),
          label(D, D.t("coreShadow"), x, M.mid + 5, M.halfLabel.core),
          label(D, D.t("halfShadow"), x, outer[1] - 4, M.halfLabel.cls)
        ];
        for (const lbl of labels) await D.fadeIn(lbl, 350);
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        for (const [text, x, y] of M.sum(D, M.mid)) await D.fadeIn(label(D, text, x, y, "note"), 350);
        D.cheer();
      }
    }
  ];
}

register("licht-schatten", {
  accent: "yellow",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
