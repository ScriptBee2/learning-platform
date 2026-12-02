// Fisch-Maskottchen – animierter Quiz- und Tipp-Fisch (SVG + dieselbe kleine 2D-Animations-Engine wie Nacho).
// Blasen sind ein Effekt, kein Dauerzustand: Clip-Ereignis "bubbles", figure.bubbles(n), abschaltbar mit create(stage, { bubbles: false }).
(function () {
  "use strict";

  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const LINE = "#2b1208";
  function line(width, colour) { return 'stroke="' + (colour || LINE) + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round"'; }
  const OUT = line(2);
  const MOUTH = line(1.6, "#4a1010");
  const FIN_STRIPE = line(1.6, "#fbb390");
  const CONFETTI = ["#f5c97a", "#60a5fa", "#22d3ee", "#fbbf24", "#c084fc", "#f87171", "#6ee7b7", "#fb923c"];
  const TALK = ["o", "smile", "w", "flat", "o", "smile", "yawn"];

  const EASE = {
    lin: function (t) { return t; },
    in: function (t) { return t * t; },
    out: function (t) { return 1 - (1 - t) * (1 - t); },
    io: function (t) { return 0.5 - Math.cos(Math.PI * t) / 2; },
    back: function (t) { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  // Flossenwinkel wie Nachos Arme: 0 = nach unten, positiv dreht im Uhrzeigersinn.
  // armL = hintere Brustflosse (unten links, hinter dem Körper), armR = vordere Brustflosse (unten rechts, vor dem Körper).
  const REST = {
    x: 0, y: 0, rot: 0, sx: 1, sy: 1,
    faceX: 0, faceY: 0, lookX: 0, lookY: 0,
    armL: -30, armR: -53,
    tail: 0, dorsal: 0,
    brow: 0, browY: 0, browTilt: 0,
    blush: 0.95,
    tear: -1, tear2: -1,
    trailL: 0, trailR: 0,
    well: 0,
    shiver: 0,
    attend: 0,
    eyes: "open", mouth: "smile"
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
    sad:     { tail: -12, dorsal: 18, brow: 1, browY: -2, browTilt: 22, blush: 0.55, eyes: "sob", mouth: "frown",
               faceY: 3, lookY: 1.5, armL: -15, armR: -25, well: 0.3 },
    ok:      { eyes: "open", mouth: "smile" },
    great:   { eyes: "open", mouth: "big", tail: 6 },
    perfect: { eyes: "star", mouth: "big", tail: 10 },
    tip:     { attend: 1 }
  };

  const MICRO = {
    sad:     { shiver: 0.15, quiver: 1 },
    ok:      { blushPulse: 0.08 },
    great:   { blushPulse: 0.2, cheekPuff: 1 },
    perfect: { starSpin: 1, blushPulse: 0.35 },
    tip:     { perk: 1 }
  };

  function introSwim(base, extra) {
    return clip(1.0, base, [
      [0,    { y: -150, sx: 0.9, sy: 1.12, armL: 115, armR: -145, eyes: "wide", mouth: "o" }],
      [0.36, { y: 6, sx: 0.95, sy: 1.06 }, "in"],
      [0.48, { y: 0, sx: 1.12, sy: 0.9, armL: 60, armR: -100, eyes: "squint" }, "out"],
      [0.64, { y: -8, sx: 0.97, sy: 1.04, eyes: base.eyes, mouth: base.mouth }, "out"],
      [0.8,  { y: 0, sx: 1.03, sy: 0.98 }, "in"],
      [0.95, { sx: 1, sy: 1 }, "back"]
    ], extra);
  }

  const CLIPS = {
    intro_ok: introSwim(BASE.ok, { events: [[0.7, "bubbles"]] }),
    intro_great: introSwim(BASE.great),
    intro_perfect: introSwim(BASE.perfect, { events: [[0.4, "confetti"]] }),
    intro_sad: clip(1.2, BASE.sad, [
      [0,    { y: -90, sy: 1.08, sx: 0.94, eyes: "wide", mouth: "o", brow: 0, dorsal: 0, faceY: 0, lookY: 0, well: 0 }],
      [0.38, { y: 0, sy: 1.06, sx: 0.95 }, "in"],
      [0.48, { y: 0, sy: 0.9, sx: 1.1 }, "out"],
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
      [2.6,  { sx: 1, sy: 1, rot: 0, faceY: 3, dorsal: 18, tail: -12, shiver: 1 }],
      [3.3,  { sx: 1.05, sy: 0.93, rot: -3, faceY: 5, dorsal: 26, tail: -18, shiver: 0.2, well: 0.5 }],
      [3.6,  { sx: 1.05, sy: 0.93, rot: -3, faceY: 5, dorsal: 26, tail: -18, y: 0 }],
      [3.72, { sy: 1.05, sx: 0.97, y: -3, eyes: "squeeze" }, "out"], [3.84, { sy: 0.95, sx: 1.04, y: 0 }, "in"],
      [3.96, { sy: 1.04, sx: 0.98, y: -2 }, "out"], [4.08, { sy: 0.97, sx: 1.02, y: 0 }, "in"],
      [4.1,  { armR: -25 }],
      [4.35, { armR: 146, rot: 0 }, "out"],
      [4.5, { armR: 138 }], [4.65, { armR: 150 }], [4.8, { armR: 138 }], [4.95, { armR: 150 }],
      [5.15, { armR: -25, eyes: "sob", lookY: 1.5, browTilt: 22, well: 0.6 }],
      [5.4,  { faceY: -2, lookY: -2.5, sy: 1, sx: 1, dorsal: 12, tail: -8, browTilt: 30, browY: -3, mouth: "pout", well: 1, shiver: 0.3 }],
      [6.0,  { mouth: "whimper", sy: 1.03 }], [6.12, { sy: 0.98, mouth: "pout" }], [6.24, { sy: 1 }],
      [6.4,  { faceY: -2, lookY: -2.5, dorsal: 12, tail: -8, browTilt: 30, browY: -3, well: 1 }],
      [6.9,  { faceY: 3, lookY: 1.5, dorsal: 18, tail: -12, browTilt: 22, browY: -2, mouth: "frown", well: 0.3, shiver: 0 }],
      [5.0,  { trailL: 0.8, trailR: 0.8 }], [7.2, { trailL: 0, trailR: 0 }]
    ], { still: 5.6, micro: MICRO.sad }),

    ok: clip(5.6, BASE.ok, [
      [0.2,  { rot: 0, faceX: 0, lookX: 0 }],
      [0.9,  { rot: -4, faceX: -4, lookX: -3 }],
      [1.6,  { rot: -4, faceX: -4, lookX: -3 }],
      [2.2,  { rot: 4, faceX: 4, lookX: 3 }],
      [2.7,  { rot: 4, faceX: 4, lookX: 3 }],
      [3.0,  { rot: 0, faceX: 0, lookX: 0, armR: -53, eyes: "open", mouth: "smile" }],
      [3.35, { rot: 8, armR: -145, eyes: "happy", mouth: "big" }, "back"],
      [3.5, { armR: -112 }], [3.65, { armR: -145 }], [3.8, { armR: -112 }], [3.95, { armR: -145 }],
      [4.25, { rot: 0, armR: -53, eyes: "open", mouth: "smile" }],
      [4.45, { tail: 0, mouth: "smile" }], [4.55, { mouth: "o" }],
      [4.6, { tail: 16 }, "out"], [4.72, { tail: -12 }, "in"],
      [4.85, { tail: 16 }, "out"], [4.97, { tail: -10 }, "in"],
      [5.0, { mouth: "smile" }], [5.15, { tail: 0 }]
    ], { events: [[4.58, "bubbles"]], still: 3.6, micro: MICRO.ok }),

    great: clip(4.4, BASE.great, [
      [0.0,  { y: 0, sx: 1, sy: 1, armL: -30, armR: -53 }],
      [0.16, { y: 0, sx: 1.12, sy: 0.88, armL: 60, armR: -100, eyes: "happy" }, "out"],
      [0.24, { y: 0, sx: 0.9, sy: 1.12 }, "out"],
      [0.52, { y: -40, sx: 1, sy: 1, armL: 115, armR: -145 }, "out"],
      [0.80, { y: 0, sx: 0.93, sy: 1.07 }, "in"],
      [0.88, { y: 0, sx: 1.14, sy: 0.86, armL: 60, armR: -100 }, "out"],
      [1.02, { sx: 0.97, sy: 1.04 }, "out"],
      [1.10, { y: 0, sx: 1.06, sy: 0.94 }],
      [1.16, { y: 0, sx: 0.92, sy: 1.1 }, "out"],
      [1.42, { y: -30, sx: 1, sy: 1, armL: 110, armR: -140 }, "out"],
      [1.68, { y: 0, sx: 0.94, sy: 1.06 }, "in"],
      [1.76, { y: 0, sx: 1.12, sy: 0.88, armL: 60, armR: -100 }, "out"],
      [1.98, { sx: 1, sy: 1, armL: -30, armR: -53, eyes: "open" }, "back"],
      [2.15, { rot: 0, armL: -30, armR: -53, eyes: "happy", mouth: "big" }],
      [2.27, { rot: 8, armL: 100, armR: -70 }], [2.39, { rot: -8, armL: 70, armR: -115 }],
      [2.51, { rot: 8, armL: 100, armR: -70 }], [2.63, { rot: -8, armL: 70, armR: -115 }],
      [2.75, { rot: 8, armL: 100, armR: -70 }], [2.87, { rot: -8, armL: 70, armR: -115 }],
      [2.99, { rot: 6, armL: 100, armR: -70 }],
      [3.25, { rot: 0, armL: -30, armR: -53, faceX: 0, eyes: "open", mouth: "big" }],
      [3.45, { armR: -145, faceX: 2 }, "back"], [3.6, { armR: -112 }], [3.75, { armR: -145 }], [3.9, { armR: -112 }],
      [4.15, { armR: -53, faceX: 0 }]
    ], { still: 2.27, micro: MICRO.great }),

    perfect: clip(5.0, BASE.perfect, [
      [0.0,  { y: 0, sx: 1, sy: 1, rot: 0, armL: -30, armR: -53 }],
      [0.35, { y: 0, sx: 1.18, sy: 0.82, armL: 55, armR: -100, eyes: "squint", mouth: "smile" }],
      [0.43, { y: 0, sx: 0.88, sy: 1.16, rot: 0, armL: 120, armR: -150 }, "out"],
      [0.62, { sx: 0.9, sy: 0.92, armL: 55, armR: -100 }, "out"],
      [0.92, { y: -66 }, "out"],
      [1.18, { sx: 1, sy: 1, armL: 120, armR: -150, eyes: "star", mouth: "big" }, "out"],
      [1.42, { y: 0, sx: 0.92, sy: 1.1 }, "in"],
      [1.42, { rot: 360 }],
      [1.52, { y: 0, sx: 1.22, sy: 0.8, armL: 90, armR: -120 }, "out"],
      [1.78, { sx: 1, sy: 1, armL: 120, armR: -150 }, "back"],
      [1.9,  { y: 0, sx: 1.06, sy: 0.94, armL: 120, armR: -120 }],
      [2.08, { y: -14, sx: 0.97, sy: 1.04, armL: 95, armR: -150 }, "out"],
      [2.26, { y: 0, sx: 1.06, sy: 0.94, armL: 120, armR: -120 }, "in"],
      [2.44, { y: -14, sx: 0.97, sy: 1.04, armL: 95, armR: -150 }, "out"],
      [2.62, { y: 0, sx: 1.06, sy: 0.94, armL: 120, armR: -120 }, "in"],
      [2.80, { y: -14, sx: 0.97, sy: 1.04, armL: 95, armR: -150 }, "out"],
      [2.98, { y: 0, sx: 1.06, sy: 0.94, armL: 120, armR: -120 }, "in"],
      [3.16, { y: -14, sx: 0.97, sy: 1.04, armL: 95, armR: -150 }, "out"],
      [3.34, { y: 0, sx: 1.06, sy: 0.94 }, "in"],
      [3.55, { sx: 1, sy: 1 }],
      [3.8,  { armL: 20, armR: -80, faceY: 0, sy: 1.03, eyes: "happy", mouth: "smile" }, "back"],
      [4.1, { faceY: -2 }], [4.3, { faceY: 2 }], [4.5, { faceY: 0 }],
      [4.45, { armL: 20, armR: -80, sy: 1.03 }],
      [4.8,  { armL: -30, armR: -53, sy: 1, eyes: "star", mouth: "big" }],
      [5.0,  { rot: 360 }]
    ], { events: [[1.44, "confetti"]], still: 1.85, micro: MICRO.perfect }),

    tipHidden: clip(1, { y: 210 }, []),
    tipPeekIn: clip(0.9, { y: 70, attend: 1 }, [
      [0,   { y: 210 }],
      [0.5, { y: 62, sy: 1.06, sx: 0.96 }, "out"],
      [0.7, { y: 70, sy: 1, sx: 1 }]
    ]),
    tipPeek: clip(6, { y: 70, attend: 1 }, [
      [1.5, { y: 70 }], [1.9, { y: 56 }, "out"], [2.6, { y: 56 }], [3.0, { y: 70 }],
      [4.2, { dorsal: 0 }], [4.3, { dorsal: -12 }], [4.4, { dorsal: 6 }],
      [4.5, { dorsal: -8 }], [4.7, { dorsal: 0 }]
    ]),
    tipPopUp: clip(0.9, BASE.tip, [
      [0,    { y: 70 }],
      [0.18, { y: 74, sx: 1.08, sy: 0.92 }, "out"],
      [0.5,  { y: -16, sx: 0.92, sy: 1.1, armL: 115, armR: -145, eyes: "wide", mouth: "o" }, "out"],
      [0.72, { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.9,  { sx: 1, sy: 1, eyes: "open", mouth: "smile" }, "back"]
    ]),
    tipEnter: clip(1.7, BASE.tip, [
      [0,    { y: 210, sy: 1.12, sx: 0.92 }],
      [0.45, { y: -14, sy: 1.08, sx: 0.94, armL: 110, armR: -140, eyes: "wide", mouth: "o" }, "out"],
      [0.62, { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.82, { sx: 1, sy: 1, armL: -30, rot: 0 }, "back"],
      [0.82, { armR: -145, eyes: "happy", mouth: "big" }],
      [0.97, { armR: -112 }], [1.0, { rot: 6 }], [1.12, { armR: -143 }],
      [1.27, { armR: -112 }], [1.42, { armR: -143 }], [1.5, { rot: 6 }],
      [1.7,  { armR: -53, rot: 0, eyes: "open", mouth: "smile" }]
    ]),
    idleCalm: clip(4, BASE.tip, [
      [1.2, { rot: 0, faceX: 0 }], [1.8, { rot: -4, faceX: -2 }], [2.8, { rot: -4, faceX: -2 }], [3.4, { rot: 0, faceX: 0 }]
    ]),
    idleLook: clip(4, BASE.tip, [
      [0.2, { attend: 1, faceX: 0, lookX: 0, rot: 0, brow: 0, browY: 0 }],
      [0.6, { attend: 0, faceX: -5, lookX: -3.5, rot: -3, brow: 0.9, browY: -3 }],
      [1.6, { faceX: -5, lookX: -3.5, rot: -3 }],
      [1.9, { faceX: 5, lookX: 3.5, rot: 3 }],
      [2.8, { faceX: 5, lookX: 3.5, rot: 3, brow: 0.9, browY: -3 }],
      [3.3, { attend: 1, faceX: 0, lookX: 0, rot: 0, brow: 0, browY: 0 }]
    ]),
    idleBubble: clip(3.2, BASE.tip, [
      [0.3,  { attend: 0, sx: 1, sy: 1, mouth: "smile", lookY: 0 }],
      [0.6,  { sx: 0.95, sy: 1.05, mouth: "o", lookY: -2.5 }],
      [0.75, { sx: 1.03, sy: 0.97 }], [0.9, { sx: 0.97, sy: 1.03 }],
      [1.05, { sx: 1.03, sy: 0.97 }], [1.2, { sx: 0.97, sy: 1.03 }],
      [1.5,  { sx: 1, sy: 1, lookY: -2.5 }],
      [1.7,  { mouth: "smile", eyes: "happy" }],
      [2.4,  { eyes: "open", lookY: 0 }],
      [2.6,  { attend: 1 }]
    ], { events: [[0.7, "bubbles"]] }),
    idleYawn: clip(3.8, BASE.tip, [
      [0.3, { attend: 0, sy: 1, sx: 1, armL: -30, armR: -53, rot: 0 }],
      [0.8, { sy: 1.08, sx: 0.95, armL: 115, armR: -145, eyes: "closed", mouth: "yawn" }],
      [1.8, { sy: 1.1, sx: 0.94, armL: 120, armR: -150, rot: 0 }],
      [2.0, { rot: 3 }], [2.1, { rot: -3 }], [2.2, { rot: 2 }], [2.3, { rot: 0 }],
      [2.6, { sy: 0.95, sx: 1.04, armL: -30, armR: -53, mouth: "o" }],
      [2.75, { mouth: "smile" }],
      [2.9, { sy: 1, sx: 1, eyes: "open" }, "back"],
      [3.2, { attend: 1 }]
    ], { events: [[2.65, "bubbles"]] }),
    tipTalk: clip(2.4, { attend: 0.6, mouth: "smile", armR: -115, brow: 1, browY: -2 }, [
      [0.3, { sy: 1.02 }], [0.6, { armR: -135, rot: 3, faceX: 2 }], [0.9, { sy: 0.99 }],
      [1.2, { armR: -110, rot: 0, faceX: 0 }], [1.5, { sy: 1.02 }],
      [1.8, { armR: -132, rot: -2, faceX: -1 }], [2.1, { sy: 0.99 }]
    ]),
    tipHop: clip(0.75, BASE.tip, [
      [0.1,  { y: 0, sx: 1.08, sy: 0.92 }, "out"],
      [0.35, { y: -24, sx: 0.95, sy: 1.07, armL: 100, armR: -130, eyes: "wide", mouth: "o" }, "out"],
      [0.55, { y: 0, sx: 1.08, sy: 0.92 }, "in"],
      [0.75, { sx: 1, sy: 1, eyes: "open", mouth: "smile" }, "back"]
    ]),
    tipBye: clip(1.3, { y: 70, attend: 1 }, [
      [0,    { y: 0, sx: 1, sy: 1 }],
      [0.15, { armR: -145, eyes: "happy", mouth: "big" }],
      [0.3, { armR: -115 }], [0.45, { armR: -145 }], [0.6, { armR: -115 }],
      [0.75, { armR: -53, eyes: "open", mouth: "smile" }],
      [0.85, { y: 0, sx: 1.06, sy: 0.94 }, "out"],
      [1.0,  { y: -8, sx: 0.96, sy: 1.05 }, "out"],
      [1.1,  { sy: 1.06 }]
    ])
  };
  ["tipPeek", "tipTalk", "idleCalm", "idleLook", "idleBubble", "idleYawn"].forEach(function (k) { CLIPS[k].micro = MICRO.tip; });
  const IDLE = ["idleCalm", "idleCalm", "idleLook", "idleBubble", "idleCalm", "idleYawn"];

  function f1(v) { return Math.round(v * 10) / 10; }
  function n(v) { return Math.round(v * 100) / 100; }
  function smoothClosed(points) {
    const count = points.length;
    const mid = function (i) { const a = points[i % count], b = points[(i + 1) % count]; return f1((a[0] + b[0]) / 2) + " " + f1((a[1] + b[1]) / 2); };
    let d = "M" + mid(count - 1);
    for (let i = 0; i < count; i++) d += "Q" + points[i][0] + " " + points[i][1] + " " + mid(i);
    return d + "Z";
  }

  // Abgenommen vom Basisbild (tmp/fisch/images/basis-orange-1000.png, 2048 px = 200 Einheiten).
  const BODY = smoothClosed([[90, 48], [118, 50], [140, 62], [154, 80], [159, 104], [154, 128], [138, 148], [112, 158], [84, 159],
    [56, 154], [36, 140], [26, 116], [27, 92], [38, 70], [60, 54]]);
  const CENTER = [92, 104];
  const DORSAL = "M80 58 C80 44 92 31 108 30 C118 29.5 124 33 124 39 C130 39 136 44 135 51 C134 56 131 60 128 64 Z";
  const DORSAL_STRIPES = "M93 52 Q97 42 106 35 M104 53 Q109 43 117 35 M115 56 Q121 48 129 46";
  const DORSAL_PIVOT = [104, 58];
  const TAIL = "M150 92 C158 84 166 74 176 73 C184 72 186 82 182 92 C180 98 175 102 170 105 C176 108 182 113 183 122 C184 132 178 139 170 136 C162 133 156 126 150 120 Z";
  const TAIL_STRIPES = "M156 99 Q164 86 174 78 M158 102 Q168 94 180 88 M158 110 Q168 116 180 121 M156 114 Q163 124 172 132";
  const TAIL_PIVOT = [152, 106];
  const FIN = "M-5 -1 C-11 6 -14 16 -12 23 C-10 30 -2 33 5 31 C12 29 15 21 13 13 C11 6 7 1 4 -2 C1 -3.5 -2 -3 -5 -1 Z";
  const FIN_STRIPES = "M-1.5 3 Q-6 12 -7.5 24 M0.5 3 Q0.5 15 1 28 M2.5 3 Q7 11 9.5 21";
  // Die hintere Flosse rutscht beim Heben an den Körperrand, sonst verschwände sie hinter dem Bauch.
  const FIN_L = { at: [56, 146], raised: [36, 128], scale: 0.85 }, FIN_R = { at: [121, 134], scale: 1.05 };
  const EYES = { L: { at: [48, 102], scale: 0.94 }, R: { at: [105, 104], scale: 1.1 } };
  const MOUTH_AT = [74, 115], MOUTH_SCALE = 0.98;

  function star(r1, r2) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? "L" : "M") + (r * Math.cos(a)).toFixed(1) + " " + (r * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }

  function eyeBall(id) {
    return '<ellipse rx="13" ry="14.5" fill="#fffaf2"/>' +
      '<ellipse cx="1" cy="-0.8" rx="11.6" ry="13.3" fill="url(#fIris' + id + ')"/>';
  }
  const EYE_OUTLINE = '<ellipse rx="13" ry="14.5" fill="none" ' + line(2.2) + '/>' +
    '<path d="M-12.4 -4.5 Q-9 -14 0 -14.6 Q9 -14.2 12.6 -4.5" fill="none" ' + line(3.2) + '/>';
  const EYE_SHINE = '<circle cx="4" cy="-5" r="4.6" fill="#fff"/><circle cx="-4.2" cy="4.6" r="2.3" fill="#fff"/>' +
    '<circle cx="-0.6" cy="8.6" r="1.1" fill="#fff" opacity=".9"/>';
  function darkArc(d, width) { return '<path d="' + d + '" fill="none" ' + line(width) + "/>"; }

  function eyeVariants(id) {
    return '<g data-v="open">' + eyeBall(id) + EYE_SHINE + EYE_OUTLINE + "</g>" +
      '<g data-v="wide"><g transform="scale(1.1 1.14)">' + eyeBall(id) + EYE_SHINE + EYE_OUTLINE + "</g></g>" +
      '<g data-v="sob"><g transform="scale(1.08)">' + eyeBall(id) +
        '<g clip-path="url(#fEyeClip' + id + ')"><ellipse data-q="pool" cx="0" cy="12" rx="14" ry="6" fill="#9fd8ff" opacity=".55"/></g>' +
        '<g data-q="shine"><circle cx="3.6" cy="-5" r="5" fill="#fff"/><circle cx="-4.6" cy="4.4" r="2.6" fill="#fff" opacity=".9"/>' +
          '<circle cx="5" cy="5.6" r="1.4" fill="#fff" opacity=".75"/></g>' +
        EYE_OUTLINE + "</g>" +
        '<path data-q="wet" d="M-11 14 Q0 18.6 11 14" fill="none" stroke="#d6f1ff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></g>' +
      '<g data-v="happy">' + darkArc("M-10 4 Q0 -9 10 4", 3.4) + "</g>" +
      '<g data-v="closed">' + darkArc("M-10 -1 Q0 7 10 -1", 3.2) + "</g>" +
      '<g data-v="squeeze">' + darkArc("M-12 -3 Q0 6 12 -3", 3.2) +
        '<path d="M-8 5 Q0 8.5 8 5" fill="none" stroke="#9fd8ff" stroke-width="1.8" stroke-linecap="round"/></g>' +
      '<g data-v="squint">' + darkArc("M-7 -7 L6 0 L-7 7", 3.2) + "</g>" +
      '<g data-v="star"><g data-q="star"><path d="' + star(14, 6) + '" fill="#fde047" stroke="' + LINE + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="-2.8" cy="-3.4" r="2" fill="#fff"/></g></g>';
  }

  // Münder um (0 0) gezeichnet, im Rig nach MOUTH_AT verschoben.
  const MOUTHS = {
    w: '<path d="M-7 -1.5 Q0 5 7 -1.5" fill="none" ' + MOUTH + '/>',
    smile: '<path d="M-8.5 -4 Q0 -2.4 8.5 -4 Q7 8 0 8.6 Q-7 8 -8.5 -4 Z" fill="#7c2232" ' + MOUTH + '/>' +
           '<ellipse cx="0" cy="5" rx="4.2" ry="2.5" fill="#f37f91"/>',
    big: '<path d="M-11 -5 Q0 -3 11 -5 Q9 12 0 12.6 Q-9 12 -11 -5 Z" fill="#7c2232" ' + MOUTH + '/>' +
         '<ellipse cx="0" cy="8" rx="5.6" ry="3" fill="#f37f91"/>',
    o: '<ellipse cx="0" cy="2" rx="4.6" ry="5.6" fill="#7c2232" ' + MOUTH + '/>' +
       '<ellipse cx="0" cy="5" rx="2.6" ry="1.5" fill="#f37f91"/>',
    yawn: '<ellipse cx="0" cy="5" rx="8.5" ry="11" fill="#7c2232" ' + MOUTH + '/>' +
          '<ellipse cx="0" cy="11.5" rx="5.4" ry="3" fill="#f37f91"/>',
    frown: '<path d="M-7 5 Q0 -2 7 5" fill="none" ' + MOUTH + '/>',
    wobble: '<path d="M-8 4 Q-4.5 -1 -1.5 2.5 Q1.5 5 4.5 1.5 Q7 -1 8.5 4" fill="none" ' + MOUTH + '/>',
    whimper: '<path d="M-7 4.5 Q-4 -1 -1 2 Q1 3.5 3 2 Q6 -1 7 4.5 Q0 10 -7 4.5 Z" fill="#7c2232" ' + MOUTH + '/>' +
             '<ellipse cx="0" cy="6.4" rx="3" ry="1.2" fill="#f37f91"/>',
    pout: '<path d="M-7 4 Q0 -1.5 7 4" fill="none" ' + MOUTH + '/>' +
          '<path d="M-4 5.6 Q0 9 4 5.6" fill="none" ' + MOUTH + '/>',
    flat: '<path d="M-5 1 L5 1" fill="none" ' + MOUTH + '/>'
  };

  function rigSVG(id) {
    function fin(p) {
      return '<g data-p="' + p + '"><path d="' + FIN + '" fill="url(#fFin' + id + ')" ' + OUT + '/>' +
        '<path d="' + FIN_STRIPES + '" fill="none" ' + FIN_STRIPE + "/></g>";
    }
    function tear(p) {
      return '<g data-p="' + p + '"><path d="M0 -6 C0 -6 6 1 6 5 A6 6 0 0 1 -6 5 C-6 1 0 -6 0 -6 Z" fill="#9fd8ff" stroke="#3b82c4" stroke-width="1.4"/>' +
        '<circle cx="-2" cy="4" r="1.5" fill="#fff" opacity=".85"/></g>';
    }
    let mouths = "";
    for (const k in MOUTHS) mouths += '<g data-v="' + k + '">' + MOUTHS[k] + "</g>";

    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      "<defs>" +
        '<radialGradient id="fBody' + id + '" gradientUnits="userSpaceOnUse" cx="70" cy="68" r="105">' +
          '<stop offset="0" stop-color="#fcc066"/><stop offset="0.6" stop-color="#f6a23e"/><stop offset="1" stop-color="#e8862a"/></radialGradient>' +
        '<radialGradient id="fFin' + id + '" cx="0.5" cy="0" r="1">' +
          '<stop offset="0" stop-color="#e4573b"/><stop offset="1" stop-color="#f27e58"/></radialGradient>' +
        '<linearGradient id="fIris' + id + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#1d0905"/><stop offset="0.6" stop-color="#2e1008"/><stop offset="1" stop-color="#6b2e17"/></linearGradient>' +
        '<radialGradient id="fBlush' + id + '"><stop offset="0.55" stop-color="#f6909a"/><stop offset="1" stop-color="#f6909a" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="fClip' + id + '"><path d="' + BODY + '"/></clipPath>' +
        '<clipPath id="fEyeClip' + id + '"><ellipse rx="13" ry="14.5"/></clipPath>' +
      "</defs>" +
      '<ellipse data-p="shadow" cx="98" cy="176" rx="57" ry="7.5" fill="rgba(90,60,30,0.22)"/>' +
      '<g data-p="root" class="f-root">' +
        '<g data-p="tail"><path d="' + TAIL + '" fill="url(#fFin' + id + ')" ' + OUT + '/>' +
          '<path d="' + TAIL_STRIPES + '" fill="none" ' + FIN_STRIPE + "/></g>" +
        '<g data-p="dorsal"><path d="' + DORSAL + '" fill="url(#fFin' + id + ')" ' + OUT + '/>' +
          '<path d="' + DORSAL_STRIPES + '" fill="none" ' + FIN_STRIPE + "/></g>" +
        fin("armL") +
        '<path d="' + BODY + '" fill="url(#fBody' + id + ')"/>' +
        '<g clip-path="url(#fClip' + id + ')">' +
          '<ellipse cx="86" cy="152" rx="62" ry="38" fill="#fde9b4"/>' +
          '<path d="M30 140 Q90 172 156 128 L170 170 L20 170 Z" fill="#f1cf8a" opacity=".55"/>' +
          '<g data-p="face">' +
            '<ellipse data-p="blushL" cx="41" cy="120" rx="8" ry="4.5" fill="url(#fBlush' + id + ')"/>' +
            '<ellipse data-p="blushR" cx="113" cy="123" rx="8.5" ry="4.8" fill="url(#fBlush' + id + ')"/>' +
            '<path data-p="browL" d="M44 75 Q49.5 71 55 74" fill="none" ' + line(2) + '/>' +
            '<path data-p="browR" d="M100 76 Q106.5 72 113 75.5" fill="none" ' + line(2) + '/>' +
            '<g data-p="eyeL">' + eyeVariants(id) + "</g>" +
            '<g data-p="eyeR">' + eyeVariants(id) + "</g>" +
            '<g data-p="mouth">' + mouths + "</g>" +
          "</g>" +
          '<path d="M131 99 Q136 106 132 115" fill="none" ' + line(1.6) + '/>' +
          '<ellipse cx="65" cy="64" rx="6.5" ry="3.4" transform="rotate(-22 65 64)" fill="#fff" opacity=".7"/>' +
          '<ellipse cx="55" cy="72" rx="1.8" ry="1.4" fill="#fff" opacity=".6"/>' +
        "</g>" +
        '<path d="' + BODY + '" fill="none" ' + OUT + "/>" +
        '<g data-p="tears"><path data-p="trailL" d="M41 112 Q37 121 38 132" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path data-p="trailR" d="M111 117 Q115 126 114 137" fill="none" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>' +
          tear("tearL") + tear("tearR") + "</g>" +
        fin("armR") +
      "</g></svg>";
  }

  let uid = 0, speed = 1, paused = false, running = false, lastNow = 0;
  const live = [];
  let POINTER = null;
  window.addEventListener("pointermove", function (e) {
    POINTER = { x: e.clientX, y: e.clientY, t: performance.now() };
  }, { passive: true });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function spring() { return { x: 0, v: 0 }; }
  function stepSpring(sp, target, k, c, dt) {
    const steps = Math.ceil(dt * 240), h = dt / steps;
    for (let i = 0; i < steps; i++) { sp.v += (k * (target - sp.x) - c * sp.v) * h; sp.x += sp.v * h; }
  }
  function resolve(c) { return typeof c === "string" ? CLIPS[c] : c; }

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
    stage.classList.add("fisch-stage");
    stage.innerHTML = rigSVG(id) + '<div class="fisch-fx"></div>';
    const svg = stage.querySelector("svg"), fx = stage.querySelector(".fisch-fx");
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
      sp: { flop: spring(), swing: spring(), cheek: spring(), perk: spring(), armL: spring(), armR: spring() },
      blinkAt: 1 + Math.random() * 2, blinkT: -1, dbl: false,
      talking: false, viseme: "o", visemeAt: 0,
      follow: false, look: { x: 0, y: 0, fx: 0, fy: 0 }, rect: null, rectAt: 0,
      bubblesOn: opts.bubbles !== false,
      particles: [], twinkles: [], blasen: []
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
      if (name === "bubbles" && h.bubblesOn) h.bubbles(3 + Math.floor(Math.random() * 2));
    }

    function confetti() {
      if (REDUCED) return;
      const w = stage.clientWidth || 160, hh = stage.clientHeight || 160;
      for (let i = 0; i < 42; i++) {
        const el = document.createElement("i");
        el.className = "fisch-confetti" + (i % 3 === 0 ? " fisch-confetti--round" : "");
        el.style.background = CONFETTI[i % CONFETTI.length];
        fx.appendChild(el);
        h.particles.push({
          el: el, x: w * (0.5 + (Math.random() - 0.5) * 0.3), y: hh * 0.7,
          vx: (Math.random() - 0.5) * 460, vy: -(320 + Math.random() * 420),
          r: Math.random() * 360, vr: (Math.random() - 0.5) * 900,
          f: Math.random() * 6, vf: 6 + Math.random() * 9,
          life: 0, max: 1.7 + Math.random() * 0.9
        });
      }
    }

    // Blasen steigen aus dem Mund, wackeln und platzen oben.
    h.bubbles = function (count) {
      if (REDUCED) return;
      const w = stage.clientWidth || 160, s = h.pose, k = w / 200;
      const mx = (MOUTH_AT[0] + (s.faceX || 0) + (s.x || 0)) * k, my = (MOUTH_AT[1] - 4 + (s.faceY || 0) + (s.y || 0)) * k;
      for (let i = 0; i < (count || 3); i++) {
        const el = document.createElement("i");
        el.className = "fisch-blase";
        const size = (5 + Math.random() * 7) * k * 1.6;
        el.style.width = el.style.height = n(size) + "px";
        el.style.margin = n(-size / 2) + "px 0 0 " + n(-size / 2) + "px";
        el.style.opacity = "0";
        fx.appendChild(el);
        h.blasen.push({
          el: el, x: mx - 6 * k, y: my, vy: -(38 + Math.random() * 30) * k * 1.6,
          ph: Math.random() * 6, amp: (2 + Math.random() * 3) * k * 1.6,
          delay: i * (0.16 + Math.random() * 0.12), life: 0, max: 1.5 + Math.random() * 0.9
        });
      }
    };

    h.addTwinkles = function (count) {
      const spots = [[-0.55, -0.32], [0.56, -0.2], [-0.47, 0.22], [0.5, 0.3], [-0.18, -0.58], [0.22, -0.52]];
      for (let i = 0; i < count; i++) {
        const el = document.createElement("i");
        el.className = "fisch-twinkle";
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
      for (let i = h.blasen.length - 1; i >= 0; i--) {
        const b = h.blasen[i];
        if (b.delay > 0) { b.delay -= dt; continue; }
        b.life += dt;
        if (b.life >= b.max) { b.el.remove(); h.blasen.splice(i, 1); continue; }
        b.y += b.vy * dt;
        const grow = Math.min(1, b.life / 0.25), pop = b.life > b.max - 0.12 ? (b.life - (b.max - 0.12)) / 0.12 : 0;
        const x = b.x + Math.sin(b.life * 5 + b.ph) * b.amp - b.life * 6;
        b.el.style.transform = "translate(" + n(x) + "px," + n(b.y) + "px) scale(" + n(grow * (1 + pop * 0.6)) + ")";
        b.el.style.opacity = n(1 - pop);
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

    const STILL_FX = { blink: 1, flop: 0, swing: 0, cheek: 0, perk: 0, lagL: 0, lagR: 0, quiver: 0, star: 0, swim: 0 };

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
        const dx = clamp((POINTER.x - (r.left + r.width * 0.4)) / 260, -1, 1);
        const dy = clamp((POINTER.y - (r.top + r.height * 0.5 + s.y * r.height / 200)) / 260, -1, 1);
        const k = 1 - Math.exp(-dt * 8);
        h.look.x += (dx * 3.5 - h.look.x) * k; h.look.y += (dy * 2.5 - h.look.y) * k;
        h.look.fx += (dx * 3 - h.look.fx) * k; h.look.fy += (dy * 2 - h.look.fy) * k;
        s.lookX += (h.look.x - s.lookX) * s.attend; s.lookY += (h.look.y - s.lookY) * s.attend;
        s.faceX += (h.look.fx - s.faceX) * s.attend; s.faceY += (h.look.fy - s.faceY) * s.attend;
        pointerActive = performance.now() - POINTER.t < 700;
      }

      // Schweben: der Fisch steht nie still.
      s.y += Math.sin(T * Math.PI * 2 / 3) * 2.2;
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

      if (h.prev && dt > 0) {
        const vy = (s.y - h.prev.y) / dt;
        let dr = s.rot - h.prev.rot;
        dr = ((dr + 540) % 360) - 180;
        const vr = dr / dt;
        const puff = M.cheekPuff ? Math.pow(Math.max(0, Math.sin(T * Math.PI * 2 / 3.2)), 8) * 0.12 : 0;
        stepSpring(h.sp.flop, clamp(-vy * 0.06, -30, 30) + (1 - s.sy) * 70, 170, 9, dt);
        stepSpring(h.sp.swing, clamp(-vr * 0.03, -25, 25), 150, 8, dt);
        stepSpring(h.sp.cheek, clamp((1 - s.sy) * 0.8, -0.12, 0.2) + puff, 300, 12, dt);
        stepSpring(h.sp.perk, M.perk && pointerActive ? -10 : 0, 120, 12, dt);
        stepSpring(h.sp.armL, clamp(-(s.armL - h.prev.armL) / dt * 0.07, -40, 40), 140, 9, dt);
        stepSpring(h.sp.armR, clamp(-(s.armR - h.prev.armR) / dt * 0.07, -40, 40), 140, 9, dt);
      }
      h.prev = { y: s.y, rot: s.rot, armL: s.armL, armR: s.armR };

      updateFx(dt);
      draw(s, {
        blink: blink, flop: h.sp.flop.x, swing: h.sp.swing.x, cheek: h.sp.cheek.x, perk: h.sp.perk.x,
        lagL: h.sp.armL.x, lagR: h.sp.armR.x, quiver: M.quiver || 0, star: M.starSpin || 0, swim: 1
      });
    };

    function drawTear(el, p, x0, y0, dir) {
      if (p >= 0 && p <= 1) {
        el.style.display = "";
        el.setAttribute("transform", "translate(" + n(x0 - dir * p * 4) + " " + n(y0 + p * 22) + ") scale(" + n(Math.min(1, 0.3 + p * 5)) + ")");
        el.setAttribute("opacity", n(p > 0.8 ? (1 - p) / 0.2 : 1));
      } else {
        el.style.display = "none";
      }
    }

    function draw(s, f) {
      const T = h.clock;
      const puff = 1 + f.cheek * 0.35;
      const cx = CENTER[0], cy = CENTER[1];
      P.root.setAttribute("transform",
        "translate(" + n(s.x) + " " + n(s.y) + ") rotate(" + n(s.rot) + " " + cx + " " + cy + ") translate(" + cx + " " + cy + ") scale(" +
        n(s.sx * puff) + " " + n(s.sy / Math.sqrt(puff)) + ") translate(" + -cx + " " + -cy + ")");
      const air = Math.max(0, -s.y), sh = Math.max(0.35, 1 - air / 140);
      P.shadow.setAttribute("transform", "translate(" + n(98 + s.x) + " 176) scale(" + n(sh * s.sx) + " " + n(sh) + ") translate(-98 -176)");
      P.shadow.setAttribute("opacity", s.y > 20 ? 0 : n(0.4 + sh * 0.6));

      const wag = Math.sin(T * Math.PI * 2 / 1.3) * 7 * f.swim;
      P.tail.setAttribute("transform", "rotate(" + n(s.tail + wag - f.swing * 0.6 + f.flop * 0.3) + " " + TAIL_PIVOT[0] + " " + TAIL_PIVOT[1] + ")");
      const ripple = Math.sin(T * Math.PI * 2 / 1.7) * 2.5 * f.swim;
      P.dorsal.setAttribute("transform", "rotate(" + n(s.dorsal + ripple + f.flop * 0.4 + f.perk + f.swing * 0.3) + " " + DORSAL_PIVOT[0] + " " + DORSAL_PIVOT[1] + ")");

      P.face.setAttribute("transform", "translate(" + n(s.faceX) + " " + n(s.faceY) + ")");
      P.tears.setAttribute("transform", "translate(" + n(s.faceX) + " " + n(s.faceY) + ")");
      P.blushL.setAttribute("opacity", n(clamp(s.blush, 0, 1))); P.blushR.setAttribute("opacity", n(clamp(s.blush, 0, 1)));

      const canBlink = s.eyes === "open" || s.eyes === "wide" || s.eyes === "sob" || s.eyes === "star";
      const b = canBlink ? f.blink : 1;
      showV(V.eyeL, s.eyes); showV(V.eyeR, s.eyes);
      const qs = s.eyes === "sob" ? 1 + Math.sin(T * 17) * 0.018 * f.quiver : 1;
      [["eyeL", EYES.L], ["eyeR", EYES.R]].forEach(function (e) {
        const k = e[1].scale * qs;
        P[e[0]].setAttribute("transform", "translate(" + n(e[1].at[0] + s.lookX) + " " + n(e[1].at[1] + s.lookY) + ") scale(" + n(k) + " " + n(k * b) + ")");
      });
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
      P.browL.setAttribute("transform", "translate(" + n(browX) + " " + n(browY + bq) + ") rotate(" + n(-browTilt) + " 49.5 73)");
      P.browR.setAttribute("transform", "translate(" + n(browX) + " " + n(browY - bq) + ") rotate(" + n(browTilt) + " 106.5 74)");

      showV(V.mouth, s.mouth);
      P.mouth.setAttribute("transform", "translate(" + n(MOUTH_AT[0] + (f.quiver ? Math.sin(T * 47) * 0.45 * f.quiver : 0)) + " " + MOUTH_AT[1] + ") scale(" + MOUTH_SCALE + ")");

      drawTear(P.tearL, s.tear, 40, 114, 1);
      drawTear(P.tearR, s.tear2, 112, 118, -1);
      P.trailL.setAttribute("opacity", n(clamp(s.trailL, 0, 1) * 0.7));
      P.trailR.setAttribute("opacity", n(clamp(s.trailR, 0, 1) * 0.7));

      const flutter = Math.sin(T * Math.PI * 2 / 0.8) * 5 * f.swim;
      const lift = EASE.io(clamp((s.armL + 30) / 140, 0, 1));
      const finX = FIN_L.at[0] + (FIN_L.raised[0] - FIN_L.at[0]) * lift, finY = FIN_L.at[1] + (FIN_L.raised[1] - FIN_L.at[1]) * lift;
      P.armL.setAttribute("transform", "translate(" + n(finX) + " " + n(finY) + ") rotate(" + n(s.armL + f.lagL + flutter) + ") scale(" + FIN_L.scale + ")");
      P.armR.setAttribute("transform", "translate(" + FIN_R.at[0] + " " + FIN_R.at[1] + ") rotate(" + n(s.armR + f.lagR - flutter * 1.2) + ") scale(" + FIN_R.scale + ")");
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
      open: "Tipp vom Fisch"
    },
    storageKey: "fisch-greeted"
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
    container.innerHTML = '<div class="fisch-wrap fisch--' + mood + '"><div class="fisch-stage"></div>' +
      '<p class="fisch-label"></p></div>';
    container.querySelector(".fisch-label").textContent = opt("labels", opts.labels)[mood];
    return create(container.querySelector(".fisch-stage"), { mood: mood, bubbles: opts.bubbles });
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
    el.className = "fisch-tip" + (opts.container ? " fisch-tip--inline" : "");
    el.innerHTML =
      '<div class="fisch-tip__bubble">' +
        '<button type="button" class="fisch-tip__close">&times;</button>' +
        '<p class="fisch-tip__title"></p>' +
        '<p class="fisch-tip__text"><span class="fisch-tip__ghost" aria-hidden="true"></span><span class="fisch-tip__typed" aria-hidden="true"></span></p>' +
        '<span class="fisch-sr" role="status" aria-live="polite"></span>' +
        (list.length > 1 ? '<button type="button" class="fisch-tip__more"></button>' : "") +
      "</div>" +
      '<button type="button" class="fisch-tip__figure"></button>';
    (opts.container || document.body).appendChild(el);

    const q = function (sel) { return el.querySelector(sel); };
    const titleEl = q(".fisch-tip__title"), ghost = q(".fisch-tip__ghost"), typed = q(".fisch-tip__typed"), sr = q(".fisch-sr");
    const closeBtn = q(".fisch-tip__close"), figureButton = q(".fisch-tip__figure"), more = q(".fisch-tip__more");
    closeBtn.setAttribute("aria-label", T.close);
    figureButton.setAttribute("aria-label", T.open);
    if (more) more.textContent = T.more;

    const h = create(figureButton, { bubbles: opts.bubbles });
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

  window.Fisch = {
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
