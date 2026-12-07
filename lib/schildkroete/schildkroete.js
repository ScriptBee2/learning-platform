// Schildkröten-Maskottchen – animierter Quiz-, Tipp- und Spiel-Begleiter (SVG + dieselbe kleine 2D-Animations-Engine wie Nacho und der Fisch).
// Charakter: ruhig, ein bisschen schüchtern, taut auf und freut sich dann von Herzen; versteckt sich gern im Panzer.
// Blasen sind ein Effekt, kein Dauerzustand: Clip-Ereignis "bubbles", figure.bubbles(n), abschaltbar mit create(stage, { bubbles: false }).
(function () {
  "use strict";

  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const LINE = "#3f1911";
  function line(width, colour) { return 'stroke="' + (colour || LINE) + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round"'; }
  const CONFETTI = ["#f5c97a", "#60a5fa", "#22d3ee", "#fbbf24", "#c084fc", "#f87171", "#6ee7b7", "#fb923c"];
  const TALK = ["o", "smile", "w", "flat", "o", "smile", "yawn"];

  const EASE = {
    lin: function (t) { return t; },
    in: function (t) { return t * t; },
    out: function (t) { return 1 - (1 - t) * (1 - t); },
    io: function (t) { return 0.5 - Math.cos(Math.PI * t) / 2; },
    back: function (t) { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  // Flossen und Kopf drehen relativ zur Ruhelage (0 = wie im Basisbild), positiv im Uhrzeigersinn (Blick nach links).
  // fFL = vordere Flosse fern (erhoben, hinter dem Hals), fFR = vordere Flosse nah, fBL/fBR = Hinterflossen fern/nah.
  // hide 0…1 zieht Kopf und Flossen in den Panzer.
  const REST = {
    x: 0, y: 0, rot: 0, sx: 1, sy: 1,
    head: 0, headX: 0, headY: 0, hide: 0,
    faceX: 0, faceY: 0, lookX: 0, lookY: 0,
    fFL: 0, fFR: 0, fBL: 0, fBR: 0, tail: 0,
    brow: 0, browY: 0, browTilt: 0,
    blush: 0.95,
    tear: -1, tear2: -1,
    trailL: 0, trailR: 0,
    well: 0,
    sweat: 0,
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
    sad:     { eyes: "sob", mouth: "frown", brow: 1, browY: 2, browTilt: 22, blush: 0.6, hide: 0.3, head: -5, lookY: 1.5,
               fFL: -30, fFR: -8, well: 0.3 },
    ok:      { eyes: "open", mouth: "smile" },
    great:   { eyes: "open", mouth: "big" },
    perfect: { eyes: "star", mouth: "big" },
    tip:     { attend: 1 }
  };

  const MICRO = {
    sad:     { shiver: 0.12, quiver: 1 },
    ok:      { blushPulse: 0.1 },
    great:   { blushPulse: 0.2, cheekPuff: 1 },
    perfect: { starSpin: 1, blushPulse: 0.35 },
    tip:     { perk: 1 },
    game:    { noBreath: 1 }
  };

  // Auftritt: plumpst von oben herein, federt im Panzer nach
  function introPlop(base, extra) {
    return clip(1.1, base, [
      [0,    { y: -150, sx: 0.92, sy: 1.1, fFL: 40, fFR: 70, fBL: -20, fBR: -25, eyes: "wide", mouth: "o", hide: 0 }],
      [0.36, { y: 4, sx: 0.95, sy: 1.06 }, "in"],
      [0.48, { y: 0, sx: 1.14, sy: 0.88, fFL: -20, fFR: -15, fBL: 15, fBR: 15, eyes: "squint" }, "out"],
      [0.66, { y: -7, sx: 0.97, sy: 1.04, eyes: base.eyes || "open", mouth: base.mouth || "smile" }, "out"],
      [0.82, { y: 0, sx: 1.03, sy: 0.98, fFL: base.fFL || 0, fFR: base.fFR || 0, fBL: 0, fBR: 0 }, "in"],
      [1.0,  { sx: 1, sy: 1, hide: base.hide || 0 }, "back"]
    ], extra);
  }

  // Gangarten: diagonale Paare wie bei echten Schildkröten (vorn nah + hinten fern, vorn fern + hinten nah)
  function gait(dur, a, bob, lean, extra) {
    const q = dur / 4;
    return clip(dur, Object.assign({ rot: lean, fFL: -40 }, extra && extra.base), [
      [0,     { fFR: a, fBL: a * 0.8, fFL: -40 - a * 0.7, fBR: -a * 0.7, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0 }],
      [q,     { y: -bob, sy: 1 + bob * 0.006, sx: 1 - bob * 0.004, head: 2.5, rot: lean + 2 }, "out"],
      [2 * q, { fFR: -a, fBL: -a * 0.8, fFL: -40 + a * 0.7, fBR: a * 0.7, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0, rot: lean }, "in"],
      [3 * q, { y: -bob, sy: 1 + bob * 0.006, sx: 1 - bob * 0.004, head: 2.5, rot: lean - 2 }, "out"],
      [dur,   { fFR: a, fBL: a * 0.8, fFL: -40 - a * 0.7, fBR: -a * 0.7, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0, rot: lean }, "in"]
    ], Object.assign({ micro: MICRO.game, blendIn: 0.15 }, extra && extra.opts));
  }

  const CLIPS = {
    rest: clip(1, {}, []), // Ruhepose wie im Basisbild (Vergleich mit dem Basisbild)
    intro_ok: introPlop(BASE.ok, { events: [[0.9, "bubbles"]] }),
    intro_great: introPlop(BASE.great),
    intro_perfect: introPlop(BASE.perfect, { events: [[0.4, "confetti"]] }),
    intro_sad: clip(1.3, BASE.sad, [
      [0,    { y: -90, sy: 1.08, sx: 0.94, eyes: "wide", mouth: "o", brow: 0, hide: 0, head: 0, lookY: 0, well: 0 }],
      [0.38, { y: 0, sy: 1.06, sx: 0.95 }, "in"],
      [0.5,  { y: 0, sy: 0.9, sx: 1.1 }, "out"],
      [0.78, { sy: 1, sx: 1 }, "back"],
      [0.85, { eyes: "sob", mouth: "wobble" }], [1.0, { mouth: "frown" }], [1.1, { mouth: "wobble" }], [1.22, { mouth: "frown" }]
    ], { micro: { quiver: 1 } }),

    // Traurig: Tränen steigen, Schluchzer, zieht den Kopf ein, wischt sich mit der Flosse übers Auge, lugt dann hoffnungsvoll hoch
    sad: clip(7.6, BASE.sad, [
      [0.5, { mouth: "wobble" }], [0.62, { mouth: "frown" }], [0.74, { mouth: "wobble" }], [0.86, { mouth: "frown" }],
      [0.4,  { well: 0.3, shiver: 0 }],
      [1.35, { well: 1, shiver: 0.5 }],
      [1.4,  { tear: 0, well: 1, trailL: 0 }], [1.5, { well: 0.45 }],
      [2.7,  { tear: 1 }, "lin"], [2.71, { tear: -1 }, "lin"], [1.9, { trailL: 0.8 }],
      [1.6,  { sy: 1, y: 0, mouth: "whimper", shiver: 0.5 }],
      [1.72, { sy: 1.04, y: -2 }, "out"], [1.84, { sy: 0.97, y: 0 }, "in"],
      [1.96, { sy: 1.035, y: -1.5 }, "out"], [2.08, { sy: 0.97, y: 0 }, "in"],
      [2.2,  { sy: 1.03, y: -1 }, "out"], [2.32, { sy: 1, y: 0, shiver: 1 }, "in"],
      [2.45, { mouth: "wobble" }], [2.6, { mouth: "frown" }],
      [2.3,  { tear2: 0, trailR: 0 }], [3.5, { tear2: 1 }, "lin"], [3.51, { tear2: -1 }, "lin"], [2.8, { trailR: 0.8 }],
      [2.6,  { hide: 0.3, head: -5, shiver: 1 }],
      [3.3,  { hide: 0.85, head: -9, sx: 1.04, sy: 0.95, shiver: 0.2, well: 0.5 }],
      [3.6,  { hide: 0.85, head: -9, sx: 1.04, sy: 0.95 }],
      [3.72, { sy: 0.99, eyes: "squeeze", mouth: "wail" }, "out"], [3.84, { sy: 0.95 }, "in"],
      [3.96, { sy: 0.99 }, "out"], [4.08, { sy: 0.95 }, "in"],
      [4.1,  { fFL: -30 }],
      [4.4,  { fFL: 48 }, "out"],
      [4.55, { fFL: 40 }], [4.7, { fFL: 50 }], [4.85, { fFL: 40 }], [5.0, { fFL: 50 }],
      [5.25, { fFL: -30, eyes: "sob", lookY: 1.5, well: 0.6 }],
      [5.6,  { hide: 0.45, head: 3, lookY: -2.2, browTilt: 32, browY: 0, mouth: "pout", well: 1, shiver: 0.3, sx: 1, sy: 1 }],
      [6.2,  { mouth: "whimper", sy: 1.025 }], [6.32, { sy: 0.985, mouth: "pout" }], [6.44, { sy: 1 }],
      [6.7,  { hide: 0.45, head: 3, lookY: -2.2, browTilt: 32, browY: 0, well: 1 }],
      [7.2,  { hide: 0.3, head: -5, lookY: 1.5, browTilt: 22, browY: 2, mouth: "frown", well: 0.3, shiver: 0 }],
      [5.2,  { trailL: 0.8, trailR: 0.8 }], [7.6, { trailL: 0, trailR: 0 }]
    ], { still: 5.8, micro: MICRO.sad }),

    // Schon gut: schaut sich um, freut sich verlegen (rot werden), winkt klein, nickt zufrieden, Bläschen
    ok: clip(6.0, BASE.ok, [
      [0.2,  { head: 0, faceX: 0, lookX: 0 }],
      [0.9,  { head: -4, faceX: -3, lookX: -2.5 }],
      [1.6,  { head: -4, faceX: -3, lookX: -2.5 }],
      [2.2,  { head: 4, faceX: 3, lookX: 2.5, headY: -2 }],
      [2.7,  { head: 4, faceX: 3, lookX: 2.5, headY: -2 }],
      [3.0,  { head: 0, faceX: 0, lookX: 0, headY: 0, blush: 0.95, eyes: "open", mouth: "smile" }],
      [3.3,  { eyes: "happy", mouth: "grin", blush: 1, hide: 0.15, fFL: 0 }],
      [3.5,  { fFL: 28 }, "back"], [3.65, { fFL: 12 }], [3.8, { fFL: 28 }], [3.95, { fFL: 12 }],
      [4.25, { fFL: 0, hide: 0, eyes: "open", mouth: "smile" }],
      [4.45, { head: 0 }], [4.6, { head: -6 }, "out"], [4.8, { head: 2 }], [5.0, { head: -4 }, "out"], [5.25, { head: 0 }],
      [5.0,  { mouth: "o" }], [5.25, { mouth: "smile" }]
    ], { events: [[5.05, "bubbles"]], still: 3.4, micro: MICRO.ok }),

    // Super: zwei Freudenhüpfer mit Flossenschlag, Wackeltanz, Winken
    great: clip(4.6, BASE.great, [
      [0.0,  { y: 0, sx: 1, sy: 1, fFL: 0, fFR: 0 }],
      [0.16, { y: 0, sx: 1.12, sy: 0.88, fFL: -20, fFR: -20, eyes: "happy" }, "out"],
      [0.24, { y: 0, sx: 0.92, sy: 1.1 }, "out"],
      [0.52, { y: -38, sx: 1, sy: 1, fFL: 45, fFR: 80, fBL: -20, fBR: -25, head: 6 }, "out"],
      [0.80, { y: 0, sx: 0.94, sy: 1.06 }, "in"],
      [0.88, { y: 0, sx: 1.13, sy: 0.87, fFL: -20, fFR: -20, fBL: 10, fBR: 10, head: 0 }, "out"],
      [1.02, { sx: 0.97, sy: 1.04 }, "out"],
      [1.10, { y: 0, sx: 1.06, sy: 0.94 }],
      [1.16, { y: 0, sx: 0.93, sy: 1.08 }, "out"],
      [1.42, { y: -28, sx: 1, sy: 1, fFL: 40, fFR: 75, fBL: -15, fBR: -20, head: 6 }, "out"],
      [1.68, { y: 0, sx: 0.95, sy: 1.05 }, "in"],
      [1.76, { y: 0, sx: 1.12, sy: 0.88, fFL: -20, fFR: -20, fBL: 10, fBR: 10, head: 0 }, "out"],
      [1.98, { sx: 1, sy: 1, fFL: 0, fFR: 0, fBL: 0, fBR: 0, eyes: "open" }, "back"],
      [2.15, { rot: 0, eyes: "happy", mouth: "big" }],
      [2.27, { rot: 5, fFL: 25, fFR: 30, head: 4 }], [2.39, { rot: -5, fFL: -5, fFR: 5, head: -4 }],
      [2.51, { rot: 5, fFL: 25, fFR: 30, head: 4 }], [2.63, { rot: -5, fFL: -5, fFR: 5, head: -4 }],
      [2.75, { rot: 5, fFL: 25, fFR: 30, head: 4 }], [2.87, { rot: -5, fFL: -5, fFR: 5, head: -4 }],
      [3.05, { rot: 0, fFL: 0, fFR: 0, head: 0, eyes: "open", mouth: "big" }],
      [3.3,  { fFL: 30 }, "back"], [3.45, { fFL: 12 }], [3.6, { fFL: 30 }], [3.75, { fFL: 12 }],
      [4.05, { fFL: 0 }]
    ], { still: 2.27, micro: MICRO.great }),

    // Perfekt: duckt sich, großer Sprung mit Salto, Konfetti, Jubelflattern, stolz mit erhobenem Kopf
    perfect: clip(5.2, BASE.perfect, [
      [0.0,  { y: 0, sx: 1, sy: 1, rot: 0, fFL: 0, fFR: 0 }],
      [0.35, { y: 0, sx: 1.16, sy: 0.84, fFL: -25, fFR: -20, hide: 0.3, eyes: "squint", mouth: "grin" }],
      [0.43, { y: 0, sx: 0.88, sy: 1.15, hide: 0, fFL: 50, fFR: 85, fBL: -25, fBR: -30 }, "out"],
      [0.62, { sx: 0.92, sy: 0.94 }, "out"],
      [0.92, { y: -64 }, "out"],
      [1.18, { sx: 1, sy: 1, eyes: "star", mouth: "big" }, "out"],
      [1.42, { y: 0, sx: 0.93, sy: 1.08 }, "in"],
      [0.43, { rot: 0 }], [1.42, { rot: -360 }],
      [1.52, { y: 0, sx: 1.2, sy: 0.82, fFL: -15, fFR: -10, fBL: 15, fBR: 15 }, "out"],
      [1.78, { sx: 1, sy: 1, fFL: 45, fFR: 80, fBL: 0, fBR: 0 }, "back"],
      [1.95, { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 60 }],
      [2.12, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 85 }, "out"],
      [2.3,  { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 60 }, "in"],
      [2.48, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 85 }, "out"],
      [2.66, { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 60 }, "in"],
      [2.84, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 85 }, "out"],
      [3.02, { y: 0, sx: 1.05, sy: 0.95 }, "in"],
      [3.2,  { sx: 1, sy: 1 }],
      [3.5,  { fFL: 0, fFR: 10, head: 9, headY: -3, sy: 1.03, eyes: "happy", mouth: "w" }, "back"],
      [3.9,  { head: 6 }], [4.2, { head: 10 }], [4.5, { head: 8 }],
      [4.9,  { fFL: 0, fFR: 0, head: 0, headY: 0, sy: 1, eyes: "star", mouth: "big" }],
      [5.2,  { rot: -360 }]
    ], { events: [[1.44, "confetti"]], still: 1.9, micro: MICRO.perfect }),

    // Tipps: lugt schüchtern über den Rand, Augen folgen der Maus
    tipHidden: clip(1, { y: 210 }, []),
    tipPeekIn: clip(1.1, { y: 72, attend: 1 }, [
      [0,    { y: 210, hide: 0.6 }],
      [0.55, { y: 78, sy: 1.05, sx: 0.96, hide: 0.6 }, "out"],
      [0.8,  { y: 74, sy: 1, sx: 1, hide: 0.5 }],
      [1.1,  { hide: 0, headY: -2 }, "back"]
    ]),
    tipPeek: clip(7, { y: 72, attend: 1 }, [
      [1.4, { y: 72, headY: 0 }], [1.8, { y: 62, headY: -3, brow: 0.6, browY: -2 }, "out"], [2.6, { y: 62, headY: -3 }], [3.0, { y: 72, headY: 0, brow: 0, browY: 0 }],
      // schüchtern: kurz einziehen, rot werden, wieder hervorlugen
      [4.3, { hide: 0, blush: 0.95, mouth: "smile" }], [4.6, { hide: 0.7, blush: 1, mouth: "shy", eyes: "happy" }],
      [5.3, { hide: 0.7, eyes: "open", lookY: -1 }], [5.8, { hide: 0, lookY: 0, mouth: "smile" }, "back"]
    ]),
    tipPopUp: clip(1.0, BASE.tip, [
      [0,    { y: 72 }],
      [0.18, { y: 76, sx: 1.08, sy: 0.92, hide: 0.4 }, "out"],
      [0.5,  { y: -16, sx: 0.93, sy: 1.09, hide: 0, fFL: 40, fFR: 70, eyes: "wide", mouth: "o", brow: 1, browY: -4, headY: -3 }, "out"],
      [0.72, { y: 0, sx: 1.1, sy: 0.9, headY: 0 }, "in"],
      [1.0,  { sx: 1, sy: 1, fFL: 0, fFR: 0, eyes: "open", mouth: "smile", brow: 0, browY: 0 }, "back"]
    ]),
    tipEnter: clip(1.9, BASE.tip, [
      [0,    { y: 210, sy: 1.1, sx: 0.93, fFL: 40, fFR: 70 }],
      [0.15, { fFL: -10, fFR: -15 }], [0.3, { fFL: 40, fFR: 70 }], [0.45, { fFL: -10, fFR: -15 }],
      [0.5,  { y: -12, sy: 1.07, sx: 0.95, eyes: "wide", mouth: "o" }, "out"],
      [0.68, { y: 0, sx: 1.1, sy: 0.9, fFL: 0, fFR: 0 }, "in"],
      [0.88, { sx: 1, sy: 1, rot: 0 }, "back"],
      [0.9,  { fFL: 28, eyes: "happy", mouth: "big", blush: 1 }],
      [1.05, { fFL: 12 }], [1.1, { rot: 4 }], [1.2, { fFL: 28 }],
      [1.35, { fFL: 12 }], [1.5, { fFL: 28 }], [1.6, { rot: 4 }],
      [1.9,  { fFL: 0, rot: 0, eyes: "open", mouth: "smile", blush: 0.95 }]
    ]),
    idleCalm: clip(4.4, BASE.tip, [
      [1.2, { head: 0, faceX: 0, fFR: 0, fFL: 0 }], [1.9, { head: -3, faceX: -2, fFR: 6, fFL: -4 }],
      [3.0, { head: -3, faceX: -2, fFR: 6, fFL: -4 }], [3.7, { head: 0, faceX: 0, fFR: 0, fFL: 0 }]
    ]),
    // neugierig: Hals lang machen, umschauen, Brauen hoch
    idleLook: clip(4.4, BASE.tip, [
      [0.2, { attend: 1, faceX: 0, lookX: 0, head: 0, headY: 0, brow: 0, browY: 0 }],
      [0.7, { attend: 0, faceX: -4, lookX: -3, head: -3, headY: -5, headX: -2, brow: 0.8, browY: -2 }],
      [1.7, { faceX: -4, lookX: -3, head: -3, headY: -5, headX: -2 }],
      [2.1, { faceX: 4, lookX: 3, head: 4, headY: -5, headX: 1 }],
      [3.0, { faceX: 4, lookX: 3, head: 4, headY: -5, headX: 1, brow: 0.8, browY: -2 }],
      [3.6, { attend: 1, faceX: 0, lookX: 0, head: 0, headY: 0, headX: 0, brow: 0, browY: 0 }]
    ]),
    // schüchtern: merkt, dass es angeschaut wird, wird rot, zieht den Kopf ein, lugt, kommt lächelnd wieder heraus
    idleShy: clip(4.8, BASE.tip, [
      [0.3, { blush: 0.95, hide: 0, mouth: "smile", eyes: "open" }],
      [0.7, { blush: 1, mouth: "shy" }],
      [1.0, { hide: 0.8, eyes: "happy", head: -6, fFL: -40, fFR: 20 }, "out"],
      [1.9, { hide: 0.8, eyes: "open", lookY: -1.5, lookX: 1.5 }],
      [2.4, { hide: 0.55, lookY: -2, brow: 0.7, browY: -2 }],
      [2.9, { hide: 0.55, lookY: -2 }],
      [3.4, { hide: 0, head: 0, fFL: 0, fFR: 0, lookY: 0, lookX: 0, brow: 0, browY: 0, mouth: "smile", eyes: "happy" }, "back"],
      [3.9, { eyes: "open", blush: 0.95 }]
    ]),
    idleBubble: clip(3.4, BASE.tip, [
      [0.3,  { attend: 0, sx: 1, sy: 1, mouth: "smile", lookY: 0 }],
      [0.6,  { sx: 0.96, sy: 1.04, mouth: "o", lookY: -2.5, head: 4 }],
      [0.75, { sx: 1.02, sy: 0.98 }], [0.9, { sx: 0.98, sy: 1.02 }],
      [1.05, { sx: 1.02, sy: 0.98 }], [1.2, { sx: 0.98, sy: 1.02 }],
      [1.5,  { sx: 1, sy: 1, lookY: -2.5 }],
      [1.7,  { mouth: "smile", eyes: "happy" }],
      [2.5,  { eyes: "open", lookY: 0, head: 0 }],
      [2.7,  { attend: 1 }]
    ], { events: [[0.7, "bubbles"]] }),
    idleYawn: clip(4.2, BASE.tip, [
      [0.3, { attend: 0, sy: 1, sx: 1, fFL: 0, fFR: 0, head: 0, headY: 0 }],
      [0.9, { sy: 1.05, sx: 0.97, fFL: 45, fFR: 80, head: 9, headY: -5, eyes: "closed", mouth: "yawn" }],
      [1.9, { sy: 1.06, sx: 0.96, fFL: 50, fFR: 85, head: 10, headY: -6 }],
      [2.1, { head: 7 }], [2.2, { head: 11 }], [2.3, { head: 9 }],
      [2.7, { sy: 0.97, sx: 1.03, fFL: 0, fFR: 0, head: -6, headY: 2, mouth: "flat", eyes: "sleepy" }],
      [3.2, { head: -8, headY: 3 }],
      [3.45, { head: 0, headY: 0, sy: 1, sx: 1, eyes: "open", mouth: "smile", brow: 0.5, browY: -2 }, "back"],
      [3.8, { brow: 0, browY: 0, attend: 1 }]
    ]),
    // träumerisch in der Luft paddeln (Meeresschildkröte)
    idleSwim: clip(3.6, BASE.tip, [
      [0.2, { attend: 0, fFL: 0, fFR: 0, y: 0, eyes: "open" }],
      [0.6, { fFL: 40, fFR: 75, y: -4, rot: -2, eyes: "happy" }, "out"],
      [1.0, { fFL: -15, fFR: -20, y: -1, rot: 1 }],
      [1.4, { fFL: 40, fFR: 75, y: -5, rot: -2 }, "out"],
      [1.8, { fFL: -15, fFR: -20, y: -1, rot: 1 }],
      [2.3, { fFL: 0, fFR: 0, y: 0, rot: 0 }],
      [2.6, { eyes: "open", attend: 1 }]
    ], { events: [[1.5, "bubbles"]] }),
    // erklärt: hält die ferne Vorderflosse nach vorn wie einen Zeigestock, nickt, eine Braue hoch
    tipTalk: clip(2.4, { attend: 0.6, mouth: "grin", fFL: -22, fFR: 10, brow: 0.8, browY: -2 }, [
      [0.3, { sy: 1.02, head: 2 }], [0.6, { fFL: -12, rot: 2, faceX: 2, head: -2 }], [0.9, { sy: 0.99, fFL: -26 }],
      [1.2, { fFL: -18, rot: 0, faceX: 0, head: 2 }], [1.5, { sy: 1.02 }],
      [1.8, { fFL: -8, rot: -2, faceX: -1, head: -1 }], [2.1, { sy: 0.99, fFL: -24 }]
    ]),
    tipHop: clip(0.8, BASE.tip, [
      [0.1,  { y: 0, sx: 1.08, sy: 0.92 }, "out"],
      [0.36, { y: -22, sx: 0.95, sy: 1.06, fFL: 35, fFR: 65, eyes: "wide", mouth: "o" }, "out"],
      [0.58, { y: 0, sx: 1.08, sy: 0.92 }, "in"],
      [0.8,  { sx: 1, sy: 1, fFL: 0, fFR: 0, eyes: "open", mouth: "smile" }, "back"]
    ]),
    tipBye: clip(1.4, { y: 72, attend: 1 }, [
      [0,    { y: 0, sx: 1, sy: 1 }],
      [0.15, { fFL: 28, eyes: "happy", mouth: "big" }],
      [0.3, { fFL: 12 }], [0.45, { fFL: 28 }], [0.6, { fFL: 12 }],
      [0.75, { fFL: 0, eyes: "open", mouth: "shy", hide: 0 }],
      [0.9,  { y: 0, sx: 1.05, sy: 0.95, hide: 0.6 }, "out"],
      [1.05, { y: -6, sx: 0.97, sy: 1.04 }, "out"],
      [1.2,  { sy: 1.05 }]
    ]),

    // Spiele (Seitscroller): die Figur bewegt nur ihre Pose, die Position steuert das Spiel.
    stand: clip(4.4, {}, [
      [1.2, { head: 0, fFR: 0 }], [1.9, { head: -2, fFR: 5 }], [3.0, { head: -2, fFR: 5 }], [3.7, { head: 0, fFR: 0 }]
    ]),
    walk: gait(0.9, 30, 3, 0, { base: { mouth: "smile" } }),
    run: gait(0.46, 42, 6, -6, { base: { mouth: "grin", headX: -2, headY: 1 } }),
    swim: clip(1.3, { rot: -4, mouth: "smile", headX: -2 }, [
      [0,    { fFL: 45, fFR: 80, fBL: -25, fBR: -30, y: -2 }],
      [0.55, { fFL: -25, fFR: -25, fBL: 10, fBR: 10, y: 1, sy: 0.98 }, "io"],
      [1.3,  { fFL: 45, fFR: 80, fBL: -25, fBR: -30, y: -2, sy: 1 }, "io"]
    ], { micro: MICRO.game, blendIn: 0.2 }),
    // Sprung auf der Stelle: Ducken (bis 14 %), Absprung (22 %), Flug mit ausgebreiteten Flossen, Landung (ab 80 %), Nachfedern
    jump: clip(0.62, { mouth: "grin" }, [
      [0,    { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, hide: 0 }],
      [0.09, { sx: 1.14, sy: 0.84, fFL: -55, fFR: -20, fBL: 15, fBR: 15, hide: 0.25, eyes: "squint" }, "out"],
      [0.14, { sx: 0.88, sy: 1.14, hide: 0, eyes: "open", mouth: "big" }, "out"],
      [0.26, { sx: 0.96, sy: 1.05, fFL: 35, fFR: 80, fBL: -25, fBR: -30, head: 6 }, "out"],
      [0.42, { sx: 1, sy: 1, eyes: "happy" }],
      [0.5,  { fFL: 10, fFR: 40, fBL: 10, fBR: 10, head: -3, eyes: "open" }],
      [0.53, { sx: 1.16, sy: 0.84, fFL: -50, fFR: -15, fBL: 15, fBR: 15, head: -6, eyes: "squint", mouth: "wobble" }, "in"],
      [0.6,  { eyes: "open", mouth: "grin" }],
      [0.62, { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.06 }),
    // Flugphase und Landung einzeln, wenn ein Spiel die Luftzeit selbst bestimmt
    air: clip(0.8, { fFL: 35, fFR: 80, fBL: -25, fBR: -30, head: 6, eyes: "happy", mouth: "big" }, [
      [0, { fFL: 35, fFR: 80 }], [0.4, { fFL: 20, fFR: 65 }], [0.8, { fFL: 35, fFR: 80 }]
    ], { micro: MICRO.game, blendIn: 0.12 }),
    land: clip(0.3, { mouth: "grin" }, [
      [0,    { sx: 1.16, sy: 0.84, fFL: -50, fFR: -15, fBL: 15, fBR: 15, head: -6, eyes: "squint", mouth: "wobble" }],
      [0.2,  { eyes: "open", mouth: "grin" }],
      [0.3,  { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.04 }),
    // Stolpern: kippt nach vorn, rudert mit den Flossen, Schweißtropfen, fängt sich wieder
    trip: clip(0.7, { mouth: "oops" }, [
      [0,    { rot: 0, fFL: -40, fFR: 0, eyes: "open", sweat: 0 }],
      [0.12, { rot: -14, y: 2, sx: 1.05, sy: 0.95, fFL: 30, fFR: 70, fBL: -20, fBR: -25, eyes: "wide", head: -8, sweat: 1 }, "out"],
      [0.24, { fFL: -20, fFR: 10 }], [0.34, { fFL: 30, fFR: 75, rot: -10 }],
      [0.46, { rot: 6, y: 0, sx: 0.97, sy: 1.03, fFL: -10, fFR: 20, eyes: "squeeze", head: 4 }, "out"],
      [0.6,  { rot: 0, sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, eyes: "open", head: 0, mouth: "flat" }, "back"],
      [0.7,  { sweat: 0.6 }]
    ], { micro: MICRO.game, blendIn: 0.05 }),
    // Jubel nach einer gelungenen Runde
    cheer: clip(1.0, { eyes: "happy", mouth: "big" }, [
      [0,    { y: 0, sx: 1, sy: 1, fFL: 0, fFR: 0 }],
      [0.12, { sx: 1.1, sy: 0.9 }, "out"],
      [0.38, { y: -20, sx: 0.95, sy: 1.06, fFL: 45, fFR: 85, head: 6 }, "out"],
      [0.6,  { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.72, { fFL: 25, fFR: 60 }], [0.84, { fFL: 45, fFR: 85 }],
      [1.0,  { sx: 1, sy: 1, fFL: 0, fFR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game })
  };
  ["tipPeek", "tipTalk", "idleCalm", "idleLook", "idleShy", "idleBubble", "idleYawn", "idleSwim"].forEach(function (k) { CLIPS[k].micro = MICRO.tip; });
  const IDLE = ["idleCalm", "idleCalm", "idleLook", "idleShy", "idleCalm", "idleBubble", "idleSwim", "idleYawn"];

  function n(v) { return Math.round(v * 100) / 100; }

  // <traced> erzeugt von tmp/schildkroete/fit/build.py aus dem Basisbild – nicht von Hand ändern
  const TRACED = {
    stroke: 2.0,
    colours: {"skin": "#ade16f", "skinshade": "#7eb44e", "spot": "#319e3d", "shell": "#6cb138", "shelldark": "#2c8431", "plastron": "#fde9a2", "plastronshade": "#dab570", "light": "#e5fbb4", "blush": "#f99d9a", "line": "#3f1911", "shadow": "#d2c4b3", "seam": "#8c6c33", "under": "#d7a762"},
    parts: {
      flipFL: {"pivot": [77, 120], "shape": "M-28.4 -9.7C-27.8 -9.9 -27.7 -9.9 -27.2 -9.8C-26.7 -9.7 -26 -9.6 -25.1 -9.3C-24.2 -9 -22.6 -8.2 -21.8 -7.9C-21 -7.7 -21.3 -8.1 -20.5 -7.7C-19.6 -7.3 -17.7 -6.2 -16.6 -5.5C-15.4 -4.8 -14.7 -4 -13.8 -3.4C-12.9 -2.8 -11.7 -2 -11 -1.9C-10.3 -1.9 -10.3 -2.3 -9.4 -3.2C-8.5 -4 -6.5 -6.5 -5.7 -7.2C-5 -8 -5.2 -7.6 -4.9 -7.6C-4.7 -7.6 -4.5 -7.6 -4.2 -7.4C-4 -7.2 -3.7 -7.1 -3.6 -6.3C-3.4 -5.5 -3.4 -3.9 -3.1 -2.6C-2.8 -1.3 -2.5 -0 -1.8 1.6C-1.1 3.2 0.8 6 1.3 7.1C1.8 8.1 1.5 7.6 1.3 8C1.1 8.5 1 8.9 0.3 9.8C-0.5 10.7 -2.2 12.6 -3.4 13.5C-4.5 14.4 -5.5 14.8 -6.5 15.3C-7.5 15.7 -8.6 15.9 -9.4 16.1C-10.3 16.2 -10.6 16.3 -11.5 16.3C-12.4 16.2 -13.3 16.2 -14.7 15.8C-16.1 15.5 -18.5 14.5 -19.7 14.1C-20.8 13.6 -20.5 13.7 -21.5 12.9C-22.6 12.1 -24.9 10.3 -26 9.4C-27 8.4 -27.2 8.2 -27.8 7.2C-28.4 6.2 -29.1 4.2 -29.5 3.4C-30 2.5 -30.1 2.9 -30.5 2.1C-30.9 1.2 -31.5 -0.5 -31.8 -1.7C-32.1 -3 -32.3 -4.7 -32.2 -5.6C-32.2 -6.6 -31.8 -7.2 -31.6 -7.7C-31.3 -8.2 -31.3 -8.2 -30.8 -8.6C-30.3 -8.9 -29 -9.5 -28.4 -9.7ZM-29.1 2.5C-29.2 2.5 -29.3 2.8 -29.3 2.9C-29.2 3.1 -28.9 3.2 -28.9 3.2C-28.8 3.1 -28.7 2.8 -28.8 2.7C-28.8 2.5 -29.1 2.4 -29.1 2.5ZM2.2 -7C2.3 -7 2.6 -6.8 2.9 -6.8C3.2 -6.8 3.6 -7.1 4.1 -6.9C4.5 -6.8 5.2 -6.2 5.7 -5.6C6.3 -5.1 6.8 -4.3 7.1 -3.7C7.4 -3.1 7.6 -2.7 7.7 -2.1C7.8 -1.6 7.9 -0.7 7.9 -0.5C7.8 -0.2 7.8 -0.3 7.4 -0.6C6.9 -0.8 5.7 -1.8 5.2 -2C4.8 -2.3 4.8 -1.9 4.5 -2C4.3 -2.2 3.9 -2.6 3.8 -2.8C3.6 -3 3.6 -2.9 3.6 -3.1C3.7 -3.3 4.3 -3.3 4 -3.9C3.8 -4.5 2.3 -6 2 -6.5C1.6 -7 1.9 -6.7 1.9 -6.8C2 -6.9 2 -7 2.2 -7ZM1.9 3.8C2.3 3.9 4.5 5.2 5.1 5.6C5.7 5.9 5.4 5.7 5.2 5.9C5 6.1 4.2 6.8 3.8 6.9C3.3 6.9 2.7 6.4 2.4 6.2C2.1 6 2.1 5.9 2.2 5.7C2.2 5.5 2.5 5.3 2.5 5C2.4 4.7 1.4 3.7 1.9 3.8Z", "outline": "M-28.1 -10.2C-27 -10.3 -25.1 -9.9 -24.4 -9.7C-23.6 -9.5 -23.7 -9.3 -23.5 -9.2C-23.2 -9.1 -23.3 -9.3 -22.8 -9.2C-22.3 -9.1 -21.7 -8.9 -20.7 -8.4C-19.6 -7.9 -17.9 -7.1 -16.4 -6.2C-14.8 -5.2 -12.4 -2.9 -11.2 -2.8C-9.9 -2.7 -9.3 -4.8 -8.7 -5.5C-8.2 -6.1 -8.3 -6.4 -8.1 -6.7C-7.8 -7 -7.6 -7.1 -7.4 -7.2C-7.1 -7.3 -7 -7 -6.6 -7.2C-6.2 -7.5 -5.4 -8.4 -5.1 -8.6C-4.8 -8.9 -4.8 -8.7 -4.7 -8.7C-4.6 -8.7 -4.5 -9 -4.6 -8.6C-4.7 -8.2 -4.6 -7.2 -5.3 -6.2C-6.1 -5.2 -8.1 -3.5 -8.9 -2.6C-9.8 -1.7 -10.1 -1.1 -10.5 -0.7C-10.9 -0.3 -11 -0.2 -11.2 -0.3C-11.4 -0.3 -10.6 -0.2 -11.7 -1.1C-12.8 -1.9 -16.3 -4.2 -18 -5.2C-19.6 -6.1 -20.6 -6.6 -21.5 -7C-22.5 -7.5 -22.9 -7.6 -23.7 -7.8C-24.5 -8.1 -25.6 -8.4 -26.3 -8.6C-27 -8.7 -27.4 -8.8 -28 -8.7C-28.5 -8.7 -29.1 -8.5 -29.6 -8.3C-30.1 -8.1 -30.5 -7.7 -30.8 -7.4C-31.1 -7.1 -31.2 -6.8 -31.3 -6.3C-31.4 -5.8 -31.2 -4.7 -31.2 -4.3C-31.3 -3.8 -31.6 -4.5 -31.4 -3.5C-31.2 -2.5 -30.4 0.6 -29.9 2C-29.4 3.4 -28.8 4 -28.4 4.8C-27.9 5.5 -27.3 6 -27 6.4C-26.8 6.7 -27.3 6.4 -26.7 7.1C-26.2 7.7 -24.6 9.2 -23.7 10C-22.7 10.8 -21.8 11.4 -21.1 11.9C-20.4 12.4 -20.4 12.6 -19.3 13C-18.2 13.5 -15.8 14.4 -14.5 14.8C-13.2 15.1 -12.4 15.1 -11.6 15.1C-10.8 15.2 -10.5 15.1 -9.7 15C-8.9 14.9 -7.9 14.7 -7 14.3C-6 13.9 -5.1 13.4 -4.1 12.7C-3.2 12 -2 10.8 -1.3 10.1C-0.6 9.3 -0.3 8.5 0.1 8.2C0.4 8 0.4 8.3 0.5 8.5C0.7 8.6 1 9 1.1 9.2C1.1 9.4 1.5 8.9 1 9.5C0.6 10 -0.7 11.7 -1.4 12.5C-2.1 13.3 -2.4 13.5 -3.2 14C-3.9 14.5 -5 15.2 -6 15.7C-7 16.1 -8.1 16.4 -9 16.6C-10 16.8 -11 16.8 -11.9 16.8C-12.8 16.8 -13.9 16.6 -14.4 16.5C-14.9 16.4 -14.7 16.3 -15 16.2C-15.3 16.1 -15.8 16.2 -16.3 16C-16.8 15.9 -17.5 15.7 -18 15.5C-18.6 15.2 -19 14.8 -19.5 14.6C-19.9 14.3 -20.3 14.3 -20.7 14.1C-21 14 -21.3 13.5 -21.5 13.4C-21.8 13.3 -21.4 13.8 -22.1 13.3C-22.8 12.8 -24.7 11.4 -25.7 10.4C-26.8 9.4 -27.6 8.7 -28.5 7.4C-29.4 6.2 -30.6 4.2 -31.3 2.8C-32 1.3 -32.3 -0.1 -32.6 -1.1C-32.8 -2 -32.8 -2.1 -32.9 -2.7C-33 -3.4 -33 -4.4 -33 -5C-33 -5.5 -33 -5.6 -32.9 -6C-32.7 -6.4 -32.6 -6.9 -32.3 -7.4C-32 -7.9 -31.9 -8.6 -31.2 -9.1C-30.5 -9.5 -29.3 -10.1 -28.1 -10.2Z", "lines": "", "shade": "M-2.8 3.1C-2.7 2.7 -2.9 2.6 -2.4 3.2C-2 3.9 -0.3 6.3 -0 7.2C0.3 8.1 -0.1 7.9 -0.5 8.6C-1 9.3 -2 10.6 -2.8 11.3C-3.6 12.1 -4.5 12.7 -5.4 13.3C-6.4 13.8 -7.8 14.4 -8.4 14.6C-9.1 14.7 -9.3 14.4 -9.5 14.4C-9.7 14.5 -9.6 14.7 -9.8 14.8C-10.1 14.9 -10.7 15 -11.1 15C-11.4 14.9 -11.5 14.6 -12 14.6C-12.4 14.5 -13 14.9 -13.7 14.8C-14.4 14.7 -14.9 14.7 -16.3 14.1C-17.6 13.5 -20.4 12.1 -21.9 11.2C-23.4 10.2 -24.4 9.2 -25.4 8.1C-26.3 7 -27.3 5.1 -27.6 4.5C-27.9 3.9 -28 3.7 -27.1 4.4C-26.2 5.1 -23.7 7.6 -22.2 8.7C-20.8 9.8 -19.7 10.4 -18.4 11C-17.1 11.6 -15.4 12 -14.2 12.2C-13 12.5 -12.1 12.5 -11.1 12.4C-10.1 12.2 -9.2 12.1 -8.2 11.5C-7.1 10.9 -5.7 9.7 -5 8.8C-4.2 7.9 -3.8 7 -3.5 6.1C-3.1 5.1 -3 3.6 -2.8 3.1Z", "light": "M-28.3 -8.3C-27.7 -8.4 -27.2 -8.4 -26.2 -8.2C-25.3 -8 -23.7 -7.6 -22.6 -7.2C-21.5 -6.8 -20.6 -6.5 -19.7 -5.9C-18.7 -5.4 -16.9 -4.5 -16.8 -4.1C-16.6 -3.7 -17.3 -3.3 -18.6 -3.7C-19.9 -4.1 -23.2 -5.7 -24.5 -6.2C-25.8 -6.7 -25.8 -6.6 -26.4 -6.7C-27 -6.7 -27.6 -6.6 -28 -6.4C-28.4 -6.1 -28.6 -5.9 -28.9 -5.4C-29.1 -5 -29.3 -4.6 -29.4 -3.8C-29.4 -3 -29.4 -1.8 -29.3 -0.9C-29.2 0.1 -28.7 1.5 -28.7 2.1C-28.6 2.6 -28.9 2.4 -29.1 2.3C-29.2 2.2 -29.4 2.2 -29.6 1.7C-29.8 1.1 -30 -0.3 -30.2 -1C-30.4 -1.6 -30.7 -1.3 -30.8 -2.1C-31 -2.9 -31.2 -4.7 -31 -5.6C-30.9 -6.6 -30.6 -7.2 -30.1 -7.6C-29.7 -8 -29 -8.2 -28.3 -8.3ZM-5.2 -6.1C-4.4 -6.8 -4.9 -6.2 -4.8 -6.1C-4.7 -6.1 -4.6 -6 -4.8 -5.6C-4.9 -5.3 -5.3 -4.8 -5.9 -4.1C-6.5 -3.3 -7.9 -1.8 -8.4 -1.2C-9 -0.7 -9.1 -0.8 -9.2 -0.9C-9.4 -0.9 -9.4 -1.3 -9.4 -1.5C-9.3 -1.8 -9.7 -1.4 -9 -2.1C-8.3 -2.9 -5.9 -5.5 -5.2 -6.1ZM-15.3 -3.1C-14.9 -2.9 -13.3 -1.9 -12.8 -1.5C-12.4 -1.2 -12.6 -1.1 -12.6 -1C-12.7 -0.8 -13 -0.6 -13.2 -0.6C-13.5 -0.6 -13.9 -0.7 -14.2 -1.1C-14.6 -1.4 -15.2 -2.3 -15.4 -2.6C-15.6 -3 -15.8 -3.3 -15.3 -3.1Z", "spots": "M-18.3 -3.5C-18.1 -3.6 -18.5 -4 -17.8 -3.5C-17.2 -3 -14.9 -1.4 -14.3 -0.7C-13.7 0 -14.1 0.3 -14.2 0.7C-14.2 1.1 -14.5 1.6 -14.8 1.8C-15.1 1.9 -15.4 1.8 -15.8 1.7C-16.1 1.6 -16.3 1.6 -16.7 1.3C-17.2 1 -17.9 0.3 -18.3 -0.3C-18.7 -0.8 -18.9 -1.6 -19 -2C-19 -2.5 -18.9 -2.7 -18.8 -2.9C-18.7 -3.2 -18.4 -3.4 -18.3 -3.5Z"},
      flipBL: {"pivot": [101, 139], "shape": "M-8.9 -5C-6.6 -5.1 2.4 -5.2 4.6 -5C6.9 -4.8 4.6 -4.3 4.8 -3.9C4.9 -3.6 5.4 -3.4 5.6 -3C5.8 -2.6 6 -2 6.1 -1.6C6.2 -1.2 5.9 -1.1 6 -0.8C6.2 -0.6 6.6 -0.3 6.7 -0C6.8 0.2 6.6 0.3 6.7 0.6C6.9 0.8 7.3 1.2 7.5 1.4C7.6 1.7 7.7 1.8 7.6 1.9C7.5 2.1 7.4 2.3 6.9 2.3C6.4 2.2 5.2 2 4.5 1.8C3.7 1.7 2.8 1.6 2.2 1.4C1.7 1.1 1.6 0.7 1.2 0.6C0.9 0.5 1.2 1 0.4 0.9C-0.5 0.7 -2.3 0.2 -3.8 -0.4C-5.4 -1 -8 -2 -8.9 -2.7C-9.8 -3.4 -9.1 -4.1 -9.1 -4.5C-9 -4.9 -11.1 -4.9 -8.9 -5ZM-6.6 0.2C-5.4 0.4 -3 1.5 -0.7 2.1C1.6 2.7 5.6 3.4 7.1 4C8.6 4.5 7.8 4.8 8.1 5.5C8.4 6.2 8.9 7.4 9.1 8.1C9.2 8.8 9.1 9.2 9.1 9.6C9 10.1 9 10.3 8.7 10.6C8.4 10.9 7.8 11.4 7.2 11.6C6.6 11.8 6.3 11.9 5.2 11.7C4.2 11.5 2.3 11.1 1.1 10.6C-0 10.2 -0.9 9.7 -1.8 9.1C-2.7 8.5 -3.5 7.8 -4.3 7C-5 6.2 -5.8 5.1 -6.4 4.2C-6.9 3.4 -7.4 2.5 -7.6 2C-7.8 1.5 -7.8 1.6 -7.8 1.4C-7.8 1.3 -7.8 1.2 -7.6 0.9C-7.4 0.7 -7.7 -0 -6.6 0.2Z", "outline": "M-8.5 0.9C-8.1 1 -7.1 1.3 -6.6 1.8C-6.1 2.2 -6 2.9 -5.5 3.7C-5 4.4 -4.1 5.7 -3.3 6.4C-2.6 7.2 -1.9 7.6 -1.2 8.2C-0.4 8.7 0.6 9.2 1.4 9.5C2.2 9.9 3.1 10.1 3.9 10.3C4.7 10.5 5.6 10.7 6.2 10.6C6.9 10.6 7.4 10.4 7.7 10.1C8 9.9 8.2 9.9 8.1 9.2C8 8.5 7.2 6.3 7.1 5.7C7 5.1 7.2 5.5 7.5 5.5C7.7 5.5 8.3 5.4 8.7 5.7C9 6 9.3 6.9 9.5 7.4C9.7 7.9 9.8 8.2 9.8 8.7C9.8 9.1 9.7 9.8 9.6 10.2C9.5 10.6 9.5 10.7 9.3 11C9 11.3 8.5 11.8 8 12C7.5 12.2 7 12.3 6.2 12.3C5.5 12.4 4.6 12.3 3.6 12.1C2.6 11.9 1.4 11.5 0.3 10.9C-0.8 10.4 -2.3 9.3 -3.1 8.8C-3.8 8.3 -3.8 8.3 -4.1 8C-4.4 7.6 -4.6 7.1 -4.9 6.8C-5.2 6.5 -5.4 6.8 -5.9 6.1C-6.4 5.5 -7.5 3.7 -8 2.9C-8.4 2.1 -8.5 1.8 -8.6 1.4C-8.7 1.1 -8.8 0.9 -8.5 0.9Z", "lines": "", "shade": "M-1.5 3.2C-0.1 3.5 4.9 4.4 6.4 5.2C7.9 5.9 7.3 7 7.5 7.8C7.7 8.6 8 9.5 7.5 9.9C7.1 10.3 5.4 10.3 4.8 10.2C4.1 10.1 3.8 9.6 3.4 9.4C3 9.3 3.1 9.6 2.5 9.4C2 9.2 0.6 8.3 0.2 8.1C-0.3 7.8 -0.1 8 -0 7.8C0 7.5 0.4 7.1 0.4 6.7C0.4 6.3 0.2 5.6 -0.2 5.1C-0.6 4.7 -1.7 4.3 -2 4.1C-2.3 3.8 -2 3.6 -1.9 3.5C-1.8 3.3 -2.9 2.9 -1.5 3.2Z", "light": "", "spots": ""},
      tail: {"pivot": [151, 126], "shape": "M-7 -6C-5.6 -7.7 -0.4 -5.5 0.9 -5.3C2.2 -5.1 1 -5.1 0.9 -4.9C0.8 -4.7 0.3 -4.3 0.2 -4C0.1 -3.8 -0.3 -3.9 0.2 -3.2C0.8 -2.5 3 -0.6 3.6 0.2C4.2 1 3.8 1.3 3.8 1.6C3.8 2 3.7 2.2 3.5 2.4C3.3 2.7 3.2 2.9 2.7 3.1C2.2 3.4 1.1 3.6 0.6 3.9C0 4.1 0.6 4.7 -0.6 4.9C-1.9 5 -5.9 6.7 -7 4.9C-8 3.1 -8.3 -4.3 -7 -6ZM2.6 -4.8C3.3 -4.8 4.2 -4.2 5.7 -4C7.3 -3.9 10.7 -3.9 11.9 -3.7C13.1 -3.6 12.7 -3.4 12.9 -3.1C13.1 -2.7 13.5 -2.6 13.3 -1.9C13.1 -1.2 12.4 0.3 11.8 1.1C11.2 2 10.7 2.5 9.7 3.2C8.8 4 7 5.2 6 5.8C5.1 6.4 4.8 6.5 4.1 6.8C3.4 7.1 2.4 7.5 1.7 7.5C1.1 7.5 0.6 6.9 0.3 6.7C0.1 6.5 0.1 6.3 0.1 6.1C0 5.9 0 5.9 0.2 5.6C0.3 5.4 0.4 5.1 1 4.8C1.5 4.4 2.9 3.8 3.5 3.4C4.1 3 4.3 2.7 4.5 2.3C4.7 2 4.8 1.7 4.8 1.4C4.8 1.2 4.8 1.1 4.7 0.8C4.6 0.5 4.5 0.1 4.1 -0.3C3.7 -0.8 2.7 -1.4 2.3 -1.9C1.9 -2.3 1.7 -2.6 1.6 -3C1.5 -3.3 1.6 -3.7 1.7 -4C1.9 -4.3 2 -4.8 2.6 -4.8ZM2.3 -4.3C2.2 -4.3 2.1 -4 2.1 -3.9C2.1 -3.8 2.4 -3.6 2.5 -3.7C2.6 -3.7 2.8 -3.9 2.7 -4C2.7 -4.1 2.4 -4.4 2.3 -4.3Z", "outline": "M4.9 -4.6C5.3 -4.6 5.8 -4.3 6.9 -4.3C8 -4.2 10.4 -4.3 11.3 -4.3C12.2 -4.2 12.2 -4.2 12.5 -4.1C12.8 -4 12.9 -4 13.1 -3.7C13.4 -3.5 13.8 -3.1 13.9 -2.7C14 -2.3 13.8 -1.8 13.7 -1.4C13.6 -1 13.7 -0.9 13.3 -0.3C12.9 0.3 12.4 1.4 11.5 2.3C10.6 3.3 8.7 4.7 7.8 5.3C6.9 6 6.6 6 6.2 6.2C5.9 6.4 5.8 6.4 5.5 6.3C5.2 6.3 4.7 6.3 4.5 6.2C4.3 6.1 3.5 6.4 4.3 5.7C5.1 5.1 8.2 3.1 9.3 2.2C10.4 1.4 10.5 1.1 10.9 0.5C11.4 -0 11.8 -0.8 12 -1.2C12.2 -1.6 12.2 -1.8 12.2 -2C12.1 -2.2 12 -2.4 11.9 -2.5C11.7 -2.7 11.9 -2.7 11.2 -2.8C10.5 -2.8 8.9 -2.6 7.9 -2.7C6.8 -2.8 5.5 -3.1 5 -3.3C4.4 -3.5 4.6 -3.6 4.5 -3.8C4.5 -4 4.6 -4.3 4.7 -4.4C4.7 -4.5 4.5 -4.6 4.9 -4.6Z", "lines": "", "shade": "M10.2 -0.9C10.9 -1.3 10.5 -1 10.6 -0.8C10.7 -0.6 10.9 -0.2 10.7 0.3C10.4 0.7 9.9 1.3 9.2 2C8.4 2.6 6.8 3.8 6 4.2C5.3 4.7 5 4.6 4.8 4.6C4.5 4.6 4.4 4.5 4.6 4.2C4.8 3.9 5.6 3.2 5.8 2.7C6.1 2.2 5.6 1.9 6.3 1.3C7 0.7 9.5 -0.5 10.2 -0.9Z", "light": "M2.7 -3.7C3.3 -3.7 4.8 -3 6 -2.8C7.2 -2.6 9.1 -2.7 9.9 -2.6C10.7 -2.5 10.9 -2.4 10.9 -2.3C10.9 -2.1 10.5 -1.8 9.8 -1.7C9.2 -1.7 7.8 -1.7 6.8 -1.9C5.8 -2 4.4 -2.5 3.7 -2.7C3 -2.9 2.9 -3.1 2.8 -3.2C2.6 -3.4 2.2 -3.8 2.7 -3.7Z", "spots": ""},
      flipBR: {"pivot": [142, 134], "shape": "M-7.9 -7C-5.2 -7.1 5.2 -7.1 7.8 -7.1C10.5 -7 8 -7.3 8 -6.7C8.1 -6.1 8.5 -4.1 8 -3.4C7.5 -2.8 5.9 -3.1 5.1 -2.7C4.3 -2.3 3.6 -1.3 3.1 -1.2C2.6 -1.1 2.3 -1.9 2 -2.1C1.8 -2.2 2 -2.4 1.7 -2.1C1.3 -1.8 0.1 -0.8 -0.2 -0.3C-0.5 0.1 -0.1 0.1 -0.2 0.4C-0.4 0.6 -0.3 0.8 -1 1.2C-1.7 1.6 -3.6 2.6 -4.6 3C-5.6 3.5 -6.3 3.8 -6.7 3.8C-7.2 3.8 -7.3 3.5 -7.5 3.1C-7.7 2.7 -8 2.4 -8.1 1.6C-8.1 0.9 -8.2 -0.5 -8 -1.2C-7.9 -1.9 -7.1 -2 -7.1 -2.4C-7.1 -2.8 -7.9 -2.9 -8.1 -3.6C-8.2 -4.3 -8.1 -6.1 -8.1 -6.7C-8 -7.2 -10.5 -7 -7.9 -7ZM-4.5 -2.6C-4.9 -2.3 -6.2 -1.4 -6.2 -0.8C-6.1 -0.2 -4.9 1.1 -4.3 1.1C-3.7 1.1 -2.5 -0.2 -2.5 -0.8C-2.4 -1.4 -3.7 -2.2 -4 -2.5C-4.4 -2.8 -4.1 -2.9 -4.5 -2.6ZM6.7 -2.2C7.3 -2.3 7.6 -2.4 8.3 -2.2C9 -2 9.8 -1.3 10.8 -1C11.8 -0.7 13.4 -0.7 14.2 -0.4C15.1 -0.2 15.4 0.2 15.8 0.6C16.1 0.9 16.4 1.3 16.5 1.6C16.7 2 16.4 2 16.9 2.6C17.4 3.3 18.9 4.7 19.6 5.6C20.2 6.4 20.4 6.9 20.6 7.5C20.8 8.1 20.9 8.6 20.6 9.2C20.4 9.8 19.8 10.6 19.3 11.1C18.7 11.6 18.2 11.9 17.4 12.3C16.5 12.6 15.3 13.1 14.2 13.3C13 13.5 11.7 13.5 10.3 13.4C9 13.3 7.2 12.9 6.2 12.7C5.3 12.5 5.3 12.4 4.8 12.2C4.2 11.9 3.6 11.5 3 11C2.4 10.6 1.7 10 1.1 9.4C0.6 8.8 0.2 8.1 -0.3 7.4C-0.7 6.7 -1.1 5.7 -1.4 5.2C-1.6 4.6 -1.7 4.4 -1.8 4.1C-1.8 3.8 -1.8 3.5 -1.7 3.3C-1.6 3.1 -1.8 3.1 -1.2 2.7C-0.5 2.3 1.2 1.4 2.1 0.7C3.1 -0 3.8 -1.1 4.6 -1.6C5.3 -2.1 6.1 -2.1 6.7 -2.2Z", "outline": "M12.8 -2C13.2 -2 14 -1.9 14.3 -1.9C14.5 -1.8 14.4 -1.7 14.4 -1.6C14.5 -1.5 14.1 -1.3 14.3 -1.1C14.6 -0.9 15 -1.2 15.8 -0.4C16.5 0.4 17.8 2.6 18.6 3.7C19.4 4.7 20.2 5.4 20.5 5.8C20.9 6.3 20.6 6.3 20.7 6.5C20.8 6.7 21 6.8 21.1 7.1C21.3 7.4 21.4 7.9 21.3 8.5C21.2 9.1 20.8 10.3 20.5 10.8C20.2 11.4 19.9 11.5 19.4 11.8C19 12 18 12.3 17.7 12.5C17.3 12.7 17.5 12.8 17.2 12.9C16.9 13.1 16.2 13.3 15.9 13.4C15.6 13.5 15.6 13.3 15.3 13.4C15 13.4 14.7 13.7 14.2 13.8C13.8 13.9 13.5 14 12.7 14C11.9 14 10.4 14.1 9.6 14C8.7 13.9 8.2 13.8 7.5 13.7C6.8 13.5 6.2 13.4 5.4 13C4.5 12.7 3.3 12.1 2.4 11.5C1.6 10.8 0.8 10 0.1 9.1C-0.7 8.1 -1.7 6.3 -2 5.6C-2.3 5 -2.2 5.3 -2 5.1C-1.8 4.9 -1.1 4.5 -0.8 4.5C-0.5 4.6 -0.2 5 0 5.4C0.3 5.7 0.2 6.2 0.6 6.7C0.9 7.3 1.4 8.1 2 8.8C2.7 9.4 3.6 10.1 4.3 10.6C5 11.1 5.3 11.3 6.3 11.6C7.4 11.9 9.4 12.2 10.7 12.3C12 12.4 13 12.3 14.1 12.1C15.1 11.9 16.5 11.5 17.3 11.1C18.1 10.8 18.4 10.5 18.8 10C19.2 9.6 19.5 9.1 19.6 8.7C19.7 8.3 19.7 8.2 19.5 7.8C19.4 7.4 19.5 7.2 18.9 6.5C18.4 5.7 16.6 4 16 3.3C15.5 2.6 15.8 2.5 15.6 2.1C15.4 1.8 15.1 1.4 14.8 1.2C14.6 0.9 14.6 0.8 14.1 0.7C13.5 0.5 12.2 0.4 11.7 0.3C11.2 0.2 11.2 0.3 11.2 -0C11.2 -0.3 11.4 -1.1 11.7 -1.4C11.9 -1.7 12.3 -1.9 12.8 -2Z", "lines": "", "shade": "M7.5 -1C8.4 -0.9 9.4 0 10.1 0.2C10.7 0.4 10.9 0.2 11.2 0.3C11.5 0.4 12.1 0.7 11.9 0.9C11.7 1.1 11 1 10 1.4C9 1.9 7.2 3.1 6 3.5C4.9 3.9 3.5 4.1 2.9 4C2.3 3.9 2.3 3.2 2.4 3C2.5 2.9 3 3.3 3.3 3.2C3.6 3 4.1 2.4 4.1 2.3C4.1 2.2 3.7 2.7 3.4 2.6C3.2 2.5 2.4 2.3 2.6 1.8C2.9 1.4 4 0.3 4.8 -0.1C5.6 -0.6 6.7 -1.1 7.5 -1ZM1.6 6.1C1.9 6.1 2.5 6.5 2.7 6.8C2.9 7.1 3 7.9 2.9 8.1C2.8 8.4 2.4 8.3 2.1 8.2C1.9 8.2 1.7 8 1.5 7.8C1.4 7.6 1.1 7.3 1.2 7C1.2 6.7 1.4 6.2 1.6 6.1Z", "light": "", "spots": "M4.1 4.7C4.6 4.6 5.6 4.7 6 4.8C6.5 4.9 6.6 5.1 6.8 5.3C7 5.6 7.2 5.8 7.3 6C7.4 6.3 7.4 6.6 7.3 6.8C7.2 7.1 7.2 7.2 6.8 7.5C6.4 7.8 5.3 8.6 4.9 8.9C4.5 9.1 4.6 8.9 4.4 8.8C4.2 8.7 4 8.8 3.8 8.4C3.6 8 3 7.2 2.9 6.6C2.8 6.1 3 5.5 3.2 5.2C3.4 4.8 3.6 4.7 4.1 4.7ZM10 5.6C10.1 5.4 10.1 5.4 10.3 5.5C10.6 5.6 11.1 5.9 11.3 6C11.5 6.2 11.6 6.3 11.6 6.4C11.6 6.6 11.6 6.8 11.4 6.9C11.3 7 10.9 7.2 10.7 7.2C10.5 7.2 10.3 7.2 10.1 7.1C10 7 9.7 6.7 9.6 6.6C9.5 6.5 9.4 6.4 9.5 6.2C9.5 6.1 9.9 5.7 10 5.6ZM12.5 7.9C12.7 7.8 13 7.9 13.2 7.9C13.4 8 13.5 8.1 13.6 8.3C13.7 8.5 13.9 8.8 13.9 9.1C13.9 9.4 13.6 9.8 13.5 10C13.3 10.2 13.2 10.2 13 10.2C12.8 10.1 12.5 10.1 12.3 10C12.1 9.8 11.8 9.5 11.7 9.3C11.6 9 11.6 8.7 11.7 8.5C11.8 8.3 12.2 8 12.5 7.9ZM8 8.3C8.3 8.2 8.6 8.2 9 8.3C9.3 8.5 9.8 8.9 10 9.2C10.3 9.5 10.3 9.9 10.3 10.1C10.3 10.4 10.1 10.6 10 10.7C9.8 10.9 9.5 11 9.4 11.1C9.2 11.1 9.2 11.2 8.9 11.1C8.5 10.9 7.6 10.3 7.3 9.9C7 9.6 7.1 9.2 7.2 9C7.3 8.7 7.7 8.4 8 8.3Z"},
      under: {"pivot": [100, 130], "shape": "M31.5 1.2C32.7 1.3 35.9 2.4 37.9 2.6C39.9 2.9 42.5 2.8 43.6 2.9C44.6 3 44.2 3.2 44.4 3.4C44.5 3.6 44.8 3.9 44.6 4.3C44.5 4.6 44.1 5.1 43.5 5.6C42.8 6.1 41.9 6.7 40.8 7.3C39.8 7.9 38.3 8.6 37.2 9.1C36.1 9.5 34.9 10 34.3 10C33.6 10.1 34 10.5 33.4 9.3C32.8 8 31 3.9 30.6 2.6C30.1 1.4 30.6 2 30.8 1.7C30.9 1.5 30.4 1 31.5 1.2Z", "outline": "M42.2 5.2C42.7 4.9 42.5 5.1 42.7 5.2C42.9 5.4 43.3 5.9 43.4 6C43.5 6.2 43.7 6.1 43.4 6.3C43.1 6.6 41.7 7.3 41.4 7.7C41.1 8 41.4 8.2 41.4 8.4C41.3 8.5 41.3 8.6 41.2 8.7C41 8.8 40.5 9.1 40.2 9.1C39.9 9.2 39.6 8.9 39.4 9C39.1 9 39 9.3 38.5 9.5C37.9 9.7 36.6 10.3 36.1 10.4C35.6 10.5 35.7 10.3 35.5 10.1C35.4 9.9 35.1 9.4 35.1 9.2C35 8.9 34.4 9.2 35.3 8.7C36.1 8.3 38.8 7.1 40 6.5C41.1 5.9 41.7 5.4 42.2 5.2Z", "lines": ""},
      neck: {"pivot": [92, 112], "shape": "M17.5 -27.9C25.1 -28.2 19.2 -28 19.6 -28C20 -27.9 19.7 -30.4 19.9 -27.7C20.2 -25 21 -14.5 21.1 -11.8C21.1 -9.2 21 -12 20.2 -11.8C19.4 -11.6 17.2 -11 16 -10.6C14.8 -10.1 13.7 -9.7 12.9 -9.2C12 -8.7 12.2 -8.8 10.9 -7.7C9.7 -6.5 6.8 -3.2 5.6 -2C4.3 -0.8 4.2 -0.9 3.4 -0.5C2.6 -0.1 1.9 0.2 1 0.3C0 0.5 -1.1 0.5 -2.3 0.3C-3.4 0.2 -3.9 0 -5.7 -0.6C-7.4 -1.3 -10.9 -3.1 -12.8 -3.7C-14.7 -4.3 -16 -4.5 -16.8 -4.5C-17.7 -4.5 -17.6 -3.9 -17.9 -3.7C-18.2 -3.6 -17.6 -3.6 -18.5 -3.8C-19.3 -3.9 -22.1 -4.4 -23.1 -4.7C-24 -4.9 -23.5 -1.7 -24 -5.3C-24.5 -8.8 -32.9 -22.3 -26 -26C-19.1 -29.8 9.9 -27.6 17.5 -27.9ZM20.9 -10.3C21.1 -10.4 21.3 -10.3 21.3 -10.1C21.4 -10 21.6 -9.9 21.2 -9.4C20.9 -8.9 19.7 -7.8 19 -7.2C18.3 -6.6 18.2 -6.6 17.1 -5.9C15.9 -5.2 13 -3.6 12.1 -3.1C11.2 -2.6 11.9 -3 11.8 -2.7C11.7 -2.4 11.5 -1.8 11.6 -1.2C11.8 -0.5 12.4 0.6 12.9 1.4C13.3 2.2 13.9 2.9 14.4 3.6C15 4.2 15.3 4.6 16.4 5.2C17.5 5.7 20.2 6.5 21.1 6.9C22 7.3 21.6 7.5 21.7 7.6C21.7 7.8 21.7 7.9 21.5 7.9C21.3 8 21.7 8.2 20.5 7.9C19.3 7.6 15.6 6.4 14.5 6.1C13.4 5.9 14.2 5.5 13.9 6.3C13.5 7.1 12.1 9.7 12.3 10.9C12.6 12 14.8 12.8 15.3 13.2C15.9 13.6 15.6 13.2 15.7 13.1C15.8 13 16 12.6 16.1 12.6C16.2 12.5 16.3 12.5 16.4 12.6C16.5 12.8 16.8 13.2 16.7 13.5C16.6 13.8 16.3 14.2 16 14.4C15.7 14.5 15.4 14.5 15.1 14.3C14.9 14.2 15 13.9 14.3 13.5C13.7 13 12.4 12.1 11.3 11.6C10.2 11.1 8.9 10.5 7.7 10.3C6.5 10 5.8 10.1 4.3 10.2C2.8 10.4 0.2 11 -1.3 11.2C-2.7 11.3 -3.4 11.2 -4.4 11.1C-5.4 11 -5.8 11.2 -7.2 10.6C-8.7 10 -11.9 8.1 -13.2 7.6C-14.5 7.1 -14.6 7.5 -15.1 7.6C-15.7 7.7 -16.3 8.3 -16.7 8.4C-17.1 8.4 -17.3 8.2 -17.5 8.1C-17.7 8 -17.7 8.1 -17.9 7.6C-18.1 7.2 -18.3 6.4 -18.5 5.4C-18.7 4.3 -19 2.2 -19 1.4C-19 0.5 -18.7 0.5 -18.5 0.2C-18.2 -0.1 -17.8 -0.3 -17.7 -0.6C-17.5 -0.9 -17.5 -1.2 -17.5 -1.5C-17.6 -1.7 -17.9 -2.1 -18 -2.3C-18 -2.5 -18.8 -2.8 -17.9 -2.7C-17 -2.6 -14 -2 -12.5 -1.7C-11 -1.3 -9.6 -0.7 -9 -0.5C-8.3 -0.2 -8.9 -0.2 -8.6 -0C-8.3 0.2 -8.1 0.3 -7.2 0.6C-6.4 1 -4.4 1.8 -3.4 2.1C-2.4 2.4 -2.1 2.4 -1.4 2.4C-0.6 2.4 0.2 2.4 1 2.3C1.8 2.1 2.6 1.8 3.3 1.5C4.1 1.1 4.2 1.2 5.5 0C6.7 -1.2 9.7 -4.5 10.9 -5.7C12.2 -6.9 12.1 -6.7 12.9 -7.2C13.7 -7.7 14.5 -8.1 15.7 -8.5C16.9 -9 19.3 -9.6 20.2 -9.9C21.1 -10.2 20.7 -10.3 20.9 -10.3ZM21 -8.3C21.6 -8.8 21.2 -8.4 21.3 -8.3C21.4 -8.2 21.2 -9.9 21.4 -7.7C21.6 -5.5 22.2 2.6 22.3 4.9C22.5 7.2 22.4 5.8 22.3 6.1C22.3 6.3 22.4 6.3 22.2 6.2C21.9 6.1 21.2 5.4 20.8 5.3C20.4 5.2 20.1 5.6 19.5 5.5C18.9 5.4 17.9 5 17.2 4.7C16.4 4.4 15.6 3.8 15.1 3.5C14.7 3.2 14.8 3.2 14.7 2.9C14.6 2.7 14.8 2.6 14.7 2.3C14.5 2 14.1 1.7 13.7 1.2C13.3 0.6 12.5 -0.4 12.4 -1.1C12.3 -1.7 12.1 -2 13 -2.8C13.8 -3.5 16.2 -4.5 17.6 -5.4C18.9 -6.4 20.3 -7.8 21 -8.3ZM-13.1 11.8C-12.7 11.9 -11.3 12.9 -10.3 13.4C-9.2 13.9 -6.5 14.6 -6.7 14.9C-6.9 15.1 -10.3 15.1 -11.3 14.9C-12.4 14.8 -12.6 14.3 -12.8 14C-13 13.7 -12.5 13.4 -12.5 13C-12.6 12.6 -13.5 11.8 -13.1 11.8Z", "outline": "M-19.4 -0.7C-18.7 -0.7 -16.9 -0.4 -16.1 -0.1C-15.4 0.2 -15.3 0.7 -14.9 1.1C-14.6 1.5 -14.2 2.1 -14 2.5C-13.7 2.8 -13.4 2.8 -13.3 3C-13.1 3.3 -12.9 3.7 -12.8 3.9C-12.8 4.1 -12.9 4.2 -13 4.2C-13.1 4.2 -13 4.5 -13.7 4C-14.4 3.4 -16.6 1.6 -17.3 1.1C-18 0.6 -17.6 1 -17.7 1.1C-17.8 1.1 -17.9 1 -17.8 1.5C-17.8 1.9 -17.8 2.7 -17.6 3.7C-17.5 4.7 -16.9 6.5 -16.9 7.3C-17 8.1 -17.7 8.4 -18 8.5C-18.3 8.6 -18.4 8.1 -18.6 7.8C-18.7 7.5 -18.6 7 -18.8 6.7C-18.9 6.3 -19.1 6.3 -19.2 5.5C-19.4 4.7 -19.5 2.5 -19.7 1.8C-19.9 1.1 -20.3 1.4 -20.4 1.2C-20.4 0.9 -20.3 0.6 -20.2 0.3C-20 -0 -20.1 -0.6 -19.4 -0.7ZM-14.5 6.4C-14.2 6.3 -13.7 6.3 -13.3 6.4C-12.8 6.5 -12.8 6.4 -11.8 6.9C-10.9 7.3 -8.4 8.7 -7.5 9.2C-6.7 9.6 -6.9 9.5 -6.7 9.7C-6.6 9.8 -6.6 9.9 -6.7 10C-6.8 10.1 -7 10.3 -7.1 10.3C-7.3 10.3 -7.4 10.3 -7.8 10.1C-8.2 10 -8.6 9.9 -9.4 9.5C-10.2 9 -11.8 7.9 -12.8 7.4C-13.8 7 -14.9 7.1 -15.3 7C-15.8 6.8 -15.6 6.7 -15.4 6.6C-15.3 6.5 -14.9 6.4 -14.5 6.4ZM5 9.1C5.7 9 6 9 6.7 9C7.5 9.1 8.8 9.4 9.4 9.5C9.9 9.7 9.9 9.9 10 10.1C10.2 10.2 10.1 10.4 10 10.5C10 10.6 10.3 10.7 9.8 10.6C9.3 10.6 7.7 10.2 7 10.1C6.3 10.1 6.3 10.1 5.7 10.1C5 10.2 4.1 10.3 3.3 10.4C2.5 10.6 1.5 10.9 0.7 11.1C-0.2 11.2 -1.3 11.3 -1.9 11.3C-2.4 11.3 -2.2 11.3 -2.4 11.1C-2.6 11 -2.8 10.6 -2.8 10.5C-2.9 10.3 -3 10.2 -2.5 10.1C-2.1 10.1 -1 10.1 -0.1 10C0.8 9.9 1.9 9.5 2.7 9.4C3.6 9.2 4.3 9.1 5 9.1Z", "lines": "", "shade": "M18.8 -9.5C19.4 -9.6 19.3 -9.5 19.3 -9.4C19.3 -9.3 19.6 -9.3 19 -8.9C18.4 -8.4 17 -7.3 15.7 -6.5C14.5 -5.7 12.6 -4.7 11.5 -4.2C10.4 -3.7 9.3 -3.2 9.1 -3.3C8.9 -3.5 9.7 -4.4 10.3 -5.1C10.9 -5.7 12 -6.6 12.9 -7.2C13.8 -7.8 14.7 -8.2 15.7 -8.5C16.7 -8.9 18.2 -9.3 18.8 -9.5ZM9.7 -2C10.2 -2.1 10.5 -2.4 10.4 -1.8C10.3 -1.3 9.3 0.7 9.4 1.1C9.5 1.4 10.5 -0.1 11 0.4C11.6 0.8 12 2.7 12.8 3.6C13.5 4.6 15.2 5.6 15.4 6.1C15.6 6.5 14.3 5.9 14 6.2C13.6 6.4 13.6 7.7 13.1 7.7C12.6 7.6 11.8 6.7 11 5.8C10.3 4.8 10.4 2.2 8.7 2C7 1.8 2.6 4.2 0.8 4.7C-1.1 5.2 -0.9 5.1 -2.4 5.2C-3.8 5.2 -6.1 5.3 -7.7 5.1C-9.4 5 -11 5 -12.3 4.1C-13.6 3.3 -15 0.9 -15.4 0.1C-15.9 -0.6 -15.9 -0.4 -14.9 -0.4C-13.8 -0.5 -11 -0.6 -9.1 -0.2C-7.2 0.2 -5.1 1.6 -3.5 2C-2 2.5 -1 2.5 0.2 2.4C1.3 2.3 2.2 2.1 3.4 1.4C4.6 0.8 6.3 -1 7.3 -1.6C8.4 -2.1 9.2 -2 9.7 -2Z", "light": "", "spots": ""},
      plastron: {"pivot": [100, 130], "shape": "M-24.6 -9C-24.5 -9.2 -24.5 -9.1 -24.4 -9.1C-24.3 -9 -24 -8.7 -23.8 -8.6C-23.6 -8.6 -23.5 -8.8 -23.1 -8.8C-22.8 -8.8 -22.4 -8.9 -21.6 -8.5C-20.8 -8.1 -19.4 -7.1 -18.2 -6.5C-16.9 -5.9 -14.8 -5.3 -14.1 -5.1C-13.3 -4.8 -13.7 -5 -13.6 -5C-13.4 -5.1 -13.3 -5.2 -13.3 -5.4C-13.3 -5.6 -13.3 -6.1 -13.3 -6.4C-13.4 -6.7 -13.9 -7 -13.8 -7.1C-13.7 -7.3 -13.1 -7.5 -12.8 -7.4C-12.5 -7.4 -11.9 -6.9 -11.9 -6.7C-11.8 -6.4 -12.5 -6.4 -12.5 -6.1C-12.6 -5.8 -12.4 -5.2 -12.3 -4.9C-12.1 -4.7 -12.5 -4.6 -11.8 -4.6C-11.2 -4.5 -9.7 -4.4 -8.3 -4.6C-6.9 -4.7 -4.8 -5.3 -3.6 -5.5C-2.5 -5.7 -2.2 -5.7 -1.4 -5.7C-0.6 -5.6 0.2 -5.6 1.3 -5.2C2.4 -4.8 4.5 -3.5 5.3 -3.3C6 -3.1 5.9 -3.6 5.9 -3.8C5.9 -4 5.6 -4.3 5.5 -4.4C5.5 -4.6 5.5 -4.6 5.6 -4.7C5.8 -4.8 6 -4.9 6.2 -4.8C6.4 -4.8 6.6 -4.7 6.8 -4.5C7.1 -4.4 7.5 -4.1 7.8 -3.8C8 -3.6 8.2 -4.1 8.2 -3C8.2 -2 7.9 1 8 2.3C8 3.6 8.1 3.7 8.3 4.7C8.5 5.6 8.8 6.8 9.3 8C9.8 9.2 10.9 11.1 11.2 11.9C11.5 12.7 11.2 12.4 11.1 12.7C11 12.9 10.6 13.2 10.4 13.3C10.1 13.4 10.3 13.5 9.4 13.4C8.5 13.3 6.5 13 5 12.7C3.4 12.4 1.9 12.1 0.1 11.5C-1.7 11 -3.6 10.2 -5.6 9.4C-7.5 8.5 -9.7 7.4 -11.4 6.4C-13.1 5.4 -14.3 4.7 -15.8 3.4C-17.4 2.1 -19.4 0.3 -20.7 -1.3C-22.1 -2.9 -23.4 -5 -24 -6.2C-24.7 -7.3 -24.8 -7.7 -24.9 -8.1C-25 -8.6 -24.7 -8.8 -24.6 -9Z", "outline": "M-23.9 -11.2C-23.5 -11.3 -23.5 -11.2 -22.9 -11.2C-22.4 -11.1 -21.8 -11.2 -20.8 -10.8C-19.8 -10.4 -18.2 -9.2 -17.2 -8.7C-16.3 -8.2 -15.8 -8 -15.3 -7.9C-14.8 -7.9 -14.9 -8.4 -14.3 -8.4C-13.6 -8.4 -11.9 -8.2 -11.2 -8C-10.6 -7.7 -10.5 -7.2 -10.3 -7C-10 -6.8 -9.7 -6.8 -9.6 -6.7C-9.5 -6.6 -9.6 -6.4 -9.7 -6.4C-9.8 -6.3 -9.6 -6.2 -10.2 -6.2C-10.7 -6.2 -11.9 -6.2 -13.1 -6.5C-14.3 -6.7 -16.3 -7.5 -17.5 -8C-18.6 -8.5 -19.3 -9.2 -20 -9.5C-20.7 -9.9 -21.1 -10 -21.6 -10.1C-22.1 -10.2 -22.7 -10.2 -23.1 -10C-23.6 -9.9 -24 -9.5 -24.1 -9.3C-24.3 -9.1 -24.2 -9.1 -24 -8.6C-23.8 -8.2 -23.8 -7.7 -23.1 -6.6C-22.4 -5.5 -21.2 -3.5 -19.9 -2C-18.6 -0.5 -16.6 1.3 -15.5 2.3C-14.4 3.3 -14.5 3.2 -13.3 4C-12.1 4.7 -10.2 6 -8.3 6.9C-6.5 7.9 -4 8.9 -2.1 9.6C-0.3 10.3 0.8 10.7 2.8 11.1C4.9 11.6 8.6 12 10 12.4C11.3 12.8 10.8 13.3 11 13.7C11.2 14 11.1 14.1 11.1 14.2C11.1 14.4 10.9 14.4 10.7 14.4C10.5 14.4 10.1 14.2 9.9 14.2C9.7 14.3 9.7 14.7 9.4 14.8C9.1 14.8 8.5 14.8 8.2 14.7C7.9 14.5 8.8 14.3 7.4 13.8C6.1 13.4 2.2 12.8 0.1 12.2C-2 11.6 -4.2 10.5 -5.3 10.2C-6.3 9.9 -5.9 10.5 -6.1 10.5C-6.2 10.6 -6.2 10.6 -6.4 10.5C-6.7 10.4 -7.3 10.1 -7.6 9.9C-7.9 9.7 -7.3 9.7 -8.1 9.2C-8.9 8.6 -11.3 7.5 -12.4 6.8C-13.5 6.1 -14.3 5.3 -14.8 4.9C-15.4 4.5 -15.2 5 -15.9 4.4C-16.7 3.8 -18.6 2.1 -19.4 1.2C-20.3 0.4 -20.7 -0.4 -21.2 -0.7C-21.6 -1.1 -21.9 -0.7 -22.2 -0.9C-22.4 -1 -22.7 -1.4 -22.8 -1.7C-22.9 -2 -22.3 -1.7 -22.8 -2.8C-23.2 -3.8 -25.1 -6.7 -25.6 -7.7C-26.2 -8.8 -26 -8.8 -26.1 -9.1C-26.1 -9.4 -26.1 -9.4 -26 -9.6C-25.8 -9.8 -25.6 -10.1 -25.3 -10.4C-24.9 -10.6 -24.3 -11 -23.9 -11.2ZM-2.6 -8C-2 -8.1 -1.6 -8.1 -1.1 -8.1C-0.6 -8 -0.1 -7.9 0.4 -7.8C0.9 -7.8 1.5 -7.7 1.8 -7.5C2 -7.4 2.1 -7.1 2.1 -7C2.1 -6.8 2.3 -6.6 1.7 -6.6C1.1 -6.7 -0.8 -7.3 -1.6 -7.4C-2.3 -7.5 -2.4 -7.5 -2.9 -7.4C-3.5 -7.4 -4.6 -7.1 -5 -7.1C-5.4 -7.1 -5.3 -7.2 -5.3 -7.3C-5.4 -7.4 -5.5 -7.6 -5.1 -7.7C-4.6 -7.8 -3.3 -8 -2.6 -8ZM-6.4 -7.3C-5.8 -7.4 -5.8 -7.3 -5.6 -7.2C-5.5 -7.2 -5.6 -7 -5.7 -7C-5.7 -6.9 -5.5 -6.9 -6 -6.8C-6.4 -6.7 -7.9 -6.4 -8.4 -6.3C-8.9 -6.2 -9 -6.3 -9.2 -6.3C-9.4 -6.4 -9.4 -6.5 -9.4 -6.6C-9.4 -6.7 -9.7 -6.7 -9.2 -6.9C-8.7 -7 -7 -7.3 -6.4 -7.3Z", "lines": "", "shade": "M6.3 -3C6.5 -3.1 6.6 -3.2 6.7 -3.1C6.9 -3 7.1 -3.2 7.1 -2.6C7.1 -1.9 6.9 0.3 6.8 1C6.6 1.6 6.7 1.2 6.3 1.3C6 1.4 5.2 1.6 4.9 1.6C4.6 1.5 4.7 1.6 4.7 1C4.8 0.3 5.2 -1.5 5.3 -2.2C5.4 -2.8 5.4 -2.6 5.6 -2.8C5.7 -2.9 6.1 -3 6.3 -3ZM-17.1 0.6C-17 0.4 -16.3 0.7 -14.9 1.3C-13.6 1.9 -10.3 3.2 -8.8 4.3C-7.3 5.3 -6.1 7.2 -6.2 7.6C-6.2 8 -7.8 7.2 -8.9 6.6C-10 6.1 -11.8 5 -12.9 4.3C-14 3.5 -15 2.8 -15.7 2.2C-16.4 1.5 -17.2 0.7 -17.1 0.6ZM5.9 2.1C6.3 2.1 6.5 1.8 6.8 2.3C7 2.9 6.9 4.4 7.2 5.5C7.5 6.7 8.4 8.8 8.6 9.5C8.8 10.2 9.1 9.7 8.4 9.8C7.7 9.9 5.9 10.1 4.2 10.1C2.5 10 -0.5 9.8 -2 9.5C-3.4 9.1 -3.5 8.7 -4.3 7.9C-5.2 7.1 -6.8 5.4 -7.2 4.9C-7.6 4.3 -7.5 4.6 -6.9 4.6C-6.3 4.7 -4.8 5 -3.6 5.1C-2.4 5.2 -1 5.2 0.3 5.1C1.5 5.1 3.2 4.9 3.9 4.8C4.6 4.7 4.2 4.8 4.3 4.5C4.5 4.1 4.4 2.9 4.7 2.5C4.9 2.1 5.6 2.2 5.9 2.1ZM8.9 10.4C9.9 10.4 9.2 10.4 9.4 10.6C9.5 10.9 9.8 11.5 9.9 11.8C9.9 12.1 10.2 12.2 9.6 12.2C8.9 12.2 7 12 6 11.8C4.9 11.6 3.5 11.2 3 11C2.6 10.8 2.3 10.9 3.3 10.8C4.3 10.7 7.9 10.5 8.9 10.4Z", "seams": "M-13.2 -6.4C-13.1 -6.6 -12.9 -6.9 -12.6 -6.1C-12.2 -5.3 -11.7 -2.9 -11.2 -1.6C-10.6 -0.3 -10.5 1 -9.4 1.6C-8.3 2.3 -6.2 2.1 -4.7 2.2C-3.2 2.3 -1.7 2.3 -0.3 2.3C1.2 2.2 3.2 1.9 4 1.8C4.9 1.6 4.6 1.4 4.8 1.4C5 1.3 4.9 1.6 5.3 1.6C5.6 1.5 6.5 1.1 6.7 1.1C7 1 6.9 1.1 6.9 1.2C7 1.4 7 1.7 6.9 1.8C6.9 2 6.8 2.1 6.6 2.2C6.5 2.2 6.3 2.1 6.1 2.1C5.8 2.1 5.3 2.2 5.1 2.3C4.9 2.4 5.3 2.5 4.7 2.6C4.1 2.7 2.6 3 1.3 3C-0 3.1 -1.5 3.2 -3.1 3.2C-4.8 3.1 -8 2.5 -8.7 2.7C-9.4 2.9 -7.8 4.1 -7.5 4.4C-7.2 4.7 -7.1 4.5 -7 4.7C-6.9 4.8 -7.2 4.9 -7 5.2C-6.9 5.4 -6.7 5.7 -6 6.3C-5.3 7 -3.6 8.4 -3 9C-2.3 9.5 -2.7 9.3 -1.9 9.5C-1 9.7 0.7 9.9 2 10C3.2 10.1 4.7 10.1 5.7 10.1C6.6 10.1 7.2 10 7.7 9.9C8.2 9.8 8.4 9.5 8.6 9.5C8.8 9.5 8.9 9.6 9 9.7C9.1 9.9 9.4 10.1 9.2 10.2C9 10.4 8.4 10.6 7.7 10.7C7 10.8 5.7 10.7 5.2 10.8C4.7 10.9 4.8 11 4.7 11.1C4.6 11.2 4.9 11.5 4.6 11.6C4.3 11.6 4 11.5 2.8 11.2C1.7 10.9 -0.8 10.2 -2.1 9.8C-3.5 9.3 -4.5 8.8 -5.1 8.5C-5.7 8.1 -5.6 7.8 -5.9 7.7C-6.1 7.5 -6.5 7.7 -6.6 7.6C-6.6 7.5 -6.1 7.5 -6.4 6.9C-6.8 6.4 -8.1 5.1 -8.7 4.4C-9.3 3.6 -9.4 2.7 -10.1 2.3C-10.7 1.9 -11.6 2.1 -12.6 1.9C-13.6 1.6 -15.3 0.9 -16 0.8C-16.7 0.7 -16.5 1.2 -16.6 1.2C-16.7 1.3 -16.7 1.4 -16.9 1.2C-17.1 1 -17.5 0.3 -17.7 0.1C-17.9 -0.1 -17.9 0.1 -18.2 -0.1C-18.5 -0.3 -18.8 -0.5 -19.4 -1.3C-19.9 -2 -21.6 -4.4 -21.6 -4.6C-21.7 -4.9 -20.1 -3.2 -19.7 -2.8C-19.3 -2.3 -19.2 -2.3 -19.1 -2.1C-19 -1.9 -19.7 -1.9 -19 -1.6C-18.4 -1.2 -16.4 -0.3 -15 0.2C-13.7 0.7 -11.6 1.1 -10.8 1.3C-10.1 1.5 -10.6 1.6 -10.7 1.2C-10.9 0.7 -11.6 -0.4 -11.9 -1.2C-12.3 -2 -12.6 -3 -12.8 -3.6C-13 -4.3 -13.1 -4.4 -13.1 -4.9C-13.2 -5.4 -13.3 -6.2 -13.2 -6.4Z"},
      flipFR: {"pivot": [118, 118], "shape": "M-0.9 -8.9C-0.1 -8.9 1.3 -8.9 2.2 -8.7C3.1 -8.6 3.7 -8.3 4.4 -7.9C5.1 -7.5 5.8 -6.9 6.4 -6.3C7 -5.7 7.5 -5 7.9 -4.2C8.3 -3.5 8.6 -2.5 8.8 -1.8C9 -1.1 9 -0.6 9 -0C9 0.6 9 1 8.8 1.7C8.6 2.5 8.3 3.6 7.8 4.4C7.4 5.1 6.5 6.1 6.2 6.4C5.9 6.8 6 6.5 5.8 6.4C5.6 6.3 5.3 5.9 5 5.7C4.8 5.6 4.6 5.8 4.4 5.7C4.1 5.5 3.8 5.2 3.7 4.9C3.5 4.7 3.9 4.6 3.6 4.3C3.4 3.9 2.6 3.1 2.2 2.9C1.8 2.6 1.8 3 1.3 2.7C0.9 2.3 0 1.1 -0.5 0.9C-1.1 0.6 -1.3 1.1 -1.9 1C-2.5 0.8 -3.8 0.3 -4.3 0C-4.9 -0.2 -4.8 -0.6 -5.2 -0.7C-5.6 -0.8 -6 -0.4 -6.6 -0.5C-7.2 -0.6 -8.5 -1.1 -8.8 -1.4C-9.2 -1.7 -8.9 -2 -8.7 -2.5C-8.6 -3 -8.3 -3.7 -8 -4.3C-7.6 -5 -7 -5.8 -6.4 -6.4C-5.8 -7 -5 -7.6 -4.3 -8C-3.7 -8.3 -3 -8.6 -2.4 -8.7C-1.8 -8.9 -1.6 -8.9 -0.9 -8.9ZM-10.6 -0.5C-9.2 -0.2 -3.6 1.4 -1.7 2C0.2 2.6 -0.4 2.3 0.8 3.3C2.1 4.2 4.6 6.8 5.5 7.7C6.4 8.6 6.2 8.5 6.2 8.9C6.3 9.2 5.2 9.4 6 10C6.8 10.7 9.9 12 10.9 12.6C11.9 13.2 11.7 13.1 12.2 13.7C12.7 14.4 13.2 15.1 13.8 16.4C14.4 17.6 15.2 20 15.8 21.4C16.4 22.7 16.8 23.4 17.3 24.3C17.9 25.2 18.2 25.8 19 26.7C19.7 27.7 21.2 29.3 21.7 30C22.3 30.8 22.3 31 22.5 31.4C22.7 31.9 22.8 32.2 22.9 32.7C23 33.1 23.2 33.7 23 34.1C22.9 34.6 22.6 35.2 22.2 35.7C21.8 36.1 21.2 36.5 20.6 36.8C20 37.1 19.8 37.3 18.7 37.4C17.6 37.5 15.4 37.5 14 37.4C12.6 37.3 11.7 37.1 10.3 36.6C8.9 36.2 6.8 35.2 5.5 34.7C4.2 34.1 3.5 33.7 2.5 33.1C1.5 32.5 0.6 31.8 -0.3 31.1C-1.2 30.4 -1.8 30.2 -3 28.9C-4.2 27.5 -6.6 24.4 -7.6 23C-8.5 21.7 -8.2 22.1 -8.7 20.9C-9.1 19.6 -10 17.1 -10.2 15.6C-10.5 14 -10.4 12.7 -10.3 11.6C-10.3 10.5 -9.5 9.7 -10.1 8.8C-10.7 7.8 -13.1 6.7 -13.9 6.1C-14.7 5.4 -14.6 5.3 -14.7 5C-14.8 4.8 -14.7 4.7 -14.6 4.7C-14.5 4.6 -14.2 4.8 -14 4.7C-13.8 4.7 -13.9 5.1 -13.6 4.3C-13.3 3.6 -12.4 1 -12.1 0.3C-11.8 -0.5 -12 0.1 -11.8 0.1C-11.5 0.1 -10.7 0.3 -10.5 0.3C-10.2 0.3 -10.3 0.2 -10.3 0.1C-10.3 -0.1 -12 -0.8 -10.6 -0.5Z", "outline": "M-15.9 4.1C-15.8 3.9 -15.8 3.9 -15.5 4.1C-15.1 4.2 -14.5 4.4 -13.7 4.9C-12.9 5.4 -11.2 6.9 -10.6 7.2C-10 7.5 -10.4 7.2 -10.2 6.8C-10 6.5 -9.6 5.3 -9.4 4.9C-9.3 4.6 -9.2 4.7 -9.1 4.7C-9 4.7 -8.9 4.6 -8.8 4.9C-8.7 5.1 -8.6 5.2 -8.7 6.3C-8.7 7.5 -9.2 10.2 -9.2 11.7C-9.3 13.2 -9.3 14.1 -9.1 15.4C-9 16.7 -8.5 18.4 -8.1 19.6C-7.8 20.8 -7.5 21.3 -6.8 22.4C-6.1 23.6 -5.1 25.2 -3.8 26.6C-2.5 28.1 -1 29.8 0.8 31.1C2.5 32.3 4.7 33.4 6.4 34.2C8.1 34.9 9.5 35.3 10.8 35.6C12.1 36 13.1 36.2 13.9 36.3C14.8 36.4 15 36.4 15.9 36.4C16.7 36.4 18.2 36.4 19.1 36.2C20 36 20.7 35.6 21.2 35.3C21.6 35 21.7 34.9 21.8 34.4C22 34 21.9 33.2 21.8 32.7C21.7 32.2 22.3 32.8 21.4 31.5C20.4 30.2 17.6 26.9 16.3 24.8C15 22.7 14.2 20.2 13.6 18.8C12.9 17.4 12.6 16.9 12.7 16.4C12.7 15.9 13.7 15.9 13.9 15.9C14.2 15.8 13.9 15.1 14.3 15.9C14.7 16.7 15.8 19.8 16.3 20.7C16.8 21.5 16.9 20.8 17.2 21C17.4 21.2 17.7 21.9 17.8 22.1C17.9 22.4 17.9 22.3 17.8 22.4C17.7 22.6 17.4 22.7 17.4 22.9C17.4 23.1 17.4 23.1 17.7 23.6C18 24.2 18.5 24.9 19.2 25.9C20 27 21.7 29 22.4 29.9C23 30.7 23 30.9 23.2 31.3C23.4 31.8 23.5 32.2 23.6 32.6C23.7 33 23.8 33.4 23.7 33.9C23.7 34.3 23.6 34.6 23.4 35C23.2 35.5 22.8 36 22.5 36.4C22.1 36.8 21.9 37 21.2 37.3C20.4 37.6 19.2 38 18.1 38.1C17 38.2 15.8 38.2 14.6 38.1C13.4 38 12.3 37.9 11 37.5C9.7 37.2 7.8 36.7 6.6 36.2C5.4 35.8 4.7 35.4 3.7 34.9C2.7 34.4 1.7 33.8 0.8 33.1C-0.2 32.4 -1.3 31.6 -2.3 30.8C-3.2 30 -4.3 28.9 -4.9 28.2C-5.6 27.5 -5.8 26.9 -6.2 26.6C-6.5 26.2 -6.7 26.4 -6.9 26.1C-7.2 25.9 -7.5 25.4 -7.7 25.1C-7.8 24.8 -7.4 25.1 -7.7 24.3C-8.1 23.5 -9.2 21.5 -9.7 20.4C-10.2 19.2 -10.5 18.3 -10.7 17.4C-10.9 16.4 -11.1 15.9 -11.1 14.5C-11.1 13.2 -10.6 10.3 -10.9 9.1C-11.2 8 -12 8.1 -12.8 7.6C-13.5 7 -14.6 6.3 -15.1 5.9C-15.6 5.6 -15.7 5.8 -15.9 5.6C-16 5.5 -16.1 5.3 -16.1 5C-16.1 4.8 -16 4.2 -15.9 4.1Z", "lines": "", "shade": "M-12 0.2C-10.9 0.1 -6.9 1.5 -5.6 1.9C-4.3 2.3 -4.8 2.5 -4.5 2.6C-4.3 2.7 -4.4 2.3 -4 2.4C-3.6 2.5 -3 2.7 -2.2 3C-1.4 3.4 -0.4 3.8 0.8 4.7C1.9 5.6 3.9 7.7 4.5 8.4C5.1 9 4.6 8.8 4.3 8.7C3.9 8.6 2.6 7.6 2.6 7.9C2.6 8.1 2.7 9.1 4.2 10.3C5.6 11.4 9.9 13.6 11.2 14.6C12.6 15.6 11.6 14.8 12.3 16.3C13 17.8 14.4 21.7 15.2 23.5C16.1 25.3 16.5 25.7 17.4 27C18.4 28.4 20.4 30.4 21.1 31.5C21.8 32.6 21.7 33.1 21.7 33.7C21.7 34.2 21.5 34.6 21 35C20.5 35.4 19.7 35.9 18.8 36.1C18 36.3 17 36.3 16 36.3C14.9 36.3 13.4 36.1 12.6 35.9C11.7 35.8 11.2 35.6 10.7 35.4C10.2 35.2 9.7 34.9 9.5 34.7C9.4 34.6 8.5 34.5 9.7 34.3C10.9 34.2 15.3 34 16.7 33.8C18 33.6 19.1 36 17.9 33.2C16.7 30.3 11.2 19.7 9.4 16.6C7.7 13.4 8.4 14.9 7.6 14.1C6.8 13.4 5.5 12.8 4.7 11.9C3.8 11 2.9 9.3 2.3 8.6C1.7 7.8 1.6 7.7 0.9 7.3C0.3 6.8 -0 6.4 -1.5 5.8C-2.9 5.2 -6.5 3.9 -7.6 3.7C-8.8 3.4 -8 4.2 -8.3 4.3C-8.6 4.4 -9.1 3.9 -9.4 4.3C-9.7 4.7 -10.1 6.5 -10.4 6.9C-10.7 7.3 -11.1 6.7 -11.2 6.5C-11.4 6.3 -11.4 6.1 -11.3 5.6C-11.2 5.1 -10.3 4.1 -10.5 3.5C-10.7 2.9 -12.3 2.6 -12.6 2C-12.9 1.5 -13.2 0.2 -12 0.2Z", "light": "M-8 4.3C-7.8 4.2 -7.6 3.4 -7.5 4.5C-7.5 5.6 -7.8 9.3 -7.8 10.9C-7.8 12.5 -7.7 12.9 -7.5 13.9C-7.3 15 -7.2 15.8 -6.6 17.4C-6.1 18.9 -4.8 21.6 -4 23C-3.3 24.5 -2.9 24.9 -2 26C-1 27 -0.2 28 1.6 29.4C3.4 30.8 7.6 33.4 8.9 34.3C10.1 35.2 9.8 35 9.1 34.8C8.3 34.6 5.6 33.6 4.2 32.9C2.7 32.2 1.5 31.3 0.3 30.3C-1 29.4 -2.1 28.4 -3.2 27.1C-4.3 25.8 -5.7 23.9 -6.5 22.4C-7.4 20.9 -8 19.6 -8.4 18.2C-8.8 16.9 -9.1 16.6 -9.1 14.4C-9.1 12.2 -8.8 6.8 -8.6 5.1C-8.4 3.5 -8.1 4.4 -8 4.3Z", "spots": "M-5.4 9.7C-5 9.6 -4.3 9.6 -3.8 9.7C-3.3 9.7 -2.9 9.8 -2.4 10.1C-1.8 10.4 -1 10.9 -0.5 11.3C-0.1 11.7 0.2 12 0.5 12.5C0.7 12.9 0.8 13.4 0.9 13.8C1 14.3 1 14.8 1 15.1C0.9 15.4 0.9 15.5 0.7 15.8C0.4 16.1 0.1 16.6 -0.7 17C-1.5 17.5 -3.6 18.2 -4.3 18.4C-5.1 18.5 -5.1 18.2 -5.3 18.1C-5.5 17.9 -5.6 17.9 -5.8 17.6C-6 17.4 -6.3 16.8 -6.4 16.4C-6.6 15.9 -6.8 15.6 -6.8 14.8C-6.9 14 -6.9 12.4 -6.8 11.7C-6.8 11 -6.6 10.7 -6.3 10.4C-6.1 10.1 -5.8 9.9 -5.4 9.7ZM3.1 16.7C3.3 16.7 3.3 16.5 3.6 16.8C3.9 17.1 4.6 17.9 4.8 18.3C4.9 18.7 4.7 19 4.6 19.2C4.4 19.5 4.1 19.8 3.8 19.9C3.4 19.9 2.8 19.6 2.5 19.5C2.2 19.3 2.2 19.3 2.1 18.9C2 18.5 1.9 17.6 1.9 17.3C2 16.9 2.1 16.9 2.3 16.8C2.5 16.7 2.9 16.7 3.1 16.7ZM-1.7 19.8C-1.3 19.8 -0.7 19.7 -0.3 19.8C0.1 19.9 0.4 20 0.8 20.3C1.3 20.6 2 21.4 2.3 21.8C2.5 22.2 2.2 22.4 2.3 22.7C2.5 23.1 2.9 23.7 3 24C3.1 24.3 2.9 24.1 2.9 24.6C2.9 25 3.3 26.1 3 26.6C2.8 27.2 1.9 27.6 1.5 27.8C1.1 28 0.9 28 0.6 27.9C0.2 27.8 -0.1 27.6 -0.5 27.2C-0.9 26.9 -1.3 26.4 -1.8 25.8C-2.3 25.1 -3.2 23.7 -3.6 23C-3.9 22.3 -4 21.9 -4 21.6C-4 21.2 -3.9 21.1 -3.7 20.9C-3.5 20.6 -3 20.2 -2.7 20C-2.3 19.8 -2.1 19.8 -1.7 19.8ZM5.8 21C6 20.9 6.4 21 6.7 21.2C7 21.4 7.5 21.7 7.7 22.1C7.9 22.5 8 23.1 8 23.5C7.9 23.9 7.6 24.1 7.4 24.3C7.1 24.5 6.7 24.5 6.4 24.5C6.2 24.5 6.2 24.6 5.9 24.4C5.7 24.2 5.2 23.7 5 23.2C4.8 22.8 4.9 22 4.9 21.6C4.9 21.3 5 21.4 5.1 21.3C5.3 21.1 5.5 21 5.8 21ZM11.2 25.6C11.4 25.5 12 25.6 12.3 25.7C12.6 25.8 12.7 26.1 12.8 26.3C12.9 26.6 13 27 12.9 27.3C12.9 27.6 12.7 27.8 12.5 27.9C12.3 28 12.1 28.1 11.8 27.9C11.5 27.8 11 27.4 10.9 27.1C10.7 26.8 10.7 26.3 10.7 26C10.8 25.8 10.9 25.6 11.2 25.6ZM4.9 27.7C5.3 27.5 5.8 27.6 6.2 27.7C6.7 27.9 7.2 28.5 7.5 28.9C7.8 29.2 7.9 29.7 8 29.9C8.1 30.2 7.9 30.4 7.8 30.6C7.7 30.8 7.6 31 7.4 31.1C7.1 31.2 6.8 31.4 6.3 31.3C5.8 31.2 5 30.8 4.6 30.5C4.2 30.3 4 30.1 3.9 29.9C3.7 29.6 3.7 29.4 3.6 29.2C3.6 29 3.5 28.9 3.7 28.7C3.9 28.4 4.4 27.9 4.9 27.7Z"},
      shell: {"pivot": [100, 130], "shape": "M14.8 -48.9C17.8 -50.3 18.7 -47.8 19.6 -47.4C20.6 -47 20.4 -47.2 20.5 -46.8C20.6 -46.4 20.3 -45.8 20.2 -45.2C20.2 -44.6 20.3 -43.7 20.3 -43.2C20.2 -42.7 20 -43.2 19.8 -42.1C19.6 -41.1 19.6 -38.3 19.3 -36.8C19 -35.4 18.4 -34.4 18 -33.6C17.6 -32.8 17.7 -32.9 17 -32.1C16.2 -31.4 14.2 -29.7 13.5 -29.3C12.7 -29 12.8 -29.8 12.6 -29.8C12.4 -29.9 13 -30 12.2 -29.8C11.4 -29.6 8.9 -28.9 7.7 -28.5C6.5 -28 5.7 -27.6 4.9 -27.2C4.1 -26.7 4.2 -26.8 2.9 -25.7C1.7 -24.5 -1.4 -21 -2.4 -20C-3.5 -18.9 -3.2 -18.7 -3.6 -19.4C-4 -20.1 -6 -21 -5 -24.2C-4.1 -27.5 -1.4 -34.9 1.9 -39C5.2 -43.1 11.9 -47.5 14.8 -48.9ZM22 -44.5C22.2 -44.5 22.2 -44.2 22.8 -44C23.3 -43.9 24.4 -43.8 25.5 -43.5C26.6 -43.2 28.1 -42.7 29.2 -42.2C30.3 -41.8 31.1 -41.4 32.1 -40.9C33.2 -40.3 34.3 -39.6 35.4 -38.9C36.4 -38.2 37.5 -37.3 38.5 -36.4C39.5 -35.6 40.1 -35.1 41.3 -33.7C42.5 -32.3 44.6 -29.5 45.7 -27.9C46.8 -26.2 47.3 -25.1 47.9 -23.8C48.6 -22.6 48.8 -22.1 49.5 -20.5C50.1 -18.9 51.1 -15.9 51.6 -14.3C52.1 -12.7 52 -11.8 52.5 -11C52.9 -10.1 54.1 -9.8 54.4 -9.4C54.7 -9 54.4 -8.5 54.4 -8.3C54.3 -8.1 54.3 -8.1 54.1 -8.1C53.9 -8.1 53.4 -8.4 53.2 -8.2C53.1 -8.1 52.8 -7.8 53.3 -7.2C53.7 -6.7 55.4 -5.5 56 -4.8C56.5 -4.2 56.6 -3.6 56.8 -3.1C56.9 -2.7 56.9 -2.5 56.7 -2.1C56.6 -1.7 56.3 -1.1 56 -0.7C55.7 -0.3 55.5 -0 54.9 0.4C54.3 0.8 52.8 1.4 52.3 1.7C51.9 2 52.2 1.9 52.1 2C52.1 2.2 52.3 2.5 52.3 2.7C52.3 2.9 52.1 3.1 52 3.2C51.8 3.3 51.7 3.4 51.4 3.3C51 3.2 50.5 2.8 49.9 2.8C49.3 2.7 48.4 2.9 47.9 3C47.5 3.1 47.5 3 47.1 3.3C46.6 3.6 45.6 4.7 45.2 5C44.8 5.3 44.8 5.2 44.6 5.2C44.4 5.2 44.2 5.1 43.9 4.9C43.7 4.7 44.1 4.1 43.1 3.9C42 3.6 39.5 3.9 37.7 3.6C35.9 3.4 33.1 2.4 32 2.3C30.9 2.2 31.3 2.8 31.1 2.9C30.8 3 31.2 3.3 30.4 2.8C29.5 2.4 26.8 0.7 25.9 0.1C25 -0.5 25.4 -0.3 25 -0.7C24.6 -1.1 23.8 -1.7 23.4 -2.3C23 -2.8 23.4 -3 22.6 -3.9C21.8 -4.9 19.6 -6.9 18.4 -7.9C17.1 -8.8 16.6 -9 15.3 -9.4C14.1 -9.9 12.2 -10.3 11 -10.6C9.9 -11 9.2 -11.3 8.4 -11.7C7.6 -12.1 7 -12.5 6.4 -13C5.8 -13.5 5.3 -14 4.8 -14.9C4.3 -15.7 3.6 -17.3 3.2 -17.9C2.8 -18.5 2.5 -18.3 2.5 -18.7C2.4 -19 2.8 -19.7 2.8 -20C2.8 -20.4 2.4 -20.5 2.3 -20.8C2.3 -21 1.2 -20.5 2.4 -21.3C3.7 -22.2 8.2 -24.6 9.9 -25.7C11.6 -26.8 11.9 -27.6 12.6 -28C13.2 -28.5 13.2 -28.1 13.9 -28.6C14.6 -29.2 16.4 -30.8 16.9 -31.2C17.4 -31.6 17.1 -31.1 17.1 -31C17.1 -30.8 16.7 -30.4 16.8 -30.3C16.8 -30.2 16.8 -29.9 17.2 -30.2C17.6 -30.5 18.7 -31.5 19.2 -32.1C19.7 -32.8 19.9 -33 20.3 -33.8C20.6 -34.6 21.1 -35.8 21.4 -36.7C21.6 -37.7 21.8 -39 21.8 -39.5C21.8 -40 21.7 -39.8 21.6 -39.8C21.5 -39.9 21.4 -39.9 21.3 -39.8C21.2 -39.6 20.9 -38.5 20.8 -38.9C20.8 -39.3 20.8 -41.4 21 -42.2C21.1 -43 21.6 -43.1 21.8 -43.5C21.9 -43.9 21.9 -44.4 22 -44.5Z", "outline": "M24.3 -43.8C24.5 -43.9 24.7 -43.8 25.1 -43.6C25.5 -43.5 26 -43.1 26.5 -43C26.9 -42.8 27.1 -43.1 27.9 -42.8C28.8 -42.5 30.7 -41.7 31.7 -41.2C32.8 -40.7 33.5 -40.2 34.4 -39.7C35.2 -39.2 36.2 -38.4 36.9 -37.9C37.6 -37.3 37.8 -37.3 38.7 -36.4C39.5 -35.6 41.3 -33.8 42.2 -32.8C43 -31.9 43.4 -31.3 43.7 -30.9C44 -30.4 43.7 -30.4 43.9 -30.1C44.2 -29.8 44.8 -29.4 45.1 -29C45.3 -28.6 45.4 -28.3 45.6 -27.9C45.9 -27.4 46.5 -26.8 46.7 -26.4C46.9 -26 46.8 -25.9 47 -25.5C47.2 -25.1 47.8 -24.4 48.1 -23.8C48.3 -23.3 48.4 -22.7 48.6 -22.3C48.7 -21.9 48.9 -22.1 49.1 -21.6C49.3 -21.1 49.6 -20.6 50 -19.4C50.5 -18.1 51.3 -15.7 51.7 -14.3C52.2 -12.8 52.3 -11.5 52.6 -10.8C53 -10 53.4 -10.1 53.8 -9.8C54.2 -9.6 54.8 -9.4 55.2 -9.2C55.5 -9 55.7 -8.7 55.8 -8.5C55.9 -8.3 55.8 -8 55.7 -7.8C55.6 -7.7 55.5 -7.6 55.4 -7.6C55.2 -7.5 55.1 -7.5 54.8 -7.6C54.5 -7.7 53.8 -8.2 53.5 -8.2C53.3 -8.3 53.2 -8.2 53.2 -8C53.2 -7.9 53.2 -7.5 53.3 -7.2C53.4 -7 53.3 -7.1 53.7 -6.7C54.1 -6.3 55.4 -5.5 55.9 -5C56.4 -4.5 56.5 -4.1 56.7 -3.7C56.9 -3.3 56.9 -3 56.9 -2.6C56.8 -2.1 56.6 -1.5 56.4 -1.1C56.1 -0.6 55.7 -0.2 55.3 0.2C54.9 0.5 54.6 0.7 54.1 1C53.6 1.3 52.4 1.7 52.2 1.9C51.9 2.1 52.2 2.2 52.4 2.2C52.5 2.3 52.6 2.5 53.2 2.3C53.8 2.2 55.5 1.5 55.9 1.4C56.3 1.2 56 1.5 55.7 1.7C55.3 1.9 54.3 2.3 53.9 2.6C53.5 3 53.4 3.8 53.1 4C52.8 4.2 52.6 4.1 52.1 3.9C51.5 3.7 50.8 3 50.1 2.9C49.4 2.8 48.5 3 47.9 3.1C47.4 3.2 47.5 3 47 3.4C46.6 3.8 45.8 4.7 45.2 5.2C44.6 5.7 43.9 6.1 43.6 6.2C43.2 6.3 43.1 6.1 43 5.9C42.8 5.8 42.6 5.4 42.5 5.3C42.5 5.1 42.4 5.1 42.6 4.9C42.7 4.8 43.3 4.3 43.4 4.2C43.5 4 44.1 4 43.2 4C42.2 3.9 39.1 3.8 37.7 3.7C36.3 3.6 35.9 3.5 35 3.2C34 3 32.5 2.5 31.9 2.3C31.4 2.2 31.7 2.3 31.7 2.5C31.8 2.7 32.1 3.3 32.2 3.5C32.2 3.7 32.3 3.8 32.1 3.9C32 4 31.6 4.2 31.3 4.3C31.1 4.4 30.9 4.5 30.7 4.3C30.4 4.1 30.2 3.5 29.9 3C29.5 2.6 29.1 2 28.5 1.6C28 1.2 27 0.9 26.7 0.7C26.3 0.5 26.7 0.5 26.2 0.3C25.8 0.1 24.9 -0.2 24.2 -0.6C23.6 -0.9 22.7 -1.6 22.3 -1.9C21.9 -2.3 21.8 -2.4 21.7 -2.6C21.7 -2.7 21.7 -2.8 21.8 -2.9C21.8 -2.9 21.9 -3 22.1 -3.1C22.3 -3.1 22.8 -2.9 22.9 -2.9C23.1 -3 23.3 -2.9 22.9 -3.3C22.6 -3.8 21.6 -5 20.9 -5.7C20.1 -6.4 19.6 -6.9 18.6 -7.5C17.7 -8.2 16.5 -8.9 15.3 -9.4C14 -9.9 12.3 -10.1 11 -10.6C9.8 -11 8.6 -11.4 7.7 -12C6.8 -12.5 6.1 -13.1 5.5 -13.8C4.9 -14.5 4.4 -15.3 3.9 -16C3.5 -16.7 3.2 -17.7 3 -18C2.8 -18.4 2.8 -18.2 2.6 -18.1C2.5 -18 2.2 -17.7 2.1 -17.6C1.9 -17.6 1.5 -17.3 1.7 -17.8C1.8 -18.3 2.3 -19.6 2.9 -20.4C3.5 -21.3 4.6 -22.2 5.3 -22.8C6 -23.4 6.2 -23.6 7.2 -24C8.2 -24.4 10.6 -25.1 11.2 -25.2C11.9 -25.4 11.5 -25.2 11.3 -24.9C11.1 -24.7 10.1 -24 9.9 -23.7C9.7 -23.3 10.2 -23 10.2 -22.8C10.2 -22.6 10.1 -22.5 10 -22.4C9.8 -22.3 9.4 -22 9.1 -22C8.8 -22 8.5 -22.4 8.3 -22.5C8.1 -22.6 8.4 -22.7 7.9 -22.5C7.4 -22.3 6.1 -21.5 5.5 -21.1C5 -20.7 4.9 -20.5 4.7 -20.3C4.5 -20 4.6 -20 4.6 -19.7C4.6 -19.5 4.4 -19.5 4.7 -18.8C4.9 -18.1 5.6 -16.5 6.1 -15.7C6.5 -14.9 7 -14.5 7.5 -14.1C8 -13.6 7.6 -13.6 9 -13C10.4 -12.5 14.3 -11.4 16 -10.8C17.7 -10.1 18.1 -9.7 19 -9.1C20 -8.5 20.9 -7.8 21.9 -6.9C22.8 -6.1 23.8 -4.9 24.6 -4.2C25.4 -3.5 25.7 -3.3 26.6 -2.7C27.5 -2 29.1 -1 30.2 -0.4C31.2 0.2 32.1 0.4 33 0.8C34 1.1 34.7 1.4 35.8 1.6C37 1.9 38.9 2.1 39.9 2.3C40.9 2.4 41 2.3 41.8 2.3C42.6 2.2 43.8 2.2 44.9 2.1C46 1.9 47.2 1.8 48.5 1.4C49.8 1 51.8 0.3 52.7 -0.1C53.6 -0.5 53.7 -0.7 54 -0.9C54.4 -1.1 54.6 -1.3 54.8 -1.6C55 -1.9 55.1 -2.4 55.2 -2.8C55.2 -3.1 55.1 -3.2 55 -3.4C54.9 -3.7 54.8 -3.9 54.4 -4.2C54 -4.5 53.3 -5.1 52.8 -5.2C52.4 -5.3 52 -4.8 51.7 -4.9C51.3 -5 51.1 -5.6 50.9 -5.8C50.8 -6 50.9 -6 51 -6.1C51.1 -6.2 51.4 -6.3 51.6 -6.4C51.7 -6.5 51.8 -6.3 51.7 -6.8C51.7 -7.3 51.8 -7.8 51.4 -9.4C51 -11 50 -14.3 49.2 -16.5C48.5 -18.7 47.6 -20.8 46.9 -22.4C46.1 -24.1 45.4 -25.3 44.7 -26.5C44 -27.7 43 -28.9 42.5 -29.5C42.1 -30.1 42.4 -30 42.3 -30.2C42.2 -30.4 41.9 -30.4 41.7 -30.6C41.5 -30.8 41.6 -31 41.1 -31.6C40.6 -32.1 40.4 -32.7 39 -33.9C37.5 -35.1 34 -37.8 32.4 -38.9C30.7 -40 30.5 -40 29.3 -40.5C28.1 -41 25.9 -41.7 25 -42C24.1 -42.2 24.3 -41.9 24.1 -42.1C24 -42.3 23.9 -42.8 24 -43.1C24 -43.4 24.1 -43.7 24.3 -43.8Z", "lines": "M10.1 -22.6C10.3 -22.6 10.1 -22.8 10.5 -22.4C10.8 -22 11.6 -20.9 12.2 -20.2C12.7 -19.6 12.5 -19.2 13.7 -18.7C14.8 -18.1 17.7 -17.5 19.1 -16.9C20.6 -16.3 21.2 -15.8 22.3 -15.2C23.3 -14.5 24.5 -13.7 25.3 -13.1C26.1 -12.4 26.2 -12 26.9 -11.3C27.5 -10.7 28.1 -10.2 29.3 -9.4C30.4 -8.6 32.4 -7.4 33.6 -6.8C34.8 -6.2 35.4 -6 36.7 -5.7C38 -5.3 39.7 -5 41.2 -4.9C42.7 -4.7 44.6 -4.7 45.5 -4.8C46.4 -4.8 46.2 -5 46.6 -5C47 -5.1 47.2 -4.9 47.9 -5.1C48.6 -5.2 50.2 -5.9 50.8 -5.9C51.4 -5.9 51.3 -5.4 51.5 -5.2C51.6 -5.1 51.7 -5.1 51.5 -4.9C51.3 -4.7 50.6 -4.4 50.1 -4.2C49.6 -4 49.4 -3.8 48.2 -3.7C47 -3.6 44.5 -3.4 42.9 -3.4C41.2 -3.4 40 -3.4 38.4 -3.8C36.8 -4.1 34.5 -5 33.1 -5.6C31.7 -6.1 31.1 -6.5 30.2 -7C29.2 -7.6 28.1 -8.4 27.5 -8.9C26.9 -9.4 26.8 -9.5 26.6 -9.8C26.3 -10.1 26.2 -10.4 26 -10.6C25.7 -10.9 25.3 -11 25.1 -11.2C24.9 -11.3 25.4 -11 24.8 -11.5C24.2 -12.1 22.3 -13.6 21.4 -14.3C20.5 -14.9 19.9 -15.2 19.4 -15.4C19 -15.6 19 -15.4 18.8 -15.5C18.7 -15.6 19.4 -15.6 18.5 -15.9C17.5 -16.2 14.5 -16.7 13.2 -17.4C11.9 -18 11.5 -19 10.8 -19.7C10.1 -20.5 9.4 -21.5 9.2 -21.9C8.9 -22.3 9 -22 9.2 -22.1C9.3 -22.2 9.8 -22.5 10.1 -22.6Z", "dark": "M22.1 -40.3C22.4 -41.1 22.5 -40.2 22.6 -39.7C22.7 -39.2 22.6 -38.2 22.6 -37.3C22.6 -36.5 22.4 -35.2 22.3 -34.7C22.1 -34.2 21.9 -34.2 21.7 -34.2C21.4 -34.2 20.7 -33.7 20.7 -34.7C20.8 -35.7 21.7 -39.4 22.1 -40.3ZM20 -33.2C21.5 -34.4 21.4 -33.3 21.6 -32.9C21.7 -32.5 21.3 -31.7 20.9 -30.8C20.4 -29.8 19.7 -28.3 18.8 -27.2C18 -26 14.8 -25.4 15.9 -23.7C17 -21.9 24 -17.9 25.6 -16.4C27.2 -14.9 25.5 -15.1 25.3 -14.7C25.2 -14.2 25.5 -13.4 24.7 -13.7C23.9 -14.1 22.1 -15.9 20.3 -16.7C18.5 -17.5 15.6 -17.6 13.9 -18.8C12.1 -19.9 10.6 -22.5 10 -23.4C9.4 -24.2 9.7 -23.5 10.1 -23.8C10.6 -24.2 11 -24.1 12.7 -25.7C14.3 -27.3 18.5 -32 20 -33.2ZM7.8 -22.2C8.4 -22.4 8.4 -22.3 8.8 -21.9C9.1 -21.5 9.8 -20.5 9.9 -20C10.1 -19.6 10.2 -19.8 9.8 -19.4C9.4 -19.1 7.7 -18.7 7.6 -18.1C7.4 -17.5 8.4 -16.5 8.9 -15.9C9.4 -15.3 10.5 -15.1 10.7 -14.6C10.9 -14.1 10.8 -12.8 10.2 -12.8C9.6 -12.9 7.8 -14.1 7.1 -14.7C6.4 -15.2 6.2 -15.6 5.8 -16.3C5.4 -17 4.9 -18.1 4.8 -18.8C4.6 -19.4 4.3 -19.8 4.9 -20.3C5.4 -20.9 7.1 -21.9 7.8 -22.2ZM26.8 -15.4C27.6 -15.5 29.3 -14 30.7 -13.3C32 -12.6 33.6 -11.8 35.1 -11.3C36.5 -10.9 37.8 -10.6 39.5 -10.4C41.1 -10.3 43.8 -10.6 44.7 -10.4C45.7 -10.3 45 -10.3 45.2 -9.4C45.4 -8.5 46 -6 46 -5.3C45.9 -4.6 46.1 -5 45 -5C43.9 -4.9 41 -5.1 39.6 -5.3C38.2 -5.4 37.8 -5.5 36.6 -5.9C35.4 -6.3 33.8 -6.9 32.5 -7.6C31.2 -8.2 29.9 -9.1 28.8 -9.9C27.7 -10.8 26.5 -12 26 -12.5C25.5 -13 25.8 -12.5 25.9 -13C26.1 -13.5 26.1 -15.4 26.8 -15.4ZM11.8 -14.2C12.9 -14.1 15.8 -12.9 17.4 -12.2C19 -11.5 19.8 -11 21.3 -9.9C22.8 -8.8 25.4 -6.6 26.3 -5.8C27.1 -5 26.4 -5.4 26.3 -5.3C26.1 -5.2 25.8 -5.2 25.7 -5C25.6 -4.8 25.8 -4.4 25.7 -4.2C25.6 -4.1 25.5 -4 25.3 -4C25.1 -4 25.1 -4 24.7 -4.3C24.3 -4.7 24.4 -5.1 23.1 -6.1C21.9 -7.1 19.3 -9.5 17.3 -10.5C15.3 -11.5 12.3 -11.9 11.2 -12.3C10.2 -12.7 10.9 -12.5 11 -12.8C11.1 -13.1 10.8 -14.3 11.8 -14.2ZM49.8 -12.2C50.5 -12.4 50.2 -12.7 50.5 -11.7C50.8 -10.8 51.5 -7.6 51.5 -6.7C51.5 -5.7 51.1 -6.3 50.5 -6C49.8 -5.8 48.1 -5.3 47.6 -5.3C47 -5.3 47.3 -5.3 47.1 -6.2C46.8 -7.1 45.7 -9.6 46.2 -10.6C46.6 -11.6 49.1 -12 49.8 -12.2ZM27.2 -4.7C28.4 -4.5 31.2 -2.6 33 -1.9C34.8 -1.2 37 -1 37.8 -0.7C38.6 -0.4 38 -0.6 38 -0.2C38 0.1 37.8 1.1 37.7 1.4C37.5 1.8 37.7 1.8 37.2 1.7C36.7 1.5 35.5 0.9 34.7 0.7C33.8 0.5 33.2 0.7 32.1 0.3C31.1 -0.1 29.2 -1 28.4 -1.5C27.7 -2 27.8 -2.6 27.5 -2.8C27.3 -3 27 -2.6 26.8 -2.6C26.5 -2.7 26 -2.9 26.1 -3.2C26.2 -3.6 26.1 -4.9 27.2 -4.7ZM54.6 -3.1C54.7 -3.2 55 -3.2 55.1 -3C55.1 -2.9 55.2 -2.7 55.1 -2.4C54.9 -2 54.6 -1.4 54 -1C53.5 -0.6 52.2 -0 51.7 0.2C51.1 0.4 51 0.5 50.8 0.2C50.6 -0.1 50.3 -1.3 50.6 -1.8C50.9 -2.3 52.1 -2.7 52.7 -2.8C53.4 -3 54.1 -2.6 54.4 -2.7C54.7 -2.7 54.5 -3.1 54.6 -3.1ZM48.9 -1.5C49.8 -1.6 49.5 -1.4 49.6 -1.1C49.8 -0.8 49.9 0.1 49.9 0.4C49.9 0.7 50.1 0.6 49.5 0.8C48.9 1 47.1 1.4 46.5 1.5C45.8 1.6 45.9 1.3 45.6 1.3C45.3 1.3 45.2 1.6 44.9 1.6C44.7 1.6 44.4 1.4 44.1 1.4C43.9 1.5 43.8 1.8 43.6 1.9C43.3 1.9 42.7 1.7 42.4 1.7C42.1 1.7 42.3 2.1 41.8 2.1C41.3 2 39.8 1.5 39.3 1.4C38.7 1.4 38.7 1.9 38.6 1.6C38.5 1.4 38.6 0.3 38.7 -0C38.8 -0.4 38.3 -0.4 39.2 -0.4C40.1 -0.5 42.5 -0.3 44.1 -0.5C45.8 -0.6 48 -1.4 48.9 -1.5Z", "light": "M22.2 -42.3C22.3 -42.4 22.5 -42.4 22.7 -42.3C22.8 -42.3 22.8 -42.5 23.3 -41.9C23.7 -41.4 25.5 -39.3 25.4 -39C25.3 -38.7 23.1 -39.5 22.5 -40C21.9 -40.4 22 -41.5 22 -41.9C21.9 -42.3 22 -42.2 22.2 -42.3ZM25.4 -41.6C26.3 -41.3 29.6 -40.1 30.9 -39.6C32.1 -39 32.5 -38.5 32.7 -38.3C32.9 -38.1 33.1 -38 32.1 -38.2C31.2 -38.3 28.2 -38.6 27.1 -39.1C25.9 -39.6 25.6 -40.8 25.3 -41.2C25.1 -41.6 24.4 -41.9 25.4 -41.6ZM29.4 -37.4C30.1 -37.4 32.4 -37 33.6 -36.7C34.8 -36.3 35.9 -36.1 36.8 -35.6C37.8 -35 38.3 -34.4 39.3 -33.3C40.3 -32.2 42.2 -29.9 42.8 -29.1C43.4 -28.3 43 -28.8 43 -28.5C42.9 -28.3 42.7 -27.7 42.5 -27.5C42.3 -27.4 42.6 -26.8 41.9 -27.4C41.2 -28 39.5 -30.1 38.4 -31.2C37.4 -32.2 36.9 -32.7 35.4 -33.7C34 -34.7 30.6 -36.4 29.6 -37C28.6 -37.7 28.8 -37.5 29.4 -37.4ZM43.8 -27.3C44.1 -27.3 44.5 -26.7 44.9 -25.9C45.4 -25.1 46.1 -23.8 46.6 -22.7C47.1 -21.5 47.9 -19.9 48.2 -19C48.5 -18.1 49.4 -16.2 48.5 -17.3C47.7 -18.5 43.9 -24.2 43.1 -25.9C42.4 -27.6 43.5 -27.3 43.8 -27.3ZM13.7 -16.9C14.4 -16.8 16.3 -16.4 17.5 -15.9C18.7 -15.5 19.4 -15.3 20.9 -14.3C22.4 -13.3 25.2 -10.9 26.2 -10C27.2 -9.1 26.9 -9.3 27.1 -9C27.2 -8.7 27.2 -8.3 27.2 -8.1C27.2 -8 27.6 -7.5 26.9 -8.1C26.1 -8.7 24 -10.6 22.9 -11.5C21.9 -12.4 21.4 -12.7 20.3 -13.3C19.3 -13.9 17.8 -14.6 16.6 -15.1C15.4 -15.5 13.9 -15.8 13.4 -16C12.8 -16.3 13.2 -16.3 13.2 -16.4C13.3 -16.6 13 -17 13.7 -16.9Z", "seams": "M23.3 -42.2C23.6 -42.2 24.4 -42.4 24.9 -41.9C25.4 -41.5 26.2 -39.9 26.6 -39.5C26.9 -39 25.8 -39.4 27.1 -39.1C28.3 -38.8 32.6 -38.1 33.9 -37.8C35.1 -37.5 34.3 -37.4 34.5 -37.3C34.7 -37.2 34.9 -37.2 35.2 -37C35.4 -36.8 36 -36.3 35.9 -36.2C35.9 -36.1 35.3 -36.2 34.8 -36.3C34.2 -36.4 33.7 -36.7 32.5 -37C31.3 -37.2 28.4 -37.8 27.4 -38C26.5 -38.1 26.9 -38 26.7 -37.9C26.5 -37.9 26.7 -38.1 26.3 -37.4C25.8 -36.8 24.5 -34.7 24.1 -34C23.7 -33.3 23 -34.5 23.9 -33.3C24.8 -32.1 27.6 -27.8 29.5 -26.6C31.4 -25.4 33.6 -26.4 35.4 -26.1C37.3 -25.9 39.7 -25.1 40.7 -25C41.7 -24.9 41 -24.8 41.4 -25.4C41.8 -26 42.7 -28 43 -28.5C43.3 -29.1 43.2 -28.6 43.3 -28.6C43.4 -28.5 43.6 -28.2 43.7 -28C43.8 -27.9 44 -28.2 43.8 -27.7C43.6 -27.1 42.5 -25.2 42.3 -24.6C42 -24 41.9 -24.9 42.1 -23.9C42.4 -23 43.4 -20.6 44 -19.1C44.5 -17.5 44.8 -16.4 45.2 -14.7C45.7 -13 46.2 -10.4 46.5 -8.8C46.8 -7.2 47.1 -5.7 47.1 -5.1C47 -4.5 46.5 -4.3 46.2 -5.1C45.9 -5.9 45.5 -8.9 45.2 -10C45 -11.1 45.1 -9.9 44.6 -11.5C44.2 -13.2 43 -17.8 42.5 -19.6C41.9 -21.5 41.6 -22.3 41.3 -22.9C41.1 -23.6 41.1 -23.4 41 -23.6C40.8 -23.7 41.5 -23.6 40.5 -23.9C39.5 -24.1 36.6 -24.7 35.1 -25C33.6 -25.2 32.5 -25.3 31.5 -25.4C30.6 -25.4 30.2 -26.3 29.6 -25.3C29 -24.3 28.6 -21.2 27.9 -19.2C27.3 -17.1 26.2 -14.1 25.8 -13C25.4 -12 25.7 -12.8 25.6 -12.9C25.5 -12.9 24.5 -11.2 25 -13.3C25.5 -15.4 28.1 -23.2 28.4 -25.7C28.6 -28.2 27.3 -27.4 26.4 -28.5C25.5 -29.7 23.8 -31.7 23.1 -32.4C22.4 -33.2 22.8 -32.8 22.4 -32.9C21.9 -33.1 20.5 -33.3 20.2 -33.5C19.9 -33.7 20.3 -34 20.4 -34.1C20.5 -34.2 20.3 -34.3 20.7 -34.3C21.1 -34.3 22 -33.4 22.9 -34.2C23.7 -34.9 25.2 -37.8 25.7 -38.6C26.2 -39.4 26 -38.5 25.6 -39.1C25.2 -39.6 23.7 -41.3 23.3 -41.8C22.9 -42.3 23.2 -42 23.2 -42.1C23.2 -42.2 23 -42.2 23.3 -42.2ZM13 -17.3C13.3 -17.5 13.3 -17.3 13.4 -17.2C13.5 -17.1 13.7 -17.2 13.5 -16.9C13.3 -16.6 12.6 -16.1 12.2 -15.4C11.8 -14.8 11.2 -13.5 11 -13.1C10.8 -12.7 10.8 -12.9 10.7 -12.9C10.7 -12.9 10.6 -12.9 10.6 -13.2C10.6 -13.5 10.8 -14.3 10.9 -14.8C11.1 -15.2 11.2 -15.4 11.6 -15.8C11.9 -16.3 12.7 -17.1 13 -17.3ZM27.2 -9C27.3 -9.1 27.9 -8.9 28 -8.5C28.2 -8.1 28.2 -7.3 28 -6.7C27.9 -6.1 27.6 -5.4 27.2 -4.9C26.9 -4.3 26 -3.6 25.7 -3.4C25.4 -3.2 25.4 -3.6 25.5 -3.7C25.5 -3.9 25.7 -3.9 26 -4.4C26.3 -4.9 26.9 -6.1 27.1 -6.7C27.3 -7.2 27.3 -7.5 27.3 -7.9C27.3 -8.3 27.1 -8.9 27.2 -9ZM48.9 -3.8C49 -3.9 49.1 -3.9 49.2 -3.8C49.2 -3.8 49 -3.7 49.2 -3.4C49.4 -3.1 50 -2.7 50.2 -2C50.4 -1.3 50.6 0.2 50.6 0.7C50.6 1.1 50.2 1 50.1 0.7C50 0.3 50 -0.7 49.7 -1.4C49.4 -2 48.7 -2.9 48.4 -3.2C48.2 -3.6 48.3 -3.5 48.3 -3.6C48.4 -3.7 48.7 -3.8 48.9 -3.8ZM37.8 -3.4C37.9 -3.4 38.1 -3.6 38.3 -3.2C38.5 -2.9 38.7 -1.6 38.8 -1.2C38.9 -0.7 38.9 -1 38.8 -0.5C38.7 -0.1 38.3 1.3 38.2 1.5C38 1.8 37.9 1.5 37.9 1.2C37.9 0.8 38.2 0.2 38.2 -0.5C38.2 -1.2 37.7 -2.8 37.7 -3.2C37.6 -3.7 37.7 -3.4 37.8 -3.4Z"},
      head: {"pivot": [92, 106], "shape": "M-6.5 -59.3C-4.2 -59.4 -2.3 -59.3 -0.1 -59C2.1 -58.7 4.8 -58 6.5 -57.5C8.2 -57.1 9 -56.7 10.1 -56.2C11.3 -55.7 11.9 -55.5 13.4 -54.7C14.8 -53.8 17.4 -52.1 18.7 -51.1C20.1 -50 20.6 -49.4 21.5 -48.5C22.3 -47.6 23.1 -46.8 24 -45.6C24.8 -44.5 25.8 -42.9 26.6 -41.4C27.4 -39.8 28 -38.3 28.6 -36.3C29.3 -34.2 30 -30.7 30.3 -29C30.6 -27.4 30.5 -27.6 30.5 -26.2C30.5 -24.8 30.3 -21.6 30.3 -20.6C30.4 -19.5 30.7 -20.1 30.8 -19.8C30.9 -19.5 30.9 -19.1 30.8 -18.8C30.6 -18.5 30 -18.7 29.8 -18.1C29.6 -17.5 29.8 -16.3 29.6 -15.3C29.5 -14.2 29.2 -12.7 28.9 -11.8C28.6 -10.8 28.4 -10.4 28 -9.7C27.6 -9 27.5 -8.7 26.6 -7.7C25.6 -6.6 23.5 -4.5 22.3 -3.6C21.1 -2.8 19.9 -2.7 19.4 -2.6C19 -2.6 19.6 -3.2 19.5 -3.4C19.4 -3.5 19.5 -3.6 18.8 -3.5C18.2 -3.3 16.7 -2.9 15.7 -2.5C14.7 -2.2 13.7 -1.7 12.9 -1.2C12.1 -0.8 11.7 -0.4 11 0.2C10.3 0.9 9.1 2.2 8.8 2.7C8.4 3.2 8.7 3 8.9 3.1C9 3.1 9.6 2.9 9.6 3C9.6 3.1 9.4 3.6 9.1 3.8C8.7 4 8.2 3.8 7.6 4.2C7 4.5 6.4 5.4 5.7 5.9C5 6.5 4.2 7.1 3.3 7.5C2.4 7.9 1 8.2 0.2 8.4C-0.6 8.5 -0.9 8.5 -1.6 8.4C-2.3 8.3 -2.7 8.4 -4.1 7.9C-5.5 7.4 -8.4 5.9 -9.8 5.5C-11.1 5.1 -10 5.8 -12.2 5.5C-14.4 5.1 -20.2 4.1 -23.1 3.3C-25.9 2.4 -27.2 1.6 -29.3 0.4C-31.4 -0.8 -34.1 -2.6 -35.8 -3.8C-37.4 -5.1 -38.3 -6.2 -39.1 -7.1C-39.9 -8 -40.3 -8.6 -40.8 -9.3C-41.3 -10.1 -41.7 -10.8 -42 -11.6C-42.4 -12.4 -42.7 -13.4 -42.9 -14.1C-43.1 -14.8 -43.1 -14.9 -43.1 -15.7C-43.1 -16.5 -43.4 -17.5 -43 -19C-42.6 -20.5 -41.4 -22.7 -40.9 -24.8C-40.4 -27 -40.3 -29.9 -39.9 -31.9C-39.5 -33.9 -39.3 -35 -38.7 -36.9C-38.1 -38.7 -36.9 -41.4 -36.2 -42.9C-35.5 -44.3 -35.1 -44.8 -34.5 -45.7C-33.9 -46.7 -33.3 -47.4 -32.5 -48.3C-31.6 -49.2 -30.5 -50.4 -29.5 -51.2C-28.5 -52.1 -28 -52.5 -26.5 -53.5C-24.9 -54.4 -22.2 -55.9 -20.1 -56.8C-18 -57.6 -16 -58.1 -13.8 -58.6C-11.5 -59 -8.8 -59.3 -6.5 -59.3Z", "outline": "M19.6 -3.2C19.9 -3.4 19.9 -3.2 19.9 -3.2C20 -3.1 20 -3.2 20 -3C20 -2.7 20 -2 20 -1.7C20 -1.4 20.5 -1.6 19.8 -1.4C19.2 -1.1 16.8 -0.3 16.1 -0.2C15.5 0 15.9 -0.2 15.9 -0.2C15.9 -0.2 15.9 -0.3 15.9 -0.3C15.9 -0.4 15.6 -0.3 16 -0.5C16.4 -0.8 17.7 -1.5 18.3 -1.9C18.8 -2.4 19.3 -3 19.6 -3.2ZM-32.1 -2.9C-32 -3.1 -32.1 -3 -31.9 -2.9C-31.8 -2.9 -31.4 -2.6 -31.2 -2.4C-30.9 -2.3 -30.8 -2.3 -30.5 -2.1C-30.2 -2 -29.7 -1.5 -29.2 -1.3C-28.8 -1 -28.3 -1 -27.7 -0.7C-27.1 -0.4 -26.5 0.1 -25.6 0.4C-24.8 0.8 -23.1 1.4 -22.5 1.7C-21.8 1.9 -22.1 2 -21.9 2C-21.7 2.1 -22.1 1.8 -21.3 2.1C-20.5 2.3 -17.8 3.2 -16.9 3.5C-16 3.7 -16.3 3.6 -16 3.6C-15.8 3.7 -15.6 3.8 -15.3 3.9C-15.1 3.9 -15.3 3.8 -14.8 3.9C-14.2 4.1 -12.6 4.6 -11.9 4.8C-11.2 5 -10.7 5 -10.5 5C-10.2 5.1 -10.3 5.1 -10.2 5.1C-10.2 5.2 -10.1 5.3 -10.1 5.3C-10.1 5.4 -9.9 5.4 -10.3 5.5C-10.6 5.5 -11.4 5.6 -12.4 5.5C-13.4 5.4 -15.6 5 -16.3 5C-17 4.9 -16.5 5 -16.5 5.1C-16.5 5.2 -16.3 5.5 -16.3 5.6C-16.3 5.7 -16.1 5.9 -16.4 5.8C-16.7 5.8 -17.7 5.7 -18.3 5.6C-18.8 5.5 -19.3 5.4 -19.5 5.3C-19.8 5.3 -19.6 5.2 -19.6 5.1C-19.6 5 -19.4 4.9 -19.4 4.7C-19.5 4.6 -19.3 4.6 -19.7 4.4C-20.2 4.1 -21.5 3.6 -21.9 3.5C-22.3 3.3 -22.1 3.5 -22.2 3.5C-22.3 3.5 -22.3 3.5 -22.3 3.7C-22.4 3.8 -22.5 4.2 -22.6 4.4C-22.7 4.5 -22.8 4.5 -22.9 4.6C-23 4.6 -23.1 4.6 -23.3 4.6C-23.4 4.6 -23.7 4.5 -23.8 4.4C-24 4.4 -24 4.3 -24.1 4.3C-24.2 4.2 -24.2 4.2 -24.2 4.1C-24.2 3.9 -24 3.4 -23.9 3.2C-23.9 3 -23.3 3.2 -24.1 2.8C-25 2.4 -27.8 1.2 -29 0.6C-30.3 -0 -31.1 -0.6 -31.6 -0.9C-32.2 -1.3 -32 -1.3 -32.1 -1.6C-32.2 -1.9 -32.1 -2.7 -32.1 -2.9ZM12.8 1.4C13.6 1.1 12.9 1.3 13 1.3C13 1.3 13.1 1.4 13.1 1.4C13.1 1.5 13.3 1.3 12.9 1.6C12.6 2 11.5 3.3 11 3.6C10.6 3.9 10.7 3.5 10.2 3.6C9.8 3.7 8.5 4.1 8.1 4.1C7.7 4.2 7.7 4 7.7 4C7.6 3.9 7.6 3.9 7.7 3.8C7.8 3.7 7.5 3.8 8.4 3.4C9.2 3 12 1.8 12.8 1.4Z", "lines": "", "shade": "M-7.3 -57.4C-5.5 -57.5 -3.4 -57.4 -2.5 -57.3C-1.6 -57.2 -1.9 -56.8 -1.9 -56.6C-1.8 -56.4 -1.2 -56.2 -2.2 -56.1C-3.1 -55.9 -5.8 -55.9 -7.8 -55.6C-9.9 -55.3 -13.3 -54.5 -14.5 -54.3C-15.7 -54.2 -15 -54.4 -15 -54.6C-15 -54.9 -14.9 -55.5 -14.7 -55.8C-14.4 -56.2 -14.6 -56.5 -13.4 -56.7C-12.2 -57 -9.1 -57.3 -7.3 -57.4ZM-19.8 -53.8C-19.2 -53.9 -19 -53.7 -18.8 -53.6C-18.6 -53.4 -17.8 -53.5 -18.7 -53C-19.5 -52.4 -22.7 -50.9 -23.6 -50.5C-24.6 -50.1 -24.1 -50.4 -24.1 -50.5C-24.2 -50.7 -24.2 -51.2 -23.9 -51.5C-23.7 -51.8 -23.3 -52.2 -22.7 -52.6C-22 -53 -20.5 -53.6 -19.8 -53.8ZM22.5 -42.1C22.8 -42.1 23.8 -42 24 -41.8C24.3 -41.7 23.8 -41.5 24 -41.2C24.2 -40.9 24.6 -40.9 25.1 -40.1C25.6 -39.2 26.3 -37.8 26.8 -36.1C27.3 -34.4 27.9 -31.9 28.2 -29.8C28.5 -27.8 28.7 -25.6 28.6 -23.7C28.6 -21.7 28.3 -19.7 28 -18.1C27.7 -16.5 27.5 -15.5 26.8 -13.9C26.2 -12.3 25.2 -10.2 24.1 -8.5C23 -6.9 21.8 -5 20.1 -3.9C18.5 -2.8 15.5 -2.4 14.2 -1.9C12.8 -1.4 13.2 -1.6 12.2 -0.8C11.2 0.1 9.2 2.4 8.3 3.2C7.4 4 6.8 3.7 6.6 4C6.4 4.2 6.9 4.4 6.9 4.6C6.9 4.9 6.9 4.8 6.3 5.3C5.8 5.7 4.3 6.9 3.4 7.4C2.5 7.9 1.8 8.1 1.1 8.3C0.3 8.4 -0.2 8.5 -1.1 8.4C-2 8.3 -3.1 8.2 -4.2 7.8C-5.3 7.5 -7.2 6.7 -7.8 6.3C-8.4 6 -8.1 5.9 -7.9 5.7C-7.8 5.5 -6.4 5.5 -6.9 5.3C-7.3 5.2 -8.8 5.1 -10.7 4.8C-12.5 4.4 -15.4 3.7 -17.7 3C-20 2.3 -22.6 1.4 -24.6 0.6C-26.6 -0.2 -28.3 -1.1 -29.6 -1.9C-30.9 -2.7 -32.1 -3.6 -32.6 -4C-33.1 -4.5 -32.7 -4.3 -32.6 -4.3C-32.5 -4.4 -33 -4.7 -32.1 -4.3C-31.3 -3.9 -29.7 -2.8 -27.7 -2.1C-25.8 -1.3 -22.7 -0.2 -20.3 0.5C-17.9 1.1 -15.6 1.4 -13.5 1.6C-11.4 1.8 -9.8 1.9 -7.9 1.9C-6 1.9 -4 1.8 -2.1 1.5C-0.1 1.3 1.8 0.8 3.6 0.3C5.4 -0.2 7.1 -0.9 8.7 -1.7C10.3 -2.5 12 -3.6 13.3 -4.4C14.6 -5.3 15.4 -5.9 16.4 -6.9C17.5 -7.9 18.6 -9.1 19.7 -10.6C20.7 -12.1 21.8 -14 22.6 -15.7C23.4 -17.4 23.9 -19.2 24.4 -20.7C24.8 -22.3 25 -23.2 25.1 -24.9C25.2 -26.7 25.2 -29.1 25.1 -31C24.9 -32.9 24.7 -34.3 24.2 -36.1C23.7 -37.9 22.4 -40.8 22.1 -41.8C21.8 -42.8 22.2 -42.1 22.5 -42.1Z", "light": "M-1.7 -57.1C-1 -57.1 1.5 -56.8 2.5 -56.6C3.5 -56.4 5 -56.1 4.4 -56C3.7 -55.9 -0.4 -56.1 -1.4 -56.1C-2.4 -56.2 -1.7 -56.3 -1.8 -56.5C-1.8 -56.6 -2.4 -57.1 -1.7 -57.1ZM-15.1 -56.3C-13.9 -56.7 -14.5 -56.5 -14.6 -56.1C-14.6 -55.7 -14.9 -54.5 -15.5 -54C-16 -53.6 -17.2 -53.2 -17.9 -53.1C-18.5 -53.1 -18.8 -53.8 -19.2 -53.9C-19.7 -54 -19.7 -54.1 -20.4 -53.8C-21.1 -53.5 -22.9 -52.5 -23.5 -52.1C-24.1 -51.7 -24 -51.6 -24.2 -51.2C-24.4 -50.9 -23.9 -50.7 -24.5 -50C-25 -49.4 -26.7 -48.3 -27.6 -47.4C-28.5 -46.5 -29.1 -46 -30.1 -44.7C-31.1 -43.3 -32.7 -40.5 -33.7 -39.4C-34.6 -38.3 -35.6 -38.1 -35.8 -38.3C-36.1 -38.6 -35.5 -40 -35.1 -40.9C-34.8 -41.7 -34.3 -42.6 -33.6 -43.6C-32.9 -44.6 -31.8 -46.1 -30.9 -47.1C-30.1 -48.1 -29.3 -48.8 -28.5 -49.6C-27.6 -50.3 -27.1 -50.8 -26 -51.5C-24.9 -52.3 -23.8 -53.1 -22 -53.9C-20.2 -54.7 -16.3 -55.9 -15.1 -56.3ZM-40 -14.3C-39.9 -14.4 -40.1 -15.3 -39.6 -14.1C-39 -13 -36.8 -8.3 -36.6 -7.5C-36.4 -6.7 -37.9 -8.8 -38.4 -9.3C-38.9 -9.9 -39.3 -10.5 -39.4 -10.9C-39.5 -11.2 -39.1 -11.2 -39.2 -11.5C-39.3 -11.7 -40.1 -12.1 -40.3 -12.4C-40.5 -12.8 -40.5 -13.5 -40.4 -13.8C-40.4 -14.1 -40.2 -14.2 -40 -14.3Z", "spots": "M-3.7 -55.9C-2.8 -55.9 -2.6 -55.8 -2.4 -55.7C-2.1 -55.6 -2.3 -55.5 -2.4 -55.4C-2.5 -55.3 -2.6 -55.2 -3 -54.9C-3.4 -54.7 -3.8 -54.3 -4.7 -54C-5.6 -53.6 -7.2 -53.1 -8.2 -52.9C-9.2 -52.7 -10 -52.7 -10.7 -52.7C-11.3 -52.7 -11.8 -52.8 -12.3 -52.9C-12.8 -53 -13.2 -53.1 -13.6 -53.3C-13.9 -53.5 -14.3 -53.8 -14.4 -53.9C-14.5 -54.1 -14.6 -54.2 -14.1 -54.4C-13.5 -54.6 -12 -55 -10.9 -55.2C-9.9 -55.4 -8.9 -55.6 -7.7 -55.7C-6.5 -55.8 -4.6 -55.9 -3.7 -55.9ZM2.9 -54.8C3.5 -55 4.7 -54.9 5.6 -54.7C6.4 -54.6 7.3 -54.1 7.9 -53.9C8.5 -53.6 8.7 -53.4 8.9 -53.2C9.1 -53 9.2 -52.9 9.3 -52.7C9.3 -52.5 9.1 -52.3 9.2 -52.2C9.3 -52.1 9.7 -52.2 9.9 -52.1C10 -52.1 10.1 -52.2 10.1 -51.9C10.1 -51.6 9.8 -50.8 9.9 -50.4C10 -50 10.5 -49.8 10.6 -49.5C10.8 -49.1 10.6 -48.8 10.5 -48.6C10.4 -48.4 10.2 -48.3 10 -48.3C9.7 -48.3 9.4 -48.2 8.8 -48.3C8.1 -48.5 6.5 -49 6 -49.2C5.6 -49.4 5.9 -49.3 5.8 -49.5C5.8 -49.6 5.9 -50.2 5.8 -50.2C5.6 -50.3 5.1 -49.9 4.9 -49.9C4.6 -49.9 4.5 -50.1 4.4 -50.2C4.3 -50.3 4.3 -50.4 4.3 -50.5C4.4 -50.6 4.7 -50.7 4.7 -50.8C4.7 -50.9 4.7 -51.1 4.5 -51.2C4.2 -51.3 3.3 -51.4 3 -51.6C2.7 -51.7 2.8 -51.9 2.6 -52C2.5 -52 2.3 -51.8 2.2 -51.9C2.1 -52.1 2 -52.4 2 -52.7C2 -52.9 2.3 -53.2 2.2 -53.4C2.1 -53.6 1.6 -53.7 1.7 -53.9C1.8 -54.2 2.2 -54.7 2.9 -54.8ZM-18.7 -52.8C-18.1 -53 -18.3 -52.8 -18.2 -52.7C-18.1 -52.5 -18.2 -52.2 -18.3 -52C-18.4 -51.7 -18.6 -51.5 -18.9 -51.2C-19.1 -50.9 -19.4 -50.7 -20 -50.4C-20.6 -50.1 -21.8 -49.7 -22.4 -49.7C-23 -49.6 -23.3 -49.9 -23.5 -50C-23.7 -50.2 -23.7 -50.2 -23.4 -50.4C-23.2 -50.7 -22.6 -51.1 -21.8 -51.5C-21 -51.9 -19.3 -52.6 -18.7 -52.8ZM-4.8 -51.6C-4.3 -51.7 -3.7 -51.6 -3.3 -51.5C-3 -51.5 -2.8 -51.4 -2.5 -51.3C-2.3 -51.1 -1.8 -50.9 -1.6 -50.5C-1.3 -50.2 -1 -49.5 -1.1 -49.1C-1.2 -48.6 -1.6 -48 -2.3 -47.6C-2.9 -47.3 -4.1 -47 -4.8 -47C-5.5 -47 -6 -47.5 -6.5 -47.7C-6.9 -48 -7.3 -48.4 -7.4 -48.6C-7.6 -48.8 -7.7 -48.7 -7.5 -49.1C-7.3 -49.5 -6.5 -50.6 -6.1 -51C-5.6 -51.4 -5.2 -51.5 -4.8 -51.6ZM-15.1 -50C-14.8 -50.1 -14.2 -50.2 -14 -50.1C-13.7 -50.1 -13.6 -49.7 -13.5 -49.6C-13.3 -49.6 -13.2 -50 -13 -49.8C-12.8 -49.7 -12.2 -49 -12 -48.7C-11.9 -48.4 -11.8 -48.4 -12 -47.9C-12.1 -47.4 -12.7 -46.2 -12.9 -45.7C-13.2 -45.3 -13.2 -45.3 -13.5 -45C-13.8 -44.8 -14.3 -44.3 -14.8 -44C-15.2 -43.8 -15.8 -43.6 -16.2 -43.6C-16.6 -43.6 -16.9 -43.8 -17.1 -44C-17.3 -44.1 -17.4 -44.1 -17.6 -44.5C-17.7 -44.8 -18 -45.4 -17.9 -46C-17.8 -46.7 -17.3 -48 -17 -48.6C-16.6 -49.2 -16.1 -49.5 -15.8 -49.8C-15.5 -50 -15.5 -50 -15.1 -50ZM16.8 -46.8C17 -46.9 17 -46.9 17.3 -46.9C17.6 -46.8 18.1 -46.7 18.5 -46.5C19 -46.2 19.3 -45.9 19.7 -45.3C20.2 -44.7 20.9 -43.4 21.2 -42.8C21.5 -42.2 21.4 -41.9 21.4 -41.6C21.4 -41.4 21.4 -41.4 21.3 -41.3C21.1 -41.2 20.8 -41 20.5 -41C20.2 -41 20.2 -40.9 19.7 -41.2C19.2 -41.5 18.1 -42.2 17.7 -42.6C17.2 -43 17.1 -43.3 17.1 -43.6C17.1 -43.9 17.6 -44 17.6 -44.2C17.6 -44.4 17.1 -44.6 17 -44.9C16.9 -45.1 17.1 -45.3 17 -45.6C16.9 -45.8 16.4 -46 16.3 -46.2C16.3 -46.4 16.6 -46.7 16.8 -46.8Z", "arc": "M-9.1 5.8C-9.5 5.6 -10.7 5 -11.5 4.7C-12.3 4.5 -12.3 4.3 -13.9 4C-15.4 3.7 -19.2 3.1 -20.9 2.8C-22.6 2.4 -23 2.3 -24.1 1.9C-25.1 1.5 -26.2 1.1 -27.3 0.5C-28.5 -0.1 -29.9 -1 -31 -1.7C-32.1 -2.4 -33.2 -3.2 -34.1 -3.8C-34.9 -4.5 -35.6 -5 -36.2 -5.5C-36.9 -6.1 -37.5 -6.6 -38 -7.1C-38.6 -7.7 -39 -8.2 -39.4 -8.7C-39.8 -9.3 -40.2 -9.9 -40.6 -10.4C-40.9 -11 -41.1 -11.5 -41.3 -12C-41.5 -12.6 -41.6 -13.1 -41.8 -13.7C-41.9 -14.3 -42 -15.1 -42 -15.8C-42.1 -16.5 -42.1 -17.2 -42 -18C-41.9 -18.7 -42.1 -18.6 -41.6 -20.5C-41.2 -22.3 -40 -26.1 -39.4 -28.8C-38.7 -31.6 -38.1 -35.4 -37.7 -37C-37.4 -38.7 -37.4 -38.3 -37.1 -38.9C-36.9 -39.5 -36.7 -40.2 -36.4 -40.8C-36.1 -41.4 -35.8 -41.9 -35.5 -42.5C-35.1 -43.1 -34.8 -43.6 -34.3 -44.4C-33.7 -45.2 -32.9 -46.2 -32.2 -47C-31.5 -47.9 -30.8 -48.7 -30 -49.5C-29.3 -50.2 -28.6 -50.8 -27.8 -51.4C-27 -52 -26.2 -52.6 -25.4 -53.1C-24.6 -53.6 -23.8 -54.1 -22.9 -54.5C-21.9 -55 -20.9 -55.4 -19.7 -55.8C-18.6 -56.3 -17.3 -56.7 -16.1 -57C-14.9 -57.4 -13.8 -57.6 -12.7 -57.8C-11.6 -58.1 -10.8 -58.2 -9.7 -58.3C-8.7 -58.4 -7.7 -58.4 -6.5 -58.4C-5.3 -58.4 -4 -58.3 -2.8 -58.3C-1.5 -58.2 -0.2 -58 0.9 -57.9C2.1 -57.7 3 -57.5 3.9 -57.3C4.9 -57.1 5.8 -56.8 6.7 -56.5C7.6 -56.3 8.5 -55.9 9.3 -55.5C10.2 -55.2 11.1 -54.8 12 -54.3C12.9 -53.8 13.9 -53.2 14.8 -52.7C15.7 -52.1 16.5 -51.6 17.3 -51C18.1 -50.4 18.8 -49.8 19.5 -49.2C20.2 -48.6 20.9 -47.9 21.5 -47.2C22.1 -46.5 22.7 -45.7 23.3 -44.9C23.9 -44.1 24.4 -43.4 24.9 -42.5C25.4 -41.6 26 -40.5 26.4 -39.6C26.9 -38.7 27.2 -37.8 27.6 -36.8C27.9 -35.8 28.3 -34.7 28.5 -33.6C28.8 -32.6 29 -31.7 29.1 -30.6C29.3 -29.5 29.4 -28.6 29.5 -27.2C29.6 -25.8 29.7 -23.9 29.7 -22.4C29.8 -20.9 29.8 -19.3 29.8 -18C29.7 -16.8 29.7 -15.8 29.6 -14.9C29.5 -14 29.3 -13.3 29.1 -12.5C28.9 -11.7 28.6 -10.8 28.3 -10.2C28 -9.6 27.7 -9.1 27.4 -8.7C27.1 -8.3 26.9 -8 26.6 -7.6C26.3 -7.3 25.9 -6.9 25.6 -6.6C25.2 -6.3 24.8 -6 24.4 -5.8C24.1 -5.5 23.7 -5.3 23.2 -5.1C22.7 -4.8 22.8 -4.7 21.6 -4.3C20.3 -3.9 16.9 -2.9 15.6 -2.4C14.2 -1.9 14.1 -1.8 13.6 -1.5C13.1 -1.3 12.9 -1.2 12.5 -0.9C12.2 -0.7 11.9 -0.5 11.3 0C10.8 0.6 9.5 2 9.1 2.4"}
    },
    headStroke: 2.0,
    eyeL: {"at": [57.92, 76.73], "outer": "M-2.5 -10.8C-2.4 -10.9 -2.3 -10.9 -2.2 -10.8C-2 -10.8 -1.9 -10.5 -1.7 -10.5C-1.5 -10.5 -1.4 -10.8 -1.1 -10.9C-0.8 -10.9 -0 -10.9 0.3 -10.8C0.5 -10.8 0.5 -10.7 0.5 -10.5C0.5 -10.4 0.2 -9.9 0.3 -9.8C0.5 -9.7 1 -9.9 1.5 -9.9C1.9 -9.8 2.4 -9.7 2.8 -9.6C3.2 -9.4 3.6 -9.2 3.8 -9C4.1 -8.8 4.2 -8.7 4.4 -8.4C4.6 -8 5 -7.6 5.3 -6.9C5.6 -6.2 5.9 -4.8 6.1 -4.1C6.2 -3.3 6.2 -3.3 6.3 -2.5C6.3 -1.7 6.3 0.1 6.3 0.8C6.3 1.6 6.2 1.5 6.2 2C6.1 2.5 6 3.3 5.9 3.8C5.7 4.4 5.5 5.1 5.4 5.5C5.2 5.9 5.1 5.9 5 6.1C5 6.3 5.2 6.2 5 6.6C4.8 6.9 4.3 7.7 3.9 8.1C3.5 8.4 3.1 8.6 2.8 8.7C2.5 8.9 2.4 8.9 2 8.9C1.7 9 1.1 9 0.7 9C0.2 8.9 -0.4 8.8 -0.8 8.6C-1.2 8.5 -1.5 8.3 -1.8 8.1C-2.1 8 -2.3 7.8 -2.5 7.5C-2.7 7.3 -3.1 6.8 -3.2 6.6C-3.4 6.3 -3.3 6.1 -3.4 6C-3.5 5.9 -3.5 5.5 -3.8 6.2C-4.1 6.9 -5 9.2 -5.3 10.1C-5.6 10.9 -5.5 10.7 -5.5 11.4C-5.6 12 -5.5 13.4 -5.5 13.9C-5.6 14.4 -5.7 14.1 -5.8 14.2C-5.9 14.2 -6 14.2 -6.1 14.2C-6.2 14.2 -6.3 14.1 -6.4 14C-6.5 13.9 -6.5 15.2 -6.5 13.6C-6.5 12 -6.6 6.3 -6.5 4.3C-6.4 2.4 -6 2.9 -5.8 2C-5.5 1.1 -5.4 0.5 -5.1 -0.9C-4.8 -2.4 -4.3 -5.4 -4 -6.8C-3.7 -8.2 -3.4 -8.9 -3.2 -9.5C-3.1 -10.2 -3 -10.3 -2.9 -10.5C-2.7 -10.7 -2.7 -10.8 -2.5 -10.8Z", "crescent": "M-1.1 -10.8C-0.8 -10.8 -0.1 -10.9 0.2 -10.8C0.4 -10.8 0.4 -10.7 0.4 -10.6C0.5 -10.5 0.5 -10.5 0.4 -10.3C0.4 -10.2 0.5 -10.1 0.1 -9.9C-0.3 -9.6 -1.6 -8.7 -1.9 -8.7C-2.2 -8.7 -1.9 -9.7 -1.8 -10C-1.7 -10.4 -1.6 -10.5 -1.5 -10.6C-1.4 -10.7 -1.4 -10.8 -1.1 -10.8ZM-1.4 -6.4C-1.2 -6.6 -1.1 -6.6 -1 -6.5C-0.9 -6.4 -0.6 -6.1 -0.7 -5.7C-0.8 -5.3 -1.3 -4.7 -1.5 -4.1C-1.8 -3.5 -2 -2.8 -2.2 -2.2C-2.3 -1.7 -2.4 -1.3 -2.5 -0.8C-2.6 -0.2 -2.6 0.6 -2.6 1.3C-2.6 2 -2.5 2.8 -2.4 3.3C-2.3 3.9 -2.3 3.9 -2.2 4.3C-2 4.7 -1.8 5.3 -1.5 5.8C-1.3 6.3 -0.6 7.1 -0.4 7.4C-0.2 7.8 -0.4 7.6 -0.4 7.6C-0.4 7.7 -0.4 7.7 -0.5 7.7C-0.6 7.7 -0.9 7.6 -1.1 7.5C-1.3 7.3 -1.6 7.1 -1.9 6.9C-2.1 6.6 -2.3 6.5 -2.6 6C-2.8 5.5 -3.2 4.6 -3.3 3.8C-3.5 3.1 -3.6 2.4 -3.7 1.7C-3.7 1 -3.7 0.6 -3.7 -0.2C-3.6 -0.9 -3.5 -2 -3.2 -2.8C-3 -3.6 -2.6 -4.5 -2.3 -5.1C-2 -5.8 -1.6 -6.2 -1.4 -6.4ZM-4.9 3.8C-4.8 3.5 -4.7 3.8 -4.7 3.8C-4.7 3.8 -4.7 3.5 -4.6 3.9C-4.4 4.3 -3.7 5.1 -3.8 6.1C-3.9 7 -4.9 8.6 -5.2 9.6C-5.5 10.6 -5.7 11.5 -5.7 12.2C-5.8 13 -5.6 13.6 -5.6 13.9C-5.6 14.2 -5.7 14.1 -5.8 14.1C-5.8 14.2 -6 14.2 -6.1 14.2C-6.2 14.2 -6.3 14.1 -6.4 14C-6.4 13.9 -6.5 14.4 -6.5 13.6C-6.5 12.8 -6.7 10.2 -6.5 8.9C-6.3 7.6 -5.6 6.5 -5.3 5.7C-5.1 4.8 -5 4.2 -4.9 3.8Z", "grey": "", "shine": "M2.3 -5C2.5 -5 2.6 -5 2.8 -5C3 -4.9 3.4 -4.8 3.6 -4.7C3.8 -4.5 4 -4.4 4.1 -4.2C4.2 -4 4.3 -3.7 4.4 -3.5C4.5 -3.3 4.5 -3 4.5 -2.8C4.5 -2.6 4.4 -2.4 4.4 -2.2C4.3 -2 4.3 -1.9 4.2 -1.7C4.1 -1.6 4 -1.4 3.8 -1.2C3.6 -1.1 3.2 -0.9 2.9 -0.8C2.6 -0.8 2.3 -0.8 2 -0.8C1.8 -0.9 1.5 -1.1 1.4 -1.2C1.2 -1.4 1.1 -1.5 0.9 -1.7C0.8 -2 0.7 -2.3 0.6 -2.6C0.6 -2.9 0.6 -3.1 0.6 -3.4C0.7 -3.6 0.8 -3.9 1 -4.1C1.1 -4.3 1.4 -4.6 1.6 -4.7C1.9 -4.9 2.1 -4.9 2.3 -5Z", "greyColour": "#d9d2e6", "irisColour": "#381812"},
    eyeR: {"at": [97.48, 78.92], "outer": "M-0.5 -10.8C0 -10.8 1 -10.7 1.4 -10.7C1.9 -10.7 2 -10.6 2.3 -10.5C2.6 -10.4 2.9 -10.2 3.2 -10C3.5 -9.9 4 -9.7 4.3 -9.6C4.5 -9.5 4.5 -9.3 4.7 -9.2C4.9 -9.1 5.2 -9.1 5.4 -9C5.7 -8.8 5.8 -8.8 6.2 -8.5C6.6 -8.1 7.4 -7.2 7.8 -6.8C8.2 -6.3 8.4 -5.9 8.6 -5.5C8.8 -5 9 -4.7 9.2 -4C9.4 -3.3 9.6 -2.2 9.7 -1.5C9.8 -0.7 9.8 -0.3 9.7 0.5C9.6 1.2 9.4 2.3 9.2 3.1C9 3.9 8.6 4.6 8.4 5.2C8.1 5.7 7.9 6.2 7.6 6.5C7.3 6.9 6.9 6.9 6.7 7.1C6.6 7.3 6.9 7.4 6.7 7.6C6.6 7.8 6.4 8.1 6 8.4C5.7 8.7 5 9.2 4.6 9.4C4.1 9.7 3.9 9.8 3.2 10C2.6 10.1 1.4 10.3 0.7 10.4C-0.1 10.5 -0.6 10.4 -1.1 10.4C-1.6 10.3 -2 10.3 -2.6 10.2C-3.1 10 -3.8 9.9 -4.4 9.7C-5 9.5 -5.6 9.2 -6.1 8.9C-6.5 8.6 -6.8 8.3 -7.2 7.9C-7.6 7.5 -8.2 6.7 -8.4 6.3C-8.7 6 -8.4 5.9 -8.5 5.7C-8.6 5.4 -8.9 5.4 -8.9 5.1C-9 4.8 -8.9 4.2 -9 3.9C-9.1 3.6 -9.3 3.5 -9.4 3.2C-9.5 2.9 -9.6 2.9 -9.6 2.1C-9.7 1.4 -9.6 -0.3 -9.5 -1.1C-9.5 -1.9 -9.4 -2.4 -9.2 -2.8C-9.1 -3.3 -8.8 -3.5 -8.7 -3.8C-8.6 -4.1 -8.8 -4.2 -8.7 -4.5C-8.6 -4.8 -8.2 -5.2 -8.1 -5.4C-8 -5.6 -8.3 -5.4 -8 -5.9C-7.6 -6.4 -6.4 -7.7 -5.9 -8.3C-5.4 -8.8 -5.5 -8.7 -5 -9C-4.5 -9.3 -3.5 -10 -3 -10.2C-2.4 -10.4 -2.2 -10.2 -2 -10.3C-1.7 -10.4 -1.6 -10.6 -1.3 -10.7C-1.1 -10.7 -0.9 -10.7 -0.5 -10.8Z", "crescent": "", "grey": "", "shine": "M-4.2 -5.7C-3.9 -5.7 -3.8 -5.8 -3.5 -5.7C-3.3 -5.7 -2.9 -5.5 -2.6 -5.4C-2.4 -5.2 -2.2 -5 -2.1 -4.8C-1.9 -4.6 -1.8 -4.3 -1.7 -3.9C-1.7 -3.5 -1.7 -2.9 -1.7 -2.6C-1.8 -2.2 -1.9 -2.2 -2 -2.1C-2.1 -1.9 -2.3 -1.6 -2.4 -1.5C-2.6 -1.3 -2.7 -1.2 -3 -1C-3.2 -0.9 -3.5 -0.8 -3.7 -0.8C-4 -0.7 -4.2 -0.7 -4.5 -0.8C-4.8 -0.8 -5.1 -1 -5.3 -1.2C-5.6 -1.4 -5.8 -1.6 -6 -1.9C-6.2 -2.1 -6.3 -2.5 -6.3 -2.7C-6.4 -3 -6.3 -3.2 -6.3 -3.4C-6.3 -3.6 -6.3 -3.7 -6.2 -3.9C-6.1 -4.1 -5.9 -4.6 -5.7 -4.8C-5.5 -5 -5.3 -5.2 -5 -5.4C-4.7 -5.5 -4.4 -5.6 -4.2 -5.7ZM4.7 -4.1C4.8 -4.2 4.8 -4.3 5 -4.1C5.1 -4 5.4 -3.8 5.8 -3.4C6.3 -2.9 7.2 -2.1 7.5 -1.5C7.9 -0.9 8 -0.4 8 0.2C8.1 0.8 8 1.4 7.9 1.9C7.9 2.5 7.7 3.1 7.6 3.5C7.5 3.9 7.5 4 7.3 4.5C7.1 4.9 6.7 5.7 6.4 6.1C6.2 6.5 6.1 6.6 5.9 6.9C5.6 7.2 5.2 7.6 4.9 7.9C4.6 8.2 4.3 8.3 4.1 8.5C3.8 8.6 3.8 8.7 3.5 8.8C3.2 8.9 2.8 9 2.4 9.1C2 9.2 1.4 9.2 1.2 9.2C0.9 9.2 0.9 9.3 1.1 9.1C1.3 8.9 2 8.4 2.5 8C2.9 7.6 3.5 6.9 3.8 6.4C4.1 6 4.3 5.8 4.5 5.4C4.7 4.9 5 4.2 5.2 3.6C5.3 3 5.5 2.3 5.6 1.6C5.7 0.9 5.6 0 5.6 -0.6C5.6 -1.2 5.5 -1.5 5.4 -2.1C5.2 -2.6 4.9 -3.5 4.8 -3.8C4.7 -4.2 4.7 -4.1 4.7 -4.1ZM0.3 3.7C0.4 3.6 0.5 3.6 0.7 3.7C0.8 3.7 0.9 3.7 1.1 3.8C1.2 3.9 1.3 4 1.4 4.1C1.5 4.2 1.5 4.3 1.6 4.5C1.6 4.6 1.6 4.7 1.6 4.9C1.6 5 1.5 5.1 1.4 5.3C1.4 5.4 1.3 5.5 1.2 5.6C1 5.7 0.9 5.8 0.8 5.8C0.6 5.8 0.5 5.8 0.4 5.8C0.2 5.8 0.1 5.7 -0 5.7C-0.1 5.6 -0.1 5.6 -0.2 5.5C-0.3 5.3 -0.5 5 -0.5 4.9C-0.6 4.7 -0.5 4.6 -0.5 4.5C-0.4 4.3 -0.3 4.1 -0.2 4C-0.1 3.9 0.1 3.8 0.3 3.7Z", "greyColour": "#d9d2e6", "irisColour": "#3a1c16"},
    mouth: {"at": [75.57, 93.96], "smile": "M-11.4 -4.2C-11.3 -4.2 -11.1 -4.2 -11 -4.2C-10.9 -4.2 -10.9 -4.2 -10.8 -4C-10.7 -3.8 -10.7 -3.5 -10.3 -3C-10 -2.6 -9.3 -1.7 -8.7 -1.3C-8.1 -0.8 -7.4 -0.5 -6.8 -0.2C-6.2 0.1 -5.8 0.3 -5.2 0.5C-4.5 0.7 -3.5 0.9 -3 1C-2.5 1.1 -2.3 1 -2 1C-1.8 1 -1.7 1.1 -1.4 1.2C-1 1.2 -0.5 1.2 0.1 1.1C0.7 1 1.6 0.9 2.2 0.8C2.7 0.7 2.9 0.7 3.4 0.5C4 0.3 5 -0 5.6 -0.3C6.1 -0.5 6.4 -0.7 6.8 -1C7.1 -1.2 7.4 -1.5 7.6 -1.7C7.9 -1.8 7.9 -1.7 8.1 -1.9C8.3 -2.1 8.8 -2.7 8.9 -2.9C9 -3.2 8.9 -3.1 8.8 -3.1C8.8 -3.2 8.5 -3.4 8.4 -3.4C8.4 -3.5 8.4 -3.6 8.4 -3.6C8.4 -3.7 8.5 -3.8 8.6 -3.8C8.7 -3.9 8.9 -4 9.1 -4C9.3 -4 9.6 -3.9 9.9 -3.9C10.1 -3.8 10.2 -3.8 10.5 -3.6C10.7 -3.4 11.1 -2.9 11.2 -2.7C11.4 -2.4 11.5 -2.1 11.5 -2C11.6 -1.8 11.5 -1.8 11.4 -1.8C11.3 -1.8 11.1 -1.8 11 -1.9C10.8 -1.9 10.4 -2.2 10.3 -2.2C10.1 -2.3 10.3 -2.5 10.1 -2.2C9.8 -2 9.1 -1 8.7 -0.6C8.3 -0.2 8.1 -0.1 7.9 0C7.7 0.1 7.6 0.1 7.4 0.3C7.1 0.4 6.9 0.7 6.7 0.8C6.4 0.9 6.2 1 6.1 1C5.9 1.1 6 1 5.9 1C5.7 1.1 5.5 1.4 5.2 1.5C4.9 1.6 4.5 1.6 4.3 1.7C4.1 1.8 4.2 1.9 4 1.9C3.9 2 3.6 2.1 3.4 2.1C3.3 2.1 3.3 2 3.1 2C3 2 3.1 2.2 2.7 2.3C2.2 2.4 1.5 2.5 0.7 2.6C-0.1 2.6 -1.5 2.6 -2.3 2.6C-3.2 2.5 -3.8 2.3 -4.3 2.2C-4.8 2.1 -5 2 -5.3 2C-5.5 1.9 -5.3 1.8 -5.6 1.8C-5.8 1.7 -6.4 1.6 -6.8 1.5C-7.2 1.3 -7.7 1 -8 0.9C-8.3 0.7 -8.3 0.7 -8.4 0.6C-8.5 0.5 -8.4 0.4 -8.6 0.3C-8.7 0.2 -9.1 0 -9.4 -0.1C-9.6 -0.3 -9.6 -0.3 -9.8 -0.6C-10.1 -0.9 -10.7 -1.5 -10.9 -1.9C-11.2 -2.2 -11.2 -2.3 -11.3 -2.6C-11.4 -2.8 -11.5 -3 -11.6 -3.2C-11.6 -3.5 -11.6 -3.9 -11.5 -4C-11.5 -4.2 -11.5 -4.2 -11.4 -4.2Z"},
    nostrils: "M-25 -21.9C-24.9 -22 -24.8 -22 -24.6 -21.9C-24.5 -21.8 -24.2 -21.5 -24 -21.3C-23.9 -21.1 -23.8 -20.8 -23.8 -20.6C-23.8 -20.5 -23.8 -20.2 -23.9 -20.2C-24.1 -20.1 -24.4 -20.2 -24.5 -20.3C-24.7 -20.4 -24.7 -20.5 -24.8 -20.6C-24.9 -20.8 -24.9 -20.9 -24.9 -21C-25 -21.2 -25.1 -21.2 -25.1 -21.3C-25.2 -21.4 -25.2 -21.6 -25.1 -21.7C-25.1 -21.8 -25.1 -21.9 -25 -21.9ZM-17.3 -21.5C-17.2 -21.6 -16.9 -21.6 -16.8 -21.6C-16.7 -21.6 -16.7 -21.5 -16.6 -21.5C-16.6 -21.4 -16.5 -21.3 -16.5 -21.2C-16.5 -21.1 -16.5 -21 -16.5 -20.8C-16.5 -20.7 -16.6 -20.7 -16.7 -20.5C-16.8 -20.4 -17 -20.3 -17.2 -20.2C-17.4 -20 -17.6 -19.9 -17.8 -19.9C-17.9 -19.9 -18.1 -20 -18.2 -20.2C-18.2 -20.3 -18.2 -20.4 -18.2 -20.6C-18.2 -20.7 -18 -20.9 -18 -20.9C-17.9 -21 -17.8 -21 -17.8 -21.1C-17.7 -21.2 -17.8 -21.3 -17.7 -21.3C-17.6 -21.4 -17.5 -21.4 -17.4 -21.4C-17.3 -21.4 -17.4 -21.5 -17.3 -21.5Z",
    blushL: "M-38.4 -21.1C-37.9 -21.3 -37.4 -21 -37.1 -21C-36.8 -21 -37 -21.2 -36.6 -21.1C-36.3 -21.1 -35.5 -21.1 -34.9 -20.8C-34.2 -20.5 -33.1 -19.6 -32.6 -19.1C-32.1 -18.7 -31.9 -18.5 -31.7 -18.1C-31.5 -17.8 -31.5 -17.4 -31.4 -17C-31.4 -16.7 -31.4 -16.2 -31.4 -16C-31.4 -15.7 -31.2 -16 -31.5 -15.6C-31.8 -15.2 -32.8 -14 -33.3 -13.5C-33.8 -13 -34.2 -12.8 -34.5 -12.7C-34.8 -12.6 -34.7 -12.7 -35 -12.7C-35.2 -12.6 -35.6 -12.3 -35.8 -12.3C-36.1 -12.2 -36.3 -12.2 -36.5 -12.2C-36.7 -12.3 -36.9 -12.4 -37.1 -12.5C-37.3 -12.5 -37.4 -12.2 -37.7 -12.3C-38 -12.4 -38.6 -12.7 -39 -13C-39.4 -13.3 -39.8 -13.5 -40 -14.1C-40.3 -14.7 -40.5 -15.8 -40.5 -16.6C-40.5 -17.5 -40.3 -18.6 -40.2 -19.1C-40.1 -19.6 -40.2 -19.4 -39.9 -19.8C-39.6 -20.1 -38.9 -20.9 -38.4 -21.1Z",
    blushR: "M10.1 -18C10.5 -18.1 10.8 -18.1 11 -18.1C11.3 -18 11.4 -17.9 11.5 -17.9C11.7 -17.9 11.7 -18 12 -18C12.3 -18 13 -17.9 13.5 -17.7C14 -17.6 14.4 -17.5 14.9 -17.2C15.4 -16.8 16.2 -16.1 16.5 -15.7C16.8 -15.3 16.8 -15.2 17 -14.7C17.1 -14.2 17.4 -13.5 17.3 -12.8C17.2 -12.2 17 -11.5 16.5 -10.9C16.1 -10.2 15.1 -9.5 14.6 -9C14 -8.6 13.5 -8.5 13.2 -8.3C12.9 -8.2 13 -8.1 12.7 -7.9C12.4 -7.8 11.6 -7.7 11.3 -7.6C11 -7.5 11.4 -7.3 10.7 -7.3C10.1 -7.3 8.3 -7.3 7.6 -7.4C7 -7.5 7.1 -7.7 6.8 -7.8C6.5 -8 6.1 -8 5.9 -8.1C5.6 -8.3 5.3 -8.6 5.1 -8.8C4.8 -8.9 4.7 -8.8 4.5 -8.9C4.3 -9.1 4.2 -9 3.9 -9.5C3.5 -10 2.6 -11.4 2.3 -12.1C2 -12.7 2.2 -13.1 2.2 -13.5C2.3 -13.9 2.4 -14.2 2.6 -14.5C2.7 -14.8 2.6 -14.7 3 -15.1C3.4 -15.5 4.4 -16.5 4.9 -16.8C5.3 -17 5.5 -16.7 5.8 -16.8C6 -16.9 6.2 -17.1 6.5 -17.2C6.8 -17.3 7.3 -17.2 7.6 -17.3C8 -17.4 8.2 -17.6 8.6 -17.7C9 -17.9 9.7 -18 10.1 -18Z",
    shadow: {"cx": 108.48, "cy": 157.24, "rx": 52.39, "ry": 7.57}
  };
  // </traced>

  const C = TRACED.colours;
  const P_ = TRACED.parts;
  const MOUTH = line(2, LINE);
  const MOUTH_FILL = "#7a2320", TONGUE = "#f08b8b";
  const GROUND = [108, 152], CENTER = [108, 126], NECK_BASE = [92, 124];
  const EYES = { L: { at: TRACED.eyeL.at, sx: 0.8, sy: 1.05 }, R: { at: TRACED.eyeR.at, sx: 1, sy: 1 } };
  const MOUTH_AT = TRACED.mouth.at;
  // Brauen gibt es im Basisbild nicht: sie erscheinen nur, wenn ein Gefühl sie braucht (brow > 0).
  const BROWS = { L: { d: "M55 63.6 Q59 61 63 62.2", c: [59, 62] }, R: { d: "M91 63.4 Q97 60.4 103 62.6", c: [97, 62] } };

  function star(r1, r2) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? "L" : "M") + (r * Math.cos(a)).toFixed(1) + " " + (r * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }

  function darkArc(d, width) { return '<path d="' + d + '" fill="none" ' + line(width) + "/>"; }

  // Augenvarianten je Seite; "open" ist das abgenommene Auge des Basisbilds, die übrigen sind um (0 0) für einen Radius von ~10 gezeichnet.
  function eyeVariants(id, side) {
    const E = TRACED["eye" + side], m = side === "L" ? 1 : -1;
    // Das linke Auge berührt im Basisbild die Kopfkontur; für die gezeichneten Varianten eine saubere Ellipse in seiner Größe
    const ring = side === "L" ? "M0.8 -10C4.6 -10 7.6 -5.5 7.6 0.8C7.6 7.1 4.6 11.6 0.8 11.6C-3 11.6 -6 7.1 -6 0.8C-6 -5.5 -3 -10 0.8 -10Z" : E.outer;
    const sclera = '<path d="' + ring + '" fill="#fff" ' + line(2.2) + "/>";
    return '<g data-v="open"><path d="' + E.outer + '" fill="' + E.irisColour + '"/><path d="' + E.outer + '" fill="url(#sDots' + id + ')" transform="scale(.82)"/>' +
        '<path d="' + E.crescent + '" fill="#fff"/><path d="' + E.grey + '" fill="' + E.greyColour + '"/><path d="' + E.shine + '" fill="#fff"/></g>' +
      // überrascht: größeres Auge mit weißem Rand, große Iris (~3/4), zwei Glanzpunkte
      '<g data-v="wide"><g transform="' + (side === "L" ? "scale(1.08 1.12)" : "scale(1.14 1.18)") + '">' + sclera +
        '<g transform="translate(' + (side === "L" ? 0.8 : 0) + ' 0.8) scale(0.74)"><path d="' + ring + '" fill="' + E.irisColour + '"/><path d="' + E.shine + '" fill="#fff"/></g>' +
        '<circle cx="' + (3.2 * m) + '" cy="3.6" r="1.25" fill="#fff"/></g></g>' +
      '<g data-v="sob"><g transform="scale(1.08)"><path d="' + E.outer + '" fill="' + E.irisColour + '"/>' +
        '<path d="' + E.crescent + '" fill="#fff"/><path d="' + E.grey + '" fill="' + E.greyColour + '"/>' +
        '<g clip-path="url(#sEyeClip' + side + id + ')"><g data-q="pool"><ellipse cx="0" cy="9" rx="12" ry="5" fill="#7cc4f4" opacity=".85"/>' +
          '<path d="M-6 6.6 Q0 5.2 6 6.6" fill="none" stroke="#e6f6ff" stroke-width="1.1" stroke-linecap="round"/></g></g>' +
        '<g data-q="shine"><g transform="scale(1.12)"><path d="' + E.shine + '" fill="#fff"/></g>' +
          '<circle cx="' + (-4 * m) + '" cy="-5" r="1.1" fill="#fff"/><circle cx="' + (4.5 * m) + '" cy="1.2" r="0.85" fill="#fff"/></g></g>' +
        '<path data-q="wet" d="M-8.5 11 Q0 14.5 8.5 11" fill="none" stroke="#d6f1ff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/></g>' +
      '<g data-v="happy">' + darkArc("M-8 3 Q0 -7 8 3", 2.8) + "</g>" +
      '<g data-v="closed">' + darkArc("M-8 -0.5 Q0 5.5 8 -0.5", 2.8) + "</g>" +
      '<g data-v="sleepy">' + darkArc("M-8 0 Q0 3 8 0", 2.6) + '<path d="M-7 1.2 Q0 4 7 1.2 Q0 6.5 -7 1.2 Z" fill="' + E.irisColour + '"/></g>' +
      '<g data-v="squeeze">' + darkArc("M" + (-8 * m) + " -5.5 Q" + (1 * m) + " -2 " + (7 * m) + " 0 Q" + (1 * m) + " 2 " + (-8 * m) + " 5.5", 3) +
        '<path d="M' + (-6 * m) + " 7.5 Q" + (1.5 * m) + " 6.8 " + (6.5 * m) + ' 4" fill="none" stroke="#7cc4f4" stroke-width="1.8" stroke-linecap="round"/></g>' +
      '<g data-v="squint">' + darkArc("M" + (-6 * m) + " -5.5 L" + (5 * m) + " 0 L" + (-6 * m) + " 5.5", 2.8) + "</g>" +
      '<g data-v="star"><g transform="' + (side === "L" ? "" : "scale(1.04)") + '">' + sclera + '</g>' +
        '<g transform="' + (side === "L" ? "translate(0.8 0.8) scale(0.7)" : "") + '"><g data-q="star"><path d="' + star(9.5, 4.2) + '" fill="#fde047" stroke="' + LINE + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<circle cx="-2" cy="-2.4" r="1.4" fill="#fff"/></g></g></g>';
  }

  // Münder um (0 0) gezeichnet, im Kopf nach MOUTH_AT verschoben; "smile" ist der abgenommene Mund des Basisbilds.
  function filled(d, fill, tongue) { return '<path d="' + d + '" fill="' + fill + '" ' + MOUTH + "/>" + (tongue || ""); }
  const MOUTHS = {
    smile: '<path d="' + TRACED.mouth.smile + '" fill="' + LINE + '"/>',
    w: '<path d="M-7 -2.5 Q-3.5 3.5 0 -0.5 Q3.5 3.5 7 -2.5" fill="none" ' + MOUTH + '/>',
    wail: filled("M-10 3.5 Q-1 -7 10 2.5 Q7 8.5 0 8.5 Q-7 8.5 -10 3.5 Z", MOUTH_FILL, '<path d="M-5.4 6.6 Q0 3 5.4 6.4 Q3 8.2 0 8.2 Q-3 8.2 -5.4 6.6 Z" fill="' + TONGUE + '"/>'),
    big: filled("M-11 -4.5 Q0 -1.5 11 -4.5 Q9 10.5 0 11 Q-9 10.5 -11 -4.5 Z", MOUTH_FILL, '<path d="M-6 7.6 Q0 2.6 6 7.6 Q3 10.4 0 10.4 Q-3 10.4 -6 7.6 Z" fill="' + TONGUE + '"/>'),
    grin: filled("M-10 -3 Q0 0.5 10 -3 Q7.5 5.5 0 6 Q-7.5 5.5 -10 -3 Z", MOUTH_FILL, '<path d="M-4.6 4 Q0 1.2 4.6 4 Q2.4 5.6 0 5.6 Q-2.4 5.6 -4.6 4 Z" fill="' + TONGUE + '"/>'),
    o: filled("M0 -4.5 C3 -4.5 4.6 -1.5 4.6 1.5 C4.6 4.5 3 6.6 0 6.6 C-3 6.6 -4.6 4.5 -4.6 1.5 C-4.6 -1.5 -3 -4.5 0 -4.5 Z", MOUTH_FILL,
       '<path d="M-2.8 4.6 Q0 2.6 2.8 4.6 Q1.5 6 0 6 Q-1.5 6 -2.8 4.6 Z" fill="' + TONGUE + '"/>'),
    oops: filled("M-0.5 -2.5 C1.8 -2.5 3 -0.6 3 1.4 C3 3.4 1.8 4.6 -0.5 4.6 C-2.8 4.6 -3.6 3.2 -3.6 1.4 C-3.6 -0.6 -2.8 -2.5 -0.5 -2.5 Z", MOUTH_FILL, ""),
    yawn: filled("M0 -6 C5 -6 8.5 -1 8.5 5 C8.5 11 5 15 0 15 C-5 15 -8.5 11 -8.5 5 C-8.5 -1 -5 -6 0 -6 Z", MOUTH_FILL,
          '<path d="M-5.6 11.4 Q0 7 5.6 11.4 Q3 14.4 0 14.4 Q-3 14.4 -5.6 11.4 Z" fill="' + TONGUE + '"/>'),
    frown: '<path d="M-7 3 Q0 -4 7 3" fill="none" ' + MOUTH + '/>',
    wobble: '<path d="M-8 2 Q-4.5 -3 -1.5 0.5 Q1.5 3 4.5 -0.5 Q7 -3 8.5 2" fill="none" ' + MOUTH + '/>',
    whimper: filled("M-7 2.5 Q-4 -3 -1 0 Q1 1.5 3 0 Q6 -3 7 2.5 Q0 8 -7 2.5 Z", MOUTH_FILL, '<ellipse cx="0" cy="4.4" rx="3" ry="1.2" fill="' + TONGUE + '"/>'),
    pout: '<path d="M-7 2 Q0 -3.5 7 2" fill="none" ' + MOUTH + '/><path d="M-4 3.6 Q0 7 4 3.6" fill="none" ' + MOUTH + '/>',
    flat: '<path d="M-5 0 L5 0" fill="none" ' + MOUTH + '/>',
    shy: '<path d="M-5 -0.5 Q0 3 5 -0.5" fill="none" ' + MOUTH + '/>',
    effort: '<path d="M-7 0 Q-3.5 -2 0 0 Q3.5 2 7 0" fill="none" ' + MOUTH + '/>'
  };

  function part(name, fill, extras) {
    const p = P_[name];
    return '<g data-p="' + name + '"><g transform="translate(' + p.pivot + ')"><path d="' + p.shape + '" fill="' + fill + '"/>' + (extras || "") +
      (p.lines ? '<path d="' + p.lines + '" fill="' + LINE + '"/>' : "") +
      '<path d="' + p.outline + '" fill="' + LINE + '"/></g></g>';
  }
  function skin(name) {
    const p = P_[name];
    return part(name, C.skin, '<path d="' + p.shade + '" fill="' + C.skinshade + '"/><path d="' + p.light + '" fill="' + C.light + '"/>' +
      '<path d="' + p.spots + '" fill="' + C.spot + '"/>');
  }

  function rigSVG(id) {
    function tear(p) {
      return '<g data-p="' + p + '"><path d="M0 -5 C0 -5 5 1 5 4.2 A5 5 0 0 1 -5 4.2 C-5 1 0 -5 0 -5 Z" fill="#9fd8ff" stroke="#3b82c4" stroke-width="1.2"/>' +
        '<circle cx="-1.6" cy="3.4" r="1.2" fill="#fff" opacity=".85"/></g>';
    }
    let mouths = "";
    for (const k in MOUTHS) mouths += '<g data-v="' + k + '">' + MOUTHS[k] + "</g>";
    const S = TRACED.shadow, H = P_.head, hp = H.pivot;

    // Kopf: Fläche, Schatten, Licht, Flecken, Gesicht, Kontur zuletzt. Gesichtsteile in Koordinaten des Basisbilds.
    const head = '<g data-p="head">' +
      '<g transform="translate(' + hp + ')">' +
        '<path d="' + H.shape + '" fill="' + C.skin + '"/>' +
        '<path d="' + H.shade + '" fill="' + C.skinshade + '"/><path d="' + H.light + '" fill="' + C.light + '"/>' +
        '<path d="' + H.spots + '" fill="' + C.spot + '"/>' +
        '<g filter="url(#sSoft' + id + ')"><path data-p="blushL" d="' + TRACED.blushL + '" fill="' + C.blush + '"/>' +
        '<path data-p="blushR" d="' + TRACED.blushR + '" fill="' + C.blush + '"/></g>' +
      "</g>" +
      '<g data-p="face">' +
        '<path d="' + TRACED.nostrils + '" transform="translate(' + hp + ')" fill="' + LINE + '"/>' +
        '<g data-p="eyeL">' + eyeVariants(id, "L") + "</g>" +
        '<g data-p="eyeR">' + eyeVariants(id, "R") + "</g>" +
        '<path data-p="browL" d="' + BROWS.L.d + '" fill="none" ' + line(2.4) + "/>" +
        '<path data-p="browR" d="' + BROWS.R.d + '" fill="none" ' + line(2.4) + "/>" +
        '<g data-p="mouth">' + mouths + "</g>" +
      "</g>" +
      '<g transform="translate(' + hp + ')"><path d="' + H.arc + '" fill="none" ' + line(TRACED.headStroke) + '/><path d="' + H.outline + '" fill="' + LINE + '"/></g>' +
      '<g data-p="tears"><path data-p="trailL" d="M55 88 Q52 96 53 104" fill="none" stroke="#9fd8ff" stroke-width="2.3" stroke-linecap="round"/>' +
        '<path data-p="trailR" d="M100 90 Q103 98 102 106" fill="none" stroke="#9fd8ff" stroke-width="2.3" stroke-linecap="round"/>' +
        tear("tearL") + tear("tearR") + "</g>" +
      '<g data-p="sweat"><path d="M0 -4 C0 -4 3.6 0.8 3.6 3 A3.6 3.6 0 0 1 -3.6 3 C-3.6 0.8 0 -4 0 -4 Z" fill="#bfe6ff" stroke="#3b82c4" stroke-width="1"/></g>' +
    "</g>";

    const shell = part("shell", C.shell, '<path d="' + P_.shell.light + '" fill="#88c64e"/><path d="' + P_.shell.dark + '" fill="' + C.shelldark + '"/>' +
      '<path d="' + P_.shell.seams + '" fill="' + C.seam + '"/>');
    const plastron = part("plastron", C.plastron, '<path d="' + P_.plastron.shade + '" fill="' + C.plastronshade + '"/><path d="' + P_.plastron.seams + '" fill="#c99c56"/>');

    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      "<defs>" +
        '<filter id="sSoft' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
        '<filter id="sShadow' + id + '" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="0.8"/></filter>' +
        '<pattern id="sDots' + id + '" width="1.3" height="1.3" patternUnits="userSpaceOnUse"><circle cx=".65" cy=".65" r=".3" fill="#5c342b" opacity=".4"/></pattern>' +
        '<clipPath id="sEyeClipL' + id + '"><path d="' + TRACED.eyeL.outer + '"/></clipPath>' +
        '<clipPath id="sEyeClipR' + id + '"><path d="' + TRACED.eyeR.outer + '"/></clipPath>' +
      "</defs>" +
      '<g data-p="flip"><ellipse data-p="shadow" cx="' + S.cx + '" cy="' + S.cy + '" rx="' + S.rx + '" ry="' + S.ry + '" fill="' + C.shadow + '" filter="url(#sShadow' + id + ')"/>' +
      '<g data-p="root" class="s-root">' +
        skin("flipFL") + skin("flipBL") + skin("tail") + skin("flipBR") +
        part("under", C.under, "") + skin("neck") + plastron + skin("flipFR") +
        shell + head +
      "</g></g></svg>";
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
    stage.classList.add("schildkroete-stage");
    stage.innerHTML = rigSVG(id) + '<div class="schildkroete-fx"></div>';
    const svg = stage.querySelector("svg"), fx = stage.querySelector(".schildkroete-fx");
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
      cur: null, curLoop: false, loop: null, onEnd: null, t: 0, rate: 1, facing: "left", clock: REDUCED ? 0 : Math.random() * 10,
      pose: {}, from: null, blend: 1, drawn: false,
      prev: null,
      sp: { flop: spring(), swing: spring(), cheek: spring(), perk: spring(), fFL: spring(), fFR: spring(), head: spring() },
      blinkAt: 1 + Math.random() * 2, blinkT: -1, dbl: false,
      talking: false, viseme: "o", visemeAt: 0,
      follow: false, look: { x: 0, y: 0, fx: 0, fy: 0 }, rect: null, rectAt: 0,
      bubblesOn: opts.bubbles !== false,
      particles: [], twinkles: [], blasen: []
    };

    function switchTo(c, loop, ms) {
      if (h.cur && h.drawn) { h.from = Object.assign({}, h.pose); h.blend = 0; }
      h.cur = c; h.curLoop = loop; h.t = 0;
      h.rate = ms ? c.dur / (ms / 1000) : 1;
    }
    function startLoop() {
      if (!h.loop) return;
      switchTo(resolve(Array.isArray(h.loop) ? pick(h.loop) : h.loop), true);
    }
    // play(name, then, ms): einmal abspielen, optional auf ms gestreckt (Spiele geben die Sprungdauer vor)
    h.play = function (name, then, ms) { switchTo(resolve(name), false, ms); h.onEnd = then || null; };
    h.setLoop = function (l) { h.loop = l; if (!h.cur || h.curLoop) startLoop(); };
    h.destroy = function () { stage.innerHTML = ""; };
    h.setFacing = function (dir) {
      h.facing = dir === "right" ? "right" : "left";
      P.flip.setAttribute("transform", h.facing === "right" ? "translate(200 0) scale(-1 1)" : "");
    };

    function fire(name) {
      if (name === "confetti") confetti();
      if (name === "bubbles" && h.bubblesOn) h.bubbles(2 + Math.floor(Math.random() * 2));
    }

    function confetti() {
      if (REDUCED) return;
      const w = stage.clientWidth || 160, hh = stage.clientHeight || 160;
      for (let i = 0; i < 42; i++) {
        const el = document.createElement("i");
        el.className = "schildkroete-confetti" + (i % 3 === 0 ? " schildkroete-confetti--round" : "");
        el.style.background = CONFETTI[i % CONFETTI.length];
        fx.appendChild(el);
        h.particles.push({
          el: el, x: w * (0.5 + (Math.random() - 0.5) * 0.3), y: hh * 0.6,
          vx: (Math.random() - 0.5) * 460, vy: -(320 + Math.random() * 420),
          r: Math.random() * 360, vr: (Math.random() - 0.5) * 900,
          f: Math.random() * 6, vf: 6 + Math.random() * 9,
          life: 0, max: 1.7 + Math.random() * 0.9
        });
      }
    }

    // Blasen steigen vom Mund auf, wackeln und platzen oben (Meeresschildkröte).
    h.bubbles = function (count) {
      if (REDUCED) return;
      const w = stage.clientWidth || 160, s = h.pose, k = w / 200;
      let mx = MOUTH_AT[0] + (s.faceX || 0) + (s.headX || 0) + (s.x || 0) - 9;
      if (h.facing === "right") mx = 200 - mx;
      const my = (MOUTH_AT[1] - 4 + (s.faceY || 0) + (s.headY || 0) + (s.y || 0)) * k;
      for (let i = 0; i < (count || 3); i++) {
        const el = document.createElement("i");
        el.className = "schildkroete-blase";
        const size = (4 + Math.random() * 6) * k * 1.6;
        el.style.width = el.style.height = n(size) + "px";
        el.style.margin = n(-size / 2) + "px 0 0 " + n(-size / 2) + "px";
        el.style.opacity = "0";
        fx.appendChild(el);
        h.blasen.push({
          el: el, x: mx * k, y: my, vy: -(34 + Math.random() * 26) * k * 1.6,
          ph: Math.random() * 6, amp: (2 + Math.random() * 3) * k * 1.6, drift: h.facing === "right" ? 6 : -6,
          delay: i * (0.18 + Math.random() * 0.12), life: 0, max: 1.4 + Math.random() * 0.9
        });
      }
    };

    h.addTwinkles = function (count) {
      const spots = [[-0.55, -0.32], [0.56, -0.2], [-0.47, 0.22], [0.5, 0.3], [-0.18, -0.58], [0.22, -0.52]];
      for (let i = 0; i < count; i++) {
        const el = document.createElement("i");
        el.className = "schildkroete-twinkle";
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
        const x = b.x + Math.sin(b.life * 5 + b.ph) * b.amp + b.life * b.drift;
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

    const STILL_FX = { blink: 1, flop: 0, swing: 0, cheek: 0, perk: 0, lagL: 0, lagR: 0, quiver: 0, star: 0 };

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
      h.t += dt * h.rate;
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
        h.blend = Math.min(1, h.blend + dt / (h.cur.blendIn || 0.25));
        const k = EASE.io(h.blend);
        if (Math.abs(h.from.rot - s.rot) > 180) h.from.rot += h.from.rot > s.rot ? -360 : 360;
        for (const p in REST) if (!DISCRETE[p]) s[p] = h.from[p] + (s[p] - h.from[p]) * k;
      }

      if (h.talking) {
        h.visemeAt -= dt;
        if (h.visemeAt <= 0) { h.viseme = pick(TALK); h.visemeAt = 0.08 + Math.random() * 0.09; }
        s.mouth = h.viseme;
      }

      let pointerActive = false;
      if (h.follow && POINTER && s.attend > 0) {
        if (!h.rect || h.clock - h.rectAt > 0.4) { h.rect = svg.getBoundingClientRect(); h.rectAt = h.clock; }
        const r = h.rect, dir = h.facing === "right" ? -1 : 1;
        const dx = clamp((POINTER.x - (r.left + r.width * (h.facing === "right" ? 0.6 : 0.4))) / 260, -1, 1) * dir;
        const dy = clamp((POINTER.y - (r.top + r.height * 0.4 + s.y * r.height / 200)) / 260, -1, 1);
        const k = 1 - Math.exp(-dt * 7);
        h.look.x += (dx * 2.8 - h.look.x) * k; h.look.y += (dy * 2.2 - h.look.y) * k;
        h.look.fx += (dx * 2.5 - h.look.fx) * k; h.look.fy += (dy * 1.6 - h.look.fy) * k;
        s.lookX += (h.look.x - s.lookX) * s.attend; s.lookY += (h.look.y - s.lookY) * s.attend;
        s.faceX += (h.look.fx - s.faceX) * s.attend; s.faceY += (h.look.fy - s.faceY) * s.attend;
        s.head += (dx * 4 + dy * 3 - s.head) * s.attend * 0.5;
        pointerActive = performance.now() - POINTER.t < 700;
      }

      // Atmen: der Panzer hebt und senkt sich langsam, der Kopf schwingt verzögert mit (Feder)
      if (!M.noBreath) {
        const br = Math.sin(T * Math.PI * 2 / (M.quiver ? 2.2 : 3.4));
        s.sy *= 1 + br * 0.011; s.sx *= 1 - br * 0.006;
        s.headY += br * 0.6;
      }

      const shiver = (M.shiver || 0) + s.shiver;
      if (shiver > 0) {
        s.x += Math.sin(T * Math.PI * 2 * 13) * 0.6 * shiver;
        s.rot += Math.sin(T * Math.PI * 2 * 9.5 + 1) * 0.4 * shiver;
      }

      if (M.blushPulse) s.blush *= 1 - M.blushPulse * (0.5 + 0.5 * Math.sin(T * Math.PI * 2 * 0.8));

      // Schwere, langsame Lidschläge – manchmal doppelt
      let blink = 1;
      h.blinkAt -= dt;
      if (h.blinkAt <= 0 && h.blinkT < 0) { h.blinkT = 0; h.blinkAt = 2.6 + Math.random() * 3.8; h.dbl = Math.random() < 0.25; }
      if (h.blinkT >= 0) {
        h.blinkT += dt;
        const p = h.blinkT / (M.quiver ? 0.26 : 0.21);
        if (p >= 1) { h.blinkT = -1; if (h.dbl) { h.dbl = false; h.blinkAt = 0.12; } }
        else blink = 1 - Math.pow(Math.sin(Math.PI * p), 0.8) * 0.94;
      }

      if (h.prev && dt > 0) {
        const vy = (s.y - h.prev.y) / dt;
        let dr = s.rot - h.prev.rot;
        dr = ((dr + 540) % 360) - 180;
        const vr = dr / dt;
        const puff = M.cheekPuff ? Math.pow(Math.max(0, Math.sin(T * Math.PI * 2 / 3.2)), 8) * 0.1 : 0;
        stepSpring(h.sp.flop, clamp(-vy * 0.05, -25, 25) + (1 - s.sy) * 60, 150, 9, dt);
        stepSpring(h.sp.swing, clamp(-vr * 0.03, -20, 20), 140, 8, dt);
        stepSpring(h.sp.cheek, clamp((1 - s.sy) * 0.6, -0.1, 0.16) + puff, 300, 12, dt);
        stepSpring(h.sp.perk, M.perk && pointerActive ? -4 : 0, 110, 12, dt);
        stepSpring(h.sp.fFL, clamp(-(s.fFL - h.prev.fFL) / dt * 0.06, -30, 30), 140, 9, dt);
        stepSpring(h.sp.fFR, clamp(-(s.fFR - h.prev.fFR) / dt * 0.06, -30, 30), 140, 9, dt);
      }
      h.prev = { y: s.y, rot: s.rot, fFL: s.fFL, fFR: s.fFR };

      updateFx(dt);
      draw(s, {
        blink: blink, flop: h.sp.flop.x, swing: h.sp.swing.x, cheek: h.sp.cheek.x, perk: h.sp.perk.x,
        lagL: h.sp.fFL.x, lagR: h.sp.fFR.x, quiver: M.quiver || 0, star: M.starSpin || 0
      });
    };

    function drawTear(el, p, x0, y0, dir) {
      if (p >= 0 && p <= 1) {
        el.style.display = "";
        el.setAttribute("transform", "translate(" + n(x0 - dir * p * 3) + " " + n(y0 + p * 18) + ") scale(" + n(Math.min(1, 0.3 + p * 5)) + ")");
        el.setAttribute("opacity", n(p > 0.8 ? (1 - p) / 0.2 : 1));
      } else {
        el.style.display = "none";
      }
    }

    function pivotRot(el, p, a, dx, dy, k) {
      el.setAttribute("transform", "translate(" + n(dx || 0) + " " + n(dy || 0) + ") rotate(" + n(a) + " " + p[0] + " " + p[1] + ")" +
        (k != null && k !== 1 ? " translate(" + p[0] + " " + p[1] + ") scale(" + n(k) + ") translate(" + -p[0] + " " + -p[1] + ")" : ""));
    }

    function draw(s, f) {
      const T = h.clock;
      const puff = 1 + f.cheek * 0.35;
      const gx = GROUND[0], gy = GROUND[1];
      P.root.setAttribute("transform",
        "translate(" + n(s.x) + " " + n(s.y) + ") rotate(" + n(s.rot) + " " + CENTER[0] + " " + CENTER[1] + ") translate(" + gx + " " + gy + ") scale(" +
        n(s.sx * puff) + " " + n(s.sy / Math.sqrt(puff)) + ") translate(" + -gx + " " + -gy + ")");
      const air = Math.max(0, -s.y), sh = Math.max(0.35, 1 - air / 140);
      const S = TRACED.shadow;
      P.shadow.setAttribute("transform", "translate(" + n(S.cx + s.x) + " " + S.cy + ") scale(" + n(sh * s.sx) + " " + n(sh) + ") translate(" + -S.cx + " " + -S.cy + ")");
      P.shadow.setAttribute("opacity", s.y > 20 ? 0 : n(0.4 + sh * 0.6));

      // Schüchtern einziehen: Kopf sinkt zwischen die Schultern zum Panzer, Flossen klappen an den Körper
      const hide = clamp(s.hide, 0, 1);
      const tuck = 1 - hide * 0.25;
      pivotRot(P.flipFL, P_.flipFL.pivot, s.fFL + f.lagL + hide * -55, hide * 10, hide * 4, tuck);
      pivotRot(P.flipFR, P_.flipFR.pivot, s.fFR + f.lagR + hide * 30, hide * -1, hide * -6, tuck);
      pivotRot(P.flipBL, P_.flipBL.pivot, s.fBL + hide * 20, hide * 4, hide * -5, tuck);
      pivotRot(P.flipBR, P_.flipBR.pivot, s.fBR + hide * -25, hide * -6, hide * -5, tuck);
      pivotRot(P.tail, P_.tail.pivot, s.tail, hide * -5, 0, tuck);
      // Der Hals streckt sich mit, wenn der Kopf sich hebt (Drehpunkt unten am Hals)
      const hx = s.headX + hide * 8, hy = s.headY + hide * 8 + f.perk + f.flop * 0.12;
      const lift = Math.max(0, -hy);
      P.neck.setAttribute("transform", "translate(" + n(hx * 0.5) + " " + n(Math.max(0, hy) * 0.5) + ") rotate(" + n(s.head * 0.3) + " " + NECK_BASE + ")" +
        " translate(" + NECK_BASE + ") scale(1 " + n(1 + lift / 16) + ") translate(" + -NECK_BASE[0] + " " + -NECK_BASE[1] + ")");
      pivotRot(P.head, P_.head.pivot, s.head + f.swing * 0.5 + f.flop * 0.08 + hide * 7, hx, hy, 1 - hide * 0.1);

      P.face.setAttribute("transform", "translate(" + n(s.faceX) + " " + n(s.faceY) + ")");
      P.tears.setAttribute("transform", "translate(" + n(s.faceX) + " " + n(s.faceY) + ")");
      P.blushL.setAttribute("opacity", n(clamp(s.blush, 0, 1))); P.blushR.setAttribute("opacity", n(clamp(s.blush, 0, 1)));

      const canBlink = s.eyes === "open" || s.eyes === "wide" || s.eyes === "sob" || s.eyes === "star";
      const b = canBlink ? f.blink : 1;
      showV(V.eyeL, s.eyes); showV(V.eyeR, s.eyes);
      const qs = s.eyes === "sob" ? 1 + Math.sin(T * 17) * 0.018 * f.quiver : 1;
      const traced = s.eyes === "open" || s.eyes === "sob";
      [["eyeL", EYES.L], ["eyeR", EYES.R]].forEach(function (e) {
        const E = e[1], kx = (traced ? 1 : E.sx) * qs, ky = (traced ? 1 : E.sy) * qs * b;
        P[e[0]].setAttribute("transform", "translate(" + n(E.at[0] + s.lookX) + " " + n(E.at[1] + s.lookY) + ") scale(" + n(kx) + " " + n(ky) + ")");
      });
      if (s.eyes === "sob") {
        const jx = (Math.sin(T * 55) * 0.5 + Math.sin(T * 31) * 0.35) * f.quiver;
        const jy = (Math.sin(T * 43 + 1) * 0.45) * f.quiver;
        const wob = Math.sin(T * 7) * 0.6;
        SOB.forEach(function (e, i) {
          e.shine.setAttribute("transform", "translate(" + n(jx * (i ? -1 : 1)) + " " + n(jy) + ")");
          e.pool.setAttribute("transform", "translate(" + n(Math.sin(T * 5 + i) * 0.8) + " " + n((1 - s.well) * 5.5 + wob) + ") scale(1 " + n(1 + Math.sin(T * 9 + i) * 0.08) + ")");
          e.wet.setAttribute("opacity", n(0.4 + s.well * 0.6));
        });
      }
      if (s.eyes === "star") {
        const sp = f.star ? "rotate(" + n(Math.sin(T * 2.2) * 18) + ") scale(" + n(1 + Math.sin(T * 6) * 0.1) + ")" : "";
        STARS[0].setAttribute("transform", sp); STARS[1].setAttribute("transform", sp);
      }

      const bq = f.quiver ? Math.sin(T * 38) * 0.35 * f.quiver * (1 + s.shiver) : 0;
      const bo = clamp(s.brow * 1.6, 0, 1);
      const browX = s.lookX * 0.3, browY = s.browY * s.brow, browTilt = s.browTilt * s.brow;
      P.browL.setAttribute("opacity", n(bo)); P.browR.setAttribute("opacity", n(bo));
      P.browL.setAttribute("transform", "translate(" + n(browX) + " " + n(browY + bq) + ") rotate(" + n(-browTilt) + " " + BROWS.L.c + ")");
      P.browR.setAttribute("transform", "translate(" + n(browX) + " " + n(browY - bq) + ") rotate(" + n(browTilt) + " " + BROWS.R.c + ")");

      showV(V.mouth, s.mouth);
      P.mouth.setAttribute("transform", "translate(" + n(MOUTH_AT[0] + (f.quiver ? Math.sin(T * 47) * 0.45 * f.quiver : 0)) + " " + MOUTH_AT[1] + ")");

      drawTear(P.tearL, s.tear, 55, 88, 1);
      drawTear(P.tearR, s.tear2, 100, 90, -1);
      P.trailL.setAttribute("opacity", n(clamp(s.trailL, 0, 1) * 0.7));
      P.trailR.setAttribute("opacity", n(clamp(s.trailR, 0, 1) * 0.7));
      const sw = clamp(s.sweat, 0, 1);
      P.sweat.style.display = sw > 0 ? "" : "none";
      if (sw > 0) P.sweat.setAttribute("transform", "translate(110 " + n(66 + (1 - sw) * -4) + ") scale(" + n(0.4 + sw * 0.6) + ")");
      h.drawn = true;
    }

    h.setFacing(opts.facing);
    if (opts.shadow === false) P.shadow.style.display = "none";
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
      open: "Tipp von der Schildkröte"
    },
    storageKey: "schildkroete-greeted"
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
    container.innerHTML = '<div class="schildkroete-wrap schildkroete--' + mood + '"><div class="schildkroete-stage"></div>' +
      '<p class="schildkroete-label"></p></div>';
    container.querySelector(".schildkroete-label").textContent = opt("labels", opts.labels)[mood];
    return create(container.querySelector(".schildkroete-stage"), { mood: mood, bubbles: opts.bubbles, facing: opts.facing });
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
    el.className = "schildkroete-tip" + (opts.container ? " schildkroete-tip--inline" : "");
    el.innerHTML =
      '<div class="schildkroete-tip__bubble">' +
        '<button type="button" class="schildkroete-tip__close">&times;</button>' +
        '<p class="schildkroete-tip__title"></p>' +
        '<p class="schildkroete-tip__text"><span class="schildkroete-tip__ghost" aria-hidden="true"></span><span class="schildkroete-tip__typed" aria-hidden="true"></span></p>' +
        '<span class="schildkroete-sr" role="status" aria-live="polite"></span>' +
        (list.length > 1 ? '<button type="button" class="schildkroete-tip__more"></button>' : "") +
      "</div>" +
      '<button type="button" class="schildkroete-tip__figure"></button>';
    (opts.container || document.body).appendChild(el);

    const q = function (sel) { return el.querySelector(sel); };
    const titleEl = q(".schildkroete-tip__title"), ghost = q(".schildkroete-tip__ghost"), typed = q(".schildkroete-tip__typed"), sr = q(".schildkroete-sr");
    const closeBtn = q(".schildkroete-tip__close"), figureButton = q(".schildkroete-tip__figure"), more = q(".schildkroete-tip__more");
    closeBtn.setAttribute("aria-label", T.close);
    figureButton.setAttribute("aria-label", T.open);
    if (more) more.textContent = T.more;

    const h = create(figureButton, { bubbles: opts.bubbles, facing: opts.facing });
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

  window.Schildkroete = {
    version: "1.0.0",
    defaults: DEFAULTS,
    moods: ["sad", "ok", "great", "perfect"],
    clips: Object.keys(CLIPS).filter(function (k) { return k !== "rest"; }),
    // Clips für Spiele (Seitscroller), gleiche Namen bei allen Maskottchen mit Spielanimationen
    gameClips: ["stand", "walk", "run", "swim", "jump", "air", "land", "trip", "cheer"],
    moodFor: moodFor,
    show: show,
    create: create,
    tips: tips,
    _clip: clip, // nur für Entwicklungsseiten (Posen testen)
    setSpeed: function (r) { speed = r; },
    setPaused: function (b) { paused = !!b; }
  };
})();
