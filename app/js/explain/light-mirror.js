import { drawTools, splitTwo } from "../engine/draw.js";

// rays scattered by the rough paper: per hit point two directions (dx, dy), times the scale of the sheet
const SCATTER = [[[-70, 120], [-10, 90]], [[60, 140], [100, 200]], [[-110, 200], [30, 170]]];
// angle to the normal in steps 1–4: not 45°, so the angle to the mirror is clearly different
const ANGLE = 30;

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// The scenes are the same, only place and size come from the sheet.
const PC = {
  hit: { x: 300, y: 270 },          // point where the light hits the mirror
  len: 230,                         // length of the rays
  torchGap: 22,                     // torch sits a little behind the start of the ray
  mirror: [90, 510],                // mirror from … to
  mirrorName: null,                 // null: name to the right of the mirror
  lot: 240, arc: 62,
  degree: { dx: 170, dy: -230 },    // "30°" high up on the left and right: free there at every angle, not on a ray or the torch
  names: { in: { x: -120, y: -18, cls: "note" }, out: { x: 125, y: -18, cls: "note" } },
  ball: { r: 12, floorName: { x: 544, y: 12 } },
  rough: {                          // smooth or rough
    y: 270, mirror: [30, 270], mirrorName: { x: 150, y: 40 }, paper: [330, 570, 8],
    smooth: [110, 150, 190], smoothRay: { dx: 80, dy: 160 },
    hits: [[400, 0], [450, 4], [500, -2]], scale: 1
  },
  rule: { lines: false, x: 300, y: 330 }, // rule in one line below the mirror
  ruleLot: 240, ruleMirrorName: true
};
const PHONE = {
  viewBox: "0 0 260 270",
  hit: { x: 130, y: 200 },
  len: 120,
  torchGap: 22,
  mirror: [15, 245],
  mirrorName: { x: 205, y: 248 },   // name below the mirror, on the right
  lot: 140, arc: 40,
  degree: { dx: 95, dy: -168 },     // "30°" in the top corners: free there at every angle
  // names of the angles small and outside, left or right of the arc
  names: { in: { x: -126, y: -10, cls: "note small text-start" }, out: { x: 126, y: -10, cls: "note small text-end" } },
  ball: { r: 8, floorName: { x: 205, y: 36 } },
  rough: {
    y: 200, mirror: [10, 120], mirrorName: { x: 65, y: 48 }, paper: [140, 250, 8],
    smooth: [40, 65, 90], smoothRay: { dx: 40, dy: 90 },
    hits: [[165, 0], [195, 4], [225, -2]], scale: 0.5
  },
  rule: { lines: true, x: 130, y: 24 }, // rule on two lines at the top, does not fit the width otherwise
  ruleLot: 110, ruleMirrorName: false
};

