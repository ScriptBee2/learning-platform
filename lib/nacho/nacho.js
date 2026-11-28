(function () {
  "use strict";

  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const LINE = "#1c0806";
  function line(width, colour) { return 'stroke="' + (colour || LINE) + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round"'; }
  const OUT = line(1.8);
  const MOUTH = line(1.5, "#521016");
  const CONFETTI = ["#f5c97a", "#60a5fa", "#22d3ee", "#fbbf24", "#c084fc", "#f87171", "#6ee7b7", "#fb923c"];
  const TALK = ["o", "smile", "w", "flat", "o", "smile", "yawn"];

  const EASE = {
    lin: function (t) { return t; },
    in: function (t) { return t * t; },
    out: function (t) { return 1 - (1 - t) * (1 - t); },
    io: function (t) { return 0.5 - Math.cos(Math.PI * t) / 2; },
    back: function (t) { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  const REST = {
    x: 0, y: 0, rot: 0, sx: 1, sy: 1,
    faceX: 0, faceY: 0, lookX: 0, lookY: 0,
    armL: -67, armR: 67, bendL: 22, bendR: 22,
    footL: 0, footR: 0,
    earL: 0, earR: 0, tail: 0,
    brow: 0, browY: 0, browTilt: 0,
    blush: 0.95,
    tear: -1, tear2: -1,
    trailL: 0, trailR: 0,
    well: 0,
    shiver: 0,
    attend: 0,
    eyes: "open", mouth: "w"
  };
  const DISCRETE = { eyes: true, mouth: true };

  function clip(dur, base, keys, extra) {
    const full = Object.assign({}, REST, base);
    const tracks = {};
    keys.forEach(function (k) {
      const ease = EASE[k[2] || "io"];
      Object.keys(k[1]).forEach(function (p) {
        (tracks[p] = tracks[p] || []).push([k[0], k[1][p], ease]);
      });
    });
    Object.keys(tracks).forEach(function (p) {
      const tr = tracks[p];
      tr.sort(function (a, b) { return a[0] - b[0]; });
      if (tr[0][0] > 0) tr.unshift([0, full[p], EASE.io]);
      if (!DISCRETE[p] && tr[tr.length - 1][0] < dur) tr.push([dur, full[p], EASE.io]);
    });
    return Object.assign({ dur: dur, full: full, tracks: tracks, events: [], still: 0, micro: {} }, extra);
  }

  function sample(c, t, out) {
    for (const p in c.full) out[p] = c.full[p];
    for (const p in c.tracks) {
      const tr = c.tracks[p];
      if (DISCRETE[p]) {
        let v = tr[0][1];
        for (let i = 0; i < tr.length && tr[i][0] <= t; i++) v = tr[i][1];
        out[p] = v;
        continue;
      }
      if (t <= tr[0][0]) { out[p] = tr[0][1]; continue; }
      let i = 1;
      while (i < tr.length && tr[i][0] < t) i++;
      if (i >= tr.length) { out[p] = tr[tr.length - 1][1]; continue; }
      const a = tr[i - 1], b = tr[i];
      const u = (t - a[0]) / ((b[0] - a[0]) || 1);
      out[p] = a[1] + (b[1] - a[1]) * b[2](u);
    }
    return out;
  }

  const BASE = {
    sad:     { tail: -22, earL: 42, earR: 42, brow: 1, browY: -3, browTilt: 20, blush: 0.55, eyes: "sob", mouth: "frown",
               faceY: 3, lookY: 1.5, armL: -70, armR: 70, well: 0.3 },
    ok:      { eyes: "open", mouth: "w" },
    great:   { eyes: "open", mouth: "smile", tail: 8 },
    perfect: { eyes: "star", mouth: "big", tail: 14 },
    tip:     { attend: 1 }
  };

  const MICRO = {
    sad:     { sniff: 0.22, shiver: 0.15, quiver: 1 },
    ok:      { sniff: 0.35, blushPulse: 0.08 },
    great:   { sniff: 0.12, blushPulse: 0.2, cheekPuff: 1 },
    perfect: { starSpin: 1, blushPulse: 0.35 },
    tip:     { sniff: 0.3, perk: 1 }
  };

  function introDrop(base, extra) {
    return clip(1.0, base, [
      [0,    { y: -170, sx: 0.85, sy: 1.2, armL: 150, armR: -150, eyes: "wide", mouth: "o" }],
      [0.32, { y: 0, sx: 0.88, sy: 1.14 }, "in"],
      [0.40, { y: 0, sx: 1.22, sy: 0.76, armL: -20, armR: 20, eyes: "squint" }, "out"],
      [0.58, { y: -10, sx: 0.95, sy: 1.06, eyes: base.eyes, mouth: base.mouth }, "out"],
      [0.72, { y: 0, sx: 1.06, sy: 0.95 }, "in"],
      [0.88, { sx: 1, sy: 1 }, "back"]
    ], extra);
  }

  const CLIPS = {
    intro_ok: introDrop(BASE.ok),
    intro_great: introDrop(BASE.great),
    intro_perfect: introDrop(BASE.perfect, { events: [[0.36, "confetti"]] }),
    intro_sad: clip(1.2, BASE.sad, [
      [0,    { y: -90, sy: 1.08, sx: 0.94, eyes: "wide", mouth: "o", brow: 0, earL: 0, earR: 0, faceY: 0, lookY: 0, well: 0 }],
      [0.38, { y: 0, sy: 1.06, sx: 0.95 }, "in"],
      [0.48, { y: 0, sy: 0.88, sx: 1.12 }, "out"],
      [0.75, { sy: 1, sx: 1 }, "back"],
      [0.8,  { eyes: "sob", mouth: "wobble" }], [0.95, { mouth: "frown" }], [1.05, { mouth: "wobble" }], [1.15, { mouth: "frown" }]
    ], { micro: { quiver: 1 } }),

    sad: clip(7.2, BASE.sad, [
      [0.5, { mouth: "wobble" }], [0.62, { mouth: "frown" }], [0.74, { mouth: "wobble" }],
      [0.86, { mouth: "frown" }], [0.98, { mouth: "wobble" }], [1.1, { mouth: "frown" }],
      [0.4,  { well: 0.3, shiver: 0 }],
      [1.35, { well: 1, shiver: 0.5 }],
      [1.4,  { tear: 0, well: 1, trailL: 0 }], [1.5, { well: 0.45 }],
      [2.7,  { tear: 1 }, "lin"], [2.71, { tear: -1 }, "lin"], [1.9, { trailL: 0.8 }],
      [1.6,  { sy: 1, y: 0, mouth: "whimper", shiver: 0.5 }],
      [1.72, { sy: 1.045, y: -2.5 }, "out"], [1.84, { sy: 0.97, y: 0 }, "in"],
      [1.96, { sy: 1.04, y: -2 }, "out"], [2.08, { sy: 0.97, y: 0 }, "in"],
      [2.2,  { sy: 1.035, y: -1.5 }, "out"], [2.32, { sy: 1, y: 0, shiver: 1 }, "in"],
      [2.45, { mouth: "wobble" }], [2.6, { mouth: "frown" }],
      [2.3,  { tear2: 0, trailR: 0 }], [3.5, { tear2: 1 }, "lin"], [3.51, { tear2: -1 }, "lin"], [2.8, { trailR: 0.8 }],
      [2.6,  { sx: 1, sy: 1, rot: 0, faceY: 3, earL: 42, earR: 42, shiver: 1 }],
      [3.3,  { sx: 1.06, sy: 0.92, rot: -2, faceY: 5, earL: 52, earR: 52, shiver: 0.2, well: 0.5 }],
      [3.6,  { sx: 1.06, sy: 0.92, rot: -2, faceY: 5, earL: 52, earR: 52, y: 0 }],
      [3.72, { sy: 1.05, sx: 0.97, y: -3, eyes: "squeeze" }, "out"], [3.84, { sy: 0.95, sx: 1.04, y: 0 }, "in"],
      [3.96, { sy: 1.04, sx: 0.98, y: -2 }, "out"], [4.08, { sy: 0.97, sx: 1.02, y: 0 }, "in"],
      [4.1,  { armR: 70, bendR: 22 }],
      [4.35, { armR: 150, bendR: 45, rot: 0 }, "out"],
      [4.5, { armR: 143 }], [4.65, { armR: 155 }], [4.8, { armR: 143 }], [4.95, { armR: 155 }],
      [5.15, { armR: 70, bendR: 22, eyes: "sob", lookY: 1.5, browTilt: 20, well: 0.6 }],
      [5.4,  { faceY: -2, lookY: -2.5, sy: 1, sx: 1, earL: 30, earR: 30, browTilt: 28, browY: -4, mouth: "pout", well: 1, shiver: 0.3 }],
      [6.0,  { mouth: "whimper", sy: 1.03 }], [6.12, { sy: 0.98, mouth: "pout" }], [6.24, { sy: 1 }],
      [6.4,  { faceY: -2, lookY: -2.5, earL: 30, earR: 30, browTilt: 28, browY: -4, well: 1 }],
      [6.9,  { faceY: 3, lookY: 1.5, earL: 42, earR: 42, browTilt: 20, browY: -3, mouth: "frown", well: 0.3, shiver: 0 }],
      [5.0,  { trailL: 0.8, trailR: 0.8 }], [7.2, { trailL: 0, trailR: 0 }]
    ], { still: 5.6, micro: MICRO.sad }),

    ok: clip(5.6, BASE.ok, [
      [0.2,  { rot: 0, faceX: 0, lookX: 0 }],
      [0.9,  { rot: -4, faceX: -4, lookX: -3 }],
      [1.6,  { rot: -4, faceX: -4, lookX: -3 }],
      [2.2,  { rot: 4, faceX: 4, lookX: 3 }],
      [2.7,  { rot: 4, faceX: 4, lookX: 3 }],
      [3.0,  { rot: 0, faceX: 0, lookX: 0, armR: 67, eyes: "open", mouth: "w" }],
      [3.35, { rot: 10, armR: -145, eyes: "happy", mouth: "smile" }, "back"],
      [3.5, { armR: -112 }], [3.65, { armR: -145 }], [3.8, { armR: -112 }], [3.95, { armR: -145 }],
      [4.25, { rot: 0, armR: 67, eyes: "open", mouth: "w" }],
      [4.45, { footL: 0, sy: 1 }],
      [4.6, { footL: 6, sy: 1.02 }, "out"], [4.72, { footL: 0, sy: 0.98 }, "in"],
      [4.85, { footL: 6, sy: 1.02 }, "out"], [4.97, { footL: 0, sy: 0.98 }, "in"],
      [5.15, { sy: 1 }]
    ], { still: 3.6, micro: MICRO.ok }),

    great: clip(4.4, BASE.great, [
      [0.0,  { y: 0, sx: 1, sy: 1, armL: -67, armR: 67 }],
      [0.16, { y: 0, sx: 1.15, sy: 0.84, armL: -15, armR: 15, eyes: "happy" }, "out"],
      [0.24, { y: 0, sx: 0.88, sy: 1.15 }, "out"],
      [0.52, { y: -44, sx: 1, sy: 1, armL: 150, armR: -150 }, "out"],
      [0.80, { y: 0, sx: 0.92, sy: 1.08 }, "in"],
      [0.88, { y: 0, sx: 1.18, sy: 0.82, armL: -20, armR: 20 }, "out"],
      [1.02, { sx: 0.97, sy: 1.04 }, "out"],
      [1.10, { y: 0, sx: 1.08, sy: 0.92 }],
      [1.16, { y: 0, sx: 0.9, sy: 1.12 }, "out"],
      [1.42, { y: -34, sx: 1, sy: 1, armL: 140, armR: -140 }, "out"],
      [1.68, { y: 0, sx: 0.93, sy: 1.07 }, "in"],
      [1.76, { y: 0, sx: 1.16, sy: 0.84, armL: -25, armR: 25 }, "out"],
      [1.98, { sx: 1, sy: 1, armL: -67, armR: 67, eyes: "open" }, "back"],
      [2.15, { rot: 0, armL: -67, armR: 67, eyes: "happy", mouth: "big" }],
      [2.27, { rot: 8, armL: 110, armR: -80 }], [2.39, { rot: -8, armL: 80, armR: -110 }],
      [2.51, { rot: 8, armL: 110, armR: -80 }], [2.63, { rot: -8, armL: 80, armR: -110 }],
      [2.75, { rot: 8, armL: 110, armR: -80 }], [2.87, { rot: -8, armL: 80, armR: -110 }],
      [2.99, { rot: 6, armL: 110, armR: -80 }],
      [3.25, { rot: 0, armL: -67, armR: 67, faceX: 0, eyes: "open", mouth: "smile" }],
      [3.45, { armR: -150, faceX: 2 }, "back"], [3.6, { armR: -115 }], [3.75, { armR: -150 }], [3.9, { armR: -115 }],
      [4.15, { armR: 67, faceX: 0 }]
    ], { still: 2.27, micro: MICRO.great }),

    perfect: clip(5.0, BASE.perfect, [
      [0.0,  { y: 0, sx: 1, sy: 1, rot: 0, armL: -67, armR: 67 }],
      [0.35, { y: 0, sx: 1.22, sy: 0.76, armL: -5, armR: 5, eyes: "squint", mouth: "smile" }],
      [0.43, { y: 0, sx: 0.85, sy: 1.2, rot: 0, armL: 165, armR: -165 }, "out"],
      [0.62, { sx: 0.88, sy: 0.9, armL: -10, armR: 10 }, "out"],
      [0.92, { y: -72 }, "out"],
      [1.18, { sx: 1, sy: 1, armL: 165, armR: -165, eyes: "star", mouth: "big" }, "out"],
      [1.42, { y: 0, sx: 0.9, sy: 1.12 }, "in"],
      [1.42, { rot: 360 }],
      [1.52, { y: 0, sx: 1.3, sy: 0.72, armL: 100, armR: -100 }, "out"],
      [1.78, { sx: 1, sy: 1, armL: 160, armR: -160 }, "back"],
      [1.9,  { y: 0, sx: 1.08, sy: 0.92, armL: 160, armR: -130 }],
      [2.08, { y: -16, sx: 0.96, sy: 1.05, armL: 130, armR: -160 }, "out"],
      [2.26, { y: 0, sx: 1.08, sy: 0.92, armL: 160, armR: -130 }, "in"],
      [2.44, { y: -16, sx: 0.96, sy: 1.05, armL: 130, armR: -160 }, "out"],
      [2.62, { y: 0, sx: 1.08, sy: 0.92, armL: 160, armR: -130 }, "in"],
      [2.80, { y: -16, sx: 0.96, sy: 1.05, armL: 130, armR: -160 }, "out"],
      [2.98, { y: 0, sx: 1.08, sy: 0.92, armL: 160, armR: -130 }, "in"],
      [3.16, { y: -16, sx: 0.96, sy: 1.05, armL: 130, armR: -160 }, "out"],
      [3.34, { y: 0, sx: 1.08, sy: 0.92 }, "in"],
      [3.55, { sx: 1, sy: 1 }],
      [3.8,  { armL: 35, armR: -35, faceY: 0, sy: 1.03, eyes: "happy", mouth: "smile" }, "back"],
      [4.1, { faceY: -2 }], [4.3, { faceY: 2 }], [4.5, { faceY: 0 }],
      [4.45, { armL: 35, armR: -35, sy: 1.03 }],
      [4.8,  { armL: -67, armR: 67, sy: 1, eyes: "star", mouth: "big" }],
      [5.0,  { rot: 360 }]
    ], { events: [[1.44, "confetti"]], still: 1.85, micro: MICRO.perfect }),

    tipHidden: clip(1, { y: 210 }, []),
    tipPeekIn: clip(0.9, { y: 96, attend: 1 }, [
      [0,   { y: 210 }],
      [0.5, { y: 86, sy: 1.06, sx: 0.96 }, "out"],
      [0.7, { y: 96, sy: 1, sx: 1 }]
    ]),
    tipPeek: clip(6, { y: 96, attend: 1 }, [
      [1.5, { y: 96 }], [1.9, { y: 82 }, "out"], [2.6, { y: 82 }], [3.0, { y: 96 }],
      [4.2, { earL: 0, earR: 0 }], [4.3, { earL: -14, earR: -14 }], [4.4, { earL: 4, earR: 4 }],
      [4.5, { earL: -10, earR: -10 }], [4.7, { earL: 0, earR: 0 }]
    ]),
    tipPopUp: clip(0.9, BASE.tip, [
      [0,    { y: 96 }],
      [0.18, { y: 100, sx: 1.08, sy: 0.92 }, "out"],
      [0.5,  { y: -18, sx: 0.92, sy: 1.1, armL: 150, armR: -150, eyes: "wide", mouth: "o" }, "out"],
      [0.72, { y: 0, sx: 1.12, sy: 0.88 }, "in"],
      [0.9,  { sx: 1, sy: 1, eyes: "open", mouth: "smile" }, "back"]
    ]),
    tipEnter: clip(1.7, BASE.tip, [
      [0,    { y: 210, sy: 1.15, sx: 0.9 }],
      [0.45, { y: -16, sy: 1.1, sx: 0.92, armL: 140, armR: -140, eyes: "wide", mouth: "o" }, "out"],
      [0.62, { y: 0, sx: 1.14, sy: 0.86 }, "in"],
      [0.82, { sx: 1, sy: 1, armL: -67, rot: 0 }, "back"],
      [0.82, { armR: -150, eyes: "happy", mouth: "smile" }],
      [0.97, { armR: -112 }], [1.0, { rot: 6 }], [1.12, { armR: -148 }],
      [1.27, { armR: -112 }], [1.42, { armR: -148 }], [1.5, { rot: 6 }],
      [1.7,  { armR: 67, rot: 0, eyes: "open" }]
    ]),
    idleCalm: clip(4, BASE.tip, [
      [1.2, { rot: 0, faceX: 0 }], [1.8, { rot: -5, faceX: -2 }], [2.8, { rot: -5, faceX: -2 }], [3.4, { rot: 0, faceX: 0 }]
    ]),
    idleLook: clip(4, BASE.tip, [
      [0.2, { attend: 1, faceX: 0, lookX: 0, rot: 0, brow: 0, browY: 0 }],
      [0.6, { attend: 0, faceX: -5, lookX: -3.5, rot: -3, brow: 0.9, browY: -3 }],
      [1.6, { faceX: -5, lookX: -3.5, rot: -3 }],
      [1.9, { faceX: 5, lookX: 3.5, rot: 3 }],
      [2.8, { faceX: 5, lookX: 3.5, rot: 3, brow: 0.9, browY: -3 }],
      [3.3, { attend: 1, faceX: 0, lookX: 0, rot: 0, brow: 0, browY: 0 }]
    ]),
    idleScratch: clip(3.6, BASE.tip, [
      [0.3,  { attend: 0, armR: 67, bendR: 22, rot: 0, faceX: 0, earR: 0 }],
      [0.7,  { armR: 150, bendR: 50, rot: -7, faceX: 2, earR: -8, eyes: "closed" }, "back"],
      [0.85, { armR: 140 }], [1.0, { armR: 154 }], [1.15, { armR: 140 }], [1.3, { armR: 154 }],
      [1.45, { armR: 140 }], [1.6, { armR: 154 }], [1.75, { armR: 146, bendR: 50, rot: -7, faceX: 2, earR: -8 }],
      [2.1,  { armR: 67, bendR: 22, rot: 0, faceX: 0, earR: 0, eyes: "open" }],
      [2.4,  { attend: 1 }]
    ]),
    idleYawn: clip(3.8, BASE.tip, [
      [0.3, { attend: 0, sy: 1, sx: 1, armL: -67, armR: 67, rot: 0, bendL: 22, bendR: 22 }],
      [0.8, { sy: 1.08, sx: 0.95, armL: 150, armR: -150, bendL: 8, bendR: 8, eyes: "closed", mouth: "yawn" }],
      [1.8, { sy: 1.1, sx: 0.94, armL: 160, armR: -160, rot: 0 }],
      [2.0, { rot: 3 }], [2.1, { rot: -3 }], [2.2, { rot: 2 }], [2.3, { rot: 0 }],
      [2.6, { sy: 0.95, sx: 1.04, armL: -67, armR: 67, bendL: 22, bendR: 22, mouth: "w" }],
      [2.9, { sy: 1, sx: 1, eyes: "open" }, "back"],
      [3.2, { attend: 1 }]
    ]),
    tipTalk: clip(2.4, { attend: 0.6, mouth: "smile", armR: -115, bendR: 30, brow: 1, browY: -2 }, [
      [0.3, { sy: 1.02 }], [0.6, { armR: -135, rot: 3, faceX: 2 }], [0.9, { sy: 0.99 }],
      [1.2, { armR: -110, rot: 0, faceX: 0 }], [1.5, { sy: 1.02 }],
      [1.8, { armR: -132, rot: -2, faceX: -1 }], [2.1, { sy: 0.99 }]
    ]),
    tipHop: clip(0.75, BASE.tip, [
      [0.1,  { y: 0, sx: 1.1, sy: 0.9 }, "out"],
      [0.35, { y: -26, sx: 0.94, sy: 1.08, armL: 130, armR: -130, eyes: "wide", mouth: "o" }, "out"],
      [0.55, { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.75, { sx: 1, sy: 1, eyes: "open", mouth: "smile" }, "back"]
    ]),
    tipBye: clip(1.3, { y: 96, attend: 1 }, [
      [0,    { y: 0, sx: 1, sy: 1 }],
      [0.15, { armR: -150, eyes: "happy", mouth: "smile" }],
      [0.3, { armR: -118 }], [0.45, { armR: -150 }], [0.6, { armR: -118 }],
      [0.75, { armR: 67, eyes: "open", mouth: "w" }],
      [0.85, { y: 0, sx: 1.08, sy: 0.92 }, "out"],
      [1.0,  { y: -8, sx: 0.95, sy: 1.06 }, "out"],
      [1.1,  { sy: 1.08 }]
    ])
  };
  ["tipPeek", "tipTalk", "idleCalm", "idleLook", "idleScratch", "idleYawn"].forEach(function (k) { CLIPS[k].micro = MICRO.tip; });
  const IDLE = ["idleCalm", "idleCalm", "idleLook", "idleScratch", "idleCalm", "idleYawn"];

  function smoothClosed(points) {
    const count = points.length;
    const mid = function (i) { const a = points[i % count], b = points[(i + 1) % count]; return f1((a[0] + b[0]) / 2) + " " + f1((a[1] + b[1]) / 2); };
    let d = "M" + mid(count - 1);
    for (let i = 0; i < count; i++) d += "Q" + points[i][0] + " " + points[i][1] + " " + mid(i);
    return d + "Z";
  }
  function smoothOpen(points) {
    let d = "M" + points[0][0] + " " + points[0][1];
    for (let i = 1; i < points.length - 1; i++) {
      d += "Q" + points[i][0] + " " + points[i][1] + " " + f1((points[i][0] + points[i + 1][0]) / 2) + " " + f1((points[i][1] + points[i + 1][1]) / 2);
    }
    const last = points[points.length - 1];
    return d + "L" + last[0] + " " + last[1];
  }
  function mirrored(points) { return points.map(function (p) { return [200 - p[0], p[1]]; }); }
  function symmetric(leftHalf) { return leftHalf.concat(mirrored(leftHalf).reverse()); }
  const HEAD_LEFT = [[98.1, 32.8], [94, 33.1], [89.8, 33.7], [85.7, 34.6], [83.5, 35.1], [76, 38.5], [66, 44.5], [57, 51.5], [51, 57.5], [49.6, 62.5],
    [50.1, 65.9], [49.7, 68], [48.1, 72], [45.3, 75.5], [41.5, 77.7], [40.4, 78.4], [40.4, 78.4], [41.9, 80.1], [43.5, 81.6], [44.1, 83.6], [43.1, 85.8],
    [41.2, 88], [40.2, 90.6], [40.2, 90.6], [42.1, 91.9], [43.7, 93.3], [44.5, 95.1], [47.1, 98.6], [49.9, 101.5], [52.8, 104.5], [56.2, 107.1], [59.4, 109.4],
    [63, 111.6], [68, 113.6], [74, 115.8], [80, 117.5], [88, 119], [98, 119.6]];
  const EAR_LEFT = [[49.3, 62], [48.5, 58], [47.8, 53], [47.35, 47], [47.4, 41], [47.7, 36], [48.4, 31.5], [49.3, 27.3], [50.4, 23.4], [51.8, 20.2], [53.4, 18.4],
    [55.4, 17.9], [57.6, 18.4], [60.8, 19.8], [64.6, 22], [68.3, 24.1], [71.7, 26.5], [75.1, 29.1], [78.3, 31.9], [81.4, 34.6], [84.5, 35.6]];
  const EAR_PINK_LEFT = [[55.5, 24.4], [58.4, 25.6], [60.8, 27.7], [62.9, 30], [64.8, 32.4], [66.6, 34.9], [68.2, 37.5], [69.8, 40.3], [69.8, 40.3], [66.6, 39.4],
    [63.6, 39.4], [60.5, 40.3], [60.5, 40.3], [62.8, 42.4], [64.2, 43.6], [64.2, 43.6], [60.7, 44.8], [58.2, 46.7], [57.5, 48.1], [57.5, 48.1], [60.6, 48.6],
    [61.5, 49.1], [61.5, 49.1], [59, 51.3], [57, 53.7], [55.2, 56.3], [54.2, 57.6], [53.4, 55.5], [52.6, 52.5], [51.9, 49], [51.5, 45], [51.3, 41], [51.5, 37],
    [51.9, 33.6], [52.6, 30.6], [53.4, 27.6], [54.4, 25.4]];
  const EAR_FOLD = [[48.6, 29.5], [72.2, 28]];
  function earHalves(side) {
    const a = EAR_FOLD[0], b = EAR_FOLD[1], ax = side < 0 ? a[0] : 200 - a[0], bx = side < 0 ? b[0] : 200 - b[0];
    const dx = bx - ax, dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l * 60, uy = dy / l * 60, nx = -uy * side, ny = ux * side;
    const p = function (x, y) { return n(x) + " " + n(y); };
    const half = function (s) { return "M" + p(ax - ux, a[1] - uy) + "L" + p(bx + ux, b[1] + uy) + "L" + p(bx + ux + nx * s, b[1] + uy + ny * s) + "L" + p(ax - ux + nx * s, a[1] - uy + ny * s) + "Z"; };
    return { low: half(-1), tip: half(1), crease: "M" + p(ax, a[1]) + "L" + p(bx, b[1]), a: [ax, a[1]], n: [-dy / l * side, dx / l * side] };
  }
  const EAR_RIM_LEFT = [[54.9, 20], [57.8, 19.8], [61.4, 21], [64.8, 23], [68.4, 25.3], [72, 27.9], [75.4, 30.7], [79, 33.8], [81, 35.6]];
  const HEAD_RIM = "M86 36.8 Q91 34.8 100 34.5 Q109 34.8 114 36.8";
  const RIM = "#3c434b";
  const MUZZLE_LEFT = [[98, 80], [92.5, 81], [90.5, 85.5], [88.5, 88], [84.5, 90], [80.5, 92.2], [76, 94.4], [72.6, 96.6], [69, 99.2], [64.6, 101.4], [62.4, 103.4], [58.8, 105.8], [58.8, 105.8], [61.2, 106.4], [60.2, 108.6], [59.8, 111.5], [62, 115.5], [70, 119.5], [82, 122.5], [98, 123.5]];
  const HEAD = smoothClosed(symmetric(HEAD_LEFT));
  const MUZZLE = smoothClosed(symmetric(MUZZLE_LEFT));
  const BODY = smoothClosed([[100, 109], [80, 109.5], [66, 110.5], [63.2, 113.2], [61.9, 116.2], [60.7, 118.7], [59.7, 121.3], [59, 123.9], [58.8, 126.4],
    [59, 128.9], [59.6, 131.4], [59, 134], [57.6, 136.2], [56.5, 138.6], [55.6, 140.9], [54.7, 143.5], [54.2, 146.1], [54, 148.7], [54.1, 151.3], [54.5, 153.9],
    [55.2, 156.5], [56.2, 158.8], [57.5, 161.3], [59.1, 163.4], [60.9, 165.6], [63, 168], [67, 171], [78, 172.2], [100, 172.4], [122, 172.2], [136, 170.5],
    [143.5, 167], [146.5, 163.5], [148.3, 159], [149.5, 154], [150.1, 149], [150.2, 146.2], [150.2, 143.6], [149.9, 140.9], [149.4, 138.3], [148.6, 135.7],
    [147.7, 133.1], [146.5, 130.6], [145.1, 128.2], [143.7, 126], [142.4, 123.8], [141.9, 121.2], [141.2, 118.7], [140.1, 116.2], [138.7, 113.9], [136, 110.5],
    [120, 109.5]]);
  const BELLY = smoothClosed(symmetric([[97, 111], [86, 111.5], [80, 114], [78.8, 118.6], [78.4, 121.6], [77.6, 124.6], [77.2, 126.5], [76.9, 135], [76.3, 144],
    [75.6, 145.5], [75.2, 147], [74.9, 148.4], [74.9, 148.4], [77, 147.8], [77, 147.8], [76.6, 150.7], [76.4, 153.7], [76.7, 156.7], [77.1, 158.2], [77.6, 159.6],
    [77.6, 159.6], [78.8, 158.4], [78.8, 158.4], [79.3, 159.8], [79.9, 161.3], [81.3, 164], [83.1, 166.5], [85.3, 168.8], [87.3, 171.2], [90.2, 171.9], [93.2, 172.4],
    [96.2, 172.7], [97, 172.85]]));
  const CHEST = "M70 108 L130 108 L130 126.2 L123 126.4 L118 126 L112 126.8 L108 126.2 L104 127.2 L100.5 125.6 L97.5 126.8 L93.8 128.6 L91.4 125 L88 126.6 L84 126 L77 126.4 L70 126.2 Z";
  const FOOT_LEFT = [[-12.6, -0.6], [-11.8, -3.6], [-9.4, -5.5], [-5.5, -6.3], [-1, -6], [3.3, -4.8], [7, -3.4], [9.8, -2.4], [11.6, -1.2], [12.6, 0.6],
    [12.2, 2.4], [10.6, 3.4], [7, 4.4], [2.5, 5], [-3.5, 5.6], [-8.5, 5], [-11.4, 3.6], [-12.6, 1.6]];
  const PAW_EDGE = "M-7.4 6.4 Q-3.6 7.9 -0.1 7.7 Q4 7.5 5.6 5.4 Q7.4 3 7.3 0.3 Q7.2 -3.6 4.7 -6 Q2 -7.6 -2.1 -7.4 L-5.9 -7.1";
  const PAW_SHAPE = PAW_EDGE + " L-6.9 -5.1 L-8.8 -4.2 L-7.9 -2.2 L-10.5 -1.3 L-7.9 0.7 L-10.2 1.6 L-7.4 4 L-9.8 4.8 Z";
  const PAW_TOES = "M1.6 -2 Q5.8 -2.2 6.3 1 M0.9 2.5 Q5.1 1.6 5.7 5";
  const FOOT_CLAWS = "M-8.6 -1.4 Q-10.2 1.2 -9.4 4.6 M-3.2 -0.8 Q-4.8 1.6 -4 5";

  function f1(v) { return Math.round(v * 10) / 10; }

  function star(r1, r2) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? "L" : "M") + (r * Math.cos(a)).toFixed(1) + " " + (r * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }

  const LIGHT = 'stroke="#f5f5f8" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  function lightArc(d, width) {
    return '<path d="' + d + '" ' + line(width + 2) + ' fill="none"/>' +
      '<path d="' + d + '" ' + LIGHT + ' stroke-width="' + width + '"/>';
  }

  const EYE_LINE = "#0f0302";
  const EYE_SHAPE = "M0.2 -10.3 C5.5 -10.3 9.6 -7.6 10.8 -3.5 C11.2 -1 11 4 10.6 6.5 C10 9.6 5 10.2 1 10.1 C-5.5 10.1 -9.2 7 -9.8 2.4 C-10.2 0.5 -10 -2.5 -9.4 -4.4 C-7.8 -8.6 -4.3 -10.3 0.2 -10.3 Z";
  const EYE_LID = "M-9.4 -3.95 C-7.8 -8.15 -4.3 -9.85 0.2 -9.85 C5.5 -9.85 9.6 -7.15 10.8 -3.05";
  const EYE_WING = "M-9.4 -5.8 Q-11.2 -4.9 -13.2 -4.4 Q-11.6 -3.4 -9.9 -2 Z";
  function mirrorX(d, m) {
    let i = 0;
    return d.replace(/-?\d*\.?\d+/g, function (v) { return String(i++ % 2 ? +v : n(+v * m)); });
  }
  function iris(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#4e1f14" stroke="#1a0302" stroke-width="' + n(r * 0.1) + '"/>' +
      '<circle cx="' + cx + '" cy="' + n(cy - r * 0.17) + '" r="' + n(r * 0.83) + '" fill="#1a0302"/>';
  }
  function openEye(m, id) {
    const shape = mirrorX(EYE_SHAPE, m), cx = n(1.8 * m);
    return '<path d="' + shape + '" fill="#fbfbfd"/>' +
      '<g clip-path="url(#nEyeShape' + (m > 0 ? "L" : "R") + id + ')">' +
        '<ellipse cx="' + n(-m) + '" cy="-9.6" rx="11.5" ry="3.4" fill="#dcc7c0"/>' +
        iris(cx, 0.4, 7.7) +
        '<circle cx="' + n(cx - 2.8) + '" cy="-3.2" r="2.3" fill="#fff"/>' +
        '<circle cx="' + n(cx + 4.6) + '" cy="3.2" r="1.15" fill="#fff"/>' +
      "</g>" +
      '<path d="' + shape + '" fill="none" stroke="' + EYE_LINE + '" stroke-width="1.3"/>' +
      '<path d="' + mirrorX(EYE_LID, m) + '" fill="none" stroke="' + EYE_LINE + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="' + mirrorX(EYE_WING, m) + '" fill="' + EYE_LINE + '"/>';
  }

  function eyeVariants(m, id) {
    const lidFill = "url(#nFur" + (m > 0 ? "L" : "R") + id + ")";
    return '<g data-v="open">' + openEye(m, id) + "</g>" +
      '<g data-v="wide"><g transform="scale(1.1 1.14)">' + openEye(m, id) + "</g></g>" +
      '<g data-v="sob"><circle r="14" fill="#fbfbfd" stroke="' + EYE_LINE + '" stroke-width="1.6"/>' + iris(0, 1, 11.6) +
        '<g clip-path="url(#nEyeClip' + id + ')">' +
          '<ellipse data-q="pool" cx="0" cy="12" rx="15" ry="6.5" fill="#9fd8ff" opacity=".55"/>' +
          '<g data-q="shine"><circle cx="-4.4" cy="-4.4" r="4.4" fill="#fff"/><circle cx="5.4" cy="5.4" r="2.2" fill="#fff" opacity=".9"/>' +
            '<circle cx="-6.6" cy="5.8" r="1.3" fill="#fff" opacity=".75"/></g>' +
          '<path d="M' + (-18 * m) + " -8 Q" + (-6 * m) + " -12.5 " + (7 * m) + " -18 L" + (-18 * m) + ' -21 Z" fill="' + lidFill + '" stroke="' + EYE_LINE + '" stroke-width="2"/>' +
        "</g>" +
        '<path data-q="wet" d="M-11 11.4 Q0 15.8 11 11.4" fill="none" stroke="#d6f1ff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></g>' +
      '<g data-v="happy">' + lightArc("M-10 4 Q0 -10 10 4", 3.4) + "</g>" +
      '<g data-v="closed">' + lightArc("M-10 -1 Q0 7 10 -1", 3.2) + "</g>" +
      '<g data-v="squeeze">' + lightArc("M-12 -3 Q0 6 12 -3", 3.2) +
        '<path d="M-8 5 Q0 8.5 8 5" fill="none" stroke="#9fd8ff" stroke-width="1.8" stroke-linecap="round"/></g>' +
      '<g data-v="squint">' + lightArc("M" + (-7 * m) + " -7 L" + (6 * m) + " 0 L" + (-7 * m) + " 7", 3.2) + "</g>" +
      '<g data-v="star"><g data-q="star"><path d="' + star(14, 6) + '" fill="#fde047" stroke="' + LINE + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="-2.8" cy="-3.4" r="2" fill="#fff"/></g></g>';
  }

  const MOUTHS = {
    w: '<path d="M100 107 L100 110.5 M88 108 Q93 116 100 110.5 Q107 116 112 108" fill="none" ' + MOUTH + '/>',
    smile: '<path d="M88 108 Q100 127 112 108 Q100 112 88 108 Z" fill="#7a2230" ' + MOUTH + '/>' +
           '<ellipse cx="100" cy="116" rx="5.5" ry="2.8" fill="#f58ba0"/>',
    big: '<path d="M85 106 Q100 133 115 106 Q100 111 85 106 Z" fill="#7a2230" ' + MOUTH + '/>' +
         '<ellipse cx="100" cy="118" rx="7" ry="3.2" fill="#f58ba0"/>',
    o: '<ellipse cx="100" cy="114" rx="5.5" ry="6.5" fill="#7a2230" ' + MOUTH + '/>' +
       '<ellipse cx="100" cy="117.5" rx="3.2" ry="1.8" fill="#f58ba0"/>',
    yawn: '<ellipse cx="100" cy="117" rx="8" ry="10" fill="#7a2230" ' + MOUTH + '/>' +
          '<ellipse cx="100" cy="122.5" rx="5" ry="3" fill="#f58ba0"/>',
    frown: '<path d="M90 118 Q100 110 110 118" fill="none" ' + MOUTH + '/>',
    wobble: '<path d="M89 117 Q93 111.5 97 115 Q100.5 118 104 114 Q107.5 111.5 111 116.5" fill="none" ' + MOUTH + '/>',
    whimper: '<path d="M90 117 Q93 111.5 97 114.5 Q100 116.5 103 114.5 Q107 111.5 110 117 Q100 122.5 90 117 Z" fill="#7a2230" ' + MOUTH + '/>' +
             '<ellipse cx="100" cy="119" rx="3.6" ry="1.4" fill="#f58ba0"/>',
    pout: '<path d="M90 117 Q100 111 110 117" fill="none" ' + MOUTH + '/>' +
          '<path d="M94.5 118.5 Q100 122.5 105.5 118.5" fill="none" ' + MOUTH + '/>',
    flat: '<path d="M93 112 L107 112" fill="none" ' + MOUTH + '/>'
  };

  function paw(m) {
    return '<g transform="rotate(' + n(-PAW_TURN * m) + ')"><path d="' + mirrorX(PAW_SHAPE, m) + '" fill="#fbfbfd"/>' +
      '<path d="' + mirrorX(PAW_EDGE, m) + '" fill="none" ' + line(1.6, "#3e100c") + '/>' +
      '<path d="' + mirrorX(PAW_TOES, m) + '" fill="none" ' + line(1.4, "#3e100c") + '/></g>';
  }

  const BROW_WHISKERS = [[82.4, 63, 81.2, 52, 77, 46.3], [81, 63, 76.6, 53, 70.6, 49], [79.2, 63.2, 73.4, 57.3, 67.3, 55]];
  const CHEEK_WHISKERS = [[82, 93.8, 58, 84.8, 35, 88.2], [80, 94.4, 56, 90.9, 32, 100.2], [78, 95.9, 60, 96.2, 37, 110.3]];
  function whiskers(list, side, from, to) {
    const x = function (v) { return side < 0 ? v : 200 - v; };
    return list.map(function (c) { return taperedPath(quadratic(x(c[0]), c[1], x(c[2]), c[3], x(c[4]), c[5]), from, to, 12); }).join("");
  }

  function rigSVG(id) {
    const F = "url(#nFur" + id + ")";
    function ear(p, side) {
      const edge = smoothOpen(side < 0 ? EAR_LEFT : mirrored(EAR_LEFT)), halves = earHalves(side), key = "nEar" + p + id;
      const body = function (part) {
        return '<path d="' + edge + 'Z" fill="' + F + '"/>' +
          '<path data-q="' + part + 'Rim" d="' + smoothOpen(side < 0 ? EAR_RIM_LEFT : mirrored(EAR_RIM_LEFT)) + '" fill="none" ' + line(2.4, RIM) + '/>' +
          '<path d="' + edge + '" fill="none" ' + OUT + "/>" +
          '<path data-q="' + part + 'Pink" d="' + smoothClosed(side < 0 ? EAR_PINK_LEFT : mirrored(EAR_PINK_LEFT)) + '" fill="url(#nEar' + (side < 0 ? "L" : "R") + id + ')"/>';
      };
      return '<g data-p="' + p + '">' +
        '<clipPath id="' + key + 'Low"><path d="' + halves.low + '"/></clipPath><clipPath id="' + key + 'Tip"><path d="' + halves.tip + '"/></clipPath>' +
        '<g clip-path="url(#' + key + 'Low)">' + body("low") + "</g>" +
        '<path data-q="crease" d="' + halves.crease + '" fill="none" ' + OUT + "/>" +
        '<g data-q="flap"><g clip-path="url(#' + key + 'Tip)">' + body("tip") + "</g></g></g>";
    }
    function arm(p, m) {
      const mk = "nAM" + id + p;
      return '<g data-p="' + p + '">' +
        '<radialGradient data-q="grad" id="' + mk + 'g" gradientUnits="userSpaceOnUse" cx="100" cy="117" r="12">' +
          '<stop offset="0.3" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
        '<mask id="' + mk + '" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="320">' +
          '<rect x="-60" y="-60" width="320" height="320" fill="url(#' + mk + 'g)"/></mask>' +
        '<path data-q="fill" fill="' + F + '"/>' +
        '<path data-q="line" fill="none" ' + OUT + ' mask="url(#' + mk + ')"/>' +
        '<g data-q="paw">' + paw(m) + "</g></g>";
    }
    function foot(p, m) {
      return '<g data-p="' + p + '"><path d="' + smoothClosed(FOOT_LEFT.map(function (q) { return [n(q[0] * m), q[1]]; })) + '" fill="#fbfbfd" ' + line(1.6) + '/>' +
        '<path d="' + mirrorX(FOOT_CLAWS, m) + '" fill="none" ' + line(1.1, "#6a1f19") + '/></g>';
    }
    function tear(p) {
      return '<g data-p="' + p + '"><path d="M0 -6 C0 -6 6 1 6 5 A6 6 0 0 1 -6 5 C-6 1 0 -6 0 -6 Z" fill="#9fd8ff" stroke="#3b82c4" stroke-width="1.4"/>' +
        '<circle cx="-2" cy="4" r="1.5" fill="#fff" opacity=".85"/></g>';
    }
    function earGrad(gid, x1, x2) {
      return '<linearGradient id="' + gid + '" x1="' + x1 + '" y1="0.6" x2="' + x2 + '" y2="0.4"><stop offset="0.5" stop-color="#faaaa6"/><stop offset="1" stop-color="#ec8580"/></linearGradient>';
    }
    function furGrad(gid, cx, cy) {
      return '<radialGradient id="' + gid + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="115">' +
        '<stop offset="0" stop-color="#1d252d"/><stop offset="0.55" stop-color="#141b22"/><stop offset="1" stop-color="#0e1419"/>' +
        "</radialGradient>";
    }
    let mouths = "";
    for (const k in MOUTHS) mouths += '<g data-v="' + k + '">' + MOUTHS[k] + "</g>";

    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      "<defs>" +
        furGrad("nFur" + id, 82, 70) +
        furGrad("nFurL" + id, 4, -18) +
        furGrad("nFurR" + id, -40, -18) +
        '<clipPath id="nEyeShapeL' + id + '"><path d="' + EYE_SHAPE + '"/></clipPath>' +
        '<clipPath id="nEyeShapeR' + id + '"><path d="' + mirrorX(EYE_SHAPE, -1) + '"/></clipPath>' +
        '<radialGradient id="nBlush' + id + '"><stop offset="0.6" stop-color="#f4919a"/><stop offset="1" stop-color="#f4919a" stop-opacity="0"/></radialGradient>' +
        earGrad("nEarL" + id, 0, 1) + earGrad("nEarR" + id, 1, 0) +
        '<clipPath id="nClip' + id + '"><path d="' + BODY + '"/></clipPath>' +
        '<clipPath id="nMuzzleClip' + id + '"><path d="' + MUZZLE + '"/></clipPath>' +
        '<clipPath id="nBellyClip' + id + '"><path d="' + BELLY + '"/></clipPath>' +
        '<linearGradient id="nCheekFade' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="0"><stop offset="0.41" stop-color="#fff"/><stop offset="0.43" stop-color="#000"/><stop offset="0.57" stop-color="#000"/><stop offset="0.59" stop-color="#fff"/></linearGradient>' +
        '<mask id="nCheekMask' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="url(#nCheekFade' + id + ')"/><rect width="200" height="104" fill="#fff"/></mask>' +
        '<clipPath id="nEyeClip' + id + '"><circle r="14"/></clipPath>' +
        '<clipPath id="nHeadClip' + id + '"><path d="' + HEAD + '"/></clipPath>' +
      "</defs>" +
      '<ellipse data-p="shadow" cx="101.4" cy="176.6" rx="55.6" ry="8.3" fill="rgba(90,60,30,0.25)"/>' +
      '<g data-p="root" class="n-root">' +
        '<g data-p="tail"><path data-q="fill" fill="' + F + '"/>' +
          '<path data-q="shine" fill="none" ' + line(2, RIM) + '/>' +
          '<path data-q="line" fill="none" ' + OUT + "/></g>" +
        '<path d="' + BODY + '" fill="' + F + '" ' + OUT + "/>" +
        '<g clip-path="url(#nClip' + id + ')"><path d="' + BELLY + '" fill="#f8f8fb"/>' +
          '<path d="' + CHEST + '" fill="#e8d8d4" clip-path="url(#nBellyClip' + id + ')"/></g>' +
        '<path d="M60.6 127 Q56.2 138 56.4 150 Q57.6 138 62 128 Z M127.4 153.5 Q131 145 140.2 140.8 Q132.8 146.4 129 153.8 Z" fill="' + RIM + '"/>' +
        '<path d="' + HEAD + '" fill="' + F + '"/>' +
        '<path d="' + HEAD_RIM + '" fill="none" ' + line(2.4, RIM) + '/>' +
        '<g clip-path="url(#nHeadClip' + id + ')"><g data-p="face">' +
          '<path d="M100.2 51.5 L102.6 55.8 Q104 58.6 104.2 62.6 L106.1 59.6 Q107.5 62 107.8 66.5 L107.9 74 Q108.2 79 109.2 84 Q100 86.5 90.8 84 Q91.8 79 92.1 74 L92.2 66.5 Q92.5 62 93.9 59.6 L95.9 62.4 Q96.2 58.4 97.6 55.8 Z" fill="#f8f8fb"/>' +
          '<path d="' + MUZZLE + '" fill="#f8f8fb"/>' +
          '<path d="M50 106 Q62 110 68 111.2 Q75 113 80 115 Q90 118 100 118 Q110 118 120 115 Q125 113 132 111.2 Q138 110 150 106 L150 135 L50 135 Z" fill="#e7d8d3" clip-path="url(#nMuzzleClip' + id + ')"/>' +
          '<ellipse data-p="blushL" cx="64.5" cy="95" rx="11.5" ry="7.2" fill="url(#nBlush' + id + ')"/>' +
          '<ellipse data-p="blushR" cx="135.5" cy="95" rx="11.5" ry="7.2" fill="url(#nBlush' + id + ')"/>' +
          '<g data-p="eyeL">' + eyeVariants(1, id) + "</g>" +
          '<g data-p="eyeR">' + eyeVariants(-1, id) + "</g>" +
          '<g data-p="nose"><path d="M93.8 91.2 C93.4 89.2 95.6 88.8 97.4 88.9 Q99.2 89 100 89.4 Q100.8 89 102.6 88.9 C104.4 88.8 106.6 89.2 106.2 91.2 C105.7 93.4 102.4 95.8 100 96.4 C97.6 95.8 94.3 93.4 93.8 91.2 Z" fill="#f8848e" stroke="#7a1a22" stroke-width="1.1" stroke-linejoin="round"/>' +
            '<ellipse cx="96.6" cy="91" rx="1.2" ry="0.75" fill="#fff" opacity=".9"/></g>' +
          '<g data-p="mouth"><g transform="translate(0 -10)">' + mouths + "</g></g>" +
        "</g></g>" +
        '<path d="' + HEAD + '" fill="none" ' + OUT + ' mask="url(#nCheekMask' + id + ')"/>' +
        '<g data-p="whiskers"><path data-p="browL" d="' + whiskers(BROW_WHISKERS, -1, 0.45, 0.12) + '" fill="#f7f7f9"/>' +
          '<path data-p="browR" d="' + whiskers(BROW_WHISKERS, 1, 0.45, 0.12) + '" fill="#f7f7f9"/>' +
          '<path data-p="whiskL" d="' + whiskers(CHEEK_WHISKERS, -1, 0.5, 0.32) + '" fill="#f7f7f9"/>' +
          '<path data-p="whiskR" d="' + whiskers(CHEEK_WHISKERS, 1, 0.5, 0.32) + '" fill="#f7f7f9"/></g>' +
        '<g data-p="tears"><path data-p="trailL" d="M66 90 Q62 101 63 114" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path data-p="trailR" d="M134 90 Q138 101 137 114" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          tear("tearL") + tear("tearR") + "</g>" +
        ear("earL", -1) + ear("earR", 1) +
        foot("footL", 1) + foot("footR", -1) +
        arm("armL", 1) + arm("armR", -1) +
      "</g></svg>";
  }

  let uid = 0, speed = 1, paused = false, running = false, lastNow = 0;
  const live = [];
  let POINTER = null;
  window.addEventListener("pointermove", function (e) {
    POINTER = { x: e.clientX, y: e.clientY, t: performance.now() };
  }, { passive: true });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function n(v) { return Math.round(v * 100) / 100; }
  function quadratic(sx, sy, cx, cy, wx, wy) {
    return function (t) {
      const u = 1 - t;
      return [u * u * sx + 2 * u * t * cx + t * t * wx, u * u * sy + 2 * u * t * cy + t * t * wy,
        2 * u * (cx - sx) + 2 * t * (wx - cx), 2 * u * (cy - sy) + 2 * t * (wy - cy)];
    };
  }
  function cubic(a, b, c, d) {
    return function (t) {
      const u = 1 - t;
      const at = function (k) { return u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; };
      const slope = function (k) { return 3 * u * u * (b[k] - a[k]) + 6 * u * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]); };
      return [at(0), at(1), slope(0), slope(1)];
    };
  }
  function taperedPath(curve, startWidth, endWidth, steps, round) {
    const N = steps || 10, pts = [], back = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, point = curve(t);
      const px = point[0], py = point[1];
      let tx = point[2], ty = point[3];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const hw = startWidth + (endWidth - startWidth) * t;
      pts.push([px - ty * hw, py + tx * hw]);
      back.push([px + ty * hw, py - tx * hw]);
      if (round && i === N) {
        for (let k = 1; k < 6; k++) {
          const c = Math.cos(k * Math.PI / 6), s = Math.sin(k * Math.PI / 6);
          pts.push([px + hw * (-ty * c + tx * s), py + hw * (tx * c + ty * s)]);
        }
      }
    }
    for (let i = back.length - 1; i >= 0; i--) pts.push(back[i]);
    const M = pts.length;
    const mid = function (i) { const a = pts[i % M], b = pts[(i + 1) % M]; return n((a[0] + b[0]) / 2) + " " + n((a[1] + b[1]) / 2); };
    let d = "M" + mid(M - 1);
    for (let i = 0; i < M; i++) d += "Q" + n(pts[i][0]) + " " + n(pts[i][1]) + " " + mid(i);
    return d + "Z";
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function spring() { return { x: 0, v: 0 }; }
  function stepSpring(sp, target, k, c, dt) {
    const steps = Math.ceil(dt * 240), h = dt / steps;
    for (let i = 0; i < steps; i++) { sp.v += (k * (target - sp.x) - c * sp.v) * h; sp.x += sp.v * h; }
  }
  function resolve(c) { return typeof c === "string" ? CLIPS[c] : c; }
  const DEG = Math.PI / 180;
  function armGeometry(angle, bend, lag, side) {
    const r = EASE.io(clamp((Math.abs(angle) - 60) / 60, 0, 1));
    const sx = 100 + side * (36 + 10 * r), sy = 127 - 11 * r, L = 20.5 + 8.5 * r;
    const sg = angle >= 0 ? 1 : -1;
    const cA = (angle - sg * bend + lag) * DEG, wA = (angle + lag * 0.35) * DEG;
    return { r: r, sx: sx, sy: sy, cx: sx - Math.sin(cA) * L * 0.6, cy: sy + Math.cos(cA) * L * 0.6, wx: sx - Math.sin(wA) * L, wy: sy + Math.cos(wA) * L };
  }
  function pawAngle(g) { return Math.atan2(-(g.wx - g.cx), g.wy - g.cy) / DEG; }
  const PAW_TURN = pawAngle(armGeometry(REST.armL, REST.bendL, 0, -1));

  function frame(now) {
    const raw = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const dt = paused ? 0 : raw * speed;
    for (let i = live.length - 1; i >= 0; i--) {
      const h = live[i];
      if (!h.svg.isConnected) { live.splice(i, 1); continue; }
      h.update(dt);
    }
    if (live.length) requestAnimationFrame(frame);
    else running = false;
  }
  function ensureRunning() {
    if (running) return;
    running = true;
    lastNow = performance.now();
    requestAnimationFrame(frame);
  }

  function create(stage, opts) {
    opts = opts || {};
    const id = ++uid;
    stage.classList.add("nacho-stage");
    stage.innerHTML = rigSVG(id) + '<div class="nacho-fx"></div>';
    const svg = stage.querySelector("svg"), fx = stage.querySelector(".nacho-fx");
    const P = {};
    svg.querySelectorAll("[data-p]").forEach(function (el) { P[el.getAttribute("data-p")] = el; });
    function q(root, name) { return root.querySelector('[data-q="' + name + '"]'); }
    function variants(g) {
      const m = {};
      g.querySelectorAll("[data-v]").forEach(function (v) { m[v.getAttribute("data-v")] = v; v.style.display = "none"; });
      return { m: m, cur: null };
    }
    const V = { eyeL: variants(P.eyeL), eyeR: variants(P.eyeR), mouth: variants(P.mouth) };
    const SOB = [V.eyeL.m.sob, V.eyeR.m.sob].map(function (g) { return { pool: q(g, "pool"), shine: q(g, "shine"), wet: q(g, "wet") }; });
    const STARS = [q(V.eyeL.m.star, "star"), q(V.eyeR.m.star, "star")];
    const TAIL = { fill: q(P.tail, "fill"), line: q(P.tail, "line"), shine: q(P.tail, "shine") };
    const EARS = [P.earL, P.earR].map(function (g, i) {
      return { flap: q(g, "flap"), crease: q(g, "crease"), tipPink: q(g, "tipPink"), tipRim: q(g, "tipRim"), half: earHalves(i ? 1 : -1), fold: -1 };
    });
    const ARMS = [P.armL, P.armR].map(function (g) {
      return { fill: q(g, "fill"), line: q(g, "line"), grad: q(g, "grad"), paw: q(g, "paw") };
    });
    function showV(vv, name) {
      if (vv.cur === name) return;
      if (vv.cur) vv.m[vv.cur].style.display = "none";
      const el = vv.m[name];
      if (el) el.style.display = "";
      vv.cur = name;
    }

    const h = {
      svg: svg, stage: stage,
      cur: null, curLoop: false, loop: null, onEnd: null, t: 0, clock: REDUCED ? 0 : Math.random() * 10,
      pose: {}, from: null, blend: 1, drawn: false,
      prev: null,
      sp: {
        flop: spring(), swing: spring(), cheek: spring(), whisk: spring(), perk: spring(),
        armL: spring(), armR: spring()
      },
      blinkAt: 1 + Math.random() * 2, blinkT: -1, dbl: false,
      twitchAt: 3 + Math.random() * 3, twitchT: -1,
      sniffAt: 1 + Math.random() * 2, sniffT: -1, sniffN: 3,
      talking: false, viseme: "o", visemeAt: 0,
      follow: false, look: { x: 0, y: 0, fx: 0, fy: 0 }, rect: null, rectAt: 0,
      particles: [], twinkles: []
    };

    function switchTo(c, loop) {
      if (h.cur && h.drawn) { h.from = Object.assign({}, h.pose); h.blend = 0; }
      h.cur = c; h.curLoop = loop; h.t = 0;
    }
    function startLoop() {
      if (!h.loop) return;
      switchTo(resolve(Array.isArray(h.loop) ? pick(h.loop) : h.loop), true);
    }
    h.play = function (name, then) { switchTo(resolve(name), false); h.onEnd = then || null; };
    h.setLoop = function (l) { h.loop = l; if (!h.cur || h.curLoop) startLoop(); };
    h.destroy = function () { stage.innerHTML = ""; };

    function fire(name) {
      if (name === "confetti") confetti();
    }

    function confetti() {
      if (REDUCED) return;
      const w = stage.clientWidth || 160, hh = stage.clientHeight || 160;
      for (let i = 0; i < 42; i++) {
        const el = document.createElement("i");
        el.className = "nacho-confetti" + (i % 3 === 0 ? " nacho-confetti--round" : "");
        el.style.background = CONFETTI[i % CONFETTI.length];
        fx.appendChild(el);
        h.particles.push({
          el: el, x: w * (0.5 + (Math.random() - 0.5) * 0.3), y: hh * 0.8,
          vx: (Math.random() - 0.5) * 460, vy: -(320 + Math.random() * 420),
          r: Math.random() * 360, vr: (Math.random() - 0.5) * 900,
          f: Math.random() * 6, vf: 6 + Math.random() * 9,
          life: 0, max: 1.7 + Math.random() * 0.9
        });
      }
    }

    h.addTwinkles = function (count) {
      const spots = [[-0.55, -0.32], [0.56, -0.2], [-0.47, 0.22], [0.5, 0.3], [-0.18, -0.58], [0.22, -0.52]];
      for (let i = 0; i < count; i++) {
        const el = document.createElement("i");
        el.className = "nacho-twinkle";
        el.textContent = "✦";
        fx.appendChild(el);
        h.twinkles.push({ el: el, dx: spots[i][0], dy: spots[i][1], ph: i * 0.9 });
      }
    };

    function updateFx(dt) {
      for (let i = h.particles.length - 1; i >= 0; i--) {
        const p = h.particles[i];
        p.life += dt;
        if (p.life >= p.max) { p.el.remove(); h.particles.splice(i, 1); continue; }
        p.vy += 900 * dt;
        p.vx *= Math.exp(-1.5 * dt);
        p.vy *= Math.exp(-2.2 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.r += p.vr * dt; p.f += p.vf * dt;
        const o = p.life > p.max - 0.4 ? (p.max - p.life) / 0.4 : 1;
        p.el.style.transform = "translate(" + n(p.x) + "px," + n(p.y) + "px) rotate(" + n(p.r) + "deg) scaleX(" + n(Math.cos(p.f)) + ")";
        p.el.style.opacity = n(o);
      }
      if (h.twinkles.length) {
        const w = stage.clientWidth || 160, hh = stage.clientHeight || 160;
        h.twinkles.forEach(function (s) {
          const ph = h.clock * Math.PI * 2 / 1.6 + s.ph;
          const k = Math.max(0, Math.sin(ph));
          s.el.style.transform = "translate(" + n(w * (0.5 + s.dx)) + "px," + n(hh * (0.45 + s.dy)) + "px) scale(" + n(k) + ") rotate(" + n(ph * 30) + "deg)";
          s.el.style.opacity = n(k);
        });
      }
    }

    const STILL_FX = { blink: 1, flop: 0, swing: 0, cheek: 0, twitch: 0, whisk: 0, sniff: 0, perk: 0, lagL: 0, lagR: 0, quiver: 0, star: 0 };

    h.update = function (dt) {
      if (!h.cur) return;
      if (dt === 0 && h.drawn) return;
      const s = h.pose;

      if (REDUCED) {
        if (!h.curLoop) {
          const cb = h.onEnd; h.onEnd = null;
          if (h.loop) startLoop();
          if (cb) cb();
        }
        if (h.drawn && h.staticOf === h.cur) return;
        sample(h.cur, h.cur.still || 0, s);
        h.from = null;
        draw(s, STILL_FX);
        h.staticOf = h.cur;
        return;
      }

      h.clock += dt;
      const c = h.cur, t0 = h.t;
      h.t += dt;
      c.events.forEach(function (e) { if (e[0] > t0 && e[0] <= h.t) fire(e[1]); });
      if (h.t >= c.dur) {
        if (h.curLoop) {
          if (Array.isArray(h.loop)) startLoop(); else h.t -= c.dur;
        } else {
          const cb = h.onEnd; h.onEnd = null;
          if (h.loop) startLoop(); else h.t = c.dur;
          if (cb) cb();
        }
      }
      sample(h.cur, Math.min(h.t, h.cur.dur), s);
      const M = h.cur.micro || {};
      const T = h.clock;

      if (h.from && h.blend < 1) {
        h.blend = Math.min(1, h.blend + dt / 0.25);
        const k = EASE.io(h.blend);
        if (Math.abs(h.from.rot - s.rot) > 180) h.from.rot += h.from.rot > s.rot ? -360 : 360;
        for (const p in REST) if (!DISCRETE[p]) s[p] = h.from[p] + (s[p] - h.from[p]) * k;
      }

      if (h.talking) {
        h.visemeAt -= dt;
        if (h.visemeAt <= 0) { h.viseme = pick(TALK); h.visemeAt = 0.07 + Math.random() * 0.08; }
        s.mouth = h.viseme;
      }

      let pointerActive = false;
      if (h.follow && POINTER && s.attend > 0) {
        if (!h.rect || h.clock - h.rectAt > 0.4) { h.rect = svg.getBoundingClientRect(); h.rectAt = h.clock; }
        const r = h.rect;
        const dx = clamp((POINTER.x - (r.left + r.width / 2)) / 260, -1, 1);
        const dy = clamp((POINTER.y - (r.top + r.height * 0.45 + s.y * r.height / 200)) / 260, -1, 1);
        const k = 1 - Math.exp(-dt * 8);
        h.look.x += (dx * 3.5 - h.look.x) * k; h.look.y += (dy * 2.5 - h.look.y) * k;
        h.look.fx += (dx * 3 - h.look.fx) * k; h.look.fy += (dy * 2 - h.look.fy) * k;
        s.lookX += (h.look.x - s.lookX) * s.attend; s.lookY += (h.look.y - s.lookY) * s.attend;
        s.faceX += (h.look.fx - s.faceX) * s.attend; s.faceY += (h.look.fy - s.faceY) * s.attend;
        pointerActive = performance.now() - POINTER.t < 700;
      }

      const br = Math.sin(T * Math.PI * 2 / (M.quiver ? 1.9 : 2.6)) * 0.012;
      s.sy *= 1 + br; s.sx *= 1 - br * 0.6;

      const shiver = (M.shiver || 0) + s.shiver;
      if (shiver > 0) {
        s.x += Math.sin(T * Math.PI * 2 * 13) * 0.7 * shiver;
        s.rot += Math.sin(T * Math.PI * 2 * 9.5 + 1) * 0.5 * shiver;
      }

      if (M.blushPulse) s.blush *= 1 - M.blushPulse * (0.5 + 0.5 * Math.sin(T * Math.PI * 2 * 0.8));

      let blink = 1;
      h.blinkAt -= dt;
      if (h.blinkAt <= 0 && h.blinkT < 0) { h.blinkT = 0; h.blinkAt = 2.2 + Math.random() * 3.5; h.dbl = Math.random() < 0.2; }
      if (h.blinkT >= 0) {
        h.blinkT += dt;
        const p = h.blinkT / (M.quiver ? 0.22 : 0.16);
        if (p >= 1) { h.blinkT = -1; if (h.dbl) { h.dbl = false; h.blinkAt = 0.1; } }
        else blink = 1 - Math.sin(Math.PI * p) * 0.92;
      }

      let twitch = 0;
      h.twitchAt -= dt;
      if (h.twitchAt <= 0 && h.twitchT < 0) { h.twitchT = 0; h.twitchAt = 3 + Math.random() * 4; }
      if (h.twitchT >= 0) {
        h.twitchT += dt;
        const p = h.twitchT / 0.4;
        if (p >= 1) h.twitchT = -1; else twitch = Math.sin(p * Math.PI * 3) * (1 - p) * 14;
      }

      let sniff = 0;
      h.sniffAt -= dt;
      if (M.sniff && h.sniffAt <= 0 && h.sniffT < 0) {
        h.sniffT = 0; h.sniffN = 3 + Math.floor(Math.random() * 3);
        h.sniffAt = (0.6 + Math.random() * 0.8) / M.sniff;
      }
      if (h.sniffT >= 0) {
        h.sniffT += dt;
        if (h.sniffT >= h.sniffN / 9) h.sniffT = -1;
        else sniff = Math.max(0, Math.sin(h.sniffT * 9 * Math.PI * 2));
      }

      if (h.prev && dt > 0) {
        const vy = (s.y - h.prev.y) / dt;
        let dr = s.rot - h.prev.rot;
        dr = ((dr + 540) % 360) - 180;
        const vr = dr / dt;
        const puff = M.cheekPuff ? Math.pow(Math.max(0, Math.sin(T * Math.PI * 2 / 3.2)), 8) * 0.16 : 0;
        stepSpring(h.sp.flop, clamp(-vy * 0.06, -30, 30) + (1 - s.sy) * 70, 170, 9, dt);
        stepSpring(h.sp.swing, clamp(-vr * 0.03, -25, 25), 150, 8, dt);
        stepSpring(h.sp.cheek, clamp((1 - s.sy) * 1.1, -0.15, 0.25) + puff, 300, 12, dt);
        stepSpring(h.sp.whisk, clamp(-vy * 0.05, -16, 16) + sniff * 5, 260, 9, dt);
        stepSpring(h.sp.perk, M.perk && pointerActive ? -9 : 0, 120, 12, dt);
        stepSpring(h.sp.armL, clamp(-(s.armL - h.prev.armL) / dt * 0.07, -40, 40), 140, 9, dt);
        stepSpring(h.sp.armR, clamp(-(s.armR - h.prev.armR) / dt * 0.07, -40, 40), 140, 9, dt);
      }
      h.prev = { y: s.y, rot: s.rot, armL: s.armL, armR: s.armR };

      updateFx(dt);
      draw(s, {
        blink: blink, flop: h.sp.flop.x, swing: h.sp.swing.x, cheek: h.sp.cheek.x,
        twitch: twitch, whisk: h.sp.whisk.x, sniff: sniff, perk: h.sp.perk.x,
        lagL: h.sp.armL.x, lagR: h.sp.armR.x, quiver: M.quiver || 0, star: M.starSpin || 0
      });
    };

    const TAIL_BASE = [138, 161], TAIL_OUT = [55.3, -9], TAIL_UP = [10.6, -51.5], TAIL_TIP = [40.4, -56];
    function drawTail(angle) {
      const a = angle * DEG, cos = Math.cos(a), sin = Math.sin(a);
      const turn = function (v) { return [TAIL_BASE[0] + v[0] * cos + v[1] * sin, TAIL_BASE[1] - v[0] * sin + v[1] * cos]; };
      const out = turn(TAIL_OUT), up = turn(TAIL_UP), tip = turn(TAIL_TIP);
      const curve = cubic(TAIL_BASE, out, up, tip);
      const d = taperedPath(curve, 6.8, 7.4, 18, true);
      TAIL.fill.setAttribute("d", d);
      TAIL.line.setAttribute("d", d);
      let shine = "";
      for (let i = 0; i <= 14; i++) {
        const t = 0.3 + 0.68 * i / 14, c = curve(t), l = Math.hypot(c[2], c[3]) || 1, w = 6.8 + 0.6 * t - 1.6;
        shine += (i ? "L" : "M") + n(c[0] + c[3] / l * w) + " " + n(c[1] - c[2] / l * w);
      }
      TAIL.shine.setAttribute("d", shine);
    }

    function drawEar(E, fold) {
      fold = n(fold);
      if (fold === E.fold) return;
      E.fold = fold;
      const k = Math.cos(Math.PI * fold), nx = E.half.n[0], ny = E.half.n[1], ax = E.half.a[0], ay = E.half.a[1];
      const a = 1 + (k - 1) * nx * nx, b = (k - 1) * nx * ny, d = 1 + (k - 1) * ny * ny;
      E.flap.setAttribute("transform", "matrix(" + [n(a), n(b), n(b), n(d), n(ax - a * ax - b * ay), n(ay - b * ax - d * ay)].join(" ") + ")");
      const back = k < 0 ? "none" : "";
      E.tipPink.style.display = back; E.tipRim.style.display = back;
      E.crease.style.display = fold > 0 ? "" : "none";
    }

    function drawArm(A, angle, bend, lag, side) {
      const g = armGeometry(angle, bend, lag, side);
      const d = taperedPath(quadratic(g.sx, g.sy, g.cx, g.cy, g.wx, g.wy), 8.5 - 0.9 * g.r, 6.6 - 0.8 * g.r);
      A.fill.setAttribute("d", d);
      A.line.setAttribute("d", d);
      A.grad.setAttribute("cx", n(g.sx)); A.grad.setAttribute("cy", n(g.sy));
      A.paw.setAttribute("transform", "translate(" + n(g.wx) + " " + n(g.wy) + ") rotate(" + n(pawAngle(g) + lag * 0.8) + ")");
    }

    function drawTear(el, p, x0, dir) {
      if (p >= 0 && p <= 1) {
        el.style.display = "";
        el.setAttribute("transform", "translate(" + n(x0 - dir * p * 4) + " " + n(90 + p * 24) + ") scale(" + n(Math.min(1, 0.3 + p * 5)) + ")");
        el.setAttribute("opacity", n(p > 0.8 ? (1 - p) / 0.2 : 1));
      } else {
        el.style.display = "none";
      }
    }

    function draw(s, f) {
      const T = h.clock;
      const puff = 1 + f.cheek * 0.35;
      P.root.setAttribute("transform",
        "translate(" + n(s.x) + " " + n(s.y) + ") rotate(" + n(s.rot) + " 100 110) translate(100 176) scale(" + n(s.sx * puff) + " " + n(s.sy / Math.sqrt(puff)) + ") translate(-100 -176)");
      const air = Math.max(0, -s.y), sh = Math.max(0.35, 1 - air / 140);
      P.shadow.setAttribute("transform", "translate(" + n(101.4 + s.x) + " 176.6) scale(" + n(sh * s.sx) + " " + n(sh) + ") translate(-101.4 -176.6)");
      P.shadow.setAttribute("opacity", s.y > 4 ? 0 : n(0.4 + sh * 0.6));
      drawTail(s.tail + Math.sin(T * Math.PI * 2 / 2.4) * 7 - f.swing * 0.6 + f.flop * 0.15);

      const foldL = clamp((s.earL - 8) / 26, 0, 1) * 0.88, foldR = clamp((s.earR - 8) / 26, 0, 1) * 0.88;
      const droopL = Math.min(s.earL, 8 + foldL * 10), droopR = Math.min(s.earR, 8 + foldR * 10);
      drawEar(EARS[0], foldL);
      drawEar(EARS[1], foldR);
      P.earL.setAttribute("transform", "rotate(" + n(-(droopL + f.flop + f.perk) + f.swing) + " 76 42)");
      P.earR.setAttribute("transform", "rotate(" + n(droopR + f.flop + f.perk + f.swing + f.twitch) + " 124 42)");

      const faceAt = "translate(" + n(s.faceX) + " " + n(s.faceY - 2) + ")";
      P.face.setAttribute("transform", faceAt);
      P.whiskers.setAttribute("transform", faceAt);
      P.tears.setAttribute("transform", faceAt);
      P.blushL.setAttribute("opacity", n(clamp(s.blush, 0, 1))); P.blushR.setAttribute("opacity", n(clamp(s.blush, 0, 1)));

      const canBlink = s.eyes === "open" || s.eyes === "wide" || s.eyes === "sob" || s.eyes === "star";
      const b = canBlink ? f.blink : 1;
      showV(V.eyeL, s.eyes); showV(V.eyeR, s.eyes);
      const qs = s.eyes === "sob" ? 1 + Math.sin(T * 17) * 0.018 * f.quiver : 1;
      P.eyeL.setAttribute("transform", "translate(" + n(77 + s.lookX) + " " + n(78 + s.lookY) + ") scale(" + n(qs) + " " + n(b * qs) + ")");
      P.eyeR.setAttribute("transform", "translate(" + n(123 + s.lookX) + " " + n(78 + s.lookY) + ") scale(" + n(qs) + " " + n(b * qs) + ")");
      if (s.eyes === "sob") {
        const jx = (Math.sin(T * 55) * 0.5 + Math.sin(T * 31) * 0.35) * f.quiver;
        const jy = (Math.sin(T * 43 + 1) * 0.45) * f.quiver;
        const wob = Math.sin(T * 7) * 0.6;
        SOB.forEach(function (e, i) {
          e.shine.setAttribute("transform", "translate(" + n(jx * (i ? -1 : 1)) + " " + n(jy) + ")");
          e.pool.setAttribute("transform", "translate(" + n(Math.sin(T * 5 + i) * 0.8) + " " + n((1 - s.well) * 6.5 + wob) + ") scale(1 " + n(1 + Math.sin(T * 9 + i) * 0.08) + ")");
          e.wet.setAttribute("opacity", n(0.4 + s.well * 0.6));
        });
      }
      if (s.eyes === "star") {
        const sp = f.star ? "rotate(" + n(Math.sin(T * 2.2) * 18) + ") scale(" + n(1 + Math.sin(T * 6) * 0.1) + ")" : "";
        STARS[0].setAttribute("transform", sp); STARS[1].setAttribute("transform", sp);
      }

      const bq = f.quiver ? Math.sin(T * 38) * 0.35 * f.quiver * (1 + s.shiver) : 0;
      const browX = s.lookX * 0.3 * s.brow, browY = s.browY * s.brow, browTilt = s.browTilt * s.brow * 0.5;
      P.browL.setAttribute("transform", "translate(" + n(browX) + " " + n(browY + bq) + ") rotate(" + n(-browTilt) + " 81 63)");
      P.browR.setAttribute("transform", "translate(" + n(browX) + " " + n(browY - bq) + ") rotate(" + n(browTilt) + " 119 63)");

      P.nose.setAttribute("transform", "translate(100 " + n(92.6 - f.sniff * 1.3) + ") scale(" + n(1 + f.sniff * 0.12) + ") translate(-100 -92.6)");
      P.whiskL.setAttribute("transform", "rotate(" + n(f.whisk) + " 80 95)");
      P.whiskR.setAttribute("transform", "rotate(" + n(-f.whisk) + " 120 95)");

      showV(V.mouth, s.mouth);
      P.mouth.setAttribute("transform", f.quiver ? "translate(" + n(Math.sin(T * 47) * 0.45 * f.quiver) + " 0)" : "");

      drawTear(P.tearL, s.tear, 66, 1);
      drawTear(P.tearR, s.tear2, 134, -1);
      P.trailL.setAttribute("opacity", n(clamp(s.trailL, 0, 1) * 0.7));
      P.trailR.setAttribute("opacity", n(clamp(s.trailR, 0, 1) * 0.7));

      P.footL.setAttribute("transform", "translate(74.5 " + n(172 - s.footL) + ") rotate(" + n(-s.footL * 3) + ")");
      P.footR.setAttribute("transform", "translate(125.5 " + n(172 - s.footR) + ") rotate(" + n(s.footR * 3) + ")");
      drawArm(ARMS[0], s.armL, s.bendL, f.lagL, -1);
      drawArm(ARMS[1], s.armR, s.bendR, f.lagR, 1);
      h.drawn = true;
    }

    if (opts.mood) {
      h.loop = opts.mood;
      h.play("intro_" + opts.mood);
      if (opts.mood === "great") h.addTwinkles(4);
      if (opts.mood === "perfect") h.addTwinkles(6);
    } else if (opts.clip) {
      const c = CLIPS[opts.clip];
      h.setLoop(opts.hold ? Object.assign({}, c, { dur: c.dur + opts.hold }) : c);
    }
    live.push(h);
    ensureRunning();
    h.update(0.0001);
    return h;
  }

  const DEFAULTS = {
    labels: { sad: "Weiter üben!", ok: "Schon gut!", great: "Super gemacht!", perfect: "Perfekt!!!" },
    thresholds: { great: 0.8, ok: 0.5 },
    texts: {
      tipTitle: "Tipp",
      greetingTitle: "Hallo!",
      more: "Noch ein Tipp",
      close: "Tipp schließen",
      open: "Tipp von Nacho"
    },
    storageKey: "nacho-greeted"
  };
  function opt(group, local) { return Object.assign({}, DEFAULTS[group], local || {}); }

  function moodFor(pts, total, thresholds) {
    const th = opt("thresholds", thresholds);
    if (total > 0 && pts >= total) return "perfect";
    const r = total > 0 ? pts / total : 0;
    if (r >= th.great - 1e-9) return "great";
    if (r >= th.ok - 1e-9) return "ok";
    return "sad";
  }

  function show(container, pts, total, opts) {
    opts = opts || {};
    const mood = moodFor(pts, total, opts.thresholds);
    container.innerHTML = '<div class="nacho-wrap nacho--' + mood + '"><div class="nacho-stage"></div>' +
      '<p class="nacho-label"></p></div>';
    container.querySelector(".nacho-label").textContent = opt("labels", opts.labels)[mood];
    return create(container.querySelector(".nacho-stage"), { mood: mood });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function tips(opts) {
    opts = opts || {};
    const T = opt("texts", opts.texts);
    const storageKey = opts.storageKey || DEFAULTS.storageKey;
    const list = (opts.tips || []).slice();
    const el = document.createElement("div");
    el.className = "nacho-tip" + (opts.container ? " nacho-tip--inline" : "");
    el.innerHTML =
      '<div class="nacho-tip__bubble">' +
        '<button type="button" class="nacho-tip__close">&times;</button>' +
        '<p class="nacho-tip__title"></p>' +
        '<p class="nacho-tip__text"><span class="nacho-tip__ghost" aria-hidden="true"></span><span class="nacho-tip__typed" aria-hidden="true"></span></p>' +
        '<span class="nacho-sr" role="status" aria-live="polite"></span>' +
        (list.length > 1 ? '<button type="button" class="nacho-tip__more"></button>' : "") +
      "</div>" +
      '<button type="button" class="nacho-tip__figure"></button>';
    (opts.container || document.body).appendChild(el);

    const q = function (sel) { return el.querySelector(sel); };
    const titleEl = q(".nacho-tip__title"), ghost = q(".nacho-tip__ghost"), typed = q(".nacho-tip__typed"), sr = q(".nacho-sr");
    const closeBtn = q(".nacho-tip__close"), figureButton = q(".nacho-tip__figure"), more = q(".nacho-tip__more");
    closeBtn.setAttribute("aria-label", T.close);
    figureButton.setAttribute("aria-label", T.open);
    if (more) more.textContent = T.more;

    const h = create(figureButton, {});
    h.follow = true;
    h.setLoop("tipHidden");

    let state = "hidden", timer = null, startTimer = null, order = [], pos = 0;

    function nextText() {
      if (pos >= order.length) { order = shuffle(list); pos = 0; }
      return order[pos++];
    }

    function say(text, title) {
      state = "open";
      clearTimeout(timer);
      title = title || T.tipTitle;
      el.classList.add("is-open");
      titleEl.textContent = title;
      ghost.textContent = text;
      sr.textContent = title + ": " + text;
      typed.textContent = "";
      if (REDUCED) { typed.textContent = text; h.setLoop(IDLE); return; }
      el.classList.add("is-typing");
      h.setLoop("tipTalk");
      let i = 0;
      (function tick() {
        i++;
        typed.textContent = text.slice(0, i);
        if (i >= text.length) {
          el.classList.remove("is-typing");
          h.talking = false;
          h.setLoop(IDLE);
          return;
        }
        const ch = text[i - 1];
        const pause = /[.!?:]/.test(ch) ? 260 : ch === "," ? 140 : 0;
        h.talking = pause === 0;
        timer = setTimeout(tick, pause || 30);
      })();
    }

    function stopTalking() {
      clearTimeout(timer);
      h.talking = false;
      el.classList.remove("is-typing");
    }

    function tell(text, title) {
      if (state === "busy") return;
      text = text || nextText();
      if (!text) return;
      const from = state;
      state = "busy";
      if (from === "open") {
        stopTalking();
        h.play("tipHop", function () { say(text, title); });
      } else {
        h.play(from === "peek" ? "tipPopUp" : "tipEnter", function () { say(text, title); });
      }
      h.setLoop(IDLE);
    }

    function close() {
      if (state !== "open") return;
      stopTalking();
      el.classList.remove("is-open");
      state = "busy";
      h.play("tipBye", function () { state = "peek"; });
      h.setLoop("tipPeek");
    }

    function destroy() {
      clearTimeout(timer);
      clearTimeout(startTimer);
      el.remove();
    }

    figureButton.addEventListener("click", function () { tell(); });
    if (more) more.addEventListener("click", function () { tell(); });
    closeBtn.addEventListener("click", close);

    let greeted = opts.remember === false ? null : "1";
    if (opts.remember !== false) {
      try { greeted = sessionStorage.getItem(storageKey); } catch (e) { greeted = "1"; }
    }
    startTimer = setTimeout(function () {
      if (opts.greeting && !greeted) {
        try { if (opts.remember !== false) sessionStorage.setItem(storageKey, "1"); } catch (e) { /* egal */ }
        tell(opts.greeting, T.greetingTitle);
      } else {
        state = "busy";
        h.play("tipPeekIn", function () { state = "peek"; });
        h.setLoop("tipPeek");
      }
    }, opts.delay == null ? 1500 : opts.delay);

    return { el: el, figure: h, tell: tell, close: close, destroy: destroy };
  }

  window.Nacho = {
    version: "1.0.0",
    defaults: DEFAULTS,
    moods: ["sad", "ok", "great", "perfect"],
    clips: Object.keys(CLIPS),
    moodFor: moodFor,
    show: show,
    create: create,
    tips: tips,
    setSpeed: function (r) { speed = r; },
    setPaused: function (b) { paused = !!b; }
  };
})();
