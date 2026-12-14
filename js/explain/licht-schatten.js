import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270). Die Szenen sind dieselben,
// nur Lage und Größe kommen aus dem Maßblatt. Auf dem Handy ist die Bühne schmaler gezeichnet,
// dadurch wird die Schrift dort von selbst groß genug.
const PC = {
  wallX: 540, top: 20, bottom: 320, mid: 170, lampX: 80,
  box: "45 12 535 335",                       // Ausschnitt von der Lampe bis zur Wand, alles etwas größer
  rays: { fan: [-18, 18, 4.5], ball: [-18, 18, 3] },
  ball: { x: 300, r: 35 }, ballTo: 220,
  // Namen als Legende unter dem Bild, linksbündig, nicht auf den Strahlen
  twoLamps: { dy: 30, ball: { x: 330, r: 40 }, up: [-14, 20, 4], down: [-20, 14, 4], legende: { y: 338, x: [60, 220] } },
  shadowLabel: { x: -50, cls: "note" }, bigLabel: { x: -70, cls: "note" },
  // das Wichtigste als Bildgleichung: Lampe mit Strahlen + Ball = Wand mit Schatten, Namen darunter
  bild: { box: "28 50 480 272", lamp: { x: 70, y: 150 }, rayTo: 150, plus: [195, 158], ball: { x: 270, y: 150, r: 34 }, gleich: [355, 158],
    wall: { x: 450, top: 80, bottom: 220, shade: [118, 182] },
    namen: [[D => D.t("sumLight"), 95, 270, "note"], [D => D.t("sumBody"), 270, 270, "note"], [D => D.t("shadow"), 461, 270, "note"]] }
};
const HANDY = {
  viewBox: "0 0 260 270",
  wallX: 220, top: 16, bottom: 226, mid: 121, lampX: 34,
  rays: { fan: [-28, 28, 8], ball: [-28, 28, 7] },   // weniger Strahlen als am PC, sonst wird es auf der kleinen Bühne ein Brei
  ball: { x: 120, r: 24 }, ballTo: 96,
  // zwei Lampen: der Ball muss so groß sein, dass ein Kernschatten bleibt – dann ist vor der Wand kein Platz
  // für die Namen; sie stehen als Legende unter dem Bild (links neben „Wand“)
  twoLamps: { dy: 24, ball: { x: 130, r: 22 }, up: [-22, 33, 11], down: [-33, 22, 11], legende: { y: 244, x: [8, 116] } },
  // Beschriftungen enden vor der Wand; „großer Schatten“ zweizeilig
  shadowLabel: { x: -6, cls: "note small text-end" }, bigLabel: { x: -6, cls: "note small text-end", zweizeilig: true },

  // untereinander: Bild links, Name rechts daneben
  bild: { lamp: { x: 50, y: 42 }, rayTo: 110, plus: [70, 96], ball: { x: 70, y: 138, r: 22 }, gleich: [70, 184],
    wall: { x: 59, top: 200, bottom: 262, shade: [216, 246] },
    namen: [[D => D.t("sumLight"), 135, 48, "note small text-start"], [D => D.t("sumBody"), 135, 144, "note small text-start"], [D => D.t("shadow"), 135, 237, "note small text-start"]] }
};

function room(D, M, lampText = D.t("lamp")) {
  if (M.box) D.svg.setAttribute("viewBox", M.box);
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
        if (M.box) D.svg.setAttribute("viewBox", M.box);
        D.wall(M.wallX, M.top, M.bottom, D.t("wall"));
        const l1 = D.lamp(M.lampX, M.mid - T.dy), l2 = D.lamp(M.lampX, M.mid + T.dy);
        const ball = { x: T.ball.x, y: M.mid, r: T.ball.r };
        D.rays(l1, ...T.up, M.wallX, [ball], 900);
        D.rays(l2, ...T.down, M.wallX, [ball], 900);
        const s1 = D.shadowSpan(l1, ball, M.wallX), s2 = D.shadowSpan(l2, ball, M.wallX);
        const outer = [Math.min(s1[0], s2[0]), Math.max(s1[1], s2[1])], core = [Math.max(s1[0], s2[0]), Math.min(s1[1], s2[1])];
        const half = D.shade(M.wallX, outer, "half"), dark = D.shade(M.wallX, core, "core");
        D.ball(ball.x, ball.y, ball.r, D.t("ball"));
        half.setAttribute("opacity", 0); dark.setAttribute("opacity", 0);
        await D.wait(900);
        D.fadeIn(half, 600); await D.fadeIn(dark, 600);
        // Kästchen in der Farbe des Schattens + Name, nebeneinander unter dem Bild
        for (const [k, [art, name]] of [["core", D.t("coreShadow")], ["half", D.t("halfShadow")]].entries()) {
          const g = D.el("g", { opacity: 0 }), x = T.legende.x[k];
          D.el("rect", { x, y: T.legende.y - 11, width: 12, height: 12, class: "shadow shadow--" + art }, g);
          D.txt(name, { class: "note small text-start", x: x + 17, y: T.legende.y }, g);
          await D.fadeIn(g, 350);
        }
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        const B = M.bild;
        if (B.box) D.svg.setAttribute("viewBox", B.box);
        // was eine Zeichenfunktion anlegt, in eine Gruppe holen, damit es zusammen einblendet
        const gruppe = zeichnen => {
          const vorher = new Set(D.svg.children);
          zeichnen();
          const g = D.el("g", { opacity: 0 });
          for (const n of [...D.svg.children]) if (!vorher.has(n) && n !== g) g.append(n);
          return g;
        };
        const teile = [
          gruppe(() => { const l = D.lamp(B.lamp.x, B.lamp.y); D.rays(l, -16, 16, 16, B.rayTo, [], 0); }),
          gruppe(() => D.txt("+", { class: "note note--big", x: B.plus[0], y: B.plus[1] })),
          gruppe(() => D.ball(B.ball.x, B.ball.y, B.ball.r)),
          gruppe(() => D.txt("=", { class: "note note--big", x: B.gleich[0], y: B.gleich[1] })),
          gruppe(() => { D.wall(B.wall.x, B.wall.top, B.wall.bottom); D.shade(B.wall.x, B.wall.shade, "core"); })
        ];
        const namen = B.namen.map(([text, x, y, cls]) => label(D, text(D), x, y, cls));
        for (const [k, teil] of teile.entries()) {
          await D.fadeIn(teil, 350);
          if (k % 2 === 0) await D.fadeIn(namen[k / 2], 250);
        }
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