function scenes(M) {
  const HIT = M.hit;

  function setup(D, lot) {
    D.mirror(M.mirror[0], M.mirror[1], HIT.y, D.t("mirror"), M.mirrorName);
    if (lot) D.normal(HIT, lot, D.t("normal"));
  }

  // incoming and outgoing ray with arrows and torch, angle deg to the normal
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
      // like a ball
      run: async function (D) {
        D.el("rect", { x: M.mirror[0], y: HIT.y, width: M.mirror[1] - M.mirror[0], height: 14, rx: 3, class: "floor" });
        D.txt(D.t("floor"), { class: "note small", x: M.ball.floorName.x, y: HIT.y + M.ball.floorName.y });
        const r = M.ball.r, top = { x: HIT.x, y: HIT.y - r };
        const start = D.fromNormal(top, ANGLE, -1, M.len), end = D.fromNormal(top, ANGLE, 1, M.len);
        const trail = D.el("path", { d: "", class: "bounce-trail" });
        const ball = D.el("circle", { cx: start.x, cy: start.y, r, class: "bounce-ball" });
        let path = `M${start.x} ${start.y}`;
        const fly = (a, b) => D.tween(900, t => {
          const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
          ball.setAttribute("cx", x); ball.setAttribute("cy", y);
          trail.setAttribute("d", path + ` L${x} ${y}`);
        });
        await fly(start, top);
        D.arrow(start, top);                                // direction of the flight
        path += ` L${top.x} ${top.y}`;
        await fly(top, end);
        D.arrow(top, end);
      }
    },
    {
      // light hits the mirror
      run: async function (D) {
        setup(D, 0);
        const start = D.fromNormal(HIT, ANGLE, -1, M.len), end = D.fromNormal(HIT, ANGLE, 1, M.len);
        D.torch(D.fromNormal(HIT, ANGLE, -1, M.len + M.torchGap), HIT);
        await D.beam(start, HIT, 800); D.arrow(start, HIT);
        await D.beam(HIT, end, 800); D.arrow(HIT, end);
      }
    },
    {
      // the normal
      run: async function (D) {
        setup(D, 0);
        light(D, ANGLE);
        const line = D.normal(HIT, 0);
        await D.tween(800, t => line.setAttribute("y2", HIT.y - M.lot * t));
        D.fadeIn(D.txt(D.t("normal"), { class: "note small", x: HIT.x, y: HIT.y - M.lot - 8, opacity: 0 }));
      }
    },
    {
      // two equal angles
      run: async function (D) {
        setup(D, M.lot);
        light(D, ANGLE);
        const inArc = D.angleArc(HIT, ANGLE, -1, M.arc, "in"), outArc = D.angleArc(HIT, ANGLE, 1, M.arc, "out");
        inArc.setAttribute("opacity", 0); outArc.setAttribute("opacity", 0);
        await D.wait(300);
        await D.fadeIn(inArc, 500);
        const N = M.names;
        D.fadeIn(D.txt(D.t("incidence"), { class: N.in.cls + " angle-label angle-label--in", x: HIT.x + N.in.x, y: HIT.y + N.in.y, opacity: 0 }));
        await D.wait(400);
        await D.fadeIn(outArc, 500);
        D.fadeIn(D.txt(D.t("reflection"), { class: N.out.cls + " angle-label angle-label--out", x: HIT.x + N.out.x, y: HIT.y + N.out.y, opacity: 0 }));
        degreeLabels(D, ANGLE);
        D.cheer();
      }
    },
    {
      // tilt: both angles stay equal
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
      // smooth or rough
      run: async function (D) {
        const R = M.rough, y = R.y, k = R.scale;
        D.mirror(R.mirror[0], R.mirror[1], y);
        D.txt(D.t("mirror"), { class: "note small", x: R.mirrorName.x, y: y + R.mirrorName.y });
        D.rough(R.paper[0], R.paper[1], y + R.paper[2], D.t("paper"));
        for (const x of R.smooth) {
          const hit = { x, y };
          const from = { x: x - R.smoothRay.dx, y: y - R.smoothRay.dy }, to = { x: x + R.smoothRay.dx, y: y - R.smoothRay.dy };
          D.beam(from, hit, 600).then(() => { D.arrow(from, hit); return D.beam(hit, to, 600); }).then(() => D.arrow(hit, to));
        }
        R.hits.forEach(([x, dy], i) => {
          const hit = { x, y: y + dy };
          const from = { x: x - R.smoothRay.dx, y: y - R.smoothRay.dy - 4 * k };
          D.beam(from, hit, 600).then(() => {
            D.arrow(from, hit);
            for (const [sx, sy] of SCATTER[i]) {
              const to = { x: x + sx * k, y: hit.y - sy * k };
              D.beam(hit, to, 600).then(() => D.arrow(hit, to));
            }
          });
        });
      }
    },
    {
      // the key point
      run: async function (D) {
        D.mirror(M.mirror[0], M.mirror[1], HIT.y, M.ruleMirrorName ? D.t("mirror") : "", M.mirrorName);
        D.normal(HIT, M.ruleLot, D.t("normal"));
        angles(D, 40);
        light(D, 40);
        const text = D.t("rule");
        // on two lines: break before the "="
        D.fadeIn(D.rows(M.rule.lines ? splitTwo(text) : [text], { class: "note rule-line", x: M.rule.x, y: M.rule.y, opacity: 0 }));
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
