(function () {
  "use strict";

  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const LINE = "#22120e";
  const OUT = 'stroke="' + LINE + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const SOFT = 'stroke="#b8bcc6" stroke-width="1.2"';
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
    armL: -45, armR: 45, bendL: 22, bendR: 22,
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
               faceY: 3, lookY: 1.5, armL: -62, armR: 62, well: 0.3 },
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
      [4.1,  { armR: 62, bendR: 22 }],
      [4.35, { armR: 150, bendR: 45, rot: 0 }, "out"],
      [4.5, { armR: 143 }], [4.65, { armR: 155 }], [4.8, { armR: 143 }], [4.95, { armR: 155 }],
      [5.15, { armR: 62, bendR: 22, eyes: "sob", lookY: 1.5, browTilt: 20, well: 0.6 }],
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
      [3.0,  { rot: 0, faceX: 0, lookX: 0, armR: 55, eyes: "open", mouth: "w" }],
      [3.35, { rot: 10, armR: -145, eyes: "happy", mouth: "smile" }, "back"],
      [3.5, { armR: -112 }], [3.65, { armR: -145 }], [3.8, { armR: -112 }], [3.95, { armR: -145 }],
      [4.25, { rot: 0, armR: 55, eyes: "open", mouth: "w" }],
      [4.45, { footL: 0, sy: 1 }],
      [4.6, { footL: 6, sy: 1.02 }, "out"], [4.72, { footL: 0, sy: 0.98 }, "in"],
      [4.85, { footL: 6, sy: 1.02 }, "out"], [4.97, { footL: 0, sy: 0.98 }, "in"],
      [5.15, { sy: 1 }]
    ], { still: 3.6, micro: MICRO.ok }),

    great: clip(4.4, BASE.great, [
      [0.0,  { y: 0, sx: 1, sy: 1, armL: -55, armR: 55 }],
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
      [1.98, { sx: 1, sy: 1, armL: -55, armR: 55, eyes: "open" }, "back"],
      [2.15, { rot: 0, armL: -55, armR: 55, eyes: "happy", mouth: "big" }],
      [2.27, { rot: 8, armL: 110, armR: -80 }], [2.39, { rot: -8, armL: 80, armR: -110 }],
      [2.51, { rot: 8, armL: 110, armR: -80 }], [2.63, { rot: -8, armL: 80, armR: -110 }],
      [2.75, { rot: 8, armL: 110, armR: -80 }], [2.87, { rot: -8, armL: 80, armR: -110 }],
      [2.99, { rot: 6, armL: 110, armR: -80 }],
      [3.25, { rot: 0, armL: -55, armR: 55, faceX: 0, eyes: "open", mouth: "smile" }],
      [3.45, { armR: -150, faceX: 2 }, "back"], [3.6, { armR: -115 }], [3.75, { armR: -150 }], [3.9, { armR: -115 }],
      [4.15, { armR: 55, faceX: 0 }]
    ], { still: 2.27, micro: MICRO.great }),

    perfect: clip(5.0, BASE.perfect, [
      [0.0,  { y: 0, sx: 1, sy: 1, rot: 0, armL: -55, armR: 55 }],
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
      [4.8,  { armL: -55, armR: 55, sy: 1, eyes: "star", mouth: "big" }],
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
      [0.82, { sx: 1, sy: 1, armL: -55, rot: 0 }, "back"],
      [0.82, { armR: -150, eyes: "happy", mouth: "smile" }],
      [0.97, { armR: -112 }], [1.0, { rot: 6 }], [1.12, { armR: -148 }],
      [1.27, { armR: -112 }], [1.42, { armR: -148 }], [1.5, { rot: 6 }],
      [1.7,  { armR: 55, rot: 0, eyes: "open" }]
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
      [0.3,  { attend: 0, armR: 55, bendR: 22, rot: 0, faceX: 0, earR: 0 }],
      [0.7,  { armR: 150, bendR: 50, rot: -7, faceX: 2, earR: -8, eyes: "closed" }, "back"],
      [0.85, { armR: 140 }], [1.0, { armR: 154 }], [1.15, { armR: 140 }], [1.3, { armR: 154 }],
      [1.45, { armR: 140 }], [1.6, { armR: 154 }], [1.75, { armR: 146, bendR: 50, rot: -7, faceX: 2, earR: -8 }],
      [2.1,  { armR: 55, bendR: 22, rot: 0, faceX: 0, earR: 0, eyes: "open" }],
      [2.4,  { attend: 1 }]
    ]),
    idleYawn: clip(3.8, BASE.tip, [
      [0.3, { attend: 0, sy: 1, sx: 1, armL: -55, armR: 55, rot: 0, bendL: 22, bendR: 22 }],
      [0.8, { sy: 1.08, sx: 0.95, armL: 150, armR: -150, bendL: 8, bendR: 8, eyes: "closed", mouth: "yawn" }],
      [1.8, { sy: 1.1, sx: 0.94, armL: 160, armR: -160, rot: 0 }],
      [2.0, { rot: 3 }], [2.1, { rot: -3 }], [2.2, { rot: 2 }], [2.3, { rot: 0 }],
      [2.6, { sy: 0.95, sx: 1.04, armL: -55, armR: 55, bendL: 22, bendR: 22, mouth: "w" }],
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
      [0.75, { armR: 55, eyes: "open", mouth: "w" }],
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
  const HEAD_LEFT = [[98, 32.2], [90, 32.8], [82, 35], [72, 41], [60, 49], [52.5, 58], [51.6, 66], [48.8, 72.8], [45.2, 76], [41.6, 77.6],
    [42.8, 80.2], [45.8, 82.6], [43.2, 85.2], [42, 89], [43.6, 95], [46.4, 99.6], [50, 103.2], [54, 106.6], [59, 110], [66, 113], [80, 114.6], [98, 115]];
  const EAR_LEFT = [[48.8, 62], [48.6, 53.6], [48.8, 35.6], [51.2, 23.4], [53.6, 18.6], [56.4, 17], [61, 17.8], [70.4, 23.2], [78, 28.8], [84.4, 34.6]];
  const EAR_PINK_LEFT = [[57, 22.4], [61.6, 24.6], [66.4, 28.6], [74, 38.6], [68.6, 38.2], [63.4, 40.4], [67.4, 43.8], [62.6, 45.4], [59.8, 48], [63.8, 49.4], [55.6, 58.4], [52.4, 47.2], [52.4, 35], [54.6, 25.6]];
  const MUZZLE_LEFT = [[98, 80], [92.5, 81], [90.5, 85.5], [88.5, 88], [84.5, 90], [80.5, 92.2], [76, 94.4], [72.6, 96.6], [69, 99.2], [64.6, 101.4], [61.4, 104], [60.2, 108], [59.8, 111.5], [63, 115], [80, 118], [98, 118]];
  const HEAD = smoothClosed(symmetric(HEAD_LEFT));
  const MUZZLE = smoothClosed(symmetric(MUZZLE_LEFT));
  const BODY = "M100 104 C120 104 135 112 139 128 C144 144 147 159 139 168 C130 175 70 175 61 168 C53 159 56 144 61 128 C65 112 80 104 100 104 Z";
  const BIB = "M100 108 C109 108 115 114 117 124 C121 138 123 153 120 164 C116 172 84 172 80 164 C77 153 79 138 83 124 C85 114 91 108 100 108 Z";
  function FL(from, to, n, amp, dir) { return { from: from, to: to, n: n, amp: amp, dir: dir }; }
  function HR(from, to, n, len, dir) { return { from: from, to: to, n: n, len: len, dir: dir }; }
  const FUR_BODY  = [FL(0.12, 0.22, 4, 5, 1), FL(0.78, 0.88, 4, 5, -1)];
  const FUR_CHEST = [FL(0.08, 0.3, 6, 4, 1), FL(0.7, 0.92, 6, 4, -1)];
  const HAIR_BODY = [HR(0.18, 0.3, 3, 6, 1), HR(0.7, 0.82, 3, 6, -1)];
  const HAIR_STYLE = 'fill="none" stroke="#7b8394" stroke-width="1.1" stroke-linecap="round" opacity=".55"';

  function rnd(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function f1(v) { return Math.round(v * 10) / 10; }
  function ellPath(cx, cy, rx, ry) {
    return "M" + cx + " " + (cy + ry) + " A" + rx + " " + ry + " 0 0 1 " + cx + " " + (cy - ry) + " A" + rx + " " + ry + " 0 0 1 " + cx + " " + (cy + ry) + " Z";
  }

  let SHAPES = null;
  function shapes() {
    if (SHAPES) return SHAPES;
    const NS = "http://www.w3.org/2000/svg";
    const meas = document.createElementNS(NS, "svg");
    meas.setAttribute("width", "0"); meas.setAttribute("height", "0");
    meas.style.position = "absolute";
    const mp = document.createElementNS(NS, "path");
    meas.appendChild(mp);
    document.body.appendChild(meas);
    function measurer(d) {
      mp.setAttribute("d", d);
      const L = mp.getTotalLength();
      return { L: L, off: function (s, k) {
        s = Math.max(0, Math.min(L, s));
        const p = mp.getPointAtLength(s);
        const a = mp.getPointAtLength(Math.min(L, s + 0.6)), b = mp.getPointAtLength(Math.max(0, s - 0.6));
        let tx = a.x - b.x, ty = a.y - b.y;
        const l = Math.hypot(tx, ty) || 1;
        return [p.x + ty / l * k, p.y - tx / l * k];
      } };
    }
    function P(pt) { return f1(pt[0]) + " " + f1(pt[1]); }
    function fur(d, regions, seed) {
      const m = measurer(d), L = m.L, off = m.off;
      const R = regions.map(function (r) { return { s0: r.from * L, s1: r.to * L, r: r }; }).sort(function (x, y) { return x.s0 - y.s0; });
      let out = "M" + P(off(0, 0)), s = 0, ri = 0, k = 0;
      while (s < L - 0.01) {
        const reg = R[ri];
        if (reg && s >= reg.s0 - 0.01) {
          const r = reg.r, ws = [];
          for (let j = 0; j < r.n; j++) ws.push((0.6 + 0.8 * rnd(seed * 17 + j * 3 + ri)) * (0.55 + 0.45 * Math.sin(Math.PI * (j + 0.5) / r.n)));
          const wsum = ws.reduce(function (x, y) { return x + y; }, 0);
          let a = reg.s0;
          for (let j = 0; j < r.n; j++) {
            const w = (reg.s1 - reg.s0) * ws[j] / wsum, b = a + w;
            const env = Math.pow(Math.sin(Math.PI * ((a + w / 2 - reg.s0) / (reg.s1 - reg.s0))), 0.9);
            const A = r.amp * (0.15 + 0.85 * env) * (0.75 + 0.25 * rnd(seed * 13 + k)); k++;
            const jit = (rnd(seed * 7 + k) - 0.5) * 0.2;
            if (r.dir > 0) {
              out += "Q" + P(off(a + w * 0.75, A * 0.85)) + " " + P(off(b + w * (0.5 + jit), A)) +
                     "Q" + P(off(b + w * 0.02, A * 0.12)) + " " + P(off(b, 0));
            } else {
              out += "Q" + P(off(a - w * 0.02, A * 0.12)) + " " + P(off(a - w * (0.5 + jit), A)) +
                     "Q" + P(off(a + w * 0.25, A * 0.85)) + " " + P(off(b, 0));
            }
            a = b;
          }
          s = reg.s1; ri++;
          continue;
        }
        s = Math.min(L, s + 2.5, reg ? reg.s0 : L);
        out += "L" + P(off(s, 0));
      }
      return out + "Z";
    }
    function hairs(d, regions, seed) {
      const m = measurer(d), L = m.L, off = m.off;
      let out = "";
      regions.forEach(function (r, ri) {
        for (let j = 0; j < r.n; j++) {
          const s0 = (r.from + (r.to - r.from) * (j + 0.5) / r.n) * L;
          const env = 0.35 + 0.65 * Math.sin(Math.PI * (j + 0.5) / r.n);
          const len = r.len * env * (0.75 + 0.4 * rnd(seed * 11 + ri * 5 + j));
          const inset = 3 + 3 * rnd(seed * 23 + j);
          out += "M" + P(off(s0, -inset)) + "Q" + P(off(s0 + r.dir * len * 0.5, -inset + 1.2)) + " " + P(off(s0 + r.dir * len, -inset - 2.5));
        }
      });
      return out;
    }
    SHAPES = {
      head: HEAD,
      body: fur(BODY, FUR_BODY, 1),
      belly: fur(BIB, FUR_CHEST, 50),
      hair: hairs(BODY, HAIR_BODY, 3)
    };
    meas.remove();
    return SHAPES;
  }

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
    return '<path d="' + d + '" ' + OUT + ' fill="none" stroke-width="' + (width + 2.4) + '"/>' +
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
      '<g clip-path="url(#nEyeShape' + id + (m > 0 ? "L" : "R") + ')">' +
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
    w: '<path d="M100 107 L100 110.5 M88 108 Q93 116 100 110.5 Q107 116 112 108" fill="none" stroke="#521016" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
    smile: '<path d="M88 108 Q100 127 112 108 Q100 112 88 108 Z" fill="#7a2230" ' + OUT + '/>' +
           '<ellipse cx="100" cy="116" rx="5.5" ry="2.8" fill="#f58ba0"/>',
    big: '<path d="M85 106 Q100 133 115 106 Q100 111 85 106 Z" fill="#7a2230" ' + OUT + '/>' +
         '<ellipse cx="100" cy="118" rx="7" ry="3.2" fill="#f58ba0"/>',
    o: '<ellipse cx="100" cy="114" rx="5.5" ry="6.5" fill="#7a2230" ' + OUT + ' stroke-width="2.4"/>' +
       '<ellipse cx="100" cy="117.5" rx="3.2" ry="1.8" fill="#f58ba0"/>',
    yawn: '<ellipse cx="100" cy="117" rx="8" ry="10" fill="#7a2230" ' + OUT + ' stroke-width="2.4"/>' +
          '<ellipse cx="100" cy="122.5" rx="5" ry="3" fill="#f58ba0"/>',
    frown: '<path d="M90 118 Q100 110 110 118" fill="none" ' + OUT + '/>',
    wobble: '<path d="M89 117 Q93 111.5 97 115 Q100.5 118 104 114 Q107.5 111.5 111 116.5" fill="none" ' + OUT + '/>',
    whimper: '<path d="M90 117 Q93 111.5 97 114.5 Q100 116.5 103 114.5 Q107 111.5 110 117 Q100 122.5 90 117 Z" fill="#7a2230" ' + OUT + ' stroke-width="2.2"/>' +
             '<ellipse cx="100" cy="119" rx="3.6" ry="1.4" fill="#f58ba0"/>',
    pout: '<path d="M90 117 Q100 111 110 117" fill="none" ' + OUT + '/>' +
          '<path d="M94.5 118.5 Q100 122.5 105.5 118.5" fill="none" ' + OUT + ' stroke-width="2.2"/>',
    flat: '<path d="M93 112 L107 112" fill="none" ' + OUT + '/>'
  };

  const PAW_LINE = 'stroke="' + LINE + '" stroke-width="1.8"';
  const PAW = '<path d="M-7 -5 L-5 -8.5 L-2 -6.4 L0 -9 L2 -6.4 L5 -8.5 L7 -5 Q9 1 6 5.6 Q0 9.4 -6 5.6 Q-9 1 -7 -5 Z" fill="#fbfbfd" ' + PAW_LINE + '/>' +
    '<path d="M-3.4 3.2 Q-3 5.6 -2.4 7 M0 3.6 L0 7.6 M3.4 3.2 Q3 5.6 2.4 7" fill="none" stroke="' + LINE + '" stroke-width="1.2" stroke-linecap="round"/>';

  const BROW_WHISKERS = [[82.4, 63, 81.2, 52, 77, 46.3], [81, 63, 76.6, 53, 70.6, 49], [79.2, 63.2, 73.4, 57.3, 67.3, 55]];
  const CHEEK_WHISKERS = [[82, 93.8, 58, 84.8, 35, 88.2], [80, 94.4, 56, 90.9, 32, 100.2], [78, 95.9, 60, 96.2, 37, 110.3]];
  function whiskers(list, side, from, to) {
    const x = function (v) { return side < 0 ? v : 200 - v; };
    return list.map(function (c) { return taperedPath(quadratic(x(c[0]), c[1], x(c[2]), c[3], x(c[4]), c[5]), from, to, 12); }).join("");
  }

  function rigSVG(id) {
    const F = "url(#nFur" + id + ")";
    const SH = shapes();
    function ear(p, side) {
      const shape = function (points) { return smoothClosed(side < 0 ? points : mirrored(points)); };
      const edge = smoothOpen(side < 0 ? EAR_LEFT : mirrored(EAR_LEFT));
      return '<g data-p="' + p + '">' +
        '<path d="' + edge + 'Z" fill="' + F + '"/>' +
        '<path d="' + edge + '" fill="none" ' + OUT + "/>" +
        '<path d="' + shape(EAR_PINK_LEFT) + '" fill="url(#nEar' + id + ')"/></g>';
    }
    function arm(p) {
      const mk = "nAM" + id + p;
      return '<g data-p="' + p + '">' +
        '<radialGradient data-q="grad" id="' + mk + 'g" gradientUnits="userSpaceOnUse" cx="100" cy="117" r="12">' +
          '<stop offset="0.3" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
        '<mask id="' + mk + '" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="320">' +
          '<rect x="-60" y="-60" width="320" height="320" fill="url(#' + mk + 'g)"/></mask>' +
        '<path data-q="fill" fill="' + F + '"/>' +
        '<path data-q="line" fill="none" stroke="' + LINE + '" stroke-width="2.4" stroke-linejoin="round" mask="url(#' + mk + ')"/>' +
        '<g data-q="paw">' + PAW + "</g></g>";
    }
    function foot(p) {
      return '<g data-p="' + p + '"><ellipse rx="12" ry="7.2" fill="#fbfbfd" stroke="' + LINE + '" stroke-width="2.2"/>' +
        '<path d="M-5 1.4 Q-5.6 4.4 -4.6 7 M0 1.6 L0 7.4 M5 1.4 Q5.6 4.4 4.6 7" fill="none" stroke="' + LINE + '" stroke-width="1.3" stroke-linecap="round"/></g>';
    }
    function tear(p) {
      return '<g data-p="' + p + '"><path d="M0 -6 C0 -6 6 1 6 5 A6 6 0 0 1 -6 5 C-6 1 0 -6 0 -6 Z" fill="#9fd8ff" stroke="#3b82c4" stroke-width="1.4"/>' +
        '<circle cx="-2" cy="4" r="1.5" fill="#fff" opacity=".85"/></g>';
    }
    function furGrad(gid, cx, cy) {
      return '<radialGradient id="' + gid + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="115">' +
        '<stop offset="0" stop-color="#2b2a2f"/><stop offset="0.55" stop-color="#171619"/><stop offset="1" stop-color="#100f12"/>' +
        "</radialGradient>";
    }
    let mouths = "";
    for (const k in MOUTHS) mouths += '<g data-v="' + k + '">' + MOUTHS[k] + "</g>";

    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      "<defs>" +
        furGrad("nFur" + id, 82, 70) +
        furGrad("nFurL" + id, 4, -18) +
        furGrad("nFurR" + id, -40, -18) +
        '<clipPath id="nEyeShape' + id + 'L"><path d="' + EYE_SHAPE + '"/></clipPath>' +
        '<clipPath id="nEyeShape' + id + 'R"><path d="' + mirrorX(EYE_SHAPE, -1) + '"/></clipPath>' +
        '<radialGradient id="nBlush' + id + '"><stop offset="0.6" stop-color="#f4919a"/><stop offset="1" stop-color="#f4919a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="nEar' + id + '" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#fbb8b4"/><stop offset="1" stop-color="#ef8e92"/></radialGradient>' +
        '<clipPath id="nClip' + id + '"><path d="' + SH.body + '"/></clipPath>' +
        '<clipPath id="nEyeClip' + id + '"><circle r="14"/></clipPath>' +
        '<clipPath id="nHeadClip' + id + '"><path d="' + HEAD + '" transform="translate(0 2)"/></clipPath>' +
        '<clipPath id="nCheekClip' + id + '"><rect width="200" height="104"/><rect width="61" height="200"/><rect x="139" width="61" height="200"/></clipPath>' +
      "</defs>" +
      '<ellipse data-p="shadow" cx="100" cy="175" rx="52" ry="7.5" fill="rgba(90,60,30,0.18)"/>' +
      '<g data-p="root" class="n-root">' +
        '<g data-p="tail"><path data-q="fill" fill="' + F + '"/>' +
          '<path data-q="shine" fill="none" stroke="#69717f" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
          '<path data-q="line" fill="none" ' + OUT + "/></g>" +
        '<path d="' + SH.body + '" fill="' + F + '" ' + OUT + "/>" +
        '<path d="' + SH.belly + '" fill="#f8f8fb" clip-path="url(#nClip' + id + ')"/>' +
        '<path d="M60 142 Q57 156 66 166 Q62 152 68 140 Z M140 142 Q143 156 134 166 Q138 152 132 140 Z" fill="#46505f" opacity=".55"/>' +
        '<path d="' + SH.head + '" fill="' + F + '"/>' +
        '<path data-p="tuft" d="M97 36 Q99 32 100 35 Q101 32 103 36" fill="none" stroke="' + LINE + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '<g data-p="face">' +
          '<path d="M98 50 L99.4 43 L101 49 L102.6 45 L104 53 L110 84 Q100 88 90 84 L96 54 L96.6 47 Z" fill="#f8f8fb"/>' +
          '<path d="' + MUZZLE + '" fill="#f8f8fb" clip-path="url(#nHeadClip' + id + ')"/>' +
          '<path d="M74 112 Q100 121 126 112" fill="none" stroke="#d8d3ce" stroke-width="2.2" stroke-linecap="round"/>' +
          '<ellipse data-p="blushL" cx="64.5" cy="95" rx="11.5" ry="7.2" fill="url(#nBlush' + id + ')"/>' +
          '<ellipse data-p="blushR" cx="135.5" cy="95" rx="11.5" ry="7.2" fill="url(#nBlush' + id + ')"/>' +
          '<path data-p="trailL" d="M66 90 Q62 101 63 114" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path data-p="trailR" d="M134 90 Q138 101 137 114" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          '<g data-p="eyeL">' + eyeVariants(1, id) + "</g>" +
          '<g data-p="eyeR">' + eyeVariants(-1, id) + "</g>" +
          '<g data-p="nose"><path d="M93.8 91.2 C93.4 89.2 95.6 88.8 97.4 88.9 Q99.2 89 100 89.4 Q100.8 89 102.6 88.9 C104.4 88.8 106.6 89.2 106.2 91.2 C105.7 93.4 102.4 95.8 100 96.4 C97.6 95.8 94.3 93.4 93.8 91.2 Z" fill="#f8848e" stroke="#7a1a22" stroke-width="1.1" stroke-linejoin="round"/>' +
            '<ellipse cx="96.6" cy="91" rx="1.2" ry="0.75" fill="#fff" opacity=".9"/></g>' +
          '<g data-p="mouth"><g transform="translate(0 -10)">' + mouths + "</g></g>" +
          tear("tearL") + tear("tearR") +
        "</g>" +
        '<path d="' + HEAD + '" fill="none" ' + OUT + ' clip-path="url(#nCheekClip' + id + ')"/>' +
        '<g data-p="whiskers"><path data-p="browL" d="' + whiskers(BROW_WHISKERS, -1, 0.45, 0.12) + '" fill="#f7f7f9"/>' +
          '<path data-p="browR" d="' + whiskers(BROW_WHISKERS, 1, 0.45, 0.12) + '" fill="#f7f7f9"/>' +
          '<path data-p="whiskL" d="' + whiskers(CHEEK_WHISKERS, -1, 0.5, 0.32) + '" fill="#f7f7f9"/>' +
          '<path data-p="whiskR" d="' + whiskers(CHEEK_WHISKERS, 1, 0.5, 0.32) + '" fill="#f7f7f9"/></g>' +
        ear("earL", -1) + ear("earR", 1) +
        foot("footL") + foot("footR") +
        arm("armL") + arm("armR") +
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
  function taperedPath(curve, startWidth, endWidth, steps) {
    const N = steps || 10, pts = [], back = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, sample = curve(t);
      const px = sample[0], py = sample[1];
      let tx = sample[2], ty = sample[3];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const hw = startWidth + (endWidth - startWidth) * t;
      pts.push([px - ty * hw, py + tx * hw]);
      back.push([px + ty * hw, py - tx * hw]);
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
      cur: null, curLoop: false, loop: null, onEnd: null, t: 0, clock: Math.random() * 10,
      pose: {}, from: null, blend: 1, drawn: false,
      prev: null,
      sp: {
        flop: spring(), swing: spring(), tuft: spring(), cheek: spring(), whisk: spring(), perk: spring(),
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

    const STILL_FX = { blink: 1, flop: 0, swing: 0, tuft: 0, cheek: 0, twitch: 0, whisk: 0, sniff: 0, perk: 0, lagL: 0, lagR: 0, quiver: 0, star: 0 };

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

      if (M.blushPulse) s.blush *= 1 + Math.sin(T * Math.PI * 2 * 0.8) * M.blushPulse;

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
        stepSpring(h.sp.tuft, clamp(-vy * 0.1, -40, 40) + clamp(-vr * 0.05, -40, 40), 220, 7, dt);
        stepSpring(h.sp.cheek, clamp((1 - s.sy) * 1.1, -0.15, 0.25) + puff, 300, 12, dt);
        stepSpring(h.sp.whisk, clamp(-vy * 0.05, -16, 16) + sniff * 5, 260, 9, dt);
        stepSpring(h.sp.perk, M.perk && pointerActive ? -9 : 0, 120, 12, dt);
        stepSpring(h.sp.armL, clamp(-(s.armL - h.prev.armL) / dt * 0.07, -40, 40), 140, 9, dt);
        stepSpring(h.sp.armR, clamp(-(s.armR - h.prev.armR) / dt * 0.07, -40, 40), 140, 9, dt);
      }
      h.prev = { y: s.y, rot: s.rot, armL: s.armL, armR: s.armR };

      updateFx(dt);
      draw(s, {
        blink: blink, flop: h.sp.flop.x, swing: h.sp.swing.x, tuft: h.sp.tuft.x, cheek: h.sp.cheek.x,
        twitch: twitch, whisk: h.sp.whisk.x, sniff: sniff, perk: h.sp.perk.x,
        lagL: h.sp.armL.x, lagR: h.sp.armR.x, quiver: M.quiver || 0, star: M.starSpin || 0
      });
    };

    const TAIL_BASE = [138, 161], TAIL_OUT = [35, 4], TAIL_UP = [29, -63], TAIL_TIP = [48, -58];
    function drawTail(angle) {
      const a = angle * DEG, cos = Math.cos(a), sin = Math.sin(a);
      const turn = function (v) { return [TAIL_BASE[0] + v[0] * cos + v[1] * sin, TAIL_BASE[1] - v[0] * sin + v[1] * cos]; };
      const out = turn(TAIL_OUT), up = turn(TAIL_UP), tip = turn(TAIL_TIP);
      const d = taperedPath(cubic(TAIL_BASE, out, up, tip), 9, 7.5, 16);
      TAIL.fill.setAttribute("d", d);
      TAIL.line.setAttribute("d", d);
      TAIL.shine.setAttribute("d", "M" + n(out[0] - 8) + " " + n(out[1] - 8) + "C" + n(out[0] + 2) + " " + n(out[1] - 14) + " " + n(up[0] - 4) + " " + n(up[1] + 10) + " " + n(tip[0] + 4) + " " + n(tip[1] - 2));
    }

    function drawArm(A, angle, bend, lag, side) {
      const r = EASE.io(clamp((Math.abs(angle) - 60) / 60, 0, 1));
      const sx = 100 + side * (33 + 13 * r), sy = 119 - 3 * r;
      const L = 24 + 5 * r;
      const sg = angle >= 0 ? 1 : -1;
      const cA = (angle - sg * bend + lag) * DEG, wA = (angle + lag * 0.35) * DEG;
      const cx = sx - Math.sin(cA) * L * 0.6, cy = sy + Math.cos(cA) * L * 0.6;
      const wx = sx - Math.sin(wA) * L, wy = sy + Math.cos(wA) * L;
      const d = taperedPath(quadratic(sx, sy, cx, cy, wx, wy), 7.6, 5.8);
      A.fill.setAttribute("d", d);
      A.line.setAttribute("d", d);
      A.grad.setAttribute("cx", n(sx)); A.grad.setAttribute("cy", n(sy));
      const pa = Math.atan2(-(wx - cx), wy - cy) / DEG + lag * 0.8;
      A.paw.setAttribute("transform", "translate(" + n(wx) + " " + n(wy) + ") rotate(" + n(pa) + ")");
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
      P.shadow.setAttribute("transform", "translate(" + n(100 + s.x) + " 175) scale(" + n(sh * s.sx) + " " + n(sh) + ") translate(-100 -175)");
      P.shadow.setAttribute("opacity", s.y > 4 ? 0 : n(0.4 + sh * 0.6));
      drawTail(s.tail + Math.sin(T * Math.PI * 2 / 2.4) * 7 - f.swing * 0.6 + f.flop * 0.15);

      P.earL.setAttribute("transform", "rotate(" + n(-(s.earL + f.flop + f.perk) + f.swing) + " 76 42)");
      P.earR.setAttribute("transform", "rotate(" + n(s.earR + f.flop + f.perk + f.swing + f.twitch) + " 124 42)");
      P.tuft.setAttribute("transform", "rotate(" + n(f.tuft) + " 100 36)");

      const faceAt = "translate(" + n(s.faceX) + " " + n(s.faceY - 2) + ")";
      P.face.setAttribute("transform", faceAt);
      P.whiskers.setAttribute("transform", faceAt);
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

      P.footL.setAttribute("transform", "translate(75 " + n(168 - s.footL) + ") rotate(" + n(-s.footL * 3) + ")");
      P.footR.setAttribute("transform", "translate(125 " + n(168 - s.footR) + ") rotate(" + n(s.footR * 3) + ")");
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
