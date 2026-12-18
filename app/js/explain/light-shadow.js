import { drawTools } from "../engine/draw.js";

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270). The scenes are the same,
// only place and size come from the sheet. On the phone the stage is drawn narrower,
// so the text there is large enough by itself.
const PC = {
  wallX: 540, top: 20, bottom: 320, mid: 170, lampX: 80,
  box: "45 12 535 335",                       // crop from the lamp to the wall, everything a little bigger
  rays: { fan: [-18, 18, 4.5], ball: [-18, 18, 3] },
  ball: { x: 300, r: 35 }, ballTo: 220,
  // names as a legend below the picture, left-aligned, not on the rays
  twoLamps: { dy: 30, ball: { x: 330, r: 40 }, up: [-14, 20, 4], down: [-20, 14, 4], legend: { y: 338, x: [60, 220] } },
  shadowLabel: { x: -50, cls: "note" }, bigLabel: { x: -70, cls: "note" },
  // the key point as a picture equation: lamp with rays + ball = wall with shadow, names below
  picture: { box: "28 50 480 272", lamp: { x: 70, y: 150 }, rayTo: 150, plus: [195, 158], ball: { x: 270, y: 150, r: 34 }, equals: [355, 158],
    wall: { x: 450, top: 80, bottom: 220, shade: [118, 182] },
    names: [[D => D.t("sumLight"), 95, 270, "note"], [D => D.t("sumBody"), 270, 270, "note"], [D => D.t("shadow"), 461, 270, "note"]] }
};
const PHONE = {
  viewBox: "0 0 260 270",
  wallX: 220, top: 16, bottom: 226, mid: 121, lampX: 34,
  rays: { fan: [-28, 28, 8], ball: [-28, 28, 7] },   // fewer rays than on the PC, otherwise a mush on the small stage
  ball: { x: 120, r: 24 }, ballTo: 96,
  // two lamps: the ball must be big enough to leave a core shadow – then there is no room in front of the wall
  // for the names; they stand as a legend below the picture (left of "wall")
  twoLamps: { dy: 24, ball: { x: 130, r: 22 }, up: [-22, 33, 11], down: [-33, 22, 11], legend: { y: 244, x: [8, 116] } },
  // labels end before the wall; "big shadow" on two lines
  shadowLabel: { x: -6, cls: "note small text-end" }, bigLabel: { x: -6, cls: "note small text-end", twoLines: true },

  // one below the other: picture left, name to the right of it
  picture: { lamp: { x: 50, y: 42 }, rayTo: 110, plus: [70, 96], ball: { x: 70, y: 138, r: 22 }, equals: [70, 184],
    wall: { x: 59, top: 200, bottom: 262, shade: [216, 246] },
    names: [[D => D.t("sumLight"), 135, 48, "note small text-start"], [D => D.t("sumBody"), 135, 144, "note small text-start"], [D => D.t("shadow"), 135, 237, "note small text-start"]] }
};

function room(D, M, lampText = D.t("lamp")) {
  if (M.box) D.svg.setAttribute("viewBox", M.box);
  D.wall(M.wallX, M.top, M.bottom, D.t("wall"));
  return D.lamp(M.lampX, M.mid, lampText);
}

// text, split on spaces onto two lines if wanted
function label(D, text, x, y, cls, twoLines) {
  const node = D.txt(twoLines ? "" : text, { class: cls, x, y, opacity: 0 });
  if (twoLines) {
    const [first, ...rest] = text.split(" ");
    for (const [k, row] of [first, rest.join(" ")].entries()) {
      const tspan = D.el("tspan", { x, dy: k === 0 ? "-0.55em" : "1.15em" }, node);
      tspan.textContent = row;
    }
  }
  return node;
}

function scenes(M) {
  return [
    {
      // light goes straight, in all directions
      run: async function (D) {
        const lamp = room(D, M);
        D.rays(lamp, ...M.rays.fan, M.wallX, [], 1100);
      }
    },
    {
      // a ball is in the way: rays end at it
      run: async function (D) {
        const lamp = room(D, M);
        const ball = { x: M.ball.x, y: M.mid, r: M.ball.r };
        D.rays(lamp, ...M.rays.ball, M.wallX, [ball], 1100);
        D.ball(ball.x, ball.y, ball.r, D.t("ball"));
      }
    },
    {
      // behind it: shadow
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
      // closer to the lamp: bigger shadow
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
        D.fadeIn(label(D, D.t("bigShadow"), M.wallX + M.bigLabel.x, M.mid + 5, M.bigLabel.cls, M.bigLabel.twoLines));
        D.cheer();
      }
    },
    {
      // two lamps: core and half shadow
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
        // small square in the colour of the shadow + name, side by side below the picture
        for (const [k, [kind, name]] of [["core", D.t("coreShadow")], ["half", D.t("halfShadow")]].entries()) {
          const g = D.el("g", { opacity: 0 }), x = T.legend.x[k];
          D.el("rect", { x, y: T.legend.y - 11, width: 12, height: 12, class: "shadow shadow--" + kind }, g);
          D.txt(name, { class: "note small text-start", x: x + 17, y: T.legend.y }, g);
          await D.fadeIn(g, 350);
        }
      }
    },
    {
      // the key point
      run: async function (D) {
        const B = M.picture;
        if (B.box) D.svg.setAttribute("viewBox", B.box);
        // collect what a drawing function creates into a group, so it fades in together
        const group = draw => {
          const before = new Set(D.svg.children);
          draw();
          const g = D.el("g", { opacity: 0 });
          for (const n of [...D.svg.children]) if (!before.has(n) && n !== g) g.append(n);
          return g;
        };
        const parts = [
          group(() => { const l = D.lamp(B.lamp.x, B.lamp.y); D.rays(l, -16, 16, 16, B.rayTo, [], 0); }),
          group(() => D.txt("+", { class: "note note--big", x: B.plus[0], y: B.plus[1] })),
          group(() => D.ball(B.ball.x, B.ball.y, B.ball.r)),
          group(() => D.txt("=", { class: "note note--big", x: B.equals[0], y: B.equals[1] })),
          group(() => { D.wall(B.wall.x, B.wall.top, B.wall.bottom); D.shade(B.wall.x, B.wall.shade, "core"); })
        ];
        const names = B.names.map(([text, x, y, cls]) => label(D, text(D), x, y, cls));
        for (const [k, part] of parts.entries()) {
          await D.fadeIn(part, 350);
          if (k % 2 === 0) await D.fadeIn(names[k / 2], 250);
        }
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
