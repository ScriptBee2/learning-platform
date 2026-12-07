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
    const q = dur / 4, fl = extra && extra.fl != null ? extra.fl : -40, b = extra && extra.back != null ? extra.back : 0.7;
    return clip(dur, Object.assign({ rot: lean, fFL: fl }, extra && extra.base), [
      [0,     { fFR: a, fBL: a * 0.8, fFL: fl - a * b, fBR: -a * b, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0 }],
      [q,     { y: -bob, sy: 1 + bob * 0.006, sx: 1 - bob * 0.004, head: 2.5, rot: lean + 2 }, "out"],
      [2 * q, { fFR: -a, fBL: -a * 0.8, fFL: fl + a * b, fBR: a * b, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0, rot: lean }, "in"],
      [3 * q, { y: -bob, sy: 1 + bob * 0.006, sx: 1 - bob * 0.004, head: 2.5, rot: lean - 2 }, "out"],
      [dur,   { fFR: a, fBL: a * 0.8, fFL: fl - a * b, fBR: -a * b, y: 0, sy: 1 - bob * 0.008, sx: 1 + bob * 0.006, head: 0, rot: lean }, "in"]
    ], Object.assign({ micro: MICRO.game, blendIn: 0.15 }, extra && extra.opts));
  }

  const CLIPS = {
    rest: clip(1, {}, [], { micro: { noBreath: 1 } }), // Ruhepose wie im Basisbild (Vergleich mit dem Basisbild), ohne Atmen und Paddeln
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
      [0.52, { y: -38, sx: 1, sy: 1, fFL: 45, fFR: 55, fBL: -20, fBR: -25, head: 6 }, "out"],
      [0.80, { y: 0, sx: 0.94, sy: 1.06 }, "in"],
      [0.88, { y: 0, sx: 1.13, sy: 0.87, fFL: -20, fFR: -20, fBL: 10, fBR: 10, head: 0 }, "out"],
      [1.02, { sx: 0.97, sy: 1.04 }, "out"],
      [1.10, { y: 0, sx: 1.06, sy: 0.94 }],
      [1.16, { y: 0, sx: 0.93, sy: 1.08 }, "out"],
      [1.42, { y: -28, sx: 1, sy: 1, fFL: 40, fFR: 55, fBL: -15, fBR: -20, head: 6 }, "out"],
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
      [0.43, { y: 0, sx: 0.88, sy: 1.15, hide: 0, fFL: 50, fFR: 55, fBL: -25, fBR: -30 }, "out"],
      [0.62, { sx: 0.92, sy: 0.94 }, "out"],
      [0.92, { y: -64 }, "out"],
      [1.18, { sx: 1, sy: 1, eyes: "star", mouth: "big" }, "out"],
      [1.42, { y: 0, sx: 0.93, sy: 1.08 }, "in"],
      [0.43, { rot: 0 }], [1.42, { rot: -360 }],
      [1.52, { y: 0, sx: 1.2, sy: 0.82, fFL: -15, fFR: -10, fBL: 15, fBR: 15 }, "out"],
      [1.78, { sx: 1, sy: 1, fFL: 45, fFR: 55, fBL: 0, fBR: 0 }, "back"],
      [1.95, { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 55 }],
      [2.12, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 55 }, "out"],
      [2.3,  { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 55 }, "in"],
      [2.48, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 55 }, "out"],
      [2.66, { y: 0, sx: 1.05, sy: 0.95, fFL: 45, fFR: 55 }, "in"],
      [2.84, { y: -12, sx: 0.97, sy: 1.04, fFL: 25, fFR: 55 }, "out"],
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
      [0.5,  { y: -16, sx: 0.93, sy: 1.09, hide: 0, fFL: 40, fFR: 55, eyes: "wide", mouth: "o", brow: 1, browY: -4, headY: -3 }, "out"],
      [0.72, { y: 0, sx: 1.1, sy: 0.9, headY: 0 }, "in"],
      [1.0,  { sx: 1, sy: 1, fFL: 0, fFR: 0, eyes: "open", mouth: "smile", brow: 0, browY: 0 }, "back"]
    ]),
    tipEnter: clip(1.9, BASE.tip, [
      [0,    { y: 210, sy: 1.1, sx: 0.93, fFL: 40, fFR: 55 }],
      [0.15, { fFL: -10, fFR: -15 }], [0.3, { fFL: 40, fFR: 55 }], [0.45, { fFL: -10, fFR: -15 }],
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
      [0.9, { sy: 1.05, sx: 0.97, fFL: 45, fFR: 55, head: 9, headY: -5, eyes: "closed", mouth: "yawn" }],
      [1.9, { sy: 1.06, sx: 0.96, fFL: 50, fFR: 55, head: 10, headY: -6 }],
      [2.1, { head: 7 }], [2.2, { head: 11 }], [2.3, { head: 9 }],
      [2.7, { sy: 0.97, sx: 1.03, fFL: 0, fFR: 0, head: -6, headY: 2, mouth: "flat", eyes: "sleepy" }],
      [3.2, { head: -8, headY: 3 }],
      [3.45, { head: 0, headY: 0, sy: 1, sx: 1, eyes: "open", mouth: "smile", brow: 0.5, browY: -2 }, "back"],
      [3.8, { brow: 0, browY: 0, attend: 1 }]
    ]),
    // träumerisch in der Luft paddeln (Meeresschildkröte)
    idleSwim: clip(3.6, BASE.tip, [
      [0.2, { attend: 0, fFL: 0, fFR: 0, y: 0, eyes: "open" }],
      [0.6, { fFL: 40, fFR: 55, y: -4, rot: -2, eyes: "happy" }, "out"],
      [1.0, { fFL: -15, fFR: -20, y: -1, rot: 1 }],
      [1.4, { fFL: 40, fFR: 55, y: -5, rot: -2 }, "out"],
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
      [0.36, { y: -22, sx: 0.95, sy: 1.06, fFL: 35, fFR: 55, eyes: "wide", mouth: "o" }, "out"],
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
      [0,    { fFL: 45, fFR: 55, fBL: -25, fBR: -30, y: -2 }],
      [0.55, { fFL: -25, fFR: -25, fBL: 10, fBR: 10, y: 1, sy: 0.98 }, "io"],
      [1.3,  { fFL: 45, fFR: 55, fBL: -25, fBR: -30, y: -2, sy: 1 }, "io"]
    ], { micro: MICRO.game, blendIn: 0.2 }),
    // Sprung auf der Stelle: Ducken (bis 14 %), Absprung (22 %), Flug mit ausgebreiteten Flossen, Landung (ab 80 %), Nachfedern
    jump: clip(0.62, { mouth: "grin" }, [
      [0,    { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, hide: 0 }],
      [0.09, { sx: 1.14, sy: 0.84, fFL: -55, fFR: -20, fBL: 15, fBR: 15, hide: 0.25, eyes: "squint" }, "out"],
      [0.14, { sx: 0.88, sy: 1.14, hide: 0, eyes: "open", mouth: "big" }, "out"],
      [0.26, { sx: 0.96, sy: 1.05, fFL: 35, fFR: 55, fBL: -25, fBR: -30, head: 6 }, "out"],
      [0.42, { sx: 1, sy: 1, eyes: "happy" }],
      [0.5,  { fFL: 10, fFR: 40, fBL: 10, fBR: 10, head: -3, eyes: "open" }],
      [0.53, { sx: 1.16, sy: 0.84, fFL: -50, fFR: -15, fBL: 15, fBR: 15, head: -6, eyes: "squint", mouth: "wobble" }, "in"],
      [0.6,  { eyes: "open", mouth: "grin" }],
      [0.62, { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.06 }),
    // Flugphase und Landung einzeln, wenn ein Spiel die Luftzeit selbst bestimmt
    air: clip(0.8, { fFL: 35, fFR: 55, fBL: -25, fBR: -30, head: 6, eyes: "happy", mouth: "big" }, [
      [0, { fFL: 35, fFR: 55 }], [0.4, { fFL: 20, fFR: 55 }], [0.8, { fFL: 35, fFR: 55 }]
    ], { micro: MICRO.game, blendIn: 0.12 }),
    land: clip(0.3, { mouth: "grin" }, [
      [0,    { sx: 1.16, sy: 0.84, fFL: -50, fFR: -15, fBL: 15, fBR: 15, head: -6, eyes: "squint", mouth: "wobble" }],
      [0.2,  { eyes: "open", mouth: "grin" }],
      [0.3,  { sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.04 }),
    // Stolpern: kippt nach vorn, rudert mit den Flossen, Schweißtropfen, fängt sich wieder
    trip: clip(0.7, { mouth: "oops" }, [
      [0,    { rot: 0, fFL: -40, fFR: 0, eyes: "open", sweat: 0 }],
      [0.12, { rot: -14, y: 2, sx: 1.05, sy: 0.95, fFL: 30, fFR: 55, fBL: -20, fBR: -25, eyes: "wide", head: -8, sweat: 1 }, "out"],
      [0.24, { fFL: -20, fFR: 10 }], [0.34, { fFL: 30, fFR: 55, rot: -10 }],
      [0.46, { rot: 6, y: 0, sx: 0.97, sy: 1.03, fFL: -10, fFR: 20, eyes: "squeeze", head: 4 }, "out"],
      [0.6,  { rot: 0, sx: 1, sy: 1, fFL: -40, fFR: 0, fBL: 0, fBR: 0, eyes: "open", head: 0, mouth: "flat" }, "back"],
      [0.7,  { sweat: 0.6 }]
    ], { micro: MICRO.game, blendIn: 0.05 }),
    // Jubel nach einer gelungenen Runde
    cheer: clip(1.0, { eyes: "happy", mouth: "big" }, [
      [0,    { y: 0, sx: 1, sy: 1, fFL: 0, fFR: 0 }],
      [0.12, { sx: 1.1, sy: 0.9 }, "out"],
      [0.38, { y: -20, sx: 0.95, sy: 1.06, fFL: 45, fFR: 55, head: 6 }, "out"],
      [0.6,  { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.72, { fFL: 25, fFR: 55 }], [0.84, { fFL: 45, fFR: 55 }],
      [1.0,  { sx: 1, sy: 1, fFL: 0, fFR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game })
  };
  ["tipPeek", "tipTalk", "idleCalm", "idleLook", "idleShy", "idleBubble", "idleYawn", "idleSwim"].forEach(function (k) { CLIPS[k].micro = MICRO.tip; });
  const IDLE = ["idleCalm", "idleCalm", "idleLook", "idleShy", "idleCalm", "idleBubble", "idleSwim", "idleYawn"];

  // Spielclips für die Seitenansicht: alle vier Flossen stehen auf dem Boden, Kopf vorn rechts.
  const SIDE_CLIPS = {
    stand: clip(4.4, {}, [
      [1.2, { head: 0, fFR: 0, faceX: 0 }], [1.9, { head: 3, headY: -1, fFR: 4 }], [2.6, { head: 3, headY: -1, lookY: -1 }],
      [3.0, { lookY: 0 }], [3.7, { head: 0, headY: 0, fFR: 0 }]
    ]),
    walk: gait(0.9, 26, 2.5, 0, { fl: 0, back: 1, base: { mouth: "smile" } }),
    run: gait(0.46, 38, 5, -5, { fl: 0, back: 1, base: { mouth: "grin", headX: -2, headY: 1 } }),
    swim: clip(1.3, { rot: -6, mouth: "smile", headX: -2 }, [
      [0,    { fFR: 60, fFL: 30, fBL: -30, fBR: -30, y: -2 }],
      [0.55, { fFR: -45, fFL: -40, fBL: 10, fBR: 10, y: 1, sy: 0.98 }, "io"],
      [1.3,  { fFR: 60, fFL: 30, fBL: -30, fBR: -30, y: -2, sy: 1 }, "io"]
    ], { micro: MICRO.game, blendIn: 0.2 }),
    // Sprung auf der Stelle: Ducken (bis 14 %), Absprung (22 %), Flug wie ein kleiner Superheld, Landung (ab 80 %), Nachfedern
    jump: clip(0.62, { mouth: "grin" }, [
      [0,    { sx: 1, sy: 1, fFL: 0, fFR: 0, fBL: 0, fBR: 0, hide: 0, rot: 0 }],
      [0.09, { sx: 1.14, sy: 0.84, fFL: -15, fFR: -15, fBL: 15, fBR: 15, hide: 0.3, head: -4, eyes: "squint" }, "out"],
      [0.14, { sx: 0.9, sy: 1.12, hide: 0, eyes: "open", mouth: "big", rot: -6 }, "out"],
      [0.26, { sx: 0.97, sy: 1.04, fFL: 30, fFR: 70, fBL: -40, fBR: -45, head: 8, rot: -4 }, "out"],
      [0.42, { sx: 1, sy: 1, eyes: "happy", rot: 0 }],
      [0.5,  { fFL: 10, fFR: 20, fBL: 10, fBR: 10, head: -2, eyes: "open", rot: 4 }],
      [0.53, { sx: 1.16, sy: 0.84, fFL: -15, fFR: -15, fBL: 15, fBR: 15, head: -6, rot: 0, eyes: "squint", mouth: "wobble" }, "in"],
      [0.6,  { eyes: "open", mouth: "grin" }],
      [0.62, { sx: 1, sy: 1, fFL: 0, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.06 }),
    air: clip(0.8, { fFL: 30, fFR: 70, fBL: -40, fBR: -45, head: 8, rot: -4, eyes: "happy", mouth: "big" }, [
      [0, { fFL: 30, fFR: 70 }], [0.4, { fFL: 30, fFR: 55 }], [0.8, { fFL: 30, fFR: 70 }]
    ], { micro: MICRO.game, blendIn: 0.12 }),
    land: clip(0.3, { mouth: "grin" }, [
      [0,    { sx: 1.16, sy: 0.84, fFL: -15, fFR: -15, fBL: 15, fBR: 15, head: -6, eyes: "squint", mouth: "wobble" }],
      [0.2,  { eyes: "open", mouth: "grin" }],
      [0.3,  { sx: 1, sy: 1, fFL: 0, fFR: 0, fBL: 0, fBR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game, blendIn: 0.04 }),
    // Stolpern: kippt nach vorn, rudert mit den Vorderflossen, Schweißtropfen, fängt sich wieder
    trip: clip(0.7, { mouth: "oops" }, [
      [0,    { rot: 0, fFL: 0, fFR: 0, eyes: "open", sweat: 0 }],
      [0.12, { rot: -14, y: 2, sx: 1.05, sy: 0.95, fFL: 30, fFR: 65, fBL: -30, fBR: -35, eyes: "wide", head: -8, sweat: 1 }, "out"],
      [0.24, { fFL: -10, fFR: -5 }], [0.34, { fFL: 30, fFR: 60, rot: -10 }],
      [0.46, { rot: 6, y: 0, sx: 0.97, sy: 1.03, fFL: 0, fFR: 10, eyes: "squeeze", head: 4 }, "out"],
      [0.6,  { rot: 0, sx: 1, sy: 1, fFL: 0, fFR: 0, fBL: 0, fBR: 0, eyes: "open", head: 0, mouth: "flat" }, "back"],
      [0.7,  { sweat: 0.6 }]
    ], { micro: MICRO.game, blendIn: 0.05 }),
    cheer: clip(1.0, { eyes: "happy", mouth: "big" }, [
      [0,    { y: 0, sx: 1, sy: 1, fFL: 0, fFR: 0 }],
      [0.12, { sx: 1.1, sy: 0.9 }, "out"],
      [0.38, { y: -20, sx: 0.95, sy: 1.06, fFL: 30, fFR: 75, head: 8 }, "out"],
      [0.6,  { y: 0, sx: 1.1, sy: 0.9 }, "in"],
      [0.72, { fFL: 30, fFR: 50 }], [0.84, { fFL: 30, fFR: 75 }],
      [1.0,  { sx: 1, sy: 1, fFL: 0, fFR: 0, head: 0 }, "back"]
    ], { micro: MICRO.game })
  };

  function n(v) { return Math.round(v * 100) / 100; }

  // <traced> erzeugt von tmp/schildkroete/fit/build.py aus dem Basisbild – nicht von Hand ändern
  const TRACED = {
    stroke: 2.0,
    colours: {"skin": "#ade16f", "skinshade": "#7eb44e", "spot": "#319e3d", "shell": "#6cb138", "shelldark": "#2c8431", "plastron": "#fde9a2", "plastronshade": "#dab570", "light": "#e5fbb4", "blush": "#f99d9a", "line": "#3f1911", "shadow": "#d2c4b3", "seam": "#8c6c33", "under": "#d7a762"},
    parts: {
      flipFLh: {"pivot": [72, 124], "shape": "M-23.3 -13.7C-22.7 -13.9 -22.8 -13.9 -22.1 -13.7C-21.4 -13.6 -19.8 -13.2 -19.1 -13C-18.4 -12.7 -18.4 -12.5 -17.8 -12.3C-17.2 -12.1 -16.3 -12 -15.6 -11.7C-14.8 -11.4 -14.1 -11 -13.3 -10.5C-12.5 -10.1 -11.5 -9.5 -10.9 -9.1C-10.3 -8.6 -10.5 -8.5 -9.7 -8C-8.9 -7.4 -6.9 -6.4 -6.2 -5.9C-5.5 -5.5 -5.6 -5.5 -5.6 -5.2C-5.5 -5 -5.7 -4.6 -5.7 -4.4C-5.7 -4.2 -5.9 -3.9 -5.5 -4.1C-5.1 -4.4 -3.7 -5.4 -3.1 -5.7C-2.4 -6.1 -2.2 -6.2 -1.8 -6.3C-1.4 -6.4 -0.9 -6.5 -0.5 -6.5C-0.1 -6.5 0.5 -6.5 0.8 -6.3C1.1 -6.1 1.1 -5.4 1.2 -5.3C1.4 -5.1 1.5 -5.3 1.5 -5.4C1.5 -5.6 1.4 -5.9 1.5 -6C1.5 -6.2 1.4 -6.4 1.8 -6.2C2.3 -6 3.7 -5.1 4.1 -4.9C4.6 -4.6 4.3 -4.7 4.3 -4.6C4.3 -4.5 4.3 -4.4 4 -4.2C3.7 -4 2.8 -3.6 2.4 -3.6C2.1 -3.5 2 -3.8 1.8 -3.8C1.7 -3.8 1.4 -4.2 1.6 -3.6C1.8 -3 2.7 -0.9 3 -0.4C3.3 0 3.3 -0.4 3.2 -0.7C3.1 -1 2.6 -1.8 2.5 -2.2C2.4 -2.6 2.3 -3 2.5 -3C2.8 -2.9 3.6 -2.4 4 -1.9C4.3 -1.5 4.5 -0.4 4.7 -0.3C4.8 -0.1 5.1 -0.8 5 -1.1C5 -1.3 4.4 -1.8 4.4 -2C4.3 -2.2 4.3 -2.3 4.5 -2.3C4.7 -2.4 5.3 -2.5 5.6 -2.4C5.9 -2.3 6.1 -2.1 6.2 -1.7C6.4 -1.3 6.5 -0.6 6.4 0C6.4 0.6 6.4 1.3 6.1 2C5.8 2.7 5.1 3.8 4.7 4.4C4.3 4.9 3.9 5.2 3.7 5.4C3.6 5.6 3.7 5.6 3.8 5.6C3.9 5.7 4.2 5.6 4.4 5.6C4.5 5.7 4.6 5.7 4.6 5.9C4.6 6.1 4.9 6.3 4.4 6.9C3.9 7.4 2.7 8.7 1.7 9.4C0.8 10.1 -0.3 10.7 -1.3 11.2C-2.3 11.6 -3.6 11.9 -4.4 12C-5.3 12.2 -5.2 12.3 -6.4 12.2C-7.5 12.1 -9.9 11.8 -11.3 11.4C-12.7 11 -13.7 10.6 -14.8 10C-15.8 9.4 -16.7 8.8 -17.7 8C-18.7 7.3 -20.2 6.1 -21 5.3C-21.9 4.5 -22.2 4.1 -22.8 3.1C-23.4 2.2 -24.1 0.2 -24.5 -0.7C-25 -1.5 -25.1 -1.1 -25.5 -2C-25.9 -2.9 -26.5 -4.7 -26.8 -5.9C-27.1 -7.2 -27.2 -8.7 -27.2 -9.6C-27.1 -10.6 -26.7 -11.3 -26.5 -11.8C-26.2 -12.3 -26.2 -12.3 -25.7 -12.6C-25.2 -12.9 -23.9 -13.6 -23.3 -13.7ZM-24.1 -1.3C-24.1 -1.3 -24.1 -1 -24.1 -1C-24.1 -1 -24.1 -1.3 -24.1 -1.3ZM5.4 0.7C5.4 0.7 5.4 1 5.4 1C5.4 1 5.6 1.1 5.6 1C5.6 1 5.5 0.7 5.4 0.7Z", "outline": "M-23.1 -14.2C-22 -14.3 -20.1 -13.9 -19.4 -13.7C-18.6 -13.5 -18.7 -13.3 -18.5 -13.2C-18.2 -13.1 -18.3 -13.3 -17.8 -13.2C-17.3 -13.1 -16.7 -12.9 -15.7 -12.4C-14.6 -11.9 -12.8 -11 -11.4 -10.2C-10 -9.3 -7.9 -7.8 -7.3 -7.3C-6.6 -6.8 -7.3 -7.1 -7.4 -6.9C-7.6 -6.8 -8.1 -6.4 -8.3 -6.3C-8.5 -6.2 -7.8 -5.8 -8.6 -6.3C-9.4 -6.8 -11.7 -8.4 -13 -9.2C-14.3 -9.9 -15 -10.3 -16.3 -10.9C-17.7 -11.5 -20.1 -12.3 -21.2 -12.6C-22.4 -12.9 -22.7 -12.7 -23.2 -12.7C-23.8 -12.6 -24.2 -12.5 -24.6 -12.3C-25 -12.1 -25.5 -11.7 -25.8 -11.4C-26.1 -11.1 -26.2 -10.8 -26.3 -10.3C-26.4 -9.8 -26.2 -8.7 -26.2 -8.3C-26.3 -7.8 -26.6 -8.5 -26.4 -7.5C-26.2 -6.5 -25.4 -3.5 -24.9 -2.1C-24.4 -0.7 -23.8 0 -23.4 0.8C-22.9 1.5 -22.3 2 -22 2.4C-21.8 2.7 -22.4 2.4 -21.8 3C-21.3 3.6 -20 5 -18.7 6C-17.5 7 -15.6 8.3 -14.3 9C-13 9.8 -11.9 10 -11.1 10.3C-10.2 10.6 -10.2 10.7 -9.4 10.8C-8.6 10.9 -7.5 11.2 -6.4 11.1C-5.3 11.1 -3.9 10.9 -2.8 10.6C-1.6 10.2 -0.2 9.4 0.6 8.9C1.4 8.4 1.6 7.8 2 7.7C2.5 7.6 3.1 8.1 3.3 8.3C3.4 8.6 3.4 8.7 2.8 9.2C2.2 9.7 0.5 10.9 -0.4 11.4C-1.3 11.9 -1.8 12 -2.6 12.3C-3.4 12.5 -4.3 12.7 -5.3 12.7C-6.3 12.8 -7.5 12.8 -8.6 12.7C-9.7 12.5 -11.1 12.1 -12 11.8C-13 11.5 -13.7 11.2 -14.1 10.9C-14.5 10.7 -14.3 10.6 -14.5 10.6C-14.7 10.5 -14.9 10.5 -15.2 10.4C-15.5 10.3 -16 10 -16.2 9.8C-16.5 9.6 -16.4 9.5 -16.5 9.4C-16.7 9.3 -16.9 9.4 -17.1 9.3C-17.3 9.2 -17.4 8.9 -17.6 8.8C-17.8 8.6 -18.1 8.6 -18.4 8.4C-18.7 8.2 -18.9 7.8 -19.3 7.5C-19.6 7.1 -20 7.1 -20.7 6.5C-21.4 5.8 -22.9 4.2 -23.4 3.5C-24 2.9 -23.6 3.1 -23.8 2.8C-24 2.5 -24.1 2.6 -24.6 1.8C-25.1 0.9 -26.2 -0.9 -26.8 -2.3C-27.3 -3.7 -27.7 -5.4 -27.9 -6.7C-28.1 -8 -28.1 -9 -27.9 -9.9C-27.7 -10.8 -27.2 -11.6 -26.9 -12.1C-26.6 -12.6 -26.7 -12.8 -26.1 -13.1C-25.5 -13.5 -24.3 -14.1 -23.1 -14.2Z", "lines": "", "shade": "M-22.5 0.3C-21.4 1.1 -17.6 4.4 -16 5.6C-14.5 6.7 -14.4 6.6 -13.3 7.1C-12.2 7.5 -10.4 8 -9.2 8.2C-8 8.4 -7 8.5 -6 8.4C-5 8.2 -4 7.9 -3.3 7.5C-2.5 7.2 -2.1 7 -1.4 6.2C-0.6 5.5 0.4 3.2 1.2 3.2C2 3.1 3.5 5 3.4 5.9C3.4 6.7 2.1 7.6 1 8.3C0 9.1 -1.9 9.9 -2.7 10.3C-3.4 10.7 -3.3 10.6 -3.6 10.6C-3.9 10.6 -4.3 10.4 -4.5 10.4C-4.7 10.5 -4.6 10.7 -4.8 10.8C-5.1 10.9 -5.6 11 -6 11C-6.3 10.9 -6.4 10.6 -7 10.6C-7.5 10.5 -8.1 10.9 -9.1 10.7C-10.1 10.5 -11.4 10.1 -12.7 9.5C-14 8.9 -15.7 8.1 -17 7.1C-18.4 6.1 -19.9 4.6 -20.9 3.5C-21.8 2.5 -22.3 1.2 -22.6 0.7C-22.8 0.2 -23.6 -0.5 -22.5 0.3Z", "light": "M-23.3 -12.3C-22.7 -12.4 -22.2 -12.4 -21.2 -12.2C-20.3 -12 -18.7 -11.6 -17.6 -11.2C-16.5 -10.8 -15.6 -10.5 -14.7 -9.9C-13.7 -9.4 -11.9 -8.5 -11.8 -8.1C-11.6 -7.7 -12.3 -7.3 -13.6 -7.7C-14.9 -8.1 -18.2 -9.7 -19.5 -10.2C-20.8 -10.7 -20.8 -10.6 -21.4 -10.7C-22 -10.7 -22.6 -10.6 -23 -10.4C-23.4 -10.1 -23.6 -9.9 -23.9 -9.4C-24.1 -9 -24.3 -8.6 -24.4 -7.8C-24.4 -7 -24.4 -5.8 -24.3 -4.9C-24.2 -3.9 -23.7 -2.5 -23.7 -1.9C-23.6 -1.4 -23.9 -1.6 -24.1 -1.7C-24.2 -1.8 -24.4 -1.8 -24.6 -2.3C-24.8 -2.9 -25 -4.3 -25.2 -5C-25.4 -5.6 -25.7 -5.3 -25.8 -6.1C-26 -6.9 -26.2 -8.7 -26 -9.6C-25.9 -10.6 -25.6 -11.2 -25.1 -11.6C-24.7 -12 -24 -12.2 -23.3 -12.3ZM-10.3 -7.1C-9.9 -6.9 -8.3 -5.9 -7.8 -5.5C-7.4 -5.2 -7.6 -5.1 -7.6 -5C-7.7 -4.8 -8 -4.6 -8.2 -4.6C-8.5 -4.6 -8.9 -4.7 -9.2 -5.1C-9.6 -5.4 -10.2 -6.3 -10.4 -6.6C-10.6 -7 -10.8 -7.3 -10.3 -7.1Z", "spots": "M-13.3 -7.5C-13.1 -7.6 -13.5 -8 -12.8 -7.5C-12.2 -7 -9.9 -5.4 -9.3 -4.7C-8.7 -4 -9.1 -3.7 -9.2 -3.3C-9.2 -2.9 -9.5 -2.4 -9.8 -2.2C-10.1 -2.1 -10.4 -2.2 -10.8 -2.3C-11.1 -2.4 -11.3 -2.4 -11.7 -2.7C-12.2 -3 -12.9 -3.7 -13.3 -4.3C-13.7 -4.8 -13.9 -5.6 -14 -6C-14 -6.5 -13.9 -6.7 -13.8 -6.9C-13.7 -7.2 -13.4 -7.4 -13.3 -7.5Z"},
      flipFL: {"pivot": [78, 119], "shape": "M-1 -9.9C-0.1 -9.9 1.7 -9.9 2.7 -9.7C3.6 -9.5 4.2 -9.2 4.9 -8.8C5.6 -8.3 6.4 -7.8 7.1 -7.1C7.7 -6.4 8.4 -5.4 8.8 -4.6C9.3 -3.9 9.4 -3.4 9.6 -2.6C9.8 -1.8 10 -0.8 10 0C10 0.9 9.8 1.7 9.7 2.3C9.5 2.9 9.3 3.6 9.1 3.9C9 4.1 9.1 4.2 8.8 4.1C8.6 4 8 3.4 7.6 3.3C7.3 3.2 7.2 3.5 6.8 3.3C6.3 3.2 6 3 4.9 2.4C3.9 1.9 1.4 0.3 0.4 -0C-0.6 -0.4 -0.7 0.1 -1.2 0.3C-1.8 0.5 -2.7 1 -3 1.2C-3.3 1.5 -3.2 1.5 -3.1 1.8C-2.9 2.1 -2.3 2.5 -2.1 3.1C-1.8 3.6 -1.5 4.7 -1.3 5C-1.2 5.3 -1.1 5 -1 4.8C-1 4.7 -0.8 4.3 -0.9 3.9C-1.1 3.6 -1.7 3.1 -1.8 2.9C-1.8 2.6 -1.6 2.6 -1.4 2.6C-1.3 2.5 -1 2.5 -0.7 2.6C-0.3 2.6 -0.2 2.4 0.5 2.8C1.2 3.2 2.6 4.2 3.7 4.8C4.9 5.3 7 5.9 7.5 6.3C8.1 6.7 7.5 6.6 7.1 7C6.7 7.4 5.8 8.1 5.1 8.5C4.3 9 3.2 9.4 2.7 9.6C2.1 9.8 1.9 9.7 1.6 9.6C1.3 9.5 1 9 0.8 8.8C0.6 8.7 0.9 8.4 0.5 8.8C0.1 9.3 -1 11.1 -1.4 11.7C-1.9 12.2 -2 12.1 -2.2 12.1C-2.5 12.1 -2.8 12 -2.8 11.8C-2.9 11.5 -2.1 11.5 -2.5 10.8C-2.9 10.1 -3.5 9.2 -5.1 7.5C-6.6 5.9 -10.4 2.1 -11.6 0.9C-12.8 -0.2 -12 0.8 -12.3 0.6C-12.5 0.3 -13.1 -0.3 -13.2 -0.5C-13.2 -0.8 -12.9 -0.9 -12.7 -0.9C-12.5 -1 -12.2 -0.8 -11.9 -0.9C-11.6 -1.1 -11.8 -0.8 -10.9 -1.7C-10 -2.6 -7.5 -5.5 -6.6 -6.3C-5.8 -7.1 -6 -6.6 -5.7 -6.6C-5.4 -6.6 -5.2 -6 -4.8 -6.2C-4.3 -6.3 -3.6 -7.2 -3.2 -7.5C-2.8 -7.7 -2.4 -7.5 -2.2 -7.6C-2 -7.7 -2.1 -7.8 -2.1 -7.9C-2.2 -8 -2.2 -8.1 -2.4 -8.1C-2.6 -8.1 -3.1 -7.7 -3.2 -7.8C-3.3 -7.9 -3.1 -8.4 -3.2 -8.6C-3.3 -8.9 -3.8 -9.1 -3.7 -9.2C-3.6 -9.4 -3.1 -9.6 -2.6 -9.7C-2.2 -9.8 -1.9 -9.9 -1 -9.9ZM0.4 -8.7C0.3 -8.6 0.6 -7.9 0.7 -7.8C0.8 -7.6 0.9 -7.5 1 -7.6C1.1 -7.7 1.5 -8.3 1.4 -8.5C1.3 -8.6 0.5 -8.8 0.4 -8.7ZM1.9 -7.9C1.7 -7.9 1.7 -7.7 1.7 -7.7C1.7 -7.6 1.7 -7.5 1.9 -7.5C2 -7.5 2.6 -7.7 2.6 -7.8C2.6 -7.8 2 -7.9 1.9 -7.9ZM3.3 -7.8C3.3 -7.8 3.3 -7.6 3.3 -7.6C3.3 -7.5 3.5 -7.5 3.5 -7.5C3.6 -7.6 3.6 -7.7 3.6 -7.8C3.5 -7.8 3.4 -7.8 3.3 -7.8ZM-2.3 -6.8C-2.4 -6.8 -2.4 -6.6 -2.4 -6.6C-2.3 -6.6 -2.2 -6.5 -2.1 -6.6C-2.1 -6.6 -2.1 -6.7 -2.1 -6.8C-2.1 -6.8 -2.3 -6.9 -2.3 -6.8ZM-3.7 -6.1C-3.7 -6.1 -3.8 -6 -3.7 -5.9C-3.7 -5.9 -3.5 -5.8 -3.5 -5.9C-3.4 -5.9 -3.4 -6.1 -3.5 -6.1C-3.5 -6.2 -3.6 -6.2 -3.7 -6.1ZM-0.8 -5.3C-0.8 -5.2 -0.7 -4.9 -0.7 -4.9C-0.6 -4.9 -0.5 -5.1 -0.5 -5.1C-0.5 -5.2 -0.7 -5.3 -0.8 -5.3ZM-1.1 -4.7C-1.4 -4.8 -1.4 -4.6 -1.4 -4.4C-1.4 -4.3 -1.1 -4.2 -1 -4.1C-0.9 -3.9 -0.9 -3.6 -0.9 -3.5C-0.8 -3.3 -0.6 -3.3 -0.5 -3.3C-0.3 -3.3 -0.1 -3.5 0 -3.5C0.1 -3.4 0 -3 0.1 -2.8C0.2 -2.7 0.5 -2.9 0.6 -2.8C0.7 -2.7 0.8 -2.4 0.9 -2.3C1 -2.3 1.2 -2.4 1.2 -2.5C1.3 -2.6 1.5 -2.8 1.4 -2.9C1.3 -3 0.8 -3 0.6 -3.2C0.4 -3.4 0.6 -4.1 0.3 -4.4C0 -4.6 -0.9 -4.7 -1.1 -4.7ZM-3.3 -1.6C-3.4 -1.6 -3.4 -1.4 -3.4 -1.3C-3.4 -1.2 -3.3 -1.1 -3.2 -1.1C-3.1 -1.1 -3 -1.3 -3 -1.4C-3 -1.5 -3.2 -1.6 -3.3 -1.6ZM-3.4 -0.9C-3.4 -0.9 -3.6 -0.7 -3.6 -0.6C-3.6 -0.6 -3.4 -0.5 -3.4 -0.5C-3.3 -0.5 -3.2 -0.6 -3.2 -0.6C-3.2 -0.7 -3.3 -0.9 -3.4 -0.9ZM-2.3 -0.4C-2.4 -0.3 -2.4 -0.1 -2.2 -0.1C-2.1 0 -1.7 -0 -1.6 -0.1C-1.5 -0.1 -1.6 -0.3 -1.7 -0.3C-1.8 -0.4 -2.2 -0.4 -2.3 -0.4ZM1.8 -0.2C1.7 -0.2 1.7 0.1 1.9 0.1C2 0.2 2.7 -0 2.6 -0.1C2.6 -0.1 1.9 -0.2 1.8 -0.2ZM4 0.6C3.9 0.6 3.8 0.8 3.9 0.9C3.9 1 4.2 1.1 4.3 1.1C4.4 1.1 4.4 0.9 4.4 0.8C4.3 0.7 4.1 0.6 4 0.6ZM4.9 1.1C4.7 1.1 4.7 1.2 4.7 1.3C4.6 1.4 4.6 1.6 4.7 1.8C4.9 2 5.3 2.3 5.5 2.3C5.7 2.2 5.8 1.7 5.7 1.5C5.6 1.3 5.1 1.1 4.9 1.1ZM6.5 2.4C6.4 2.4 6.4 2.5 6.4 2.6C6.5 2.6 6.6 2.7 6.7 2.6C6.7 2.6 6.7 2.4 6.7 2.4C6.7 2.3 6.5 2.3 6.5 2.4ZM-0.8 5.6C-0.8 5.7 -0.9 5.9 -0.8 6C-0.7 6.1 -0.3 6.3 -0.3 6.2C-0.2 6.2 -0.3 5.7 -0.4 5.6C-0.4 5.5 -0.7 5.5 -0.8 5.6ZM1.7 9C1.6 9 1.6 9.2 1.6 9.2C1.6 9.3 1.8 9.3 1.9 9.3C1.9 9.2 1.9 9.1 1.9 9C1.9 9 1.7 9 1.7 9Z", "outline": "M-6 -7.7C-5.7 -7.9 -5.7 -7.7 -5.6 -7.7C-5.6 -7.7 -5.5 -7.7 -5.5 -7.5C-5.6 -7.3 -5.9 -6.8 -6.1 -6.4C-6.2 -6 -5.7 -6.1 -6.3 -5.3C-7 -4.5 -9.1 -2.5 -9.9 -1.6C-10.8 -0.7 -11.2 -0 -11.6 0.4C-12 0.8 -12.1 0.8 -12.3 0.7C-12.4 0.7 -12.3 0.3 -12.6 0C-12.9 -0.2 -13.9 -0.8 -14.2 -1C-14.5 -1.3 -14.4 -1.3 -14.3 -1.5C-14.2 -1.7 -13.8 -2 -13.5 -2.1C-13.3 -2.2 -13.2 -2.2 -13 -2.1C-12.7 -2.1 -12.4 -1.8 -12.2 -1.8C-12 -1.7 -12.3 -1.5 -11.9 -1.9C-11.5 -2.4 -10.2 -3.8 -9.7 -4.5C-9.3 -5.1 -9.4 -5.3 -9.2 -5.6C-8.9 -5.9 -8.6 -6.1 -8.4 -6.2C-8.1 -6.3 -8 -6 -7.6 -6.2C-7.2 -6.5 -6.3 -7.4 -6 -7.7ZM-0.9 9.2C-0.5 9 -0.3 9.7 -0.1 9.9C0 10.1 0.3 10.1 0 10.5C-0.2 10.9 -1 12 -1.4 12.4C-1.8 12.9 -2.2 13.1 -2.4 13.3C-2.6 13.5 -2.6 13.4 -2.8 13.4C-3 13.4 -3.3 13.2 -3.5 13.1C-3.6 13 -3.7 12.9 -3.8 12.8C-3.8 12.7 -3.9 12.7 -3.7 12.4C-3.5 12.2 -2.8 11.6 -2.3 11.1C-1.8 10.5 -1.2 9.4 -0.9 9.2Z", "lines": "", "shade": "M-3.8 4.1C-3.6 3.6 -3.9 3.6 -3.4 4.3C-2.9 5 -1.3 7.5 -1 8.3C-0.7 9.2 -1.3 9.2 -1.5 9.6C-1.8 10 -1.9 10.9 -2.4 10.6C-2.9 10.3 -4.5 8.9 -4.7 7.9C-4.9 6.8 -4 4.7 -3.8 4.1Z", "light": "M-6.2 -5.1C-5.4 -5.8 -5.9 -5.2 -5.8 -5.1C-5.7 -5.1 -5.6 -5 -5.8 -4.6C-5.9 -4.3 -6.3 -3.8 -6.9 -3.1C-7.5 -2.3 -8.9 -0.8 -9.4 -0.2C-10 0.3 -10.1 0.2 -10.2 0.1C-10.4 0.1 -10.4 -0.3 -10.4 -0.5C-10.3 -0.8 -10.7 -0.4 -10 -1.1C-9.3 -1.9 -6.9 -4.5 -6.2 -5.1Z", "spots": ""},
      flipBL: {"pivot": [101, 139], "shape": "M-8.9 -5C-6.2 -5.1 4.2 -5 6.7 -4.9C9.2 -4.8 6.4 -4.7 6.3 -4.5C6.3 -4.4 6.3 -4.2 6.4 -4C6.5 -3.9 6.8 -4.2 7.1 -3.7C7.3 -3.3 7.7 -2 7.8 -1.5C7.9 -1 7.7 -1 7.7 -0.8C7.8 -0.6 8.1 -0.7 8.2 -0.5C8.3 -0.3 8.2 0.2 8.4 0.6C8.6 0.9 9.1 1.3 9.2 1.6C9.3 2 8.9 2.3 9 2.5C9.1 2.7 9.5 2.5 9.6 2.6C9.8 2.6 10 2.8 9.9 2.9C9.7 3 9.1 3.1 9 3.3C8.8 3.5 9.2 3.9 9.1 4.1C8.9 4.2 8.2 4 8 4.1C7.7 4.1 7.5 3.7 7.6 4.4C7.8 5 8.8 7.3 9.1 8.2C9.3 9 9.2 9.2 9.1 9.6C9 10.1 8.9 10.5 8.5 10.8C8.1 11.2 7.4 11.6 6.6 11.7C5.8 11.8 4.6 11.6 3.7 11.4C2.8 11.2 1.8 10.9 1.1 10.6C0.3 10.3 0.2 10.3 -0.6 9.7C-1.5 9.2 -3.1 8.1 -4 7.2C-5 6.3 -5.7 5.2 -6.4 4.3C-7 3.4 -7.5 2.3 -7.7 1.8C-7.9 1.3 -7.8 1.5 -7.7 1.2C-7.6 0.9 -6.8 0.4 -7.1 -0C-7.3 -0.4 -8.7 -0.4 -9 -1.2C-9.3 -2 -9.1 -4 -9.1 -4.6C-9 -5.3 -11.5 -5 -8.9 -5Z", "outline": "M-8.5 0.9C-8.1 1 -7.1 1.3 -6.6 1.8C-6.1 2.2 -6 2.9 -5.5 3.7C-5 4.4 -4.1 5.7 -3.3 6.4C-2.6 7.2 -1.9 7.6 -1.2 8.2C-0.4 8.7 0.6 9.2 1.4 9.5C2.2 9.9 3.1 10.1 3.9 10.3C4.7 10.5 5.6 10.7 6.2 10.6C6.9 10.6 7.4 10.4 7.7 10.1C8 9.9 8.2 9.9 8.1 9.2C8 8.5 7.2 6.3 7.1 5.7C7 5.1 7.2 5.5 7.5 5.5C7.7 5.5 8.3 5.4 8.7 5.7C9 6 9.3 6.9 9.5 7.4C9.7 7.9 9.8 8.2 9.8 8.7C9.8 9.1 9.7 9.8 9.6 10.2C9.5 10.6 9.5 10.7 9.3 11C9 11.3 8.5 11.8 8 12C7.5 12.2 7 12.3 6.2 12.3C5.5 12.4 4.6 12.3 3.6 12.1C2.6 11.9 1.4 11.5 0.3 10.9C-0.8 10.4 -2.3 9.3 -3.1 8.8C-3.8 8.3 -3.8 8.3 -4.1 8C-4.4 7.6 -4.6 7.1 -4.9 6.8C-5.2 6.5 -5.4 6.8 -5.9 6.1C-6.4 5.5 -7.5 3.7 -8 2.9C-8.4 2.1 -8.5 1.8 -8.6 1.4C-8.7 1.1 -8.8 0.9 -8.5 0.9Z", "lines": "", "shade": "M-1.5 3.2C-0.1 3.5 4.9 4.4 6.4 5.2C7.9 5.9 7.3 7 7.5 7.8C7.7 8.6 8 9.5 7.5 9.9C7.1 10.3 5.4 10.3 4.8 10.2C4.1 10.1 3.8 9.6 3.4 9.4C3 9.3 3.1 9.6 2.5 9.4C2 9.2 0.6 8.3 0.2 8.1C-0.3 7.8 -0.1 8 -0 7.8C0 7.5 0.4 7.1 0.4 6.7C0.4 6.3 0.2 5.6 -0.2 5.1C-0.6 4.7 -1.7 4.3 -2 4.1C-2.3 3.8 -2 3.6 -1.9 3.5C-1.8 3.3 -2.9 2.9 -1.5 3.2Z", "light": "", "spots": ""},
      tail: {"pivot": [151, 126], "shape": "M-7 -6C-5.4 -7.7 0.5 -5.6 2.3 -5.3C4.1 -5.1 3.2 -4.8 3.8 -4.5C4.4 -4.3 4.4 -4.2 5.7 -4C7.1 -3.9 10.6 -3.9 11.8 -3.8C13 -3.6 12.7 -3.3 13 -3C13.2 -2.6 13.5 -2.4 13.3 -1.7C13.1 -1 12.4 0.4 11.7 1.2C11.1 2.1 10.1 3 9.3 3.6C8.5 4.3 7.7 4.8 6.9 5.3C6.1 5.8 5.2 6.3 4.4 6.6C3.5 7 2.3 7.5 1.6 7.5C1 7.5 0.5 6.9 0.3 6.6C0 6.4 0.1 6.2 0 6C0 5.8 0.2 5.5 0.2 5.3C0.2 5.2 1.1 5.1 -0.1 5C-1.3 5 -5.9 6.7 -7 4.9C-8.2 3 -8.5 -4.3 -7 -6ZM2.2 -4.2C2.1 -4.2 2.2 -3.8 2.2 -3.7C2.3 -3.6 2.5 -3.7 2.6 -3.7C2.7 -3.8 2.8 -4 2.7 -4.1C2.6 -4.2 2.3 -4.3 2.2 -4.2Z", "outline": "M4.9 -4.6C5.3 -4.6 5.8 -4.3 6.9 -4.3C8 -4.2 10.4 -4.3 11.3 -4.3C12.2 -4.2 12.2 -4.2 12.5 -4.1C12.8 -4 12.9 -4 13.1 -3.7C13.4 -3.5 13.8 -3.1 13.9 -2.7C14 -2.3 13.8 -1.8 13.7 -1.4C13.6 -1 13.7 -0.9 13.3 -0.3C12.9 0.3 12.4 1.4 11.5 2.3C10.6 3.3 8.7 4.7 7.8 5.3C6.9 6 6.6 6 6.2 6.2C5.9 6.4 5.8 6.4 5.5 6.3C5.2 6.3 4.7 6.3 4.5 6.2C4.3 6.1 3.5 6.4 4.3 5.7C5.1 5.1 8.2 3.1 9.3 2.2C10.4 1.4 10.5 1.1 10.9 0.5C11.4 -0 11.8 -0.8 12 -1.2C12.2 -1.6 12.2 -1.8 12.2 -2C12.1 -2.2 12 -2.4 11.9 -2.5C11.7 -2.7 11.9 -2.7 11.2 -2.8C10.5 -2.8 8.9 -2.6 7.9 -2.7C6.8 -2.8 5.5 -3.1 5 -3.3C4.4 -3.5 4.6 -3.6 4.5 -3.8C4.5 -4 4.6 -4.3 4.7 -4.4C4.7 -4.5 4.5 -4.6 4.9 -4.6Z", "lines": "", "shade": "M10.2 -0.9C10.9 -1.3 10.5 -1 10.6 -0.8C10.7 -0.6 10.9 -0.2 10.7 0.3C10.4 0.7 9.9 1.3 9.2 2C8.4 2.6 6.8 3.8 6 4.2C5.3 4.7 5 4.6 4.8 4.6C4.5 4.6 4.4 4.5 4.6 4.2C4.8 3.9 5.6 3.2 5.8 2.7C6.1 2.2 5.6 1.9 6.3 1.3C7 0.7 9.5 -0.5 10.2 -0.9Z", "light": "M2.7 -3.7C3.3 -3.7 4.8 -3 6 -2.8C7.2 -2.6 9.1 -2.7 9.9 -2.6C10.7 -2.5 10.9 -2.4 10.9 -2.3C10.9 -2.1 10.5 -1.8 9.8 -1.7C9.2 -1.7 7.8 -1.7 6.8 -1.9C5.8 -2 4.4 -2.5 3.7 -2.7C3 -2.9 2.9 -3.1 2.8 -3.2C2.6 -3.4 2.2 -3.8 2.7 -3.7Z", "spots": ""},
      flipBR: {"pivot": [142, 134], "shape": "M-7.9 -7C-5.2 -7.1 5.2 -7.8 7.9 -7C10.6 -6.3 7.8 -3.4 8.2 -2.5C8.6 -1.5 9.3 -1.5 10.3 -1.2C11.4 -0.8 13.4 -0.7 14.2 -0.4C15.1 -0.2 15.1 -0.2 15.7 0.5C16.2 1.2 17 2.9 17.7 3.7C18.3 4.5 19.1 5 19.5 5.5C20 6 20 6.2 20.2 6.6C20.4 7.1 20.7 7.8 20.7 8.3C20.8 8.8 20.7 9.1 20.4 9.7C20.1 10.2 19.5 10.9 19 11.3C18.5 11.7 18.1 11.9 17.5 12.2C16.8 12.5 15.8 12.8 15.2 13C14.6 13.2 14.5 13.2 14 13.3C13.4 13.4 12.7 13.4 11.8 13.4C10.9 13.4 9.6 13.3 8.7 13.2C7.7 13.1 6.8 12.9 6.1 12.7C5.5 12.5 5.5 12.7 4.7 12.1C3.9 11.6 2 10.2 1.2 9.5C0.4 8.7 0.3 8.4 -0.3 7.4C-0.8 6.4 -1.2 4 -2.1 3.6C-2.9 3.2 -4.4 4.8 -5.4 5C-6.4 5.2 -7.5 6.8 -7.9 4.8C-8.4 2.9 -8.1 -4.5 -8.1 -6.5C-8.1 -8.4 -10.5 -7 -7.9 -7ZM-4.4 -0.9C-4.4 -0.9 -4.5 -0.7 -4.4 -0.7C-4.4 -0.7 -4.3 -0.6 -4.2 -0.7C-4.2 -0.7 -4.1 -0.9 -4.2 -0.9C-4.2 -0.9 -4.4 -1 -4.4 -0.9ZM1.7 -0.5C1.5 -0.4 1.3 -0.1 1.4 -0C1.4 0.1 1.7 0.3 1.8 0.3C2 0.2 2.2 -0.1 2.2 -0.2C2.1 -0.3 1.8 -0.5 1.7 -0.5Z", "outline": "M12.8 -2C13.2 -2 14 -1.9 14.3 -1.9C14.5 -1.8 14.4 -1.7 14.4 -1.6C14.5 -1.5 14.1 -1.3 14.3 -1.1C14.6 -0.9 15 -1.2 15.8 -0.4C16.5 0.4 17.8 2.6 18.6 3.7C19.4 4.7 20.2 5.4 20.5 5.8C20.9 6.3 20.6 6.3 20.7 6.5C20.8 6.7 21 6.8 21.1 7.1C21.3 7.4 21.4 7.9 21.3 8.5C21.2 9.1 20.8 10.3 20.5 10.8C20.2 11.4 19.9 11.5 19.4 11.8C19 12 18 12.3 17.7 12.5C17.3 12.7 17.5 12.8 17.2 12.9C16.9 13.1 16.2 13.3 15.9 13.4C15.6 13.5 15.6 13.3 15.3 13.4C15 13.4 14.7 13.7 14.2 13.8C13.8 13.9 13.5 14 12.7 14C11.9 14 10.4 14.1 9.6 14C8.7 13.9 8.2 13.8 7.5 13.7C6.8 13.5 6.2 13.4 5.4 13C4.5 12.7 3.3 12.1 2.4 11.5C1.6 10.8 0.8 10 0.1 9.1C-0.7 8.1 -1.7 6.3 -2 5.6C-2.3 5 -2.2 5.3 -2 5.1C-1.8 4.9 -1.1 4.5 -0.8 4.5C-0.5 4.6 -0.2 5 0 5.4C0.3 5.7 0.2 6.2 0.6 6.7C0.9 7.3 1.4 8.1 2 8.8C2.7 9.4 3.6 10.1 4.3 10.6C5 11.1 5.3 11.3 6.3 11.6C7.4 11.9 9.4 12.2 10.7 12.3C12 12.4 13 12.3 14.1 12.1C15.1 11.9 16.5 11.5 17.3 11.1C18.1 10.8 18.4 10.5 18.8 10C19.2 9.6 19.5 9.1 19.6 8.7C19.7 8.3 19.7 8.2 19.5 7.8C19.4 7.4 19.5 7.2 18.9 6.5C18.4 5.7 16.6 4 16 3.3C15.5 2.6 15.8 2.5 15.6 2.1C15.4 1.8 15.1 1.4 14.8 1.2C14.6 0.9 14.6 0.8 14.1 0.7C13.5 0.5 12.2 0.4 11.7 0.3C11.2 0.2 11.2 0.3 11.2 -0C11.2 -0.3 11.4 -1.1 11.7 -1.4C11.9 -1.7 12.3 -1.9 12.8 -2Z", "lines": "", "shade": "M7.5 -1C8.4 -0.9 9.4 0 10.1 0.2C10.7 0.4 10.9 0.2 11.2 0.3C11.5 0.4 12.1 0.7 11.9 0.9C11.7 1.1 11 1 10 1.4C9 1.9 7.2 3.1 6 3.5C4.9 3.9 3.5 4.1 2.9 4C2.3 3.9 2.3 3.2 2.4 3C2.5 2.9 3 3.3 3.3 3.2C3.6 3 4.1 2.4 4.1 2.3C4.1 2.2 3.7 2.7 3.4 2.6C3.2 2.5 2.4 2.3 2.6 1.8C2.9 1.4 4 0.3 4.8 -0.1C5.6 -0.6 6.7 -1.1 7.5 -1ZM1.6 6.1C1.9 6.1 2.5 6.5 2.7 6.8C2.9 7.1 3 7.9 2.9 8.1C2.8 8.4 2.4 8.3 2.1 8.2C1.9 8.2 1.7 8 1.5 7.8C1.4 7.6 1.1 7.3 1.2 7C1.2 6.7 1.4 6.2 1.6 6.1Z", "light": "", "spots": "M4.1 4.7C4.6 4.6 5.6 4.7 6 4.8C6.5 4.9 6.6 5.1 6.8 5.3C7 5.6 7.2 5.8 7.3 6C7.4 6.3 7.4 6.6 7.3 6.8C7.2 7.1 7.2 7.2 6.8 7.5C6.4 7.8 5.3 8.6 4.9 8.9C4.5 9.1 4.6 8.9 4.4 8.8C4.2 8.7 4 8.8 3.8 8.4C3.6 8 3 7.2 2.9 6.6C2.8 6.1 3 5.5 3.2 5.2C3.4 4.8 3.6 4.7 4.1 4.7ZM10 5.6C10.1 5.4 10.1 5.4 10.3 5.5C10.6 5.6 11.1 5.9 11.3 6C11.5 6.2 11.6 6.3 11.6 6.4C11.6 6.6 11.6 6.8 11.4 6.9C11.3 7 10.9 7.2 10.7 7.2C10.5 7.2 10.3 7.2 10.1 7.1C10 7 9.7 6.7 9.6 6.6C9.5 6.5 9.4 6.4 9.5 6.2C9.5 6.1 9.9 5.7 10 5.6ZM12.5 7.9C12.7 7.8 13 7.9 13.2 7.9C13.4 8 13.5 8.1 13.6 8.3C13.7 8.5 13.9 8.8 13.9 9.1C13.9 9.4 13.6 9.8 13.5 10C13.3 10.2 13.2 10.2 13 10.2C12.8 10.1 12.5 10.1 12.3 10C12.1 9.8 11.8 9.5 11.7 9.3C11.6 9 11.6 8.7 11.7 8.5C11.8 8.3 12.2 8 12.5 7.9ZM8 8.3C8.3 8.2 8.6 8.2 9 8.3C9.3 8.5 9.8 8.9 10 9.2C10.3 9.5 10.3 9.9 10.3 10.1C10.3 10.4 10.1 10.6 10 10.7C9.8 10.9 9.5 11 9.4 11.1C9.2 11.1 9.2 11.2 8.9 11.1C8.5 10.9 7.6 10.3 7.3 9.9C7 9.6 7.1 9.2 7.2 9C7.3 8.7 7.7 8.4 8 8.3Z"},
      under: {"pivot": [100, 130], "shape": "M20.2 -8.9C20.8 -8.9 19.5 -9.8 22.4 -8.9C25.3 -7.9 35 -4.2 37.6 -3.2C40.2 -2.1 37.8 -3.3 38.1 -2.6C38.5 -1.9 38.9 0.2 39.4 1.1C39.9 1.9 40.4 2.4 41.2 2.8C42 3.1 43.5 3 44 3.1C44.6 3.3 44.5 3.5 44.6 3.8C44.6 4 44.7 4.2 44.5 4.6C44.3 4.9 43.9 5.3 43.3 5.7C42.7 6.2 42.2 6.6 40.8 7.3C39.4 8 36.2 9.6 34.9 10C33.6 10.4 34.2 9.3 33 9.6C31.8 9.8 31 10.8 27.8 11.4C24.7 12 16.5 13 14.1 13.2C11.6 13.3 13.7 13.3 13.2 12.6C12.6 11.9 11.3 10.2 10.7 8.9C10.1 7.5 9.8 5.4 9.5 4.6C9.2 3.8 8.9 4.1 8.8 4.1C8.6 4.1 8.5 3.9 8.6 4.4C8.7 4.9 9.2 6.4 9.3 7C9.3 7.6 8.8 7.8 8.9 8C8.9 8.3 9.5 8.4 9.6 8.6C9.7 8.8 9.5 9.2 9.6 9.4C9.7 9.5 10.2 9.5 10.4 9.7C10.5 9.8 10.8 10.1 10.7 10.3C10.7 10.6 10.2 10.9 10.1 11.3C9.9 11.7 10 12.5 9.9 12.8C9.8 13.1 9.7 13 9.5 13.1C9.2 13.1 9.4 13.1 8.5 13C7.6 12.9 5.1 12.5 4.3 12.2C3.5 11.9 3.9 13.8 3.9 11.3C3.8 8.8 3.8 -0.4 3.9 -2.9C3.9 -5.3 4 -3.4 4.3 -3.4C4.6 -3.4 5.4 -3 5.7 -3C6 -3.1 6.1 -3.5 6.1 -3.8C6.1 -4.2 6.1 -4.6 5.7 -5C5.3 -5.4 4.3 -6 4 -6.5C3.7 -6.9 3.9 -7.5 4 -7.8C4.1 -8 2.7 -7.9 4.6 -8.1C6.5 -8.2 13.3 -8.6 15.2 -8.7C17.2 -8.8 16 -8.7 16.4 -8.6C16.8 -8.5 17.2 -8.2 17.5 -8.2C17.8 -8.3 17.9 -8.7 18.4 -8.8C18.8 -8.9 19.5 -8.9 20.2 -8.9Z", "outline": "M42.2 5.2C42.7 4.9 42.5 5.1 42.7 5.2C42.9 5.4 43.3 5.9 43.4 6C43.5 6.2 43.7 6.1 43.4 6.3C43.1 6.6 41.7 7.3 41.4 7.7C41.1 8 41.4 8.2 41.4 8.4C41.3 8.5 41.3 8.6 41.2 8.7C41 8.8 40.5 9.1 40.2 9.1C39.9 9.2 39.6 8.9 39.4 9C39.1 9 39 9.3 38.5 9.5C37.9 9.7 36.6 10.3 36.1 10.4C35.6 10.5 35.7 10.3 35.5 10.1C35.4 9.9 35.1 9.4 35.1 9.2C35 8.9 34.4 9.2 35.3 8.7C36.1 8.3 38.8 7.1 40 6.5C41.1 5.9 41.7 5.4 42.2 5.2Z", "lines": ""},
      neck: {"pivot": [92, 112], "shape": "M17.5 -27.9C25.2 -28.2 19.3 -28.1 19.7 -28C20.1 -27.8 19.6 -33.1 20 -27.1C20.5 -21.2 22.1 1.8 22.5 7.6C22.9 13.5 22.6 7.9 22.3 7.9C21.9 8 21.8 8.2 20.5 7.9C19.2 7.6 15.6 6.4 14.5 6.1C13.4 5.9 14.3 5.5 13.9 6.3C13.5 7 12.5 9.9 12.3 10.8C12.1 11.6 12.2 10.9 12.7 11.3C13.2 11.7 14.8 12.9 15.3 13.2C15.8 13.5 15.6 13.2 15.7 13.1C15.8 13 16 12.6 16.1 12.6C16.2 12.5 16.4 12.5 16.5 12.7C16.6 12.9 16.8 13.2 16.7 13.6C16.6 13.9 16.2 14.6 15.8 14.9C15.4 15.1 14.4 15.1 14.1 15C13.8 14.8 14.3 14.4 14.2 14C14 13.6 13.5 13.1 13 12.7C12.5 12.3 12 11.9 11.1 11.5C10.2 11.1 8.8 10.5 7.7 10.3C6.6 10.1 5.6 10.1 4.3 10.2C3 10.4 1.6 10.9 0.1 11.1C-1.4 11.2 -3.9 11.3 -4.9 11.2C-5.9 11.1 -5.7 10.8 -6.1 10.7C-6.5 10.6 -6 11.2 -7.2 10.6C-8.4 10.1 -11.9 8.1 -13.2 7.6C-14.5 7.1 -14.6 7.5 -15.1 7.6C-15.7 7.7 -16.2 8.3 -16.6 8.3C-17 8.4 -17.4 8.4 -17.7 7.9C-18 7.4 -18.3 6.5 -18.5 5.4C-18.7 4.3 -19 2.1 -19 1.3C-19 0.4 -18.7 0.5 -18.5 0.2C-18.3 -0.1 -17.9 -0.2 -17.7 -0.5C-17.6 -0.8 -17.5 -1.4 -17.6 -1.6C-17.7 -1.9 -17.2 -1.8 -18.2 -2C-19.1 -2.3 -22.3 -2.8 -23.2 -3.1C-24.2 -3.3 -23.5 0.1 -24 -3.7C-24.4 -7.5 -33 -21.9 -26.1 -26C-19.1 -30 9.9 -27.6 17.5 -27.9ZM-15.5 9.6C-15.2 9.5 -14.5 9.4 -13.6 9.8C-12.7 10.1 -11.5 11.2 -10.3 11.8C-9 12.3 -7.1 12.9 -6.3 13.2C-5.4 13.5 -5.4 13.4 -5.2 13.3C-5 13.2 -5 12.3 -4.9 12.3C-4.8 12.4 -4.6 13.2 -4.4 13.4C-4.2 13.6 -4.6 13.7 -3.9 13.7C-3.2 13.8 -1.7 13.9 -0.3 13.7C1.1 13.6 3.2 13 4.4 12.8C5.5 12.6 5.8 12.6 6.6 12.6C7.4 12.7 8.4 12.9 9.3 13.1C10.2 13.4 11.4 14 12 14.3C12.5 14.6 16.9 14.7 12.6 14.9C8.4 15 -9.1 15 -13.5 15C-17.9 15 -13.7 15 -13.9 14.8C-14.1 14.5 -14.6 13.7 -14.8 13.4C-14.9 13.1 -14.8 13.2 -14.8 13.2C-14.7 13.2 -14.3 13.3 -14.2 13.2C-14.2 13.1 -14.3 12.7 -14.4 12.6C-14.4 12.5 -14.5 12.5 -14.7 12.5C-14.8 12.6 -14.9 12.9 -15 12.9C-15.2 12.8 -15.4 12.5 -15.5 12.3C-15.5 12.2 -15.5 12.1 -15.4 12.1C-15.4 12 -15.1 12 -15 11.8C-15 11.7 -14.9 11.3 -14.9 11C-14.9 10.8 -15 10.6 -15.1 10.5C-15.3 10.3 -15.7 10.1 -15.7 10C-15.8 9.8 -15.9 9.6 -15.5 9.6ZM-16.5 10C-16.6 9.7 -16.2 9.9 -16.1 10.1C-15.9 10.3 -15.7 10.9 -15.6 11.1C-15.5 11.4 -15.5 11.9 -15.6 11.7C-15.8 11.5 -16.4 10.2 -16.5 10Z", "outline": "M-19.4 -0.7C-18.7 -0.7 -16.9 -0.4 -16.1 -0.1C-15.4 0.2 -15.3 0.7 -14.9 1.1C-14.6 1.5 -14.2 2.1 -14 2.5C-13.7 2.8 -13.4 2.8 -13.3 3C-13.1 3.3 -12.9 3.7 -12.8 3.9C-12.8 4.1 -12.9 4.2 -13 4.2C-13.1 4.2 -13 4.5 -13.7 4C-14.4 3.4 -16.6 1.6 -17.3 1.1C-18 0.6 -17.6 1 -17.7 1.1C-17.8 1.1 -17.9 1 -17.8 1.5C-17.8 1.9 -17.8 2.7 -17.6 3.7C-17.5 4.7 -16.9 6.5 -16.9 7.3C-17 8.1 -17.7 8.4 -18 8.5C-18.3 8.6 -18.4 8.1 -18.6 7.8C-18.7 7.5 -18.6 7 -18.8 6.7C-18.9 6.3 -19.1 6.3 -19.2 5.5C-19.4 4.7 -19.5 2.5 -19.7 1.8C-19.9 1.1 -20.3 1.4 -20.4 1.2C-20.4 0.9 -20.3 0.6 -20.2 0.3C-20 -0 -20.1 -0.6 -19.4 -0.7ZM-14.5 6.4C-14.2 6.3 -13.7 6.3 -13.3 6.4C-12.8 6.5 -12.8 6.4 -11.8 6.9C-10.9 7.3 -8.4 8.7 -7.5 9.2C-6.7 9.6 -6.9 9.5 -6.7 9.7C-6.6 9.8 -6.6 9.9 -6.7 10C-6.8 10.1 -7 10.3 -7.1 10.3C-7.3 10.3 -7.4 10.3 -7.8 10.1C-8.2 10 -8.6 9.9 -9.4 9.5C-10.2 9 -11.8 7.9 -12.8 7.4C-13.8 7 -14.9 7.1 -15.3 7C-15.8 6.8 -15.6 6.7 -15.4 6.6C-15.3 6.5 -14.9 6.4 -14.5 6.4ZM5 9.1C5.7 9 6 9 6.7 9C7.5 9.1 8.8 9.4 9.4 9.5C9.9 9.7 9.9 9.9 10 10.1C10.2 10.2 10.1 10.4 10 10.5C10 10.6 10.3 10.7 9.8 10.6C9.3 10.6 7.7 10.2 7 10.1C6.3 10.1 6.3 10.1 5.7 10.1C5 10.2 4.1 10.3 3.3 10.4C2.5 10.6 1.5 10.9 0.7 11.1C-0.2 11.2 -1.3 11.3 -1.9 11.3C-2.4 11.3 -2.2 11.3 -2.4 11.1C-2.6 11 -2.8 10.6 -2.8 10.5C-2.9 10.3 -3 10.2 -2.5 10.1C-2.1 10.1 -1 10.1 -0.1 10C0.8 9.9 1.9 9.5 2.7 9.4C3.6 9.2 4.3 9.1 5 9.1Z", "lines": "", "shade": "M18.8 -9.5C19.4 -9.6 19.3 -9.5 19.3 -9.4C19.3 -9.3 19.6 -9.3 19 -8.9C18.4 -8.4 17 -7.3 15.7 -6.5C14.5 -5.7 12.6 -4.7 11.5 -4.2C10.4 -3.7 9.3 -3.2 9.1 -3.3C8.9 -3.5 9.7 -4.4 10.3 -5.1C10.9 -5.7 12 -6.6 12.9 -7.2C13.8 -7.8 14.7 -8.2 15.7 -8.5C16.7 -8.9 18.2 -9.3 18.8 -9.5ZM9.7 -2C10.2 -2.1 10.5 -2.4 10.4 -1.8C10.3 -1.3 9.3 0.7 9.4 1.1C9.5 1.4 10.5 -0.1 11 0.4C11.6 0.8 12 2.7 12.8 3.6C13.5 4.6 15.2 5.6 15.4 6.1C15.6 6.5 14.3 5.9 14 6.2C13.6 6.4 13.6 7.7 13.1 7.7C12.6 7.6 11.8 6.7 11 5.8C10.3 4.8 10.4 2.2 8.7 2C7 1.8 2.6 4.2 0.8 4.7C-1.1 5.2 -0.9 5.1 -2.4 5.2C-3.8 5.2 -6.1 5.3 -7.7 5.1C-9.4 5 -11 5 -12.3 4.1C-13.6 3.3 -15 0.9 -15.4 0.1C-15.9 -0.6 -15.9 -0.4 -14.9 -0.4C-13.8 -0.5 -11 -0.6 -9.1 -0.2C-7.2 0.2 -5.1 1.6 -3.5 2C-2 2.5 -1 2.5 0.2 2.4C1.3 2.3 2.2 2.1 3.4 1.4C4.6 0.8 6.3 -1 7.3 -1.6C8.4 -2.1 9.2 -2 9.7 -2Z", "light": "", "spots": ""},
      plastron: {"pivot": [100, 130], "shape": "M-24.6 -9C-24.5 -9.2 -24.5 -9.1 -24.4 -9.1C-24.3 -9 -24 -8.7 -23.8 -8.6C-23.6 -8.6 -23.5 -8.8 -23.1 -8.8C-22.8 -8.8 -22.4 -8.9 -21.6 -8.5C-20.8 -8.1 -19.4 -7.1 -18.2 -6.5C-16.9 -5.9 -14.8 -5.3 -14.1 -5.1C-13.3 -4.8 -13.7 -5 -13.6 -5C-13.4 -5.1 -13.3 -5.2 -13.3 -5.4C-13.3 -5.6 -13.3 -6.1 -13.3 -6.4C-13.4 -6.7 -13.9 -7 -13.8 -7.1C-13.7 -7.3 -13.1 -7.5 -12.8 -7.4C-12.5 -7.4 -11.9 -6.9 -11.9 -6.7C-11.8 -6.4 -12.5 -6.4 -12.5 -6.1C-12.6 -5.8 -12.4 -5.2 -12.3 -4.9C-12.1 -4.7 -12.5 -4.6 -11.8 -4.6C-11.2 -4.5 -9.7 -4.4 -8.3 -4.6C-6.9 -4.7 -4.8 -5.3 -3.6 -5.5C-2.5 -5.7 -2.2 -5.7 -1.4 -5.7C-0.6 -5.6 0.2 -5.6 1.3 -5.2C2.4 -4.8 4.5 -3.5 5.3 -3.3C6 -3.1 5.9 -3.6 5.9 -3.8C5.9 -4 5.6 -4.3 5.5 -4.4C5.5 -4.6 5.5 -4.6 5.6 -4.7C5.8 -4.8 6 -4.9 6.2 -4.8C6.4 -4.8 6.6 -4.7 6.8 -4.5C7.1 -4.4 7.5 -4.1 7.8 -3.8C8 -3.6 8.2 -4.1 8.2 -3C8.2 -2 7.9 1 8 2.3C8 3.6 8.1 3.7 8.3 4.7C8.5 5.6 8.8 6.8 9.3 8C9.8 9.2 10.9 11.1 11.2 11.9C11.5 12.7 11.2 12.4 11.1 12.7C11 12.9 10.6 13.2 10.4 13.3C10.1 13.4 10.3 13.5 9.4 13.4C8.5 13.3 6.5 13 5 12.7C3.4 12.4 1.9 12.1 0.1 11.5C-1.7 11 -3.6 10.2 -5.6 9.4C-7.5 8.5 -9.7 7.4 -11.4 6.4C-13.1 5.4 -14.3 4.7 -15.8 3.4C-17.4 2.1 -19.4 0.3 -20.7 -1.3C-22.1 -2.9 -23.4 -5 -24 -6.2C-24.7 -7.3 -24.8 -7.7 -24.9 -8.1C-25 -8.6 -24.7 -8.8 -24.6 -9Z", "outline": "M-23.9 -11.2C-23.5 -11.3 -23.5 -11.2 -22.9 -11.2C-22.4 -11.1 -21.8 -11.2 -20.8 -10.8C-19.8 -10.4 -18.2 -9.2 -17.2 -8.7C-16.3 -8.2 -15.8 -8 -15.3 -7.9C-14.8 -7.9 -14.9 -8.4 -14.3 -8.4C-13.6 -8.4 -11.9 -8.2 -11.2 -8C-10.6 -7.7 -10.5 -7.2 -10.3 -7C-10 -6.8 -9.7 -6.8 -9.6 -6.7C-9.5 -6.6 -9.6 -6.4 -9.7 -6.4C-9.8 -6.3 -9.6 -6.2 -10.2 -6.2C-10.7 -6.2 -11.9 -6.2 -13.1 -6.5C-14.3 -6.7 -16.3 -7.5 -17.5 -8C-18.6 -8.5 -19.3 -9.2 -20 -9.5C-20.7 -9.9 -21.1 -10 -21.6 -10.1C-22.1 -10.2 -22.7 -10.2 -23.1 -10C-23.6 -9.9 -24 -9.5 -24.1 -9.3C-24.3 -9.1 -24.2 -9.1 -24 -8.6C-23.8 -8.2 -23.8 -7.7 -23.1 -6.6C-22.4 -5.5 -21.2 -3.5 -19.9 -2C-18.6 -0.5 -16.6 1.3 -15.5 2.3C-14.4 3.3 -14.5 3.2 -13.3 4C-12.1 4.7 -10.2 6 -8.3 6.9C-6.5 7.9 -4 8.9 -2.1 9.6C-0.3 10.3 0.8 10.7 2.8 11.1C4.9 11.6 8.6 12 10 12.4C11.3 12.8 10.8 13.3 11 13.7C11.2 14 11.1 14.1 11.1 14.2C11.1 14.4 10.9 14.4 10.7 14.4C10.5 14.4 10.1 14.2 9.9 14.2C9.7 14.3 9.7 14.7 9.4 14.8C9.1 14.8 8.5 14.8 8.2 14.7C7.9 14.5 8.8 14.3 7.4 13.8C6.1 13.4 2.2 12.8 0.1 12.2C-2 11.6 -4.2 10.5 -5.3 10.2C-6.3 9.9 -5.9 10.5 -6.1 10.5C-6.2 10.6 -6.2 10.6 -6.4 10.5C-6.7 10.4 -7.3 10.1 -7.6 9.9C-7.9 9.7 -7.3 9.7 -8.1 9.2C-8.9 8.6 -11.3 7.5 -12.4 6.8C-13.5 6.1 -14.3 5.3 -14.8 4.9C-15.4 4.5 -15.2 5 -15.9 4.4C-16.7 3.8 -18.6 2.1 -19.4 1.2C-20.3 0.4 -20.7 -0.4 -21.2 -0.7C-21.6 -1.1 -21.9 -0.7 -22.2 -0.9C-22.4 -1 -22.7 -1.4 -22.8 -1.7C-22.9 -2 -22.3 -1.7 -22.8 -2.8C-23.2 -3.8 -25.1 -6.7 -25.6 -7.7C-26.2 -8.8 -26 -8.8 -26.1 -9.1C-26.1 -9.4 -26.1 -9.4 -26 -9.6C-25.8 -9.8 -25.6 -10.1 -25.3 -10.4C-24.9 -10.6 -24.3 -11 -23.9 -11.2ZM-2.6 -8C-2 -8.1 -1.6 -8.1 -1.1 -8.1C-0.6 -8 -0.1 -7.9 0.4 -7.8C0.9 -7.8 1.5 -7.7 1.8 -7.5C2 -7.4 2.1 -7.1 2.1 -7C2.1 -6.8 2.3 -6.6 1.7 -6.6C1.1 -6.7 -0.8 -7.3 -1.6 -7.4C-2.3 -7.5 -2.4 -7.5 -2.9 -7.4C-3.5 -7.4 -4.6 -7.1 -5 -7.1C-5.4 -7.1 -5.3 -7.2 -5.3 -7.3C-5.4 -7.4 -5.5 -7.6 -5.1 -7.7C-4.6 -7.8 -3.3 -8 -2.6 -8ZM-6.4 -7.3C-5.8 -7.4 -5.8 -7.3 -5.6 -7.2C-5.5 -7.2 -5.6 -7 -5.7 -7C-5.7 -6.9 -5.5 -6.9 -6 -6.8C-6.4 -6.7 -7.9 -6.4 -8.4 -6.3C-8.9 -6.2 -9 -6.3 -9.2 -6.3C-9.4 -6.4 -9.4 -6.5 -9.4 -6.6C-9.4 -6.7 -9.7 -6.7 -9.2 -6.9C-8.7 -7 -7 -7.3 -6.4 -7.3Z", "lines": "", "shade": "M6.3 -3C6.5 -3.1 6.6 -3.2 6.7 -3.1C6.9 -3 7.1 -3.2 7.1 -2.6C7.1 -1.9 6.9 0.3 6.8 1C6.6 1.6 6.7 1.2 6.3 1.3C6 1.4 5.2 1.6 4.9 1.6C4.6 1.5 4.7 1.6 4.7 1C4.8 0.3 5.2 -1.5 5.3 -2.2C5.4 -2.8 5.4 -2.6 5.6 -2.8C5.7 -2.9 6.1 -3 6.3 -3ZM-17.1 0.6C-17 0.4 -16.3 0.7 -14.9 1.3C-13.6 1.9 -10.3 3.2 -8.8 4.3C-7.3 5.3 -6.1 7.2 -6.2 7.6C-6.2 8 -7.8 7.2 -8.9 6.6C-10 6.1 -11.8 5 -12.9 4.3C-14 3.5 -15 2.8 -15.7 2.2C-16.4 1.5 -17.2 0.7 -17.1 0.6ZM5.9 2.1C6.3 2.1 6.5 1.8 6.8 2.3C7 2.9 6.9 4.4 7.2 5.5C7.5 6.7 8.4 8.8 8.6 9.5C8.8 10.2 9.1 9.7 8.4 9.8C7.7 9.9 5.9 10.1 4.2 10.1C2.5 10 -0.5 9.8 -2 9.5C-3.4 9.1 -3.5 8.7 -4.3 7.9C-5.2 7.1 -6.8 5.4 -7.2 4.9C-7.6 4.3 -7.5 4.6 -6.9 4.6C-6.3 4.7 -4.8 5 -3.6 5.1C-2.4 5.2 -1 5.2 0.3 5.1C1.5 5.1 3.2 4.9 3.9 4.8C4.6 4.7 4.2 4.8 4.3 4.5C4.5 4.1 4.4 2.9 4.7 2.5C4.9 2.1 5.6 2.2 5.9 2.1ZM8.9 10.4C9.9 10.4 9.2 10.4 9.4 10.6C9.5 10.9 9.8 11.5 9.9 11.8C9.9 12.1 10.2 12.2 9.6 12.2C8.9 12.2 7 12 6 11.8C4.9 11.6 3.5 11.2 3 11C2.6 10.8 2.3 10.9 3.3 10.8C4.3 10.7 7.9 10.5 8.9 10.4Z", "seams": "M-13.2 -6.4C-13.1 -6.6 -12.9 -6.9 -12.6 -6.1C-12.2 -5.3 -11.7 -2.9 -11.2 -1.6C-10.6 -0.3 -10.5 1 -9.4 1.6C-8.3 2.3 -6.2 2.1 -4.7 2.2C-3.2 2.3 -1.7 2.3 -0.3 2.3C1.2 2.2 3.2 1.9 4 1.8C4.9 1.6 4.6 1.4 4.8 1.4C5 1.3 4.9 1.6 5.3 1.6C5.6 1.5 6.5 1.1 6.7 1.1C7 1 6.9 1.1 6.9 1.2C7 1.4 7 1.7 6.9 1.8C6.9 2 6.8 2.1 6.6 2.2C6.5 2.2 6.3 2.1 6.1 2.1C5.8 2.1 5.3 2.2 5.1 2.3C4.9 2.4 5.3 2.5 4.7 2.6C4.1 2.7 2.6 3 1.3 3C-0 3.1 -1.5 3.2 -3.1 3.2C-4.8 3.1 -8 2.5 -8.7 2.7C-9.4 2.9 -7.8 4.1 -7.5 4.4C-7.2 4.7 -7.1 4.5 -7 4.7C-6.9 4.8 -7.2 4.9 -7 5.2C-6.9 5.4 -6.7 5.7 -6 6.3C-5.3 7 -3.6 8.4 -3 9C-2.3 9.5 -2.7 9.3 -1.9 9.5C-1 9.7 0.7 9.9 2 10C3.2 10.1 4.7 10.1 5.7 10.1C6.6 10.1 7.2 10 7.7 9.9C8.2 9.8 8.4 9.5 8.6 9.5C8.8 9.5 8.9 9.6 9 9.7C9.1 9.9 9.4 10.1 9.2 10.2C9 10.4 8.4 10.6 7.7 10.7C7 10.8 5.7 10.7 5.2 10.8C4.7 10.9 4.8 11 4.7 11.1C4.6 11.2 4.9 11.5 4.6 11.6C4.3 11.6 4 11.5 2.8 11.2C1.7 10.9 -0.8 10.2 -2.1 9.8C-3.5 9.3 -4.5 8.8 -5.1 8.5C-5.7 8.1 -5.6 7.8 -5.9 7.7C-6.1 7.5 -6.5 7.7 -6.6 7.6C-6.6 7.5 -6.1 7.5 -6.4 6.9C-6.8 6.4 -8.1 5.1 -8.7 4.4C-9.3 3.6 -9.4 2.7 -10.1 2.3C-10.7 1.9 -11.6 2.1 -12.6 1.9C-13.6 1.6 -15.3 0.9 -16 0.8C-16.7 0.7 -16.5 1.2 -16.6 1.2C-16.7 1.3 -16.7 1.4 -16.9 1.2C-17.1 1 -17.5 0.3 -17.7 0.1C-17.9 -0.1 -17.9 0.1 -18.2 -0.1C-18.5 -0.3 -18.8 -0.5 -19.4 -1.3C-19.9 -2 -21.6 -4.4 -21.6 -4.6C-21.7 -4.9 -20.1 -3.2 -19.7 -2.8C-19.3 -2.3 -19.2 -2.3 -19.1 -2.1C-19 -1.9 -19.7 -1.9 -19 -1.6C-18.4 -1.2 -16.4 -0.3 -15 0.2C-13.7 0.7 -11.6 1.1 -10.8 1.3C-10.1 1.5 -10.6 1.6 -10.7 1.2C-10.9 0.7 -11.6 -0.4 -11.9 -1.2C-12.3 -2 -12.6 -3 -12.8 -3.6C-13 -4.3 -13.1 -4.4 -13.1 -4.9C-13.2 -5.4 -13.3 -6.2 -13.2 -6.4Z"},
      flipFR: {"pivot": [118, 118], "shape": "M-0.9 -8.9C-0.1 -8.9 1.3 -8.9 2.2 -8.7C3.1 -8.6 3.7 -8.3 4.4 -7.9C5.1 -7.5 5.8 -6.9 6.4 -6.3C7 -5.7 7.5 -5.1 7.9 -4.3C8.3 -3.6 8.6 -2.5 8.8 -1.8C9 -1.1 9 -0.6 9 -0C9 0.6 9 1 8.8 1.7C8.6 2.5 8.2 3.7 7.8 4.5C7.4 5.2 6.8 5.8 6.4 6.2C6 6.7 5.4 6.8 5.4 7.2C5.3 7.6 6.1 8.4 6.2 8.9C6.3 9.3 5.2 9.3 5.9 9.9C6.7 10.6 9.9 12 11 12.7C12.1 13.3 11.8 13.2 12.3 13.8C12.8 14.5 13.2 15.1 13.8 16.4C14.3 17.6 15.2 20 15.8 21.4C16.4 22.7 16.8 23.4 17.3 24.3C17.9 25.2 18.2 25.8 19 26.7C19.7 27.7 21.2 29.3 21.7 30C22.3 30.8 22.2 30.8 22.4 31.3C22.6 31.7 22.8 32.2 22.9 32.7C23 33.2 23.1 33.9 23 34.3C22.9 34.8 22.7 35.2 22.3 35.6C21.9 36 21.1 36.5 20.6 36.8C20 37.1 19.5 37.3 18.9 37.4C18.3 37.5 18.1 37.6 17.1 37.5C16 37.5 13.5 37.3 12.4 37.1C11.2 36.9 11.6 37.1 10.1 36.6C8.6 36 5 34.4 3.3 33.6C1.7 32.7 1.1 32.2 0 31.4C-1 30.6 -1.7 30.3 -3 28.9C-4.2 27.5 -6.6 24.3 -7.6 23C-8.5 21.7 -8.2 22.2 -8.6 21C-9.1 19.7 -9.9 17.3 -10.2 15.7C-10.5 14.1 -10.4 12.7 -10.3 11.6C-10.3 10.4 -9.5 9.7 -10.1 8.8C-10.7 7.9 -13.2 6.7 -13.9 6C-14.7 5.4 -14.7 5.1 -14.7 4.9C-14.7 4.6 -14.2 4.8 -14 4.7C-13.8 4.6 -13.9 5.1 -13.6 4.4C-13.3 3.6 -12.6 0.8 -12 0.2C-11.5 -0.5 -10.9 0.4 -10.6 0.3C-10.3 0.3 -10.3 0.2 -10.3 0.1C-10.3 -0.1 -10.8 -0.4 -10.6 -0.5C-10.5 -0.6 -9.7 -0.4 -9.4 -0.4C-9.2 -0.4 -9.2 -0.2 -9.1 -0.5C-9 -0.9 -8.9 -1.9 -8.7 -2.5C-8.5 -3.1 -8.4 -3.6 -8 -4.2C-7.6 -4.9 -7 -5.8 -6.4 -6.4C-5.8 -7 -5 -7.6 -4.3 -8C-3.7 -8.3 -3 -8.6 -2.4 -8.7C-1.8 -8.9 -1.6 -8.9 -0.9 -8.9Z", "outline": "M-15.9 4.1C-15.8 3.9 -15.8 3.9 -15.5 4.1C-15.1 4.2 -14.5 4.4 -13.7 4.9C-12.9 5.4 -11.2 6.9 -10.6 7.2C-10 7.5 -10.4 7.2 -10.2 6.8C-10 6.5 -9.6 5.3 -9.4 4.9C-9.3 4.6 -9.2 4.7 -9.1 4.7C-9 4.7 -8.9 4.6 -8.8 4.9C-8.7 5.1 -8.6 5.2 -8.7 6.3C-8.7 7.5 -9.2 10.2 -9.2 11.7C-9.3 13.2 -9.3 14.1 -9.1 15.4C-9 16.7 -8.5 18.4 -8.1 19.6C-7.8 20.8 -7.5 21.3 -6.8 22.4C-6.1 23.6 -5.1 25.2 -3.8 26.6C-2.5 28.1 -1 29.8 0.8 31.1C2.5 32.3 4.7 33.4 6.4 34.2C8.1 34.9 9.5 35.3 10.8 35.6C12.1 36 13.1 36.2 13.9 36.3C14.8 36.4 15 36.4 15.9 36.4C16.7 36.4 18.2 36.4 19.1 36.2C20 36 20.7 35.6 21.2 35.3C21.6 35 21.7 34.9 21.8 34.4C22 34 21.9 33.2 21.8 32.7C21.7 32.2 22.3 32.8 21.4 31.5C20.4 30.2 17.6 26.9 16.3 24.8C15 22.7 14.2 20.2 13.6 18.8C12.9 17.4 12.6 16.9 12.7 16.4C12.7 15.9 13.7 15.9 13.9 15.9C14.2 15.8 13.9 15.1 14.3 15.9C14.7 16.7 15.8 19.8 16.3 20.7C16.8 21.5 16.9 20.8 17.2 21C17.4 21.2 17.7 21.9 17.8 22.1C17.9 22.4 17.9 22.3 17.8 22.4C17.7 22.6 17.4 22.7 17.4 22.9C17.4 23.1 17.4 23.1 17.7 23.6C18 24.2 18.5 24.9 19.2 25.9C20 27 21.7 29 22.4 29.9C23 30.7 23 30.9 23.2 31.3C23.4 31.8 23.5 32.2 23.6 32.6C23.7 33 23.8 33.4 23.7 33.9C23.7 34.3 23.6 34.6 23.4 35C23.2 35.5 22.8 36 22.5 36.4C22.1 36.8 21.9 37 21.2 37.3C20.4 37.6 19.2 38 18.1 38.1C17 38.2 15.8 38.2 14.6 38.1C13.4 38 12.3 37.9 11 37.5C9.7 37.2 7.8 36.7 6.6 36.2C5.4 35.8 4.7 35.4 3.7 34.9C2.7 34.4 1.7 33.8 0.8 33.1C-0.2 32.4 -1.3 31.6 -2.3 30.8C-3.2 30 -4.3 28.9 -4.9 28.2C-5.6 27.5 -5.8 26.9 -6.2 26.6C-6.5 26.2 -6.7 26.4 -6.9 26.1C-7.2 25.9 -7.5 25.4 -7.7 25.1C-7.8 24.8 -7.4 25.1 -7.7 24.3C-8.1 23.5 -9.2 21.5 -9.7 20.4C-10.2 19.2 -10.5 18.3 -10.7 17.4C-10.9 16.4 -11.1 15.9 -11.1 14.5C-11.1 13.2 -10.6 10.3 -10.9 9.1C-11.2 8 -12 8.1 -12.8 7.6C-13.5 7 -14.6 6.3 -15.1 5.9C-15.6 5.6 -15.7 5.8 -15.9 5.6C-16 5.5 -16.1 5.3 -16.1 5C-16.1 4.8 -16 4.2 -15.9 4.1Z", "lines": "", "shade": "M-12 0.2C-10.9 0.1 -6.9 1.5 -5.6 1.9C-4.3 2.3 -4.8 2.5 -4.5 2.6C-4.3 2.7 -4.4 2.3 -4 2.4C-3.6 2.5 -3 2.7 -2.2 3C-1.4 3.4 -0.4 3.8 0.8 4.7C1.9 5.6 3.9 7.7 4.5 8.4C5.1 9 4.6 8.8 4.3 8.7C3.9 8.6 2.6 7.6 2.6 7.9C2.6 8.1 2.7 9.1 4.2 10.3C5.6 11.4 9.9 13.6 11.2 14.6C12.6 15.6 11.6 14.8 12.3 16.3C13 17.8 14.4 21.7 15.2 23.5C16.1 25.3 16.5 25.7 17.4 27C18.4 28.4 20.4 30.4 21.1 31.5C21.8 32.6 21.7 33.1 21.7 33.7C21.7 34.2 21.5 34.6 21 35C20.5 35.4 19.7 35.9 18.8 36.1C18 36.3 17 36.3 16 36.3C14.9 36.3 13.4 36.1 12.6 35.9C11.7 35.8 11.2 35.6 10.7 35.4C10.2 35.2 9.7 34.9 9.5 34.7C9.4 34.6 8.5 34.5 9.7 34.3C10.9 34.2 15.3 34 16.7 33.8C18 33.6 19.1 36 17.9 33.2C16.7 30.3 11.2 19.7 9.4 16.6C7.7 13.4 8.4 14.9 7.6 14.1C6.8 13.4 5.5 12.8 4.7 11.9C3.8 11 2.9 9.3 2.3 8.6C1.7 7.8 1.6 7.7 0.9 7.3C0.3 6.8 -0 6.4 -1.5 5.8C-2.9 5.2 -6.5 3.9 -7.6 3.7C-8.8 3.4 -8 4.2 -8.3 4.3C-8.6 4.4 -9.1 3.9 -9.4 4.3C-9.7 4.7 -10.1 6.5 -10.4 6.9C-10.7 7.3 -11.1 6.7 -11.2 6.5C-11.4 6.3 -11.4 6.1 -11.3 5.6C-11.2 5.1 -10.3 4.1 -10.5 3.5C-10.7 2.9 -12.3 2.6 -12.6 2C-12.9 1.5 -13.2 0.2 -12 0.2Z", "light": "M-8 4.3C-7.8 4.2 -7.6 3.4 -7.5 4.5C-7.5 5.6 -7.8 9.3 -7.8 10.9C-7.8 12.5 -7.7 12.9 -7.5 13.9C-7.3 15 -7.2 15.8 -6.6 17.4C-6.1 18.9 -4.8 21.6 -4 23C-3.3 24.5 -2.9 24.9 -2 26C-1 27 -0.2 28 1.6 29.4C3.4 30.8 7.6 33.4 8.9 34.3C10.1 35.2 9.8 35 9.1 34.8C8.3 34.6 5.6 33.6 4.2 32.9C2.7 32.2 1.5 31.3 0.3 30.3C-1 29.4 -2.1 28.4 -3.2 27.1C-4.3 25.8 -5.7 23.9 -6.5 22.4C-7.4 20.9 -8 19.6 -8.4 18.2C-8.8 16.9 -9.1 16.6 -9.1 14.4C-9.1 12.2 -8.8 6.8 -8.6 5.1C-8.4 3.5 -8.1 4.4 -8 4.3Z", "spots": "M-5.4 9.7C-5 9.6 -4.3 9.6 -3.8 9.7C-3.3 9.7 -2.9 9.8 -2.4 10.1C-1.8 10.4 -1 10.9 -0.5 11.3C-0.1 11.7 0.2 12 0.5 12.5C0.7 12.9 0.8 13.4 0.9 13.8C1 14.3 1 14.8 1 15.1C0.9 15.4 0.9 15.5 0.7 15.8C0.4 16.1 0.1 16.6 -0.7 17C-1.5 17.5 -3.6 18.2 -4.3 18.4C-5.1 18.5 -5.1 18.2 -5.3 18.1C-5.5 17.9 -5.6 17.9 -5.8 17.6C-6 17.4 -6.3 16.8 -6.4 16.4C-6.6 15.9 -6.8 15.6 -6.8 14.8C-6.9 14 -6.9 12.4 -6.8 11.7C-6.8 11 -6.6 10.7 -6.3 10.4C-6.1 10.1 -5.8 9.9 -5.4 9.7ZM3.1 16.7C3.3 16.7 3.3 16.5 3.6 16.8C3.9 17.1 4.6 17.9 4.8 18.3C4.9 18.7 4.7 19 4.6 19.2C4.4 19.5 4.1 19.8 3.8 19.9C3.4 19.9 2.8 19.6 2.5 19.5C2.2 19.3 2.2 19.3 2.1 18.9C2 18.5 1.9 17.6 1.9 17.3C2 16.9 2.1 16.9 2.3 16.8C2.5 16.7 2.9 16.7 3.1 16.7ZM-1.7 19.8C-1.3 19.8 -0.7 19.7 -0.3 19.8C0.1 19.9 0.4 20 0.8 20.3C1.3 20.6 2 21.4 2.3 21.8C2.5 22.2 2.2 22.4 2.3 22.7C2.5 23.1 2.9 23.7 3 24C3.1 24.3 2.9 24.1 2.9 24.6C2.9 25 3.3 26.1 3 26.6C2.8 27.2 1.9 27.6 1.5 27.8C1.1 28 0.9 28 0.6 27.9C0.2 27.8 -0.1 27.6 -0.5 27.2C-0.9 26.9 -1.3 26.4 -1.8 25.8C-2.3 25.1 -3.2 23.7 -3.6 23C-3.9 22.3 -4 21.9 -4 21.6C-4 21.2 -3.9 21.1 -3.7 20.9C-3.5 20.6 -3 20.2 -2.7 20C-2.3 19.8 -2.1 19.8 -1.7 19.8ZM5.8 21C6 20.9 6.4 21 6.7 21.2C7 21.4 7.5 21.7 7.7 22.1C7.9 22.5 8 23.1 8 23.5C7.9 23.9 7.6 24.1 7.4 24.3C7.1 24.5 6.7 24.5 6.4 24.5C6.2 24.5 6.2 24.6 5.9 24.4C5.7 24.2 5.2 23.7 5 23.2C4.8 22.8 4.9 22 4.9 21.6C4.9 21.3 5 21.4 5.1 21.3C5.3 21.1 5.5 21 5.8 21ZM11.2 25.6C11.4 25.5 12 25.6 12.3 25.7C12.6 25.8 12.7 26.1 12.8 26.3C12.9 26.6 13 27 12.9 27.3C12.9 27.6 12.7 27.8 12.5 27.9C12.3 28 12.1 28.1 11.8 27.9C11.5 27.8 11 27.4 10.9 27.1C10.7 26.8 10.7 26.3 10.7 26C10.8 25.8 10.9 25.6 11.2 25.6ZM4.9 27.7C5.3 27.5 5.8 27.6 6.2 27.7C6.7 27.9 7.2 28.5 7.5 28.9C7.8 29.2 7.9 29.7 8 29.9C8.1 30.2 7.9 30.4 7.8 30.6C7.7 30.8 7.6 31 7.4 31.1C7.1 31.2 6.8 31.4 6.3 31.3C5.8 31.2 5 30.8 4.6 30.5C4.2 30.3 4 30.1 3.9 29.9C3.7 29.6 3.7 29.4 3.6 29.2C3.6 29 3.5 28.9 3.7 28.7C3.9 28.4 4.4 27.9 4.9 27.7Z"},
      shell: {"pivot": [100, 130], "shape": "M14.8 -48.9C18.2 -50.2 20.8 -47 22 -46.5C23.2 -46.1 22.1 -46.3 22.1 -46.1C22.1 -45.9 21.8 -45.5 21.9 -45.1C22 -44.8 22.1 -44.4 22.7 -44.1C23.3 -43.8 24.5 -43.8 25.5 -43.5C26.5 -43.2 27.2 -43.1 28.7 -42.4C30.2 -41.8 32.7 -40.6 34.4 -39.6C36.1 -38.5 37.6 -37.2 38.9 -36.1C40.2 -35 41.1 -33.9 42.1 -32.7C43.1 -31.6 44.1 -30.3 44.9 -29C45.8 -27.7 46.6 -26.3 47.4 -24.9C48.1 -23.5 48.8 -22.3 49.5 -20.5C50.2 -18.8 51.1 -15.9 51.6 -14.3C52.1 -12.7 52 -11.8 52.5 -11C52.9 -10.1 54.1 -9.9 54.4 -9.4C54.7 -8.9 54.5 -8.4 54.3 -8.2C54.1 -8 53.6 -8.3 53.4 -8.3C53.2 -8.3 53.2 -8.3 53.2 -8.1C53.1 -7.9 52.8 -7.7 53.3 -7.1C53.8 -6.6 55.4 -5.5 56 -4.8C56.5 -4.2 56.6 -3.7 56.7 -3.2C56.9 -2.8 56.9 -2.5 56.8 -2.2C56.7 -1.8 56.5 -1.4 56.2 -1C55.9 -0.6 55.5 -0.1 54.9 0.4C54.2 0.8 52.8 1.4 52.3 1.7C51.9 2 52.2 1.9 52.1 2C52.1 2.2 52.3 2.5 52.3 2.7C52.3 2.9 52.1 3.1 52 3.2C51.8 3.3 51.7 3.4 51.4 3.3C51 3.2 50.5 2.8 49.9 2.8C49.3 2.7 48.4 2.9 47.9 3C47.5 3.1 47.5 3 47.1 3.3C46.6 3.6 45.6 4.7 45.2 5C44.8 5.3 44.8 5.2 44.6 5.2C44.4 5.2 44.2 5.1 43.9 4.9C43.7 4.7 44.1 4.1 43.1 3.9C42 3.6 39.5 3.9 37.7 3.6C35.9 3.4 33.1 2.4 32 2.3C30.9 2.2 31.4 2.8 31.2 2.9C30.9 3 31.3 3.3 30.5 2.9C29.6 2.4 26.8 0.7 25.9 0.1C25 -0.5 25.4 -0.3 25 -0.7C24.6 -1.1 23.8 -1.7 23.4 -2.3C23 -2.8 23.5 -3 22.6 -3.9C21.7 -4.9 19.6 -7 18.3 -7.9C17 -8.9 16.2 -9.1 14.7 -9.7C13.3 -10.2 10.7 -10.7 9.4 -11.2C8 -11.8 7.3 -12.3 6.5 -12.9C5.8 -13.5 5.4 -13.9 4.8 -14.8C4.3 -15.6 3.6 -17.3 3.2 -17.9C2.8 -18.5 2.7 -18.4 2.5 -18.6C2.4 -18.8 2.4 -18.8 2.4 -19.1C2.5 -19.3 2.8 -19.8 2.8 -20C2.8 -20.3 2.4 -20.5 2.4 -20.7C2.3 -20.9 2.3 -21.1 2.4 -21.2C2.4 -21.4 2 -21.2 2.7 -21.6C3.3 -22 5.1 -22.8 6.3 -23.5C7.6 -24.2 9.1 -25.1 10.1 -25.8C11 -26.5 11.6 -27.1 12 -27.5C12.3 -27.8 12.1 -27.7 12.1 -27.8C12.1 -27.8 12.6 -28.1 11.9 -28C11.2 -27.8 8.9 -27.2 7.7 -26.8C6.5 -26.4 5.7 -26 4.9 -25.5C4.1 -25 4 -25 2.9 -23.9C1.8 -22.9 -0.7 -20 -1.7 -19C-2.6 -18 -2.6 -18.2 -2.8 -18C-3.1 -17.9 -2.9 -17.1 -3.3 -18.1C-3.6 -19.1 -5.9 -20.7 -5.1 -24.1C-4.2 -27.6 -1.5 -34.8 1.9 -38.9C5.2 -43.1 11.5 -47.7 14.8 -48.9Z", "outline": "M24.3 -43.8C24.5 -43.9 24.7 -43.8 25.1 -43.6C25.5 -43.5 26 -43.1 26.5 -43C26.9 -42.8 27.1 -43.1 27.9 -42.8C28.8 -42.5 30.7 -41.7 31.7 -41.2C32.8 -40.7 33.5 -40.2 34.4 -39.7C35.2 -39.2 36.2 -38.4 36.9 -37.9C37.6 -37.3 37.8 -37.3 38.7 -36.4C39.5 -35.6 41.3 -33.8 42.2 -32.8C43 -31.9 43.4 -31.3 43.7 -30.9C44 -30.4 43.7 -30.4 43.9 -30.1C44.2 -29.8 44.8 -29.4 45.1 -29C45.3 -28.6 45.4 -28.3 45.6 -27.9C45.9 -27.4 46.5 -26.8 46.7 -26.4C46.9 -26 46.8 -25.9 47 -25.5C47.2 -25.1 47.8 -24.4 48.1 -23.8C48.3 -23.3 48.4 -22.7 48.6 -22.3C48.7 -21.9 48.9 -22.1 49.1 -21.6C49.3 -21.1 49.6 -20.6 50 -19.4C50.5 -18.1 51.3 -15.7 51.7 -14.3C52.2 -12.8 52.3 -11.5 52.6 -10.8C53 -10 53.4 -10.1 53.8 -9.8C54.2 -9.6 54.8 -9.4 55.2 -9.2C55.5 -9 55.7 -8.7 55.8 -8.5C55.9 -8.3 55.8 -8 55.7 -7.8C55.6 -7.7 55.5 -7.6 55.4 -7.6C55.2 -7.5 55.1 -7.5 54.8 -7.6C54.5 -7.7 53.8 -8.2 53.5 -8.2C53.3 -8.3 53.2 -8.2 53.2 -8C53.2 -7.9 53.2 -7.5 53.3 -7.2C53.4 -7 53.3 -7.1 53.7 -6.7C54.1 -6.3 55.4 -5.5 55.9 -5C56.4 -4.5 56.5 -4.1 56.7 -3.7C56.9 -3.3 56.9 -3 56.9 -2.6C56.8 -2.1 56.6 -1.5 56.4 -1.1C56.1 -0.6 55.7 -0.2 55.3 0.2C54.9 0.5 54.6 0.7 54.1 1C53.6 1.3 52.4 1.7 52.2 1.9C51.9 2.1 52.2 2.2 52.4 2.2C52.5 2.3 52.6 2.5 53.2 2.3C53.8 2.2 55.5 1.5 55.9 1.4C56.3 1.2 56 1.5 55.7 1.7C55.3 1.9 54.3 2.3 53.9 2.6C53.5 3 53.4 3.8 53.1 4C52.8 4.2 52.6 4.1 52.1 3.9C51.5 3.7 50.8 3 50.1 2.9C49.4 2.8 48.5 3 47.9 3.1C47.4 3.2 47.5 3 47 3.4C46.6 3.8 45.8 4.7 45.2 5.2C44.6 5.7 43.9 6.1 43.6 6.2C43.2 6.3 43.1 6.1 43 5.9C42.8 5.8 42.6 5.4 42.5 5.3C42.5 5.1 42.4 5.1 42.6 4.9C42.7 4.8 43.3 4.3 43.4 4.2C43.5 4 44.1 4 43.2 4C42.2 3.9 39.1 3.8 37.7 3.7C36.3 3.6 35.9 3.5 35 3.2C34 3 32.5 2.5 31.9 2.3C31.4 2.2 31.7 2.3 31.7 2.5C31.8 2.7 32.1 3.3 32.2 3.5C32.2 3.7 32.3 3.8 32.1 3.9C32 4 31.6 4.2 31.3 4.3C31.1 4.4 30.9 4.5 30.7 4.3C30.4 4.1 30.2 3.5 29.9 3C29.5 2.6 29.1 2 28.5 1.6C28 1.2 27 0.9 26.7 0.7C26.3 0.5 26.7 0.5 26.2 0.3C25.8 0.1 24.9 -0.2 24.2 -0.6C23.6 -0.9 22.7 -1.6 22.3 -1.9C21.9 -2.3 21.8 -2.4 21.7 -2.6C21.7 -2.7 21.7 -2.8 21.8 -2.9C21.8 -2.9 21.9 -3 22.1 -3.1C22.3 -3.1 22.8 -2.9 22.9 -2.9C23.1 -3 23.3 -2.9 22.9 -3.3C22.6 -3.8 21.6 -5 20.9 -5.7C20.1 -6.4 19.6 -6.9 18.6 -7.5C17.7 -8.2 16.5 -8.9 15.3 -9.4C14 -9.9 12.3 -10.1 11 -10.6C9.8 -11 8.6 -11.4 7.7 -12C6.8 -12.5 6.1 -13.1 5.5 -13.8C4.9 -14.5 4.4 -15.3 3.9 -16C3.5 -16.7 3.2 -17.7 3 -18C2.8 -18.4 2.8 -18.2 2.6 -18.1C2.5 -18 2.2 -17.7 2.1 -17.6C1.9 -17.6 1.5 -17.3 1.7 -17.8C1.8 -18.3 2.3 -19.6 2.9 -20.4C3.5 -21.3 4.6 -22.2 5.3 -22.8C6 -23.4 6.2 -23.6 7.2 -24C8.2 -24.4 10.6 -25.1 11.2 -25.2C11.9 -25.4 11.5 -25.2 11.3 -24.9C11.1 -24.7 10.1 -24 9.9 -23.7C9.7 -23.3 10.2 -23 10.2 -22.8C10.2 -22.6 10.1 -22.5 10 -22.4C9.8 -22.3 9.4 -22 9.1 -22C8.8 -22 8.5 -22.4 8.3 -22.5C8.1 -22.6 8.4 -22.7 7.9 -22.5C7.4 -22.3 6.1 -21.5 5.5 -21.1C5 -20.7 4.9 -20.5 4.7 -20.3C4.5 -20 4.6 -20 4.6 -19.7C4.6 -19.5 4.4 -19.5 4.7 -18.8C4.9 -18.1 5.6 -16.5 6.1 -15.7C6.5 -14.9 7 -14.5 7.5 -14.1C8 -13.6 7.6 -13.6 9 -13C10.4 -12.5 14.3 -11.4 16 -10.8C17.7 -10.1 18.1 -9.7 19 -9.1C20 -8.5 20.9 -7.8 21.9 -6.9C22.8 -6.1 23.8 -4.9 24.6 -4.2C25.4 -3.5 25.7 -3.3 26.6 -2.7C27.5 -2 29.1 -1 30.2 -0.4C31.2 0.2 32.1 0.4 33 0.8C34 1.1 34.7 1.4 35.8 1.6C37 1.9 38.9 2.1 39.9 2.3C40.9 2.4 41 2.3 41.8 2.3C42.6 2.2 43.8 2.2 44.9 2.1C46 1.9 47.2 1.8 48.5 1.4C49.8 1 51.8 0.3 52.7 -0.1C53.6 -0.5 53.7 -0.7 54 -0.9C54.4 -1.1 54.6 -1.3 54.8 -1.6C55 -1.9 55.1 -2.4 55.2 -2.8C55.2 -3.1 55.1 -3.2 55 -3.4C54.9 -3.7 54.8 -3.9 54.4 -4.2C54 -4.5 53.3 -5.1 52.8 -5.2C52.4 -5.3 52 -4.8 51.7 -4.9C51.3 -5 51.1 -5.6 50.9 -5.8C50.8 -6 50.9 -6 51 -6.1C51.1 -6.2 51.4 -6.3 51.6 -6.4C51.7 -6.5 51.8 -6.3 51.7 -6.8C51.7 -7.3 51.8 -7.8 51.4 -9.4C51 -11 50 -14.3 49.2 -16.5C48.5 -18.7 47.6 -20.8 46.9 -22.4C46.1 -24.1 45.4 -25.3 44.7 -26.5C44 -27.7 43 -28.9 42.5 -29.5C42.1 -30.1 42.4 -30 42.3 -30.2C42.2 -30.4 41.9 -30.4 41.7 -30.6C41.5 -30.8 41.6 -31 41.1 -31.6C40.6 -32.1 40.4 -32.7 39 -33.9C37.5 -35.1 34 -37.8 32.4 -38.9C30.7 -40 30.5 -40 29.3 -40.5C28.1 -41 25.9 -41.7 25 -42C24.1 -42.2 24.3 -41.9 24.1 -42.1C24 -42.3 23.9 -42.8 24 -43.1C24 -43.4 24.1 -43.7 24.3 -43.8Z", "lines": "M10.1 -22.6C10.3 -22.6 10.1 -22.8 10.5 -22.4C10.8 -22 11.6 -20.9 12.2 -20.2C12.7 -19.6 12.5 -19.2 13.7 -18.7C14.8 -18.1 17.7 -17.5 19.1 -16.9C20.6 -16.3 21.2 -15.8 22.3 -15.2C23.3 -14.5 24.5 -13.7 25.3 -13.1C26.1 -12.4 26.2 -12 26.9 -11.3C27.5 -10.7 28.1 -10.2 29.3 -9.4C30.4 -8.6 32.4 -7.4 33.6 -6.8C34.8 -6.2 35.4 -6 36.7 -5.7C38 -5.3 39.7 -5 41.2 -4.9C42.7 -4.7 44.6 -4.7 45.5 -4.8C46.4 -4.8 46.2 -5 46.6 -5C47 -5.1 47.2 -4.9 47.9 -5.1C48.6 -5.2 50.2 -5.9 50.8 -5.9C51.4 -5.9 51.3 -5.4 51.5 -5.2C51.6 -5.1 51.7 -5.1 51.5 -4.9C51.3 -4.7 50.6 -4.4 50.1 -4.2C49.6 -4 49.4 -3.8 48.2 -3.7C47 -3.6 44.5 -3.4 42.9 -3.4C41.2 -3.4 40 -3.4 38.4 -3.8C36.8 -4.1 34.5 -5 33.1 -5.6C31.7 -6.1 31.1 -6.5 30.2 -7C29.2 -7.6 28.1 -8.4 27.5 -8.9C26.9 -9.4 26.8 -9.5 26.6 -9.8C26.3 -10.1 26.2 -10.4 26 -10.6C25.7 -10.9 25.3 -11 25.1 -11.2C24.9 -11.3 25.4 -11 24.8 -11.5C24.2 -12.1 22.3 -13.6 21.4 -14.3C20.5 -14.9 19.9 -15.2 19.4 -15.4C19 -15.6 19 -15.4 18.8 -15.5C18.7 -15.6 19.4 -15.6 18.5 -15.9C17.5 -16.2 14.5 -16.7 13.2 -17.4C11.9 -18 11.5 -19 10.8 -19.7C10.1 -20.5 9.4 -21.5 9.2 -21.9C8.9 -22.3 9 -22 9.2 -22.1C9.3 -22.2 9.8 -22.5 10.1 -22.6Z", "dark": "M20.2 -33.2C21.6 -34.5 20.8 -33.2 21 -33.1C21.2 -33 21.5 -33 21.5 -32.6C21.5 -32.2 21.3 -31.7 20.9 -30.8C20.4 -29.9 19.6 -28.3 18.8 -27.1C18 -25.9 15.1 -25.2 16 -23.7C16.8 -22.1 22.6 -18.7 24 -17.5C25.3 -16.3 24.2 -16.6 24.1 -16.2C23.9 -15.9 23.6 -15.3 22.9 -15.3C22.3 -15.4 21.4 -16.3 20.2 -16.8C19 -17.3 16.9 -18.1 15.8 -18.4C14.8 -18.7 14.9 -17.9 14 -18.7C13 -19.5 10.7 -22.4 10.1 -23.3C9.5 -24.1 10 -23.6 10.4 -24C10.9 -24.4 11.1 -24.2 12.7 -25.7C14.3 -27.3 18.9 -32 20.2 -33.2ZM7.7 -22.1C8.3 -22.4 8.1 -22.3 8.5 -21.9C8.9 -21.6 9.7 -20.6 9.8 -20.1C10 -19.7 9.9 -19.7 9.6 -19.5C9.3 -19.2 8.2 -18.7 7.9 -18.5C7.6 -18.2 7.5 -18.4 7.6 -18C7.8 -17.6 8.3 -16.6 8.8 -16C9.3 -15.5 10.3 -15.1 10.5 -14.7C10.7 -14.2 10.6 -13.6 10.2 -13.5C9.7 -13.5 8.4 -13.9 7.6 -14.4C6.9 -14.9 6.2 -15.8 5.7 -16.5C5.2 -17.2 5 -18 4.8 -18.7C4.7 -19.3 4.4 -19.7 4.9 -20.3C5.4 -20.8 7.1 -21.8 7.7 -22.1ZM27 -15.3C28 -15 31.1 -13.1 32.4 -12.4C33.8 -11.7 34 -11.6 35.2 -11.3C36.3 -11 37.9 -10.6 39.5 -10.4C41 -10.3 43.7 -10.5 44.6 -10.3C45.6 -10.2 45 -10.2 45.2 -9.4C45.4 -8.6 45.9 -6.2 45.8 -5.5C45.8 -4.7 46 -5 44.9 -5C43.9 -4.9 40.8 -5.1 39.6 -5.3C38.3 -5.4 38.2 -5.8 37.7 -5.9C37.2 -6 37.5 -5.6 36.6 -5.9C35.7 -6.2 33.5 -7.1 32.2 -7.7C30.9 -8.4 29.8 -9.2 28.8 -10C27.8 -10.8 26.5 -11.8 26.1 -12.4C25.6 -13.1 26.1 -13.4 26.2 -13.9C26.4 -14.4 26 -15.5 27 -15.3ZM12.1 -14.1C12.9 -14 14.7 -13.3 15.9 -12.8C17.2 -12.3 18.1 -12.1 19.6 -11.1C21.1 -10 24 -7.8 25 -6.8C26 -5.8 25.6 -5.5 25.6 -5.2C25.6 -4.9 25.3 -4.8 25 -4.9C24.7 -4.9 24.1 -5.2 23.8 -5.4C23.6 -5.6 23.6 -6 23.3 -6.2C23.1 -6.3 23.5 -5.8 22.5 -6.5C21.5 -7.2 18.7 -9.8 17.4 -10.6C16 -11.4 15.1 -11.2 14.5 -11.4C13.8 -11.7 14.2 -11.9 13.7 -12.1C13.2 -12.2 11.9 -12.1 11.4 -12.3C11 -12.5 11.1 -12.9 11.2 -13.2C11.3 -13.5 11.3 -14.1 12.1 -14.1ZM49.6 -12.1C50.1 -12.3 49.9 -12.2 50.1 -12.2C50.2 -12.1 50.3 -12.6 50.5 -11.7C50.7 -10.9 51.4 -7.8 51.4 -6.9C51.4 -5.9 51.1 -6.3 50.5 -6C49.9 -5.8 48.3 -5.4 47.8 -5.4C47.2 -5.4 47.3 -5.3 47.1 -6.2C46.8 -7 46.3 -9.7 46.3 -10.5C46.2 -11.3 46.2 -10.7 46.8 -11C47.3 -11.3 49 -11.9 49.6 -12.1ZM27.3 -4.6C28.4 -4.3 31.1 -2.6 32.8 -2C34.5 -1.3 36.6 -1 37.4 -0.7C38.3 -0.4 37.9 -0.4 37.9 -0.1C38 0.2 37.8 0.7 37.7 1C37.6 1.2 37.5 1.4 37.3 1.4C37.1 1.5 37.3 1.7 36.7 1.5C36.2 1.3 34.8 0.6 34 0.4C33.2 0.2 32.9 0.5 32 0.3C31.2 -0 29.7 -0.8 29 -1.2C28.4 -1.5 28.3 -1.6 28.1 -1.9C27.9 -2.1 28 -2.6 27.7 -2.7C27.5 -2.9 26.9 -2.7 26.7 -2.8C26.4 -2.8 26.3 -3 26.2 -3.1C26.2 -3.3 26.2 -3.4 26.3 -3.6C26.5 -3.9 26.2 -4.9 27.3 -4.6ZM52.7 -2.8C53.3 -2.9 54.1 -2.6 54.5 -2.6C54.8 -2.5 54.8 -2.4 54.8 -2.3C54.9 -2.1 55 -2.1 54.8 -1.8C54.5 -1.5 53.6 -0.7 53 -0.4C52.5 -0.1 51.9 0.1 51.6 0.2C51.2 0.2 51.2 0.2 51 0.1C50.8 -0 50.7 -0.2 50.6 -0.5C50.5 -0.8 50.3 -1.2 50.6 -1.6C51 -2 52 -2.6 52.7 -2.8ZM48.6 -1.4C49.2 -1.5 49.2 -1.4 49.4 -1.2C49.6 -1 49.8 -0.5 49.8 -0.2C49.7 0 49.6 0.2 49.3 0.4C49 0.6 49.2 0.7 47.9 1C46.7 1.3 43.1 1.8 41.8 1.9C40.5 2.1 40.5 2 40 1.8C39.5 1.5 38.9 0.8 38.7 0.5C38.6 0.2 38.8 0 39 -0.1C39.1 -0.3 38.3 -0.4 39.5 -0.4C40.6 -0.5 44.1 -0.3 45.6 -0.4C47.1 -0.6 48 -1.3 48.6 -1.4Z", "light": "M22.2 -42.3C22.3 -42.4 22.5 -42.4 22.7 -42.3C22.8 -42.3 22.8 -42.5 23.3 -41.9C23.7 -41.4 25.5 -39.3 25.4 -39C25.3 -38.7 23.1 -39.5 22.5 -40C21.9 -40.4 22 -41.5 22 -41.9C21.9 -42.3 22 -42.2 22.2 -42.3ZM25.4 -41.6C26.3 -41.3 29.6 -40.1 30.9 -39.6C32.1 -39 32.5 -38.5 32.7 -38.3C32.9 -38.1 33.1 -38 32.1 -38.2C31.2 -38.3 28.2 -38.6 27.1 -39.1C25.9 -39.6 25.6 -40.8 25.3 -41.2C25.1 -41.6 24.4 -41.9 25.4 -41.6ZM29.4 -37.4C30.1 -37.4 32.4 -37 33.6 -36.7C34.8 -36.3 35.9 -36.1 36.8 -35.6C37.8 -35 38.3 -34.4 39.3 -33.3C40.3 -32.2 42.2 -29.9 42.8 -29.1C43.4 -28.3 43 -28.8 43 -28.5C42.9 -28.3 42.7 -27.7 42.5 -27.5C42.3 -27.4 42.6 -26.8 41.9 -27.4C41.2 -28 39.5 -30.1 38.4 -31.2C37.4 -32.2 36.9 -32.7 35.4 -33.7C34 -34.7 30.6 -36.4 29.6 -37C28.6 -37.7 28.8 -37.5 29.4 -37.4ZM43.8 -27.3C44.1 -27.3 44.5 -26.7 44.9 -25.9C45.4 -25.1 46.1 -23.8 46.6 -22.7C47.1 -21.5 47.9 -19.9 48.2 -19C48.5 -18.1 49.4 -16.2 48.5 -17.3C47.7 -18.5 43.9 -24.2 43.1 -25.9C42.4 -27.6 43.5 -27.3 43.8 -27.3ZM13.7 -16.9C14.4 -16.8 16.3 -16.4 17.5 -15.9C18.7 -15.5 19.4 -15.3 20.9 -14.3C22.4 -13.3 25.2 -10.9 26.2 -10C27.2 -9.1 26.9 -9.3 27.1 -9C27.2 -8.7 27.2 -8.3 27.2 -8.1C27.2 -8 27.6 -7.5 26.9 -8.1C26.1 -8.7 24 -10.6 22.9 -11.5C21.9 -12.4 21.4 -12.7 20.3 -13.3C19.3 -13.9 17.8 -14.6 16.6 -15.1C15.4 -15.5 13.9 -15.8 13.4 -16C12.8 -16.3 13.2 -16.3 13.2 -16.4C13.3 -16.6 13 -17 13.7 -16.9Z", "seams": "M23.3 -42.2C23.6 -42.2 24.4 -42.4 24.9 -41.9C25.4 -41.5 26.2 -39.9 26.6 -39.5C26.9 -39 25.8 -39.4 27.1 -39.1C28.3 -38.8 32.6 -38.1 33.9 -37.8C35.1 -37.5 34.3 -37.4 34.5 -37.3C34.7 -37.2 34.9 -37.2 35.2 -37C35.4 -36.8 36 -36.3 35.9 -36.2C35.9 -36.1 35.3 -36.2 34.8 -36.3C34.2 -36.4 33.7 -36.7 32.5 -37C31.3 -37.2 28.4 -37.8 27.4 -38C26.5 -38.1 26.9 -38 26.7 -37.9C26.5 -37.9 26.7 -38.1 26.3 -37.4C25.8 -36.8 24.5 -34.7 24.1 -34C23.7 -33.3 23 -34.5 23.9 -33.3C24.8 -32.1 27.6 -27.8 29.5 -26.6C31.4 -25.4 33.6 -26.4 35.4 -26.1C37.3 -25.9 39.7 -25.1 40.7 -25C41.7 -24.9 41 -24.8 41.4 -25.4C41.8 -26 42.7 -28 43 -28.5C43.3 -29.1 43.2 -28.6 43.3 -28.6C43.4 -28.5 43.6 -28.2 43.7 -28C43.8 -27.9 44 -28.2 43.8 -27.7C43.6 -27.1 42.5 -25.2 42.3 -24.6C42 -24 41.9 -24.9 42.1 -23.9C42.4 -23 43.4 -20.6 44 -19.1C44.5 -17.5 44.8 -16.4 45.2 -14.7C45.7 -13 46.2 -10.4 46.5 -8.8C46.8 -7.2 47.1 -5.7 47.1 -5.1C47 -4.5 46.5 -4.3 46.2 -5.1C45.9 -5.9 45.5 -8.9 45.2 -10C45 -11.1 45.1 -9.9 44.6 -11.5C44.2 -13.2 43 -17.8 42.5 -19.6C41.9 -21.5 41.6 -22.3 41.3 -22.9C41.1 -23.6 41.1 -23.4 41 -23.6C40.8 -23.7 41.5 -23.6 40.5 -23.9C39.5 -24.1 36.6 -24.7 35.1 -25C33.6 -25.2 32.5 -25.3 31.5 -25.4C30.6 -25.4 30.2 -26.3 29.6 -25.3C29 -24.3 28.6 -21.2 27.9 -19.2C27.3 -17.1 26.2 -14.1 25.8 -13C25.4 -12 25.7 -12.8 25.6 -12.9C25.5 -12.9 24.5 -11.2 25 -13.3C25.5 -15.4 28.1 -23.2 28.4 -25.7C28.6 -28.2 27.3 -27.4 26.4 -28.5C25.5 -29.7 23.8 -31.7 23.1 -32.4C22.4 -33.2 22.8 -32.8 22.4 -32.9C21.9 -33.1 20.5 -33.3 20.2 -33.5C19.9 -33.7 20.3 -34 20.4 -34.1C20.5 -34.2 20.3 -34.3 20.7 -34.3C21.1 -34.3 22 -33.4 22.9 -34.2C23.7 -34.9 25.2 -37.8 25.7 -38.6C26.2 -39.4 26 -38.5 25.6 -39.1C25.2 -39.6 23.7 -41.3 23.3 -41.8C22.9 -42.3 23.2 -42 23.2 -42.1C23.2 -42.2 23 -42.2 23.3 -42.2ZM13 -17.3C13.3 -17.5 13.3 -17.3 13.4 -17.2C13.5 -17.1 13.7 -17.2 13.5 -16.9C13.3 -16.6 12.6 -16.1 12.2 -15.4C11.8 -14.8 11.2 -13.5 11 -13.1C10.8 -12.7 10.8 -12.9 10.7 -12.9C10.7 -12.9 10.6 -12.9 10.6 -13.2C10.6 -13.5 10.8 -14.3 10.9 -14.8C11.1 -15.2 11.2 -15.4 11.6 -15.8C11.9 -16.3 12.7 -17.1 13 -17.3ZM27.2 -9C27.3 -9.1 27.9 -8.9 28 -8.5C28.2 -8.1 28.2 -7.3 28 -6.7C27.9 -6.1 27.6 -5.4 27.2 -4.9C26.9 -4.3 26 -3.6 25.7 -3.4C25.4 -3.2 25.4 -3.6 25.5 -3.7C25.5 -3.9 25.7 -3.9 26 -4.4C26.3 -4.9 26.9 -6.1 27.1 -6.7C27.3 -7.2 27.3 -7.5 27.3 -7.9C27.3 -8.3 27.1 -8.9 27.2 -9ZM48.9 -3.8C49 -3.9 49.1 -3.9 49.2 -3.8C49.2 -3.8 49 -3.7 49.2 -3.4C49.4 -3.1 50 -2.7 50.2 -2C50.4 -1.3 50.6 0.2 50.6 0.7C50.6 1.1 50.2 1 50.1 0.7C50 0.3 50 -0.7 49.7 -1.4C49.4 -2 48.7 -2.9 48.4 -3.2C48.2 -3.6 48.3 -3.5 48.3 -3.6C48.4 -3.7 48.7 -3.8 48.9 -3.8ZM37.8 -3.4C37.9 -3.4 38.1 -3.6 38.3 -3.2C38.5 -2.9 38.7 -1.6 38.8 -1.2C38.9 -0.7 38.9 -1 38.8 -0.5C38.7 -0.1 38.3 1.3 38.2 1.5C38 1.8 37.9 1.5 37.9 1.2C37.9 0.8 38.2 0.2 38.2 -0.5C38.2 -1.2 37.7 -2.8 37.7 -3.2C37.6 -3.7 37.7 -3.4 37.8 -3.4Z"},
      head: {"pivot": [92, 106], "shape": "M-6.5 -59.3C-4.2 -59.4 -2.3 -59.3 -0.1 -59C2.1 -58.7 4.8 -58 6.5 -57.5C8.2 -57.1 9 -56.7 10.1 -56.2C11.3 -55.7 11.9 -55.5 13.4 -54.7C14.8 -53.8 17.4 -52.1 18.7 -51.1C20.1 -50 20.6 -49.4 21.5 -48.5C22.3 -47.6 23.1 -46.8 24 -45.6C24.8 -44.5 25.8 -42.9 26.6 -41.4C27.4 -39.8 28 -38.3 28.6 -36.3C29.3 -34.2 30 -30.7 30.3 -29C30.6 -27.4 30.5 -27.6 30.5 -26.2C30.5 -24.8 30.3 -21.6 30.3 -20.6C30.4 -19.5 30.7 -20.1 30.8 -19.8C30.9 -19.5 30.9 -19.1 30.8 -18.8C30.6 -18.5 30 -18.7 29.8 -18.1C29.6 -17.5 29.8 -16.3 29.6 -15.3C29.5 -14.2 29.2 -12.7 28.9 -11.8C28.6 -10.8 28.4 -10.4 28 -9.7C27.6 -9 27.5 -8.7 26.6 -7.7C25.6 -6.6 23.5 -4.5 22.3 -3.6C21.1 -2.8 19.9 -2.7 19.4 -2.6C19 -2.6 19.6 -3.2 19.5 -3.4C19.4 -3.5 19.5 -3.6 18.8 -3.5C18.2 -3.3 16.7 -2.9 15.7 -2.5C14.7 -2.2 13.7 -1.7 12.9 -1.2C12.1 -0.8 11.7 -0.4 11 0.2C10.3 0.9 9.1 2.2 8.8 2.7C8.4 3.2 8.7 3 8.9 3.1C9 3.1 9.6 2.9 9.6 3C9.6 3.1 9.4 3.6 9.1 3.8C8.7 4 8.2 3.8 7.6 4.2C7 4.5 6.4 5.4 5.7 5.9C5 6.5 4.2 7.1 3.3 7.5C2.4 7.9 1 8.2 0.2 8.4C-0.6 8.5 -0.9 8.5 -1.6 8.4C-2.3 8.3 -2.7 8.4 -4.1 7.9C-5.5 7.4 -8.4 5.9 -9.8 5.5C-11.1 5.1 -10 5.8 -12.2 5.5C-14.4 5.1 -20.2 4.1 -23.1 3.3C-25.9 2.4 -27.2 1.6 -29.3 0.4C-31.4 -0.8 -34.1 -2.6 -35.8 -3.8C-37.4 -5.1 -38.3 -6.2 -39.1 -7.1C-39.9 -8 -40.3 -8.6 -40.8 -9.3C-41.3 -10.1 -41.7 -10.8 -42 -11.6C-42.4 -12.4 -42.7 -13.4 -42.9 -14.1C-43.1 -14.8 -43.1 -14.9 -43.1 -15.7C-43.1 -16.5 -43.4 -17.5 -43 -19C-42.6 -20.5 -41.4 -22.7 -40.9 -24.8C-40.4 -27 -40.3 -29.9 -39.9 -31.9C-39.5 -33.9 -39.3 -35 -38.7 -36.9C-38.1 -38.7 -36.9 -41.4 -36.2 -42.9C-35.5 -44.3 -35.1 -44.8 -34.5 -45.7C-33.9 -46.7 -33.3 -47.4 -32.5 -48.3C-31.6 -49.2 -30.5 -50.4 -29.5 -51.2C-28.5 -52.1 -28 -52.5 -26.5 -53.5C-24.9 -54.4 -22.2 -55.9 -20.1 -56.8C-18 -57.6 -16 -58.1 -13.8 -58.6C-11.5 -59 -8.8 -59.3 -6.5 -59.3Z", "outline": "M19.6 -3.2C19.9 -3.4 19.9 -3.2 19.9 -3.2C20 -3.1 20 -3.2 20 -3C20 -2.7 20 -2 20 -1.7C20 -1.4 20.5 -1.6 19.8 -1.4C19.2 -1.1 16.8 -0.3 16.1 -0.2C15.5 0 15.9 -0.2 15.9 -0.2C15.9 -0.2 15.9 -0.3 15.9 -0.3C15.9 -0.4 15.6 -0.3 16 -0.5C16.4 -0.8 17.7 -1.5 18.3 -1.9C18.8 -2.4 19.3 -3 19.6 -3.2ZM-32.1 -2.9C-32 -3.1 -32.1 -3 -31.9 -2.9C-31.8 -2.9 -31.4 -2.6 -31.2 -2.4C-30.9 -2.3 -30.8 -2.3 -30.5 -2.1C-30.2 -2 -29.7 -1.5 -29.2 -1.3C-28.8 -1 -28.3 -1 -27.7 -0.7C-27.1 -0.4 -26.5 0.1 -25.6 0.4C-24.8 0.8 -23.1 1.4 -22.5 1.7C-21.8 1.9 -22.1 2 -21.9 2C-21.7 2.1 -22.1 1.8 -21.3 2.1C-20.5 2.3 -17.8 3.2 -16.9 3.5C-16 3.7 -16.3 3.6 -16 3.6C-15.8 3.7 -15.6 3.8 -15.3 3.9C-15.1 3.9 -15.3 3.8 -14.8 3.9C-14.2 4.1 -12.6 4.6 -11.9 4.8C-11.2 5 -10.7 5 -10.5 5C-10.2 5.1 -10.3 5.1 -10.2 5.1C-10.2 5.2 -10.1 5.3 -10.1 5.3C-10.1 5.4 -9.9 5.4 -10.3 5.5C-10.6 5.5 -11.4 5.6 -12.4 5.5C-13.4 5.4 -15.6 5 -16.3 5C-17 4.9 -16.5 5 -16.5 5.1C-16.5 5.2 -16.3 5.5 -16.3 5.6C-16.3 5.7 -16.1 5.9 -16.4 5.8C-16.7 5.8 -17.7 5.7 -18.3 5.6C-18.8 5.5 -19.3 5.4 -19.5 5.3C-19.8 5.3 -19.6 5.2 -19.6 5.1C-19.6 5 -19.4 4.9 -19.4 4.7C-19.5 4.6 -19.3 4.6 -19.7 4.4C-20.2 4.1 -21.5 3.6 -21.9 3.5C-22.3 3.3 -22.1 3.5 -22.2 3.5C-22.3 3.5 -22.3 3.5 -22.3 3.7C-22.4 3.8 -22.5 4.2 -22.6 4.4C-22.7 4.5 -22.8 4.5 -22.9 4.6C-23 4.6 -23.1 4.6 -23.3 4.6C-23.4 4.6 -23.7 4.5 -23.8 4.4C-24 4.4 -24 4.3 -24.1 4.3C-24.2 4.2 -24.2 4.2 -24.2 4.1C-24.2 3.9 -24 3.4 -23.9 3.2C-23.9 3 -23.3 3.2 -24.1 2.8C-25 2.4 -27.8 1.2 -29 0.6C-30.3 -0 -31.1 -0.6 -31.6 -0.9C-32.2 -1.3 -32 -1.3 -32.1 -1.6C-32.2 -1.9 -32.1 -2.7 -32.1 -2.9ZM12.8 1.4C13.6 1.1 12.9 1.3 13 1.3C13 1.3 13.1 1.4 13.1 1.4C13.1 1.5 13.3 1.3 12.9 1.6C12.6 2 11.5 3.3 11 3.6C10.6 3.9 10.7 3.5 10.2 3.6C9.8 3.7 8.5 4.1 8.1 4.1C7.7 4.2 7.7 4 7.7 4C7.6 3.9 7.6 3.9 7.7 3.8C7.8 3.7 7.5 3.8 8.4 3.4C9.2 3 12 1.8 12.8 1.4Z", "lines": "", "shade": "M-7.3 -57.4C-5.5 -57.5 -3.4 -57.4 -2.5 -57.3C-1.6 -57.2 -1.9 -56.8 -1.9 -56.6C-1.8 -56.4 -1.2 -56.2 -2.2 -56.1C-3.1 -55.9 -5.8 -55.9 -7.8 -55.6C-9.9 -55.3 -13.3 -54.5 -14.5 -54.3C-15.7 -54.2 -15 -54.4 -15 -54.6C-15 -54.9 -14.9 -55.5 -14.7 -55.8C-14.4 -56.2 -14.6 -56.5 -13.4 -56.7C-12.2 -57 -9.1 -57.3 -7.3 -57.4ZM-19.8 -53.8C-19.2 -53.9 -19 -53.7 -18.8 -53.6C-18.6 -53.4 -17.8 -53.5 -18.7 -53C-19.5 -52.4 -22.7 -50.9 -23.6 -50.5C-24.6 -50.1 -24.1 -50.4 -24.1 -50.5C-24.2 -50.7 -24.2 -51.2 -23.9 -51.5C-23.7 -51.8 -23.3 -52.2 -22.7 -52.6C-22 -53 -20.5 -53.6 -19.8 -53.8ZM22.5 -42.1C22.8 -42.1 23.8 -42 24 -41.8C24.3 -41.7 23.8 -41.5 24 -41.2C24.2 -40.9 24.6 -40.9 25.1 -40.1C25.6 -39.2 26.3 -37.8 26.8 -36.1C27.3 -34.4 27.9 -31.9 28.2 -29.8C28.5 -27.8 28.7 -25.6 28.6 -23.7C28.6 -21.7 28.3 -19.7 28 -18.1C27.7 -16.5 27.5 -15.5 26.8 -13.9C26.2 -12.3 25.2 -10.2 24.1 -8.5C23 -6.9 21.8 -5 20.1 -3.9C18.5 -2.8 15.5 -2.4 14.2 -1.9C12.8 -1.4 13.2 -1.6 12.2 -0.8C11.2 0.1 9.2 2.4 8.3 3.2C7.4 4 6.8 3.7 6.6 4C6.4 4.2 6.9 4.4 6.9 4.6C6.9 4.9 6.9 4.8 6.3 5.3C5.8 5.7 4.3 6.9 3.4 7.4C2.5 7.9 1.8 8.1 1.1 8.3C0.3 8.4 -0.2 8.5 -1.1 8.4C-2 8.3 -3.1 8.2 -4.2 7.8C-5.3 7.5 -7.2 6.7 -7.8 6.3C-8.4 6 -8.1 5.9 -7.9 5.7C-7.8 5.5 -6.4 5.5 -6.9 5.3C-7.3 5.2 -8.8 5.1 -10.7 4.8C-12.5 4.4 -15.4 3.7 -17.7 3C-20 2.3 -22.6 1.4 -24.6 0.6C-26.6 -0.2 -28.3 -1.1 -29.6 -1.9C-30.9 -2.7 -32.1 -3.6 -32.6 -4C-33.1 -4.5 -32.7 -4.3 -32.6 -4.3C-32.5 -4.4 -33 -4.7 -32.1 -4.3C-31.3 -3.9 -29.7 -2.8 -27.7 -2.1C-25.8 -1.3 -22.7 -0.2 -20.3 0.5C-17.9 1.1 -15.6 1.4 -13.5 1.6C-11.4 1.8 -9.8 1.9 -7.9 1.9C-6 1.9 -4 1.8 -2.1 1.5C-0.1 1.3 1.8 0.8 3.6 0.3C5.4 -0.2 7.1 -0.9 8.7 -1.7C10.3 -2.5 12 -3.6 13.3 -4.4C14.6 -5.3 15.4 -5.9 16.4 -6.9C17.5 -7.9 18.6 -9.1 19.7 -10.6C20.7 -12.1 21.8 -14 22.6 -15.7C23.4 -17.4 23.9 -19.2 24.4 -20.7C24.8 -22.3 25 -23.2 25.1 -24.9C25.2 -26.7 25.2 -29.1 25.1 -31C24.9 -32.9 24.7 -34.3 24.2 -36.1C23.7 -37.9 22.4 -40.8 22.1 -41.8C21.8 -42.8 22.2 -42.1 22.5 -42.1Z", "light": "M-1.7 -57.1C-1 -57.1 1.5 -56.8 2.5 -56.6C3.5 -56.4 5 -56.1 4.4 -56C3.7 -55.9 -0.4 -56.1 -1.4 -56.1C-2.4 -56.2 -1.7 -56.3 -1.8 -56.5C-1.8 -56.6 -2.4 -57.1 -1.7 -57.1ZM-15.1 -56.3C-14 -56.6 -14.5 -56.5 -14.6 -56.1C-14.6 -55.7 -14.9 -54.5 -15.5 -54C-16 -53.6 -17.2 -53.2 -17.9 -53.1C-18.5 -53.1 -18.8 -53.8 -19.2 -53.9C-19.7 -54 -19.7 -54.1 -20.4 -53.8C-21.1 -53.5 -22.9 -52.5 -23.5 -52.1C-24.1 -51.7 -24 -51.6 -24.2 -51.2C-24.4 -50.9 -23.7 -50.9 -24.5 -50C-25.3 -49.2 -27.5 -47.6 -28.9 -46.1C-30.2 -44.7 -31.7 -41.9 -32.6 -41.3C-33.5 -40.6 -34.1 -41.8 -34.2 -42.2C-34.4 -42.6 -34.2 -42.8 -33.6 -43.6C-33.1 -44.4 -32.1 -45.8 -30.9 -47.1C-29.7 -48.4 -27.9 -50.1 -26.3 -51.3C-24.7 -52.5 -23.1 -53.5 -21.2 -54.3C-19.3 -55.1 -16.2 -56 -15.1 -56.3ZM-39.7 -13.2C-39.5 -13.2 -39.5 -13.9 -39 -12.9C-38.5 -12 -36.7 -8.1 -36.6 -7.5C-36.5 -6.9 -37.9 -8.8 -38.4 -9.3C-38.9 -9.9 -39.3 -10.5 -39.4 -10.9C-39.5 -11.2 -39.1 -11.2 -39.2 -11.5C-39.3 -11.7 -40 -12.1 -40.2 -12.3C-40.4 -12.6 -40.4 -12.7 -40.3 -12.8C-40.2 -13 -39.9 -13.2 -39.7 -13.2Z", "spots": "M-3.7 -55.9C-2.8 -55.9 -2.6 -55.8 -2.4 -55.7C-2.1 -55.6 -2.3 -55.5 -2.4 -55.4C-2.5 -55.3 -2.6 -55.2 -3 -54.9C-3.4 -54.7 -3.8 -54.3 -4.7 -54C-5.6 -53.6 -7.2 -53.1 -8.2 -52.9C-9.2 -52.7 -10 -52.7 -10.7 -52.7C-11.3 -52.7 -11.8 -52.8 -12.3 -52.9C-12.8 -53 -13.2 -53.1 -13.6 -53.3C-13.9 -53.5 -14.3 -53.8 -14.4 -53.9C-14.5 -54.1 -14.6 -54.2 -14.1 -54.4C-13.5 -54.6 -12 -55 -10.9 -55.2C-9.9 -55.4 -8.9 -55.6 -7.7 -55.7C-6.5 -55.8 -4.6 -55.9 -3.7 -55.9ZM2.9 -54.8C3.5 -55 4.7 -54.9 5.6 -54.7C6.4 -54.6 7.3 -54.1 7.9 -53.9C8.5 -53.6 8.7 -53.4 8.9 -53.2C9.1 -53 9.2 -52.9 9.3 -52.7C9.3 -52.5 9.1 -52.3 9.2 -52.2C9.3 -52.1 9.7 -52.2 9.9 -52.1C10 -52.1 10.1 -52.2 10.1 -51.9C10.1 -51.6 9.8 -50.8 9.9 -50.4C10 -50 10.5 -49.8 10.6 -49.5C10.8 -49.1 10.6 -48.8 10.5 -48.6C10.4 -48.4 10.2 -48.3 10 -48.3C9.7 -48.3 9.4 -48.2 8.8 -48.3C8.1 -48.5 6.5 -49 6 -49.2C5.6 -49.4 5.9 -49.3 5.8 -49.5C5.8 -49.6 5.9 -50.2 5.8 -50.2C5.6 -50.3 5.1 -49.9 4.9 -49.9C4.6 -49.9 4.5 -50.1 4.4 -50.2C4.3 -50.3 4.3 -50.4 4.3 -50.5C4.4 -50.6 4.7 -50.7 4.7 -50.8C4.7 -50.9 4.7 -51.1 4.5 -51.2C4.2 -51.3 3.3 -51.4 3 -51.6C2.7 -51.7 2.8 -51.9 2.6 -52C2.5 -52 2.3 -51.8 2.2 -51.9C2.1 -52.1 2 -52.4 2 -52.7C2 -52.9 2.3 -53.2 2.2 -53.4C2.1 -53.6 1.6 -53.7 1.7 -53.9C1.8 -54.2 2.2 -54.7 2.9 -54.8ZM-18.7 -52.8C-18.1 -53 -18.3 -52.8 -18.2 -52.7C-18.1 -52.5 -18.2 -52.2 -18.3 -52C-18.4 -51.7 -18.6 -51.5 -18.9 -51.2C-19.1 -50.9 -19.4 -50.7 -20 -50.4C-20.6 -50.1 -21.8 -49.7 -22.4 -49.7C-23 -49.6 -23.3 -49.9 -23.5 -50C-23.7 -50.2 -23.7 -50.2 -23.4 -50.4C-23.2 -50.7 -22.6 -51.1 -21.8 -51.5C-21 -51.9 -19.3 -52.6 -18.7 -52.8ZM-4.8 -51.6C-4.3 -51.7 -3.7 -51.6 -3.3 -51.5C-3 -51.5 -2.8 -51.4 -2.5 -51.3C-2.3 -51.1 -1.8 -50.9 -1.6 -50.5C-1.3 -50.2 -1 -49.5 -1.1 -49.1C-1.2 -48.6 -1.6 -48 -2.3 -47.6C-2.9 -47.3 -4.1 -47 -4.8 -47C-5.5 -47 -6 -47.5 -6.5 -47.7C-6.9 -48 -7.3 -48.4 -7.4 -48.6C-7.6 -48.8 -7.7 -48.7 -7.5 -49.1C-7.3 -49.5 -6.5 -50.6 -6.1 -51C-5.6 -51.4 -5.2 -51.5 -4.8 -51.6ZM-15.1 -50C-14.8 -50.1 -14.2 -50.2 -14 -50.1C-13.7 -50.1 -13.6 -49.7 -13.5 -49.6C-13.3 -49.6 -13.2 -50 -13 -49.8C-12.8 -49.7 -12.2 -49 -12 -48.7C-11.9 -48.4 -11.8 -48.4 -12 -47.9C-12.1 -47.4 -12.7 -46.2 -12.9 -45.7C-13.2 -45.3 -13.2 -45.3 -13.5 -45C-13.8 -44.8 -14.3 -44.3 -14.8 -44C-15.2 -43.8 -15.8 -43.6 -16.2 -43.6C-16.6 -43.6 -16.9 -43.8 -17.1 -44C-17.3 -44.1 -17.4 -44.1 -17.6 -44.5C-17.7 -44.8 -18 -45.4 -17.9 -46C-17.8 -46.7 -17.3 -48 -17 -48.6C-16.6 -49.2 -16.1 -49.5 -15.8 -49.8C-15.5 -50 -15.5 -50 -15.1 -50ZM16.8 -46.8C17 -46.9 17 -46.9 17.3 -46.9C17.6 -46.8 18.1 -46.7 18.5 -46.5C19 -46.2 19.3 -45.9 19.7 -45.3C20.2 -44.7 20.9 -43.4 21.2 -42.8C21.5 -42.2 21.4 -41.9 21.4 -41.6C21.4 -41.4 21.4 -41.4 21.3 -41.3C21.1 -41.2 20.8 -41 20.5 -41C20.2 -41 20.2 -40.9 19.7 -41.2C19.2 -41.5 18.1 -42.2 17.7 -42.6C17.2 -43 17.1 -43.3 17.1 -43.6C17.1 -43.9 17.6 -44 17.6 -44.2C17.6 -44.4 17.1 -44.6 17 -44.9C16.9 -45.1 17.1 -45.3 17 -45.6C16.9 -45.8 16.4 -46 16.3 -46.2C16.3 -46.4 16.6 -46.7 16.8 -46.8Z", "arc": "M-9.1 5.8C-9.5 5.6 -10.7 5 -11.5 4.7C-12.3 4.5 -12.3 4.3 -13.9 4C-15.4 3.7 -19.2 3.1 -20.9 2.8C-22.6 2.4 -23 2.3 -24.1 1.9C-25.1 1.5 -26.2 1.1 -27.3 0.5C-28.5 -0.1 -29.9 -1 -31 -1.7C-32.1 -2.4 -33.2 -3.2 -34.1 -3.8C-34.9 -4.5 -35.6 -5 -36.2 -5.5C-36.9 -6.1 -37.5 -6.6 -38 -7.1C-38.6 -7.7 -39 -8.2 -39.4 -8.7C-39.8 -9.3 -40.2 -9.9 -40.6 -10.4C-40.9 -11 -41.1 -11.5 -41.3 -12C-41.5 -12.6 -41.6 -13.1 -41.8 -13.7C-41.9 -14.3 -42 -15.1 -42 -15.8C-42.1 -16.5 -42.1 -17.2 -42 -18C-41.9 -18.7 -42.1 -18.6 -41.6 -20.5C-41.2 -22.3 -40 -26.1 -39.4 -28.8C-38.7 -31.6 -38.1 -35.4 -37.7 -37C-37.4 -38.7 -37.4 -38.3 -37.1 -38.9C-36.9 -39.5 -36.7 -40.2 -36.4 -40.8C-36.1 -41.4 -35.8 -41.9 -35.5 -42.5C-35.1 -43.1 -34.8 -43.6 -34.3 -44.4C-33.7 -45.2 -32.9 -46.2 -32.2 -47C-31.5 -47.9 -30.8 -48.7 -30 -49.5C-29.3 -50.2 -28.6 -50.8 -27.8 -51.4C-27 -52 -26.2 -52.6 -25.4 -53.1C-24.6 -53.6 -23.8 -54.1 -22.9 -54.5C-21.9 -55 -20.9 -55.4 -19.7 -55.8C-18.6 -56.3 -17.3 -56.7 -16.1 -57C-14.9 -57.4 -13.8 -57.6 -12.7 -57.8C-11.6 -58.1 -10.8 -58.2 -9.7 -58.3C-8.7 -58.4 -7.7 -58.4 -6.5 -58.4C-5.3 -58.4 -4 -58.3 -2.8 -58.3C-1.5 -58.2 -0.2 -58 0.9 -57.9C2.1 -57.7 3 -57.5 3.9 -57.3C4.9 -57.1 5.8 -56.8 6.7 -56.5C7.6 -56.3 8.5 -55.9 9.3 -55.5C10.2 -55.2 11.1 -54.8 12 -54.3C12.9 -53.8 13.9 -53.2 14.8 -52.7C15.7 -52.1 16.5 -51.6 17.3 -51C18.1 -50.4 18.8 -49.8 19.5 -49.2C20.2 -48.6 20.9 -47.9 21.5 -47.2C22.1 -46.5 22.7 -45.7 23.3 -44.9C23.9 -44.1 24.4 -43.4 24.9 -42.5C25.4 -41.6 26 -40.5 26.4 -39.6C26.9 -38.7 27.2 -37.8 27.6 -36.8C27.9 -35.8 28.3 -34.7 28.5 -33.6C28.8 -32.6 29 -31.7 29.1 -30.6C29.3 -29.5 29.4 -28.6 29.5 -27.2C29.6 -25.8 29.7 -23.9 29.7 -22.4C29.8 -20.9 29.8 -19.3 29.8 -18C29.7 -16.8 29.7 -15.8 29.6 -14.9C29.5 -14 29.3 -13.3 29.1 -12.5C28.9 -11.7 28.6 -10.8 28.3 -10.2C28 -9.6 27.7 -9.1 27.4 -8.7C27.1 -8.3 26.9 -8 26.6 -7.6C26.3 -7.3 25.9 -6.9 25.6 -6.6C25.2 -6.3 24.8 -6 24.4 -5.8C24.1 -5.5 23.7 -5.3 23.2 -5.1C22.7 -4.8 22.8 -4.7 21.6 -4.3C20.3 -3.9 16.9 -2.9 15.6 -2.4C14.2 -1.9 14.1 -1.8 13.6 -1.5C13.1 -1.3 12.9 -1.2 12.5 -0.9C12.2 -0.7 11.9 -0.5 11.3 0C10.8 0.6 9.5 2 9.1 2.4"}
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

  // <traced-side> erzeugt von tmp/schildkroete/fit/build.py aus dem Basisbild – nicht von Hand ändern
  const TRACED_SIDE = {
    stroke: 2.0,
    colours: {"skin": "#acdc6a", "skinshade": "#78ab4d", "spot": "#2f9a43", "shell": "#6daa3a", "shelldark": "#2f843a", "plastron": "#fbe69b", "plastronshade": "#dbb571", "light": "#eaf9ae", "blush": "#fa9d9c", "line": "#2f0b06", "shadow": "#ccbdac", "seam": "#856536", "under": "#dfb774"},
    parts: {
      flipFL: {"pivot": [133, 117], "shape": "M-0.7 -9C0 -9 1.4 -8.9 2.1 -8.7C2.8 -8.6 3 -8.4 3.5 -8.2C4 -8 4.8 -7.7 5.1 -7.4C5.4 -7.1 5.2 -6.6 5.3 -6.5C5.4 -6.4 5.8 -6.8 5.9 -6.7C6 -6.7 6.6 -7.1 6 -6.4C5.4 -5.6 3.2 -3.7 2.3 -2.4C1.4 -1.2 0.8 0.6 0.6 0.9C0.3 1.1 0.7 -0.5 0.8 -0.9C0.9 -1.2 1.2 -1 1.3 -1.2C1.3 -1.3 1.1 -1.4 1.3 -1.7C1.4 -1.9 2 -2.3 2.2 -2.6C2.4 -3 2.3 -3.3 2.5 -3.6C2.8 -4 3.6 -4.6 3.8 -4.9C4 -5.1 3.8 -5.1 3.7 -5.1C3.7 -5.2 3.7 -5.3 3.4 -5.1C3.2 -4.9 2.6 -4.5 2.1 -4C1.7 -3.5 1.2 -2.9 0.8 -2C0.3 -1.1 -0 0.6 -0.6 1.4C-1.2 2.1 -2.4 2.4 -2.7 2.6C-3.1 2.9 -2.8 2.9 -2.5 2.9C-2.3 2.9 -1.3 2.7 -1.1 2.7C-0.9 2.7 -1.1 2.9 -1.3 3C-1.5 3.1 -1.9 3.3 -2.3 3.3C-2.8 3.4 -3.5 3.4 -4 3.2C-4.5 3.1 -4.9 2.7 -5.3 2.7C-5.7 2.6 -6 2.8 -6.3 2.7C-6.6 2.7 -6.7 2.5 -7.1 2.4C-7.5 2.3 -8.4 2.3 -8.7 2.2C-8.9 2.1 -8.8 1.9 -8.7 1.9C-8.6 1.8 -8.1 1.7 -7.9 1.7C-7.7 1.7 -7.5 2 -7.2 2.1C-6.9 2.2 -6.4 2 -6 2.1C-5.7 2.2 -5.6 2.5 -5.4 2.6C-5.1 2.7 -4.8 2.8 -4.4 2.8C-4 2.8 -3.2 2.6 -3 2.5C-2.8 2.4 -2.8 2.3 -3.2 2.2C-3.6 2 -4.4 1.7 -5.4 1.5C-6.3 1.4 -8.3 1.3 -8.9 1C-9.5 0.8 -9.1 0.6 -9.1 -0C-9.1 -0.6 -9 -1.6 -8.8 -2.4C-8.6 -3.1 -8.2 -3.9 -7.8 -4.6C-7.4 -5.3 -6.9 -6 -6.4 -6.6C-5.8 -7.1 -5.1 -7.5 -4.5 -7.9C-3.8 -8.2 -3.1 -8.5 -2.4 -8.7C-1.8 -8.9 -1.5 -9 -0.7 -9ZM4.5 -6.1C4.4 -6 4.2 -5.9 4.1 -5.8C4 -5.7 4 -5.4 4.1 -5.4C4.2 -5.4 4.7 -5.5 4.8 -5.6C4.9 -5.7 4.8 -5.9 4.8 -6C4.7 -6 4.6 -6.1 4.5 -6.1ZM0.4 1.2C0.5 1.1 0.4 1.8 0.3 2C0.2 2.3 -0.4 2.8 -0.4 2.6C-0.4 2.5 0.3 1.3 0.4 1.2ZM3.2 2.2C3.6 2.1 3.4 2 4.2 2.5C5 3.1 6.9 4.5 8 5.5C9.2 6.6 10.1 7.4 11 8.8C12 10.1 13 12 13.6 13.6C14.2 15.2 14.6 16.7 14.9 18.4C15.1 20.2 15.1 22.7 15.1 24.2C15 25.7 14.8 26.2 14.6 27.2C14.3 28.3 14.1 29.2 13.6 30.4C13.1 31.5 12.1 33.2 11.5 34.2C10.8 35.1 10.3 35.6 9.6 36.1C8.9 36.6 7.8 37.1 7.1 37.2C6.5 37.4 6.3 37.3 5.9 37.2C5.4 37.1 5 37 4.4 36.5C3.8 36 3.1 35.8 2.2 34.1C1.2 32.3 -0.1 28.4 -1.4 26C-2.7 23.6 -4.7 21.2 -5.5 19.7C-6.2 18.3 -5.8 18.1 -5.9 17.4C-5.9 16.6 -6.2 16 -5.8 15.3C-5.5 14.6 -4.6 13.9 -3.9 13.2C-3.2 12.6 -2.4 12 -1.8 11.5C-1.3 10.9 -0.9 10.4 -0.7 10C-0.4 9.5 -0.6 9.4 -0.4 8.7C-0.1 8 0.6 6.3 1 5.7C1.3 5.1 1.6 5.6 1.8 5.2C2 4.8 2 3.6 2.2 3.1C2.5 2.6 2.9 2.3 3.2 2.2ZM-6.7 5.6C-6 5.6 -3.3 6.2 -2.5 6.2C-1.7 6.2 -2 5.7 -1.8 5.7C-1.7 5.7 -1.7 6.1 -1.5 6.1C-1.2 6.1 -0.5 5.9 -0.3 5.9C-0.1 5.9 0 5.7 -0.1 6C-0.2 6.4 -0.7 7.7 -1 8.1C-1.2 8.5 -1.3 8.6 -1.5 8.7C-1.6 8.8 -1.5 8.9 -2 8.7C-2.6 8.5 -4 8 -4.8 7.6C-5.5 7.2 -6.1 6.6 -6.5 6.3C-6.8 6 -6.8 5.9 -6.8 5.8C-6.9 5.6 -7.4 5.5 -6.7 5.6Z", "outline": "M2.9 0.9C3.2 0.8 3.2 0.8 3.9 1.2C4.6 1.6 6.6 2.9 7.2 3.3C7.9 3.8 7.2 3.6 7.7 4C8.1 4.4 9.2 5 9.9 5.7C10.6 6.3 11.1 7 11.8 7.9C12.5 8.8 13.3 10.1 13.8 11.2C14.4 12.4 14.9 13.4 15.3 14.8C15.7 16.3 16.2 18.4 16.4 19.9C16.5 21.4 16.4 22.5 16.4 23.6C16.3 24.8 16.2 25.8 16 26.8C15.8 27.9 15.5 28.7 15.2 29.7C14.9 30.6 14.4 31.8 14 32.5C13.6 33.2 13.2 33.4 13 33.8C12.7 34.2 12.7 34.5 12.4 35C12.1 35.4 11.8 35.8 11.2 36.2C10.7 36.6 9.9 37.3 9.2 37.6C8.5 38 7.8 38.1 7.2 38.2C6.7 38.3 6.4 38.3 5.9 38.2C5.4 38.1 4.7 37.8 4.3 37.6C3.9 37.4 3.6 37.3 3.2 36.9C2.8 36.5 2.2 35.9 1.8 35.3C1.4 34.7 1.2 34.5 0.6 33.3C0.1 32.1 -0.5 30.2 -1.4 28.4C-2.2 26.6 -4 23.7 -4.5 22.4C-5 21 -4.5 20.7 -4.5 20.3C-4.4 19.9 -4.2 20.1 -4.1 20.2C-3.9 20.3 -3.9 20.2 -3.5 20.7C-3.2 21.2 -2.3 22.3 -1.8 23.1C-1.2 24 -1 24.3 -0.3 25.9C0.5 27.4 1.8 30.9 2.4 32.4C3.1 33.8 3.2 33.8 3.6 34.4C4 34.9 4.6 35.3 5 35.6C5.4 35.9 5.5 35.9 5.8 36C6 36.1 6.4 36.2 6.6 36.2C6.9 36.2 7.2 36.1 7.5 36C7.9 35.9 8.3 35.7 8.6 35.5C9 35.4 9 35.3 9.4 34.9C9.8 34.6 10.5 33.9 10.9 33.4C11.4 32.9 11.6 32.6 12 31.9C12.4 31.2 12.9 30.2 13.2 29.3C13.5 28.4 13.7 27.4 13.9 26.5C14.1 25.5 14.3 24.6 14.3 23.4C14.4 22.3 14.3 21 14.2 19.7C14.1 18.5 14 17.2 13.6 15.9C13.2 14.6 12.4 12.9 12 12C11.6 11.1 11.5 11 11.1 10.5C10.8 10 10.7 9.7 10.2 8.9C9.6 8.2 8.6 7.1 7.7 6.2C6.7 5.4 5.3 4.2 4.5 3.7C3.7 3.2 3.4 3.1 3.1 3.2C2.9 3.3 3 4.1 2.9 4.3C2.8 4.5 2.9 4.7 2.6 4.6C2.4 4.4 1.7 3.7 1.5 3.5C1.3 3.2 1.3 3.5 1.4 3.1C1.5 2.8 1.9 1.7 2.1 1.4C2.4 1 2.6 0.9 2.9 0.9Z", "lines": "", "shade": "M0 11.4C0.8 10.7 0 11.1 0.5 11.6C1 12 2.3 13.3 2.8 14C3.2 14.6 2.9 15 3.1 15.2C3.3 15.5 3.6 15 4 15.5C4.4 16 5.3 17.4 5.6 18.1C6 18.7 6.1 19.1 6.2 19.4C6.2 19.8 5.9 19.8 5.9 20.3C5.9 20.9 5.9 22.2 6.2 22.7C6.4 23.3 7.3 22.9 7.6 23.4C7.8 24 7.4 25.2 7.6 25.9C7.9 26.5 8.9 27 9.1 27.4C9.4 27.9 8.9 28.3 9 28.6C9 28.9 9.3 28.8 9.4 29.5C9.5 30.2 9.5 31.9 9.5 32.8C9.4 33.7 9.4 34.1 9.1 34.7C8.7 35.2 8 35.7 7.4 35.9C6.9 36.1 6.5 36.2 5.9 36C5.3 35.7 4.3 34.8 3.9 34.3C3.6 33.9 3.9 33.5 3.7 33.3C3.6 33 3.2 33.2 3 32.9C2.8 32.6 2.6 32.3 2.4 31.6C2.2 30.9 2 29.4 1.9 28.8C1.7 28.2 1.3 28.3 1.3 28.1C1.3 28 1.8 27.9 1.8 27.8C1.9 27.7 2 27.8 1.8 27.5C1.5 27.3 0.7 26.6 0.3 26.2C0 25.7 -0.2 25.3 -0.2 25C-0.3 24.7 -0 24.7 -0.1 24.6C-0.2 24.5 -0.6 24.4 -0.8 24.1C-1 23.8 -1.2 22.9 -1.4 22.6C-1.5 22.2 -1.8 22.3 -1.9 22.1C-2 21.8 -1.7 21.4 -2 21.1C-2.2 20.8 -3.1 20.7 -3.5 20.4C-3.9 20.1 -4 19.9 -4.1 19.1C-4.3 18.3 -5 16.9 -4.3 15.6C-3.6 14.3 -0.8 12.1 0 11.4Z", "light": "M3.2 3.6C3.6 3.6 4.7 4.1 5.8 5C6.9 5.8 8.6 7.5 9.7 8.8C10.8 10.1 11.6 11.5 12.2 12.8C12.8 14 13.1 15 13.4 16.2C13.7 17.4 13.9 18.6 14 19.9C14.1 21.2 14.3 22.6 14.1 24.1C13.9 25.7 13.4 27.9 12.9 29.3C12.5 30.7 11.6 31.9 11.3 32.4C11 32.8 10.9 32.9 11.1 32C11.3 31.1 12.3 28.3 12.5 26.8C12.8 25.4 12.7 24.2 12.7 23C12.6 21.9 12.7 21.1 12.4 19.7C12.2 18.3 12 16.3 11.3 14.6C10.6 13 9.8 11.2 8.4 9.6C7 8 4 6 3.1 5C2.3 4 2.7 3.6 3.2 3.6Z", "spots": "M6.5 9.4C6.8 9.3 7 9.2 7.3 9.4C7.6 9.6 8 10.4 8.3 10.7C8.6 10.9 8.9 10.7 9.1 10.8C9.3 11 9.4 11.3 9.4 11.5C9.5 11.7 9.3 11.7 9.4 11.9C9.5 12.1 10 12.3 10.2 12.8C10.5 13.2 10.8 14 11 14.5C11.2 15.1 11.3 15.8 11.3 16.2C11.3 16.6 11.1 16.5 10.9 16.7C10.8 16.8 10.6 16.8 10.3 16.9C9.9 16.9 9.5 17 9 16.8C8.5 16.7 7.6 16.3 7.1 16C6.7 15.7 6.6 15.5 6.4 15.2C6.2 14.9 6.1 14.6 5.9 14.1C5.8 13.5 5.6 12.7 5.6 12C5.6 11.3 5.7 10.4 5.8 10C6 9.5 6.3 9.5 6.5 9.4ZM7.6 19.1C7.9 19.1 8.5 19.1 8.8 19.3C9.1 19.6 9.5 20.2 9.6 20.6C9.8 21 9.8 21.2 9.8 21.5C9.7 21.8 9.7 22.1 9.5 22.4C9.3 22.6 8.9 23 8.7 23C8.5 23 8.3 23.1 8 22.6C7.7 22.2 7.1 20.8 7 20.3C6.8 19.8 6.9 19.8 7 19.6C7.1 19.4 7.3 19.2 7.6 19.1Z"},
      flipBL: {"pivot": [78, 140], "shape": "M-0.9 -5.9C-0.2 -6 0.8 -6 1.4 -5.8C2 -5.7 2.4 -5.5 2.9 -5.3C3.3 -5 3.9 -4.6 4 -4.4C4.1 -4.1 3.8 -4.1 3.5 -4C3.3 -3.9 2.7 -3.9 2.5 -3.8C2.3 -3.7 2 -3.4 2.4 -3.4C2.7 -3.4 4.2 -3.6 4.6 -3.6C5.1 -3.6 4.8 -3.6 5 -3.3C5.2 -2.9 5.6 -2.3 5.8 -1.7C6 -1.2 6 -0.5 6 0C6 0.6 6 1 5.8 1.7C5.5 2.4 4.4 3.6 4.5 4.1C4.6 4.6 6 4.5 6.5 4.7C6.9 4.9 7 5.2 7.1 5.4C7.2 5.6 7.2 5.8 7.1 6.1C7 6.4 6.8 6.9 6.4 7.4C6 7.8 5.8 8.1 4.9 8.8C4 9.4 2.1 10.6 1.1 11.1C0.1 11.7 -0.4 11.7 -1.1 12C-1.9 12.2 -2.6 12.4 -3.6 12.5C-4.6 12.5 -6.4 12.5 -7.3 12.3C-8.2 12.1 -8.6 11.7 -9 11.2C-9.3 10.7 -9.5 10 -9.5 9.2C-9.4 8.5 -9 7.5 -8.7 6.6C-8.3 5.7 -7.6 4.2 -7.3 3.7C-6.9 3.1 -7 3.3 -6.7 3.1C-6.4 2.9 -5.8 2.7 -5.6 2.5C-5.4 2.3 -5.4 2.1 -5.4 1.9C-5.5 1.7 -5.7 1.7 -5.9 1.4C-6 1.1 -6.1 0.6 -6.1 0C-6.1 -0.5 -6 -1.4 -5.8 -1.8C-5.6 -2.3 -5.2 -2.4 -5.1 -2.7C-4.9 -3 -5.2 -3.1 -5 -3.4C-4.9 -3.6 -4.6 -4 -4.3 -4.3C-3.9 -4.6 -3.5 -5 -2.9 -5.3C-2.3 -5.6 -1.6 -5.8 -0.9 -5.9ZM0 -3.6C-0.1 -3.5 -0.3 -3.3 -0.2 -3.2C-0.2 -3.1 0.1 -2.9 0.2 -2.9C0.4 -3 0.6 -3.4 0.6 -3.5C0.6 -3.6 0.2 -3.6 0 -3.6ZM-2.3 -3.3C-2.4 -3.3 -2.6 -3.1 -2.6 -3C-2.6 -2.9 -2.5 -2.7 -2.4 -2.8C-2.3 -2.8 -2 -3 -2 -3.1C-2 -3.2 -2.2 -3.3 -2.3 -3.3ZM-1.4 -3.2C-1.5 -3.2 -1.5 -3 -1.5 -3C-1.4 -2.9 -1.3 -2.9 -1.2 -3C-1.2 -3 -1.2 -3.1 -1.2 -3.2C-1.2 -3.2 -1.4 -3.3 -1.4 -3.2ZM-4.2 2C-4.9 1.9 -4.4 2.3 -4.3 2.4C-4.2 2.5 -4.4 2.5 -3.7 2.6C-3 2.8 -0.8 3.2 -0.2 3.2C0.5 3.3 0.1 3.1 0.1 3C0.1 2.9 0.5 2.8 -0.2 2.6C-0.9 2.4 -3.5 2 -4.2 2ZM0.8 2.9C0.8 3 0.7 3.1 0.8 3.2C0.8 3.2 1 3.2 1 3.2C1 3.2 1.1 3 1 3C1 2.9 0.9 2.9 0.8 2.9ZM1.7 3C1.5 3.1 1.6 3.3 1.8 3.4C1.9 3.5 2.5 3.6 2.7 3.6C2.9 3.6 3 3.5 3 3.4C3 3.3 2.9 3 2.7 3C2.5 2.9 1.8 2.9 1.7 3ZM3.6 3.2C3.6 3.3 3.6 3.5 3.6 3.6C3.7 3.6 3.9 3.6 3.9 3.6C4 3.6 4 3.3 3.9 3.3C3.9 3.2 3.7 3.2 3.6 3.2Z", "outline": "M-7.2 4C-6.8 3.5 -6.8 4 -6.7 4C-6.6 4.1 -6.3 4 -6.5 4.5C-6.7 5.1 -7.5 6.4 -7.8 7.3C-8.1 8.1 -8.4 8.9 -8.4 9.5C-8.4 10.1 -8.2 10.4 -8 10.7C-7.8 11 -7.5 11.1 -7.2 11.2C-6.9 11.3 -6.9 11.3 -6.3 11.4C-5.8 11.4 -4.8 11.5 -3.9 11.4C-3 11.3 -1.8 11 -1 10.8C-0.2 10.6 0.2 10.4 0.8 10.1C1.5 9.8 2.1 9.4 2.8 8.9C3.5 8.5 4.4 7.8 5 7.3C5.6 6.8 5.8 6.1 6.3 5.8C6.8 5.6 7.8 5.8 8.1 5.9C8.5 5.9 8.4 5.9 8.4 6C8.5 6.1 8.7 5.9 8.5 6.3C8.2 6.7 7.4 7.8 6.9 8.3C6.5 8.9 6.2 9.1 5.8 9.4C5.4 9.7 5.2 9.9 4.6 10.3C4 10.7 2.9 11.4 2.1 11.8C1.2 12.2 0.3 12.6 -0.5 12.8C-1.2 13.1 -1.9 13.2 -2.6 13.4C-3.3 13.5 -3.9 13.6 -4.6 13.6C-5.3 13.6 -6.2 13.5 -6.8 13.5C-7.4 13.4 -7.7 13.2 -8.1 13.1C-8.5 12.9 -8.8 12.7 -9.2 12.4C-9.5 12.1 -9.9 11.7 -10.1 11.3C-10.3 10.9 -10.4 10.6 -10.4 10.1C-10.4 9.6 -10.4 8.8 -10.2 8.3C-10 7.9 -9.6 8 -9.2 7.3C-8.7 6.6 -7.6 4.6 -7.2 4Z", "lines": "", "shade": "", "light": "", "spots": ""},
      tail: {"pivot": [55, 124], "shape": "M-3.5 -6C-1.8 -6.3 4.4 -8.1 5.9 -5.9C7.5 -3.8 7.7 4.8 5.8 6.9C4 9.1 -3.2 8.6 -5 6.9C-6.8 5.1 -5.2 -1.6 -5 -3.5C-4.9 -5.4 -4.4 -4 -4.2 -4.5C-3.9 -4.9 -5.2 -5.8 -3.5 -6ZM-7 -1.6C-6.5 -1.8 -6.3 -1.5 -6.3 -1.3C-6.2 -1.2 -6.7 -1 -6.7 -0.9C-6.8 -0.7 -6.8 -0.6 -6.6 -0.5C-6.4 -0.4 -5.8 -0.3 -5.8 -0.2C-5.7 -0 -5.8 0.1 -6.2 0.5C-6.5 0.8 -7.5 1.3 -7.9 1.7C-8.3 2 -8.4 1.9 -8.5 2.5C-8.7 3 -8.8 4.2 -8.7 4.8C-8.6 5.4 -8.3 5.7 -8 6.1C-7.7 6.5 -7.3 6.8 -6.9 7.1C-6.5 7.4 -6.3 7.5 -5.5 7.9C-4.7 8.3 -2.8 9.1 -2.1 9.4C-1.5 9.7 -1.6 9.8 -1.5 10C-1.3 10.2 -1.2 10.4 -1.3 10.7C-1.3 11 -1.3 11.4 -1.7 11.7C-2 12.1 -2.8 12.6 -3.2 12.8C-3.7 13 -3.8 13 -4.6 12.8C-5.4 12.7 -6.9 12.4 -8 12C-9.2 11.7 -10.3 11.3 -11.3 10.8C-12.4 10.3 -13.7 9.6 -14.6 9.1C-15.4 8.6 -15.6 8.6 -16.5 7.8C-17.3 7.1 -19 5.5 -19.7 4.6C-20.4 3.8 -20.4 3.2 -20.5 2.7C-20.6 2.1 -20.5 1.6 -20.3 1.2C-20.1 0.8 -19.5 0.3 -19.1 0.2C-18.6 0.1 -18.5 0.6 -17.6 0.7C-16.7 0.7 -15 0.6 -13.7 0.4C-12.4 0.3 -10.8 -0.1 -9.7 -0.5C-8.6 -0.8 -7.6 -1.5 -7 -1.6Z", "outline": "M-7.9 -2.5C-7.2 -2.7 -7.5 -2.5 -7.4 -2.4C-7.3 -2.3 -7 -2.2 -7.5 -1.7C-7.9 -1.3 -9.2 -0.1 -10 0.4C-10.8 0.8 -11.4 0.9 -12.2 1C-13 1.2 -14.1 1.4 -14.9 1.4C-15.6 1.5 -16.2 1.6 -16.9 1.5C-17.6 1.5 -18.5 1.3 -18.9 1.3C-19.3 1.3 -19.3 1.5 -19.4 1.7C-19.5 1.9 -19.6 2.1 -19.5 2.5C-19.4 2.8 -19.5 3.2 -18.8 3.9C-18.2 4.7 -16.6 6.3 -15.8 7C-15 7.7 -15.4 7.5 -14.2 8.1C-13 8.7 -10.2 10.1 -8.7 10.7C-7.1 11.3 -5.5 11.5 -4.9 11.7C-4.3 12 -4.8 11.9 -4.8 12C-4.8 12.1 -4.7 12.1 -5 12.3C-5.3 12.5 -5.5 13.5 -6.7 13.4C-7.8 13.2 -10.5 12.2 -12.1 11.5C-13.7 10.7 -15.1 9.9 -16.3 9.1C-17.5 8.2 -18.9 6.9 -19.4 6.4C-20 5.8 -19.5 6 -19.7 5.7C-20 5.3 -20.6 4.9 -20.8 4.4C-21.1 3.9 -21.3 3.1 -21.4 2.6C-21.5 2.1 -21.6 1.8 -21.5 1.4C-21.4 1 -21.1 0.4 -20.7 0.1C-20.4 -0.2 -20.3 -0.4 -19.4 -0.5C-18.4 -0.6 -16.2 -0.5 -15.3 -0.5C-14.3 -0.6 -14.2 -0.7 -13.6 -0.8C-13 -0.9 -12.6 -0.9 -11.6 -1.1C-10.7 -1.4 -8.7 -2.3 -7.9 -2.5Z", "lines": "", "shade": "M-19 2.3C-18.8 2.2 -18.5 2.3 -18 2.8C-17.4 3.2 -16.4 4.3 -15.6 4.8C-14.8 5.4 -14.1 5.8 -13.2 6.1C-12.3 6.4 -11.2 6.4 -10.5 6.6C-9.8 6.7 -9.3 7 -8.9 7.2C-8.5 7.4 -8.3 7.5 -8.1 7.7C-7.9 7.9 -8.8 7.9 -7.8 8.4C-6.9 8.9 -3.2 10.2 -2.6 10.8C-2 11.3 -2.9 11.7 -4 11.7C-5.1 11.6 -7.7 10.9 -9.1 10.3C-10.5 9.8 -11.9 9 -12.5 8.5C-13.1 8.1 -12.4 7.9 -12.7 7.7C-13 7.5 -13.5 8 -14.3 7.6C-15 7.2 -16.4 6.2 -17.2 5.5C-18 4.8 -18.7 3.8 -19 3.2C-19.3 2.7 -19.2 2.4 -19 2.3Z", "light": "M-8.7 0.2C-7.9 0.1 -8 0.2 -8.1 0.5C-8.2 0.8 -8.9 1.6 -9.4 1.9C-9.9 2.3 -10.1 2.5 -11.2 2.6C-12.2 2.7 -14.3 2.8 -15.4 2.7C-16.6 2.6 -18.6 2.1 -18.2 1.9C-17.7 1.6 -14.3 1.6 -12.7 1.3C-11.1 1 -9.5 0.4 -8.7 0.2Z", "spots": ""},
      flipBR: {"pivot": [62, 134], "shape": "M-0.8 -7.9C-0.1 -7.9 1.1 -7.9 2 -7.8C2.8 -7.6 3.5 -7.2 4.1 -6.9C4.7 -6.5 5.3 -6 5.8 -5.5C6.2 -5 6.5 -4.6 6.9 -4C7.2 -3.5 7.5 -3 7.7 -2.3C7.9 -1.5 8 -0.4 8 0.3C8 1 7.8 1.6 7.8 2C7.7 2.5 7.3 2.4 7.4 2.9C7.5 3.5 8.2 4.6 8.4 5.3C8.5 6 8.6 6.4 8.4 7.1C8.3 7.8 8.2 8.4 7.7 9.3C7.3 10.2 6.5 11.7 5.9 12.6C5.3 13.5 5.1 13.8 4.1 14.7C3.1 15.6 1.3 17.2 0 18.1C-1.3 18.9 -2.8 19.3 -3.9 19.8C-5 20.2 -5.9 20.4 -6.8 20.6C-7.8 20.8 -8.6 21 -9.7 21C-10.7 21.1 -12.2 21 -13.4 20.8C-14.5 20.6 -15.6 20.3 -16.6 20C-17.6 19.6 -18.7 18.9 -19.2 18.5C-19.8 18.2 -19.7 18.2 -19.9 17.8C-20.2 17.3 -20.6 16.6 -20.6 15.9C-20.6 15.2 -20.7 14.6 -19.9 13.4C-19.1 12.1 -16.8 9.6 -15.8 8.3C-14.8 7 -15.4 6.7 -14.1 5.5C-12.7 4.3 -8.9 1.8 -7.9 0.9C-6.9 -0.1 -8.1 0.4 -8.1 -0.1C-8.1 -0.6 -8 -1.6 -7.8 -2.3C-7.6 -2.9 -7.4 -3.5 -7 -4C-6.7 -4.6 -6.4 -5.1 -5.9 -5.6C-5.4 -6.1 -4.6 -6.6 -4 -7C-3.4 -7.4 -2.7 -7.6 -2.1 -7.7C-1.6 -7.9 -1.5 -7.9 -0.8 -7.9ZM-1.2 0.4C-1.2 0.5 -1.3 0.8 -1.2 0.9C-1.1 0.9 -0.8 0.8 -0.7 0.8C-0.6 0.7 -0.7 0.5 -0.8 0.5C-0.9 0.4 -1.1 0.4 -1.2 0.4ZM-0.2 0.6C-0.2 0.7 -0.3 0.8 -0.2 0.9C-0.2 0.9 -0 0.9 0 0.9C0.1 0.9 0.1 0.7 0 0.7C0 0.6 -0.1 0.6 -0.2 0.6Z", "outline": "M-10.1 1.6C-9.5 1.7 -8.7 1.8 -8.4 1.9C-8.1 2 -7.6 1.9 -8.1 2.3C-8.7 2.8 -10.7 4 -11.7 4.8C-12.7 5.5 -13.3 6.1 -13.9 6.9C-14.4 7.6 -14.3 7.9 -15.2 9.2C-16.1 10.4 -18.5 13.1 -19.3 14.2C-20 15.4 -19.6 15.4 -19.6 15.9C-19.6 16.4 -19.4 16.7 -19.3 17C-19.1 17.3 -19.1 17.4 -18.7 17.7C-18.3 17.9 -17.6 18.4 -17 18.6C-16.4 18.9 -15.9 19.1 -15.2 19.3C-14.6 19.5 -14.1 19.6 -13.2 19.7C-12.3 19.8 -10.6 19.9 -9.9 19.9C-9.1 19.9 -9.6 20 -8.7 19.8C-7.8 19.6 -5.6 19.2 -4.3 18.8C-3 18.3 -1.7 17.8 -0.8 17.3C0.2 16.7 0.6 16.5 1.6 15.7C2.5 14.8 4 13.4 4.9 12.2C5.8 11 6.6 9 7 8.3C7.5 7.7 7.1 8.1 7.3 8.4C7.6 8.6 8.5 9.5 8.8 9.8C9 10.2 9.1 9.8 8.7 10.4C8.4 11.1 7.7 12.6 6.8 13.6C5.9 14.7 4.4 16.1 3.3 17C2.2 17.9 1.4 18.5 0.3 19.1C-0.8 19.7 -1.9 20.2 -3.2 20.6C-4.5 21.1 -6 21.5 -7.3 21.7C-8.6 21.9 -9.7 22 -10.9 21.9C-12.2 21.9 -13.7 21.7 -14.9 21.5C-16.1 21.3 -17.2 20.9 -18.1 20.5C-18.9 20.2 -19.3 19.9 -19.8 19.5C-20.3 19.1 -20.8 18.5 -21.1 18.1C-21.3 17.8 -21.4 17.5 -21.5 17.2C-21.6 16.9 -21.6 16.8 -21.6 16.3C-21.6 15.8 -21.7 15.1 -21.4 14.3C-21.1 13.6 -20.6 12.7 -19.9 11.6C-19.1 10.5 -17.4 8.8 -16.7 7.9C-16 7 -16.3 6.8 -15.8 6C-15.2 5.2 -14 3.7 -13.4 3C-12.7 2.3 -12.3 2.1 -11.7 1.9C-11.2 1.6 -10.7 1.6 -10.1 1.6Z", "lines": "", "shade": "M-1 3.4C-0.8 3.4 -0.7 3.4 -0.7 3.6C-0.7 3.8 -1.3 4.3 -1 4.5C-0.7 4.6 0.8 4.2 1 4.5C1.3 4.7 0.8 5.8 0.5 6C0.2 6.1 -0.5 5.7 -0.8 5.6C-1.1 5.4 -1 5 -1.4 4.9C-1.7 4.8 -2.4 5.1 -2.6 5C-2.8 4.9 -2.6 4.6 -2.4 4.5C-2.3 4.3 -1.9 4.4 -1.7 4.3C-1.6 4.2 -1.8 3.9 -1.6 3.8C-1.5 3.6 -1.1 3.4 -1 3.4ZM3.4 3.7C3.8 3.5 4.4 4 4.8 4C5.2 4 5.5 3.5 5.9 3.7C6.3 3.9 6.9 4.8 7.1 5.4C7.3 5.9 7.3 6.6 7.2 7.2C7.1 7.8 6.7 8.4 6.6 8.9C6.4 9.3 6.4 9.5 6.1 9.8C5.8 10.2 5.1 10.8 4.9 10.9C4.6 11 4.6 10.9 4.6 10.6C4.7 10.3 5.1 9.5 5.1 9C5.1 8.5 4.6 8 4.6 7.7C4.5 7.4 5 7.2 4.8 6.9C4.5 6.7 3.6 6.4 3.2 6.1C2.9 5.9 2.5 5.7 2.6 5.2C2.6 4.8 3.1 3.9 3.4 3.7Z", "light": "", "spots": "M1.2 7.7C1.4 7.7 1.4 7.6 1.6 7.8C1.8 7.9 2 8.1 2.4 8.6C2.7 9.1 3.6 10.3 3.7 10.7C3.9 11.2 3.6 11.2 3.2 11.4C2.9 11.6 2.1 11.9 1.7 11.9C1.3 12 1.1 11.9 0.8 11.8C0.5 11.6 0 11.2 -0.2 11C-0.4 10.8 -0.4 10.9 -0.4 10.5C-0.3 10.1 -0.2 9.1 -0.1 8.7C0.1 8.2 0.3 8.1 0.5 7.9C0.7 7.7 1 7.7 1.2 7.7ZM-4.5 8.5C-4.1 8.4 -3.4 8.4 -3.1 8.6C-2.8 8.8 -2.5 9.4 -2.5 9.8C-2.4 10.1 -2.5 10.2 -2.7 10.4C-2.9 10.7 -3.3 11.1 -3.6 11.3C-3.9 11.5 -4 11.6 -4.3 11.6C-4.6 11.5 -5.3 11.4 -5.6 11.2C-5.8 11 -6 10.6 -5.9 10.2C-5.9 9.9 -5.4 9.2 -5.2 8.9C-4.9 8.6 -4.8 8.5 -4.5 8.5ZM-2.4 13C-2 12.9 -1.3 13.1 -1 13.3C-0.6 13.5 -0.4 13.9 -0.3 14.1C-0.2 14.4 -0.3 14.6 -0.3 14.8C-0.4 15 -0.5 15.2 -0.7 15.4C-0.9 15.6 -1.2 16 -1.6 16.2C-1.9 16.4 -2.2 16.5 -2.5 16.6C-2.9 16.7 -3.2 16.7 -3.6 16.6C-4 16.4 -4.5 16 -4.7 15.8C-4.9 15.6 -4.9 15.6 -4.7 15.2C-4.6 14.9 -4.2 14 -3.8 13.6C-3.4 13.3 -2.9 13 -2.4 13ZM-8.2 13.5C-7.9 13.4 -7.7 13.3 -7.5 13.5C-7.3 13.6 -6.8 14.1 -6.8 14.4C-6.7 14.8 -6.9 15.3 -7.1 15.6C-7.4 15.9 -7.8 16.1 -8.1 16.3C-8.4 16.4 -8.7 16.4 -9 16.4C-9.2 16.3 -9.5 16.2 -9.8 16.1C-10 15.9 -10.2 15.7 -10.3 15.4C-10.4 15.2 -10.3 14.8 -10.1 14.5C-9.9 14.2 -9.4 13.8 -9 13.7C-8.7 13.5 -8.4 13.5 -8.2 13.5Z"},
      under: {"pivot": [90, 130], "shape": "M6.3 -5C7 -5.1 9.1 -5.1 9.7 -5C10.3 -5 10.2 -5.2 10.2 -4.8C10.2 -4.4 9.6 -3 9.5 -2.6C9.4 -2.1 9.7 -2.1 9.6 -1.9C9.6 -1.7 8.8 -1.9 9.1 -1.3C9.4 -0.7 10.6 0.8 11.4 1.5C12.1 2.3 13.2 2.6 13.7 3.2C14.3 3.7 14.4 3.6 14.6 4.9C14.8 6.2 15 9.7 14.9 10.9C14.9 12.1 15 11.6 14.3 11.9C13.6 12.2 12.5 12.6 10.9 13C9.3 13.4 6.7 14 4.6 14.3C2.5 14.5 0.3 14.6 -1.8 14.7C-3.9 14.7 -6.3 14.6 -8 14.5C-9.6 14.4 -10 14.3 -11.8 14.1C-13.5 13.8 -17.1 13.1 -18.4 12.8C-19.7 12.5 -19.2 12.2 -19.4 12C-19.7 11.8 -19.7 11.7 -19.7 11.4C-19.7 11.1 -19.6 10.7 -19.7 10C-19.7 9.4 -20.2 8.2 -20.2 7.7C-20.2 7.2 -20 7.3 -19.9 7.3C-19.7 7.3 -19.4 7.8 -19.2 7.8C-19 7.8 -18.5 7.4 -18.5 7.3C-18.6 7.2 -19.2 7.1 -19.3 7C-19.4 6.9 -19.4 6.7 -19.2 6.5C-19 6.4 -20 6.4 -18.1 6.2C-16.3 6 -10.2 5.5 -8.1 5.2C-5.9 4.9 -6.6 5 -5.2 4.5C-3.9 4.1 -1.4 3.3 0.1 2.6C1.7 2 2.9 1.2 3.8 0.6C4.8 -0.1 5.4 -0.5 5.8 -1.4C6.2 -2.2 5.9 -3.9 6 -4.5C6.1 -5.1 5.7 -4.9 6.3 -5Z", "outline": "M-20.9 8.1C-20.6 8 -19.6 8 -19.3 8.1C-19 8.1 -19.1 8 -19 8.3C-18.9 8.6 -18.6 9.3 -18.6 9.8C-18.5 10.3 -18.7 11 -18.6 11.3C-18.6 11.6 -19.5 11.4 -18.3 11.7C-17.2 12 -13.6 12.7 -11.6 13C-9.6 13.3 -8.4 13.4 -6.3 13.5C-4.2 13.6 -1.3 13.6 0.8 13.5C2.9 13.4 4.2 13.3 6.3 12.9C8.4 12.5 12.1 11.4 13.3 11.2C14.6 11 13.6 11.3 13.7 11.6C13.8 11.9 14 12.7 14 13C13.9 13.3 13.8 13.2 13.4 13.4C13 13.6 13 13.6 11.8 13.9C10.5 14.2 7.4 14.9 5.9 15.1C4.4 15.4 4.2 15.4 2.8 15.6C1.3 15.7 -1.8 15.7 -2.9 15.8C-4 15.8 -3.3 16 -3.7 16C-4.1 16.1 -4.9 16 -5.3 15.9C-5.8 15.9 -5.4 15.7 -6.2 15.6C-7 15.5 -8.2 15.6 -10.1 15.3C-12.1 15.1 -16.4 14.1 -17.8 13.9C-19.3 13.8 -18.4 14.2 -18.7 14.2C-19.1 14.1 -19.6 13.9 -20 13.6C-20.3 13.3 -20.7 13 -20.8 12.4C-20.9 11.8 -20.6 10.8 -20.6 10.1C-20.7 9.5 -21 8.7 -21.1 8.4C-21.1 8 -21.2 8.1 -20.9 8.1Z", "lines": ""},
      neck: {"pivot": [126, 116], "shape": "M-14 -26C-8.3 -25.8 14.2 -24.6 19.9 -24C25.5 -23.4 20.1 -24.7 19.9 -22.5C19.8 -20.4 19.2 -13.1 19 -10.9C18.7 -8.7 18.7 -9.7 18.6 -9.4C18.6 -9 18.7 -9.1 18.8 -9C19 -8.9 19.3 -8.9 19.4 -8.8C19.5 -8.7 19.5 -8.4 19.4 -8.3C19.3 -8.1 19.2 -8 18.8 -7.8C18.5 -7.7 17.9 -7.5 17.2 -7.4C16.4 -7.3 14.8 -7.4 14.2 -7.1C13.6 -6.8 14.3 -6.4 13.8 -5.7C13.2 -5.1 11.7 -3.9 11 -3.2C10.3 -2.4 10.1 -2.3 9.5 -1.3C9 -0.2 8.1 2.2 7.6 3C7.2 3.9 7.4 3.6 6.9 3.9C6.4 4.2 5.2 4.5 4.6 4.6C3.9 4.7 3.4 4.6 2.9 4.5C2.4 4.4 1.8 4 1.4 4C1.1 3.9 0.9 4.1 0.7 4C0.4 4 0.2 3.8 -0.2 3.7C-0.7 3.6 -1.5 3.6 -2 3.6C-2.5 3.6 -2.8 3.8 -3.1 3.9C-3.5 3.9 -3.6 3.5 -3.9 3.7C-4.3 3.8 -4.8 4.4 -5.2 4.6C-5.6 4.9 -6.3 5 -6.6 5.2C-6.8 5.4 -6.7 5.3 -6.5 5.6C-6.3 5.8 -5.5 6.5 -5.2 6.8C-5 7.1 -5.1 7.3 -5.2 7.4C-5.3 7.5 -5.2 7.8 -5.6 7.5C-6 7.3 -7.3 6.3 -7.7 6C-8.1 5.6 -8.1 5.7 -8.1 5.5C-8.2 5.3 -8.1 4.8 -8.2 4.7C-8.4 4.6 -8.7 4.9 -9 4.9C-9.3 4.8 -9.3 4.9 -9.9 4.5C-10.5 4.1 -11.9 2.9 -12.4 2.6C-12.9 2.2 -12.7 2.3 -12.7 2.2C-12.7 2.1 -12.7 1.9 -12.5 1.9C-12.4 1.8 -11.9 1.9 -11.6 1.8C-11.4 1.7 -11.3 1.6 -11.3 1.5C-11.3 1.3 -11 1 -11.6 0.8C-12.3 0.5 -14.7 0.1 -15.5 0C-16.3 -0.1 -16.2 0.2 -16.4 0.2C-16.6 0.2 -16.6 0.2 -16.6 0C-16.6 -0.1 -16.6 -0.4 -16.4 -0.7C-16.2 -1 -15.7 0.5 -15.4 -1.7C-15.1 -4 -14.8 -12.2 -14.7 -14.3C-14.5 -16.4 -14.8 -14.7 -14.4 -14.4C-13.9 -14.1 -12.4 -12.8 -11.9 -12.5C-11.4 -12.1 -11.5 -12.3 -11.4 -12.3C-11.2 -12.3 -11.1 -12.5 -11.1 -12.6C-11.1 -12.7 -11 -12.7 -11.4 -13C-11.7 -13.3 -12.9 -13.8 -13.4 -14.2C-14 -14.7 -14.5 -13.9 -14.6 -15.6C-14.7 -17.4 -14.3 -23.1 -14.2 -24.8C-14.1 -26.5 -19.7 -26.1 -14 -26ZM-9 1.2C-9.9 1.2 -9.3 1.4 -9.2 1.7C-9.1 2 -8.9 2.6 -8.5 3C-8.1 3.4 -7.8 4.1 -7 4.1C-6.1 4.1 -4.3 3.2 -3.6 2.9C-3 2.7 -3.3 2.7 -3.3 2.6C-3.3 2.4 -2.7 2.3 -3.6 2.1C-4.6 1.9 -8.1 1.3 -9 1.2ZM-10.4 2.5C-10.4 2.6 -10.5 2.8 -10.4 2.8C-10.4 2.9 -10.2 3 -10.1 2.9C-10 2.9 -10 2.6 -10 2.6C-10.1 2.5 -10.3 2.5 -10.4 2.5ZM-2.1 6.4C-1.8 6.3 -2 6.2 -0.9 6.3C0.2 6.5 3.5 7.2 4.5 7.2C5.5 7.3 5 6.7 5.2 6.7C5.3 6.7 5.3 7.1 5.5 7.1C5.8 7.1 6.5 6.9 6.7 6.9C6.9 6.9 7 6.7 6.9 7C6.8 7.4 6.5 8.3 6 9.1C5.6 9.9 4.5 11.3 4 11.7C3.6 12.2 3.9 11.9 3.4 12C2.9 12 1.5 12.1 1 12C0.4 11.9 0.2 11.6 0.1 11.4C-0.1 11.2 0.2 11.1 0.1 10.9C-0 10.6 0 10.6 -0.5 10C-1 9.3 -2.6 7.4 -2.9 6.9C-3.3 6.3 -2.9 6.6 -2.8 6.6C-2.7 6.5 -2.4 6.4 -2.1 6.4Z", "outline": "M11 -8.1C11.4 -8.1 11.5 -8.2 12.3 -8.1C13 -8 14.4 -7.6 15.5 -7.5C16.6 -7.3 17.9 -7.4 18.6 -7.4C19.4 -7.4 19.6 -7.6 19.9 -7.6C20.2 -7.6 20.8 -7.6 20.2 -7.3C19.5 -7.1 17 -6.7 15.8 -6.1C14.6 -5.6 13.8 -4.7 12.9 -3.9C12.1 -3.1 11.4 -2.2 10.8 -1.4C10.2 -0.6 9.6 0.5 9.4 1.1C9.2 1.6 9.6 1.5 9.5 2C9.4 2.5 8.8 3.7 8.6 4.1C8.4 4.5 8.6 4.3 8.3 4.3C7.9 4.3 6.9 4.3 6.4 4.2C6 4.1 5.8 3.9 5.6 3.8C5.5 3.6 5.4 3.6 5.6 3.4C5.7 3.2 6.2 3.4 6.6 2.7C7.1 1.9 7.6 0.1 8.1 -1C8.7 -2 9.1 -2.7 10 -3.6C10.8 -4.5 12.5 -6 13 -6.5C13.4 -7.1 13.3 -6.6 12.8 -6.7C12.3 -6.9 10.4 -7.2 9.9 -7.4C9.4 -7.5 9.8 -7.5 9.8 -7.6C9.8 -7.7 9.7 -7.8 9.9 -7.9C10.1 -7.9 10.6 -8 11 -8.1ZM-0.2 2.8C-0.1 2.6 -0.5 2.5 0.2 2.7C0.9 2.8 3.4 3.3 4.1 3.5C4.8 3.7 4.5 3.7 4.3 3.8C4.2 4 3.9 4.4 3.1 4.5C2.3 4.5 0.4 4.1 -0.2 3.9C-0.8 3.8 -0.7 3.7 -0.7 3.5C-0.7 3.3 -0.4 2.9 -0.2 2.8Z", "lines": "", "shade": "M1.7 -13.7C3.3 -13.7 3.3 -12.8 4.7 -12.4C6.1 -12 8.6 -11.9 10.1 -11.4C11.7 -11 12.7 -10.3 14 -9.9C15.4 -9.6 17.5 -9.7 18.2 -9.6C19 -9.4 20 -9.2 18.3 -9C16.6 -8.7 8.9 -8.4 8 -8C7 -7.6 12.4 -7.4 12.6 -6.4C12.7 -5.5 9.6 -3.1 8.9 -2.4C8.2 -1.7 8.7 -2.3 8.4 -2.3C8 -2.3 8 -2.1 6.8 -2.3C5.7 -2.5 2.7 -3.2 1.4 -3.6C0.1 -4 0.1 -4 -1 -4.6C-2.1 -5.1 -4.5 -6.4 -5.4 -7C-6.2 -7.6 -5.7 -8.2 -6.1 -8.4C-6.4 -8.6 -7.1 -9 -7.5 -8.3C-8 -7.6 -8.2 -5.3 -8.6 -4.2C-9.1 -3 -9.9 -1.9 -10.3 -1.3C-10.7 -0.7 -10.7 -0.8 -11 -0.7C-11.2 -0.5 -11.7 -0.6 -11.9 -0.4C-12.1 -0.2 -11.6 0.5 -12.1 0.5C-12.6 0.6 -14.5 0.3 -14.8 0C-15.1 -0.2 -14.2 -0.8 -13.8 -1C-13.4 -1.2 -12.8 -1.2 -12.6 -1.3C-12.4 -1.5 -12.7 -1.7 -12.5 -1.9C-12.3 -2.2 -11.7 -2.5 -11.3 -3C-10.9 -3.6 -10.4 -4.4 -10 -5.3C-9.7 -6.1 -9.4 -7 -9.3 -8C-9.1 -9 -9.5 -10.8 -9.2 -11.3C-8.9 -11.7 -8 -10.7 -7.6 -10.7C-7.3 -10.8 -7.4 -11.3 -7.2 -11.5C-6.9 -11.7 -6.4 -11.9 -6.1 -12C-5.8 -12.1 -6.5 -11.6 -5.2 -11.9C-3.9 -12.2 0 -13.6 1.7 -13.7Z", "light": "", "spots": ""},
      plastron: {"pivot": [90, 130], "shape": "M44 -8C44.1 -8.1 44.3 -8 44.4 -7.9C44.5 -7.7 44.7 -7.9 44.5 -7.2C44.2 -6.6 43.6 -4.9 42.8 -3.8C42.1 -2.7 40.9 -1.4 40.1 -0.6C39.3 0.3 38.6 0.8 38.1 1.2C37.7 1.5 37.8 1.5 37.4 1.5C37.1 1.4 36.7 1.5 36.3 0.8C35.8 -0 35.3 -1.9 34.5 -3.2C33.8 -4.6 32.1 -6.5 31.7 -7.1C31.2 -7.8 31.7 -7.4 31.8 -7.4C31.9 -7.4 32.1 -7.2 32.4 -7.2C32.6 -7.3 32.9 -7.6 33.2 -7.8C33.6 -7.9 33.5 -8.1 34.7 -8C35.9 -7.9 39.2 -7.1 40.3 -7.1C41.3 -7.1 40.7 -7.9 41.1 -7.9C41.4 -8 41.7 -7.4 42.1 -7.3C42.6 -7.3 43.3 -7.5 43.6 -7.7C43.9 -7.8 43.8 -8 44 -8Z", "outline": "M40.6 -10.4C41 -10.5 41 -10.5 41.5 -10.4C42 -10.3 43.4 -10 43.6 -9.8C43.8 -9.6 43.3 -9.4 42.8 -9.2C42.4 -9 41.7 -8.6 41 -8.6C40.3 -8.5 39.6 -8.6 38.6 -8.8C37.7 -9 35.9 -9.4 35.3 -9.6C34.7 -9.8 35 -9.8 35 -9.9C35 -10 34.8 -10.3 35.5 -10.3C36.2 -10.3 38.3 -9.7 39.2 -9.8C40.1 -9.8 40.2 -10.3 40.6 -10.4ZM44.1 -9.7C44.2 -10 44.3 -9.8 44.5 -9.7C44.6 -9.6 44.8 -9.6 45.1 -9.3C45.3 -9 45.7 -8.4 45.8 -8C45.9 -7.7 45.9 -7.7 45.7 -7.1C45.5 -6.6 45.1 -5.7 44.7 -4.9C44.3 -4.1 43.7 -3.2 43.2 -2.5C42.7 -1.7 42.5 -1.4 41.7 -0.6C41 0.2 39.3 1.7 38.7 2.2C38.1 2.7 38.2 2.6 38 2.4C37.8 2.3 37.6 1.5 37.5 1.2C37.4 1 37 1.2 37.5 0.7C38 0.1 39.7 -1.4 40.5 -2.3C41.2 -3.1 41.6 -3.7 42 -4.3C42.4 -4.8 42.5 -4.9 42.8 -5.6C43.1 -6.2 43.7 -7.4 43.9 -8.1C44.1 -8.8 44 -9.4 44.1 -9.7Z", "lines": "", "shade": "", "seams": "M40.9 -7.9C41.3 -8.5 41.4 -7.9 41.4 -7.7C41.5 -7.6 41.6 -7.3 41.5 -6.9C41.4 -6.4 41.2 -5.7 40.8 -4.9C40.4 -4.1 39.8 -2.9 39.2 -2.1C38.6 -1.2 37.6 0.1 37.2 0.4C36.9 0.6 36.5 0.1 36.9 -0.6C37.2 -1.3 38.6 -2.8 39.3 -4C40 -5.2 40.6 -7.3 40.9 -7.9Z"},
      flipFR: {"pivot": [110, 120], "shape": "M-0.8 -8C-0.1 -8 1.2 -8 1.9 -7.8C2.7 -7.7 3.5 -7.3 3.7 -7C3.9 -6.7 3.5 -6.5 3.1 -6.2C2.7 -5.9 1.9 -5.5 1.5 -5.2C1.1 -4.8 1 -4.5 1 -4.3C0.9 -4.1 0.6 -4.1 1.1 -3.9C1.6 -3.8 3.4 -3.4 4 -3.4C4.5 -3.5 4 -4.3 4.5 -4.2C4.9 -4.1 5.2 -3.1 6.6 -2.7C8 -2.3 11.7 -2 12.9 -1.8C14.2 -1.5 14.1 -1.5 14.2 -1.2C14.3 -1 14.3 -0.8 13.6 -0.5C12.8 -0.1 10.3 0.7 9.5 1C8.8 1.3 8.6 0.7 9.2 1.4C9.8 2.1 12.1 4.1 13.1 5.3C14 6.5 14.4 7.2 15 8.4C15.6 9.7 16.4 11.4 16.8 12.7C17.1 14.1 17.2 15.1 17.3 16.5C17.4 17.9 17.4 19.6 17.2 21.2C17 22.8 16.5 24.6 16.1 26C15.6 27.4 15 28.6 14.4 29.7C13.9 30.8 13.1 32 12.6 32.7C12.1 33.5 12.3 33.4 11.4 34.3C10.6 35.2 8.8 37.1 7.5 38.1C6.2 39.1 4.9 39.7 3.8 40.2C2.6 40.7 1.5 40.9 0.7 41C0 41.1 -0.3 41 -0.6 41C-1 40.9 -1.1 40.9 -1.5 40.7C-1.9 40.4 -2.4 40 -2.8 39.6C-3.1 39.1 -3.5 39.7 -3.6 38C-3.7 36.3 -3.4 31.6 -3.4 29.6C-3.5 27.6 -3.6 27.7 -3.9 26.2C-4.2 24.7 -5 22.5 -5.2 20.6C-5.5 18.7 -5.4 15.9 -5.5 14.7C-5.6 13.4 -5.7 13.5 -5.9 13C-6 12.5 -6.1 12 -6.4 11.9C-6.7 11.7 -7.2 12.3 -7.7 12.2C-8.1 12.2 -8.4 11.8 -8.9 11.3C-9.4 10.8 -10.2 9.6 -10.6 9C-11 8.4 -11 7.9 -11.1 7.5C-11.2 7.2 -11.2 7.1 -11.1 6.8C-11 6.4 -11 6.5 -10.5 5.6C-10 4.7 -8.4 2.3 -8 1.4C-7.6 0.4 -8.1 0.4 -8.1 -0.1C-8.1 -0.6 -8.1 -1 -7.9 -1.7C-7.7 -2.4 -7.2 -3.6 -6.9 -4.3C-6.5 -4.9 -6.2 -5.3 -5.7 -5.7C-5.3 -6.2 -4.7 -6.6 -4.1 -7C-3.5 -7.3 -2.7 -7.6 -2.1 -7.8C-1.5 -8 -1.4 -8 -0.8 -8ZM5.4 -1.8C5.3 -1.7 5.1 -1.3 5.2 -1.2C5.3 -1 5.7 -0.7 5.9 -0.7C6.1 -0.6 6.2 -0.6 6.3 -0.7C6.4 -0.7 6.4 -0.8 6.4 -1C6.3 -1.1 6.1 -1.5 5.9 -1.6C5.8 -1.8 5.6 -1.8 5.4 -1.8Z", "outline": "M4.3 -4.4C4.6 -4.3 5.3 -3.9 5.7 -3.6C6.1 -3.3 6.5 -2.8 6.8 -2.4C7.1 -2 7.2 -1.4 7.5 -1.1C7.7 -0.7 7.9 -0.6 8.2 -0.4C8.5 -0.2 8.3 0.2 9.1 0C10 -0.1 12.6 -1.2 13.5 -1.5C14.5 -1.7 14.4 -1.5 14.7 -1.5C15 -1.5 15.4 -1.4 15.6 -1.2C15.7 -1.1 15.6 -0.8 15.5 -0.6C15.4 -0.3 15.3 0.1 14.9 0.3C14.5 0.4 13.7 0.4 13.2 0.5C12.7 0.6 12.2 0.8 11.9 0.9C11.5 1.1 11.3 1.3 11.1 1.4C11 1.5 10.6 1.2 11 1.7C11.5 2.1 13.1 3.5 13.7 4.1C14.4 4.8 14.5 5.1 14.8 5.6C15.1 6 15.1 5.9 15.6 6.9C16.1 7.8 17.2 10.2 17.7 11.2C18.1 12.1 18 11.7 18.2 12.5C18.3 13.3 18.3 15.2 18.4 15.9C18.4 16.7 18.6 16.2 18.7 16.8C18.7 17.4 18.8 18.3 18.7 19.4C18.6 20.4 18.4 22 18.1 23.4C17.8 24.7 17.4 26.1 16.9 27.4C16.4 28.7 15.8 30 15.1 31.2C14.4 32.4 13.6 33.6 12.6 34.7C11.7 35.8 10.5 37 9.5 37.8C8.6 38.7 7.7 39.3 6.8 39.8C5.9 40.3 5.2 40.7 4.4 41C3.6 41.3 2.8 41.6 2 41.8C1.3 41.9 0.5 42 -0.1 41.9C-0.8 41.9 -1.3 41.7 -1.8 41.5C-2.3 41.3 -2.6 41.2 -3 40.9C-3.3 40.6 -3.7 40.2 -3.9 39.9C-4.1 39.5 -4.2 39.2 -4.3 38.8C-4.5 38.3 -4.7 38.4 -4.7 37.1C-4.7 35.9 -4.4 32.7 -4.4 31.3C-4.4 29.9 -4.3 30.1 -4.5 28.8C-4.7 27.6 -5.3 24.7 -5.6 23.6C-5.9 22.6 -6.1 23 -6.2 22.7C-6.4 22.3 -6.5 21.9 -6.5 21.6C-6.5 21.3 -6.2 21.2 -6.2 20.7C-6.2 20.2 -6.4 19.7 -6.4 18.7C-6.5 17.6 -6 15.5 -6.6 14.4C-7.1 13.2 -9 12.5 -9.7 11.8C-10.4 11.2 -10.6 10.9 -10.7 10.6C-10.9 10.3 -10.8 10.2 -10.6 10C-10.5 9.8 -10 9.4 -9.8 9.2C-9.6 9.1 -9.7 8.9 -9.4 9.2C-9.1 9.5 -8.2 10.6 -7.9 11C-7.5 11.3 -7.4 11.3 -7.3 11.3C-7.1 11.4 -7.1 11.6 -7.1 11.2C-7.2 10.7 -7.5 9.2 -7.6 8.8C-7.6 8.4 -7.5 8.6 -7.5 8.6C-7.4 8.5 -7.4 8.4 -7.2 8.5C-7 8.7 -6.7 8.9 -6.3 9.5C-6 10.1 -5.4 11.1 -5 11.9C-4.7 12.8 -4.5 13.1 -4.4 14.5C-4.2 15.9 -4.5 18.1 -4.2 20.4C-3.8 22.7 -2.8 26.3 -2.5 28.2C-2.1 30.2 -2.3 30.6 -2.3 32C-2.4 33.3 -2.6 35.5 -2.6 36.4C-2.6 37.4 -2.5 37.5 -2.4 37.9C-2.3 38.3 -2.2 38.6 -2 38.9C-1.7 39.2 -1.4 39.6 -0.9 39.8C-0.3 39.9 0.6 39.9 1.3 39.8C2.1 39.7 2.7 39.6 3.7 39.1C4.7 38.7 6.4 37.7 7.4 37C8.4 36.3 8.8 35.8 9.5 35.2C10.1 34.5 10.5 34.3 11.2 33.2C12 32.2 13.2 30.1 13.8 29C14.5 27.9 14.7 27.2 15 26.3C15.3 25.5 15.5 24.9 15.8 23.9C16 22.8 16.3 21.5 16.4 20.2C16.5 19 16.5 17.4 16.4 16.3C16.4 15.3 16.3 14.8 16.1 14C15.9 13.2 15.7 12.2 15.4 11.4C15.1 10.6 14.9 10 14.5 9.2C14.1 8.5 13.8 7.7 13.2 6.9C12.6 6 11.7 4.9 10.7 3.9C9.7 2.9 8.1 1.8 7 1C5.9 0.2 4.8 -0.4 4.2 -0.8C3.6 -1.2 3.6 -1.3 3.4 -1.5C3.3 -1.7 3.3 -1.9 3.3 -2C3.3 -2.2 3.2 -2.3 3.5 -2.3C3.7 -2.4 4.6 -2.2 4.7 -2.3C4.9 -2.5 4.6 -3.1 4.5 -3.4C4.4 -3.7 4.1 -3.8 4.1 -4C4.1 -4.1 4.1 -4.4 4.3 -4.4Z", "lines": "", "shade": "M1.1 -3.8C1.6 -3.8 3.2 -3.6 3.8 -3.4C4.3 -3.2 4.5 -2.7 4.4 -2.5C4.2 -2.4 3.4 -2.7 3.1 -2.6C2.8 -2.5 3 -2.2 2.5 -2C2 -1.9 1 -1.9 0.4 -1.7C-0.2 -1.5 -0.2 -1.6 -1.1 -1C-2 -0.3 -4.4 1.7 -5.1 2.4C-5.8 3.1 -5.1 3.1 -5.2 3.4C-5.4 3.8 -5.8 4 -6 4.4C-6.2 4.7 -6.2 5 -6.2 5.5C-6.1 5.9 -6.3 6 -5.8 7.1C-5.3 8.1 -3.9 10.1 -3.1 12C-2.4 14 -1.6 17.5 -1.4 18.8C-1.1 20 -1.6 19.3 -1.6 19.6C-1.7 20 -1.6 20.7 -1.4 21.1C-1.3 21.5 -1 21.4 -0.8 22.2C-0.7 23 -0.7 25.1 -0.6 26C-0.4 26.9 0 27 0.1 27.8C0.3 28.5 0.2 30 0.2 30.7C0.2 31.4 0.2 31.5 0.1 31.8C-0 32 -0.3 32.1 -0.4 32.3C-0.4 32.6 -0.1 32.9 -0.1 33.4C-0.1 33.9 -0.5 34.9 -0.5 35.5C-0.5 36.1 -0.3 36.6 -0.1 36.9C0.1 37.3 0.1 37.4 0.5 37.5C0.8 37.6 1.3 37.7 1.9 37.7C2.5 37.7 3.2 37.6 3.9 37.4C4.5 37.3 5.3 36.8 5.7 36.7C6.1 36.6 6.3 36.6 6.1 36.9C5.9 37.2 4.9 38.2 4.4 38.4C3.8 38.7 3.5 38.3 2.9 38.5C2.3 38.6 1.4 39.2 0.9 39.4C0.4 39.6 0.3 39.6 -0.1 39.5C-0.6 39.4 -1.3 39.1 -1.7 38.6C-2.1 38.1 -2.4 37.9 -2.4 36.4C-2.5 35 -2.1 31.1 -2 29.9C-1.9 28.7 -1.6 29.4 -1.6 29C-1.5 28.7 -1.6 28.2 -1.7 27.9C-1.8 27.6 -2.2 27.5 -2.3 27.2C-2.4 27 -2.1 26.8 -2.3 26.4C-2.4 25.9 -2.8 25.3 -3 24.5C-3.1 23.8 -3.1 22.4 -3.2 21.7C-3.4 21 -3.9 21.7 -4 20.6C-4.2 19.5 -4.2 16 -4.2 15C-4.2 13.9 -3.9 14.8 -3.9 14.5C-4 14.1 -3.9 14 -4.4 12.8C-4.9 11.7 -6.5 8.4 -7.1 7.5C-7.7 6.7 -7.6 7.4 -7.8 7.5C-7.9 7.7 -7.7 8.2 -7.9 8.4C-8 8.6 -8.4 8.9 -8.6 8.9C-8.9 8.8 -9.3 8.5 -9.4 8.1C-9.6 7.8 -9.9 7.7 -9.5 6.7C-9.1 5.7 -7.5 3 -7 2.1C-6.4 1.2 -6.5 1.4 -6.3 1.2C-6.1 1.1 -5.8 1.2 -5.6 1.1C-5.5 0.9 -5.6 0.6 -5.4 0.3C-5.3 0.1 -5.5 0.2 -4.8 -0.4C-4 -0.9 -1.7 -2.5 -0.9 -3.1C-0.1 -3.6 -0.2 -3.5 0.1 -3.6C0.3 -3.6 0.5 -3.3 0.6 -3.4C0.8 -3.4 0.6 -3.8 1.1 -3.8Z", "light": "M4 -0.4C4.2 -0.4 4.3 -0.5 5.2 0C6 0.6 7.9 1.7 9.2 2.8C10.5 3.9 12 5.4 13 6.8C14 8.1 14.6 9.5 15.2 11.2C15.8 12.8 16.2 14.7 16.3 16.6C16.4 18.5 16.3 20.6 15.9 22.6C15.5 24.5 14.8 26.6 14.1 28.2C13.4 29.9 12.7 31 11.7 32.2C10.7 33.5 8.8 35.3 8.2 35.8C7.5 36.4 7.2 36.4 7.6 35.5C8.1 34.6 10.2 32.1 11.1 30.4C12 28.7 12.7 27.2 13.1 25.5C13.6 23.9 13.8 21.6 14.1 20.5C14.3 19.5 14.5 19.8 14.6 19.2C14.7 18.5 15 18 14.6 16.4C14.3 14.9 13.2 11.6 12.6 10C12 8.4 11.5 7.7 11 6.9C10.5 6.1 10.9 6.3 9.8 5.2C8.7 4.1 5.3 1.3 4.4 0.3C3.4 -0.6 3.9 -0.3 4 -0.4Z", "spots": "M5.2 2.9C5.6 2.9 6.1 2.9 6.5 3C6.9 3.1 7.5 3.4 7.7 3.6C7.9 3.8 7.4 3.8 7.6 4C7.8 4.3 8.5 4.5 8.9 5C9.4 5.5 10.3 6.4 10.6 7C10.9 7.5 10.7 7.8 10.7 8.1C10.7 8.5 10.6 8.6 10.5 8.9C10.3 9.2 10.1 9.5 9.7 9.8C9.4 10 8.9 10.4 8.5 10.6C8 10.8 7.7 10.9 7.2 11C6.7 11 6 11 5.3 10.8C4.7 10.6 3.8 9.8 3.5 9.5C3.1 9.2 3.3 9.3 3.2 9C3.1 8.7 2.9 8.2 2.9 7.5C2.9 6.9 3 5.8 3.1 5.1C3.3 4.4 3.8 3.7 4 3.3C4.3 3 4.4 3.1 4.6 3C4.7 2.9 4.9 2.9 5.2 2.9ZM10.7 11.6C11.3 11.5 12 12 12.4 12.2C12.7 12.5 12.7 13 12.9 13.2C13.1 13.4 13.3 13.3 13.4 13.5C13.6 13.8 13.7 14.3 13.8 14.6C13.8 14.8 13.6 14.9 13.6 15.1C13.6 15.2 13.9 14.8 14 15.4C14.1 16.1 14.2 18.3 14.2 19.2C14.2 20 14 20.3 13.8 20.6C13.6 21 13.2 21.2 12.9 21.3C12.5 21.4 12.1 21.5 11.6 21.4C11 21.2 10.1 20.9 9.6 20.4C9.1 20 8.8 19.4 8.5 18.9C8.2 18.4 8.1 17.9 8 17.4C7.9 16.9 7.8 16.7 7.9 16.1C7.9 15.6 8.1 14.7 8.3 14.2C8.5 13.7 8.5 13.4 8.9 13C9.3 12.6 10.1 11.8 10.7 11.6ZM4.2 12.9C4.6 12.7 5.2 13.2 5.4 13.4C5.7 13.6 5.8 14 5.9 14.4C5.9 14.7 6 15.3 5.8 15.5C5.6 15.8 5 16.1 4.7 16.2C4.5 16.3 4.4 16.3 4.2 16.1C3.9 15.9 3.4 15.3 3.2 15.1C3.1 14.8 3.1 14.7 3.3 14.4C3.4 14 3.8 13.1 4.2 12.9ZM4.9 18.7C5.2 18.6 5.4 18.5 5.7 18.7C6 18.8 6.5 19.2 6.7 19.6C6.8 20.1 6.7 20.9 6.5 21.3C6.4 21.7 5.9 22.1 5.6 22.3C5.3 22.4 5.1 22.3 4.8 22.2C4.6 22.2 4.5 22.1 4.4 21.9C4.2 21.7 3.8 21.3 3.8 20.8C3.7 20.4 3.8 19.6 4 19.3C4.2 18.9 4.6 18.8 4.9 18.7ZM8.9 23.5C9.2 23.3 9.4 23.3 9.6 23.4C9.9 23.4 10 23.5 10.2 23.8C10.4 24 10.7 24.5 10.7 24.8C10.8 25.1 10.8 25.3 10.7 25.7C10.5 26.1 9.9 27 9.6 27.4C9.3 27.7 9.1 27.8 8.8 27.9C8.6 28 8.5 28.1 8.2 28C7.9 27.8 7.2 27.4 7 27.1C6.8 26.7 6.8 26.4 6.9 26C7 25.6 7.2 25.1 7.5 24.6C7.8 24.2 8.5 23.7 8.9 23.5ZM2.5 25.5C2.9 25.4 3.3 25.5 3.6 25.6C3.8 25.8 4 26.2 4.1 26.4C4.2 26.6 4.2 26.7 4.2 26.9C4.1 27.1 4.1 27.3 3.9 27.6C3.6 27.9 2.9 28.5 2.5 28.5C2.1 28.5 1.8 28.1 1.6 27.9C1.5 27.6 1.5 27.4 1.5 27.2C1.5 26.9 1.6 26.5 1.7 26.2C1.9 25.9 2.2 25.6 2.5 25.5Z"},
      shell: {"pivot": [90, 130], "shape": "M-0.4 -45C1.6 -45.2 2.9 -45.1 4.2 -45.1C5.6 -45 5.9 -45.1 7.6 -44.8C9.3 -44.5 13.1 -43.3 14.4 -43.2C15.6 -43 14.7 -44 15.1 -43.9C15.4 -43.8 15.6 -42.6 16.4 -42.6C17.2 -42.6 19.1 -43.9 19.9 -44C20.6 -44.1 18.7 -45.6 20.7 -43.2C22.8 -40.9 30.2 -32.7 32 -29.9C33.7 -27.1 31.7 -27.1 31.1 -26.5C30.5 -25.9 28.8 -26.3 28.3 -26.2C27.7 -26.1 27.8 -25.8 27.6 -25.8C27.4 -25.8 27.1 -26.3 26.9 -26.3C26.7 -26.4 26.4 -26.7 26.3 -26.2C26.3 -25.7 26.6 -24.3 26.6 -23.6C26.6 -22.8 26.5 -22.2 26.3 -21.5C26.1 -20.7 25.8 -19.6 25.4 -18.9C25.1 -18.1 24.7 -17.4 24.1 -16.8C23.5 -16.2 23.3 -16 22.1 -15.2C20.8 -14.3 17.9 -12.7 16.5 -11.7C15.2 -10.8 14.8 -10.3 14.1 -9.5C13.3 -8.6 12.5 -7.7 11.8 -6.7C11.2 -5.6 10.3 -4 10 -3.2C9.6 -2.5 9.9 -2.4 9.7 -2.1C9.5 -1.7 9.1 -1.3 8.8 -1.2C8.5 -1 8.4 -1.3 7.9 -1C7.3 -0.7 6.4 0.2 5.3 0.9C4.2 1.6 2.7 2.4 1.2 3.1C-0.3 3.8 -0 4.3 -3.6 5C-7.1 5.6 -14.7 7 -20.2 6.9C-25.7 6.9 -33 5.4 -36.5 4.7C-40 4 -40.1 3.3 -41.2 2.7C-42.3 2.1 -42.6 1.7 -43.1 1.3C-43.6 0.9 -43.9 0.4 -44.2 0.1C-44.5 -0.3 -44.6 -0.6 -44.7 -1C-44.8 -1.4 -44.8 -2.1 -44.7 -2.5C-44.7 -2.9 -44.7 -3 -44.4 -3.4C-44.1 -3.9 -43.7 -4.5 -43.1 -5.1C-42.4 -5.7 -40.8 -6.6 -40.4 -7C-40 -7.3 -40.4 -7.3 -40.5 -7.4C-40.6 -7.5 -41.1 -7.3 -41.2 -7.5C-41.3 -7.8 -41.1 -8.6 -41 -8.9C-40.9 -9.3 -41 -9.3 -40.7 -9.6C-40.4 -9.9 -39.9 -9.5 -39.4 -10.7C-38.8 -11.8 -38 -14.7 -37.4 -16.4C-36.7 -18.1 -36.3 -19.2 -35.4 -20.8C-34.6 -22.5 -33.5 -24.5 -32.2 -26.4C-30.9 -28.3 -28.7 -30.9 -27.4 -32.3C-26.1 -33.8 -25.4 -34.4 -24.4 -35.3C-23.4 -36.2 -22.9 -36.7 -21.4 -37.7C-20 -38.6 -17.4 -40.2 -15.6 -41.2C-13.8 -42.1 -12.2 -42.6 -10.8 -43.1C-9.4 -43.6 -9.2 -43.7 -7.5 -44C-5.7 -44.3 -2.4 -44.9 -0.4 -45Z", "outline": "M-0.4 -45.1C1.2 -45.3 3 -45.2 4.3 -45.2C5.7 -45.1 6.5 -45 7.6 -44.9C8.6 -44.7 9.7 -44.5 10.7 -44.3C11.6 -44.1 12.8 -43.8 13.3 -43.5C13.8 -43.1 13.8 -42.6 13.8 -42.3C13.9 -42 13.8 -41.8 13.7 -41.7C13.6 -41.5 13.8 -41.4 13.2 -41.5C12.6 -41.6 11.3 -42.1 10 -42.4C8.7 -42.7 6.8 -43 5.3 -43.1C3.8 -43.3 2.6 -43.3 1.2 -43.2C-0.2 -43.2 -1.4 -43.2 -3 -43C-4.6 -42.8 -6.6 -42.3 -8.3 -41.8C-9.9 -41.4 -11.4 -40.9 -12.9 -40.3C-14.5 -39.6 -16.2 -38.6 -17.4 -37.9C-18.7 -37.2 -19.3 -36.8 -20.6 -35.9C-21.8 -34.9 -23.8 -33.3 -24.9 -32.2C-26 -31.2 -26.3 -30.8 -27.3 -29.6C-28.3 -28.4 -29.9 -26.3 -30.9 -24.8C-31.9 -23.3 -32.4 -22.4 -33.3 -20.7C-34.1 -19.1 -35.1 -16.9 -35.9 -14.9C-36.7 -12.8 -37.6 -9.7 -38 -8.3C-38.5 -6.9 -38.4 -6.9 -38.4 -6.5C-38.4 -6 -38 -5.8 -38.1 -5.5C-38.2 -5.2 -38.5 -4.7 -38.8 -4.6C-39.2 -4.4 -39.6 -4.9 -40.1 -4.7C-40.6 -4.5 -41.6 -3.9 -42.1 -3.4C-42.5 -3 -42.6 -2.4 -42.7 -2.1C-42.8 -1.7 -42.8 -1.5 -42.7 -1.2C-42.5 -0.8 -42.2 -0.4 -41.8 -0C-41.5 0.3 -41.4 0.4 -40.6 0.8C-39.7 1.3 -38.7 2 -36.8 2.6C-34.9 3.2 -31.1 4.1 -29.2 4.5C-27.2 4.9 -26.5 4.9 -25 5C-23.4 5.1 -21.8 5.3 -20.1 5.3C-18.4 5.3 -16.6 5.2 -14.9 5.1C-13.2 5 -11.7 4.8 -10.1 4.6C-8.6 4.3 -6.7 3.9 -5.5 3.6C-4.3 3.2 -4.3 3.3 -2.9 2.7C-1.5 2.1 1.2 1 2.9 0.1C4.6 -0.9 6.5 -2.3 7.4 -3C8.2 -3.8 7.6 -3.2 8.2 -4.2C8.9 -5.1 10 -7.5 11 -8.8C12 -10.1 12.9 -11.1 14 -12.1C15.1 -13.1 16.6 -14.1 17.6 -14.7C18.6 -15.4 19.3 -15.6 20.2 -16.2C21 -16.8 22.2 -17.8 22.8 -18.4C23.4 -19 23.4 -19.2 23.7 -19.7C23.9 -20.1 24 -20.3 24.2 -21C24.3 -21.7 24.6 -23.4 24.7 -23.9C24.9 -24.5 24.9 -24.2 25.1 -24.2C25.4 -24.2 26.2 -24 26.4 -23.9C26.7 -23.7 26.6 -23.7 26.6 -23.3C26.7 -22.9 26.6 -22.1 26.4 -21.5C26.3 -20.9 26.2 -20.4 25.9 -19.6C25.6 -18.9 25.1 -17.9 24.5 -17.2C24 -16.5 23.8 -16.2 22.7 -15.5C21.6 -14.7 19.1 -13.4 17.9 -12.6C16.8 -11.9 16.4 -11.6 15.8 -11.1C15.1 -10.5 14.6 -10.1 13.9 -9.4C13.2 -8.6 12.4 -7.5 11.8 -6.5C11.1 -5.4 10.3 -3.7 10 -3C9.7 -2.4 9.8 -2.9 9.9 -2.6C10 -2.2 10.4 -1.3 10.5 -1C10.5 -0.7 10.5 -0.8 10.3 -0.6C10.1 -0.4 9.5 0.3 9.1 0.2C8.7 0.2 8.5 -1 7.9 -0.9C7.4 -0.8 6.4 0.3 5.6 0.8C4.8 1.3 4.1 1.7 3.3 2.2C2.4 2.6 1.9 3 0.7 3.4C-0.4 3.9 -1.9 4.6 -3.6 5.1C-5.3 5.6 -7.7 6.1 -9.5 6.5C-11.4 6.8 -12.9 6.9 -14.5 7.1C-16.1 7.2 -18.4 7.2 -19.2 7.3C-20 7.3 -19.3 7.3 -19.3 7.4C-19.4 7.5 -19.2 7.9 -19.3 8.1C-19.4 8.2 -19.6 8.3 -19.9 8.3C-20.2 8.4 -20.7 8.3 -21 8.2C-21.3 8 -21.4 7.7 -21.7 7.5C-22 7.3 -21.3 7.3 -22.5 7.1C-23.7 6.9 -27.3 6.6 -28.9 6.4C-30.4 6.3 -31 6.2 -31.9 6C-32.8 5.8 -33.8 5.4 -34.3 5.3C-34.8 5.2 -34.6 5.3 -34.8 5.4C-35.1 5.5 -35.4 6 -35.9 6.1C-36.4 6.2 -37.2 6 -37.6 5.9C-37.9 5.8 -37.9 5.8 -37.8 5.5C-37.8 5.3 -37.3 4.8 -37.2 4.7C-37.1 4.5 -36.5 4.8 -37.2 4.5C-37.9 4.2 -40.3 3.3 -41.3 2.8C-42.3 2.3 -42.6 1.9 -43.2 1.3C-43.8 0.8 -44.5 0 -44.7 -0.7C-45 -1.4 -44.9 -2.3 -44.7 -2.9C-44.5 -3.6 -44.1 -4.2 -43.7 -4.6C-43.4 -5 -43.1 -5.2 -42.6 -5.5C-42.1 -5.9 -41.2 -6.3 -40.8 -6.6C-40.4 -6.9 -40.4 -7.2 -40.4 -7.3C-40.4 -7.5 -40.1 -7.7 -40.7 -7.4C-41.3 -7.2 -43.2 -6.3 -43.8 -6C-44.4 -5.7 -44.4 -5.9 -44.5 -5.9C-44.6 -5.9 -44.9 -5.8 -44.6 -6.1C-44.3 -6.4 -43.1 -7.3 -42.7 -7.7C-42.3 -8.2 -42.8 -8.4 -42.2 -8.9C-41.7 -9.3 -40.3 -9.3 -39.5 -10.6C-38.7 -11.9 -38.3 -14.5 -37.4 -16.5C-36.6 -18.6 -35.4 -21.1 -34.5 -22.8C-33.6 -24.4 -33.1 -25.2 -32.3 -26.5C-31.4 -27.8 -30 -29.5 -29.2 -30.5C-28.4 -31.5 -28.3 -31.7 -27.5 -32.4C-26.7 -33.2 -25.6 -34.3 -24.7 -35.2C-23.7 -36 -22.7 -36.8 -21.9 -37.3C-21.2 -37.9 -20.5 -38.2 -20 -38.5C-19.6 -38.8 -19.7 -38.9 -19.2 -39.2C-18.7 -39.5 -17.7 -39.9 -17.1 -40.2C-16.6 -40.5 -17.2 -40.5 -16 -41.1C-14.7 -41.6 -11.5 -43 -9.7 -43.5C-8 -44.1 -7.2 -44.2 -5.6 -44.5C-4.1 -44.8 -2.1 -45 -0.4 -45.1Z", "lines": "M17.7 -28.8C18 -29.7 17.7 -29 17.9 -28.8C18.2 -28.6 19 -28.3 19 -27.6C19.1 -26.8 18.7 -25.4 18.3 -24.4C17.9 -23.4 17.4 -22.4 16.8 -21.7C16.3 -20.9 15.9 -20.6 15.1 -20C14.2 -19.4 12.5 -18.4 11.9 -18C11.2 -17.7 11.5 -18 11.4 -17.9C11.2 -17.8 11.3 -17.7 11.1 -17.5C10.9 -17.3 10.5 -17.3 10.1 -16.9C9.7 -16.6 9 -16 8.5 -15.4C8 -14.9 7.4 -14 7 -13.6C6.6 -13.1 6.3 -13 6.1 -12.7C5.8 -12.4 5.7 -12 5.5 -11.8C5.4 -11.7 5.4 -11.9 5.2 -11.6C5 -11.4 4.8 -11 4.3 -10.5C3.9 -10 3.2 -9.3 2.5 -8.7C1.7 -8 0.9 -7.4 -0.2 -6.7C-1.4 -5.9 -2.9 -5.1 -4.5 -4.4C-6 -3.7 -8 -3.1 -9.4 -2.6C-10.9 -2.2 -11.8 -1.9 -13.3 -1.6C-14.9 -1.4 -17 -1.2 -18.8 -1.1C-20.6 -0.9 -22 -0.8 -24.1 -0.9C-26.1 -1 -29.1 -1.3 -31.2 -1.7C-33.3 -2 -35.3 -2.8 -36.5 -3.2C-37.7 -3.6 -38 -3.9 -38.4 -4.1C-38.8 -4.3 -39 -4.2 -38.9 -4.5C-38.8 -4.8 -38.6 -5.7 -37.9 -5.7C-37.3 -5.7 -35.8 -4.8 -34.7 -4.4C-33.6 -4 -32.8 -3.8 -31.4 -3.5C-30.1 -3.2 -28.4 -3 -26.6 -2.8C-24.9 -2.7 -22.9 -2.5 -21 -2.6C-19 -2.7 -16.5 -3 -15 -3.2C-13.5 -3.4 -12.9 -3.6 -11.9 -3.9C-10.8 -4.1 -9.9 -4.3 -8.7 -4.7C-7.4 -5.1 -5.3 -5.9 -4.2 -6.5C-3 -7 -2.6 -7.2 -1.8 -7.7C-1 -8.2 -0.1 -8.7 0.8 -9.5C1.8 -10.3 2.9 -11.4 3.8 -12.5C4.8 -13.6 5.8 -15.1 6.7 -16.1C7.5 -17 7.5 -17 8.8 -18C10.2 -19 13.7 -21 14.9 -22C16.1 -22.9 15.7 -22.5 16.2 -23.7C16.6 -24.8 17.4 -28 17.7 -28.8Z", "dark": "M16.2 -38.5C16.5 -38.7 16.5 -38.6 16.7 -38.3C17 -38 17.2 -37.6 17.5 -36.6C17.9 -35.7 18.8 -33.4 19 -32.6C19.2 -31.9 19 -32 18.8 -32.1C18.6 -32.1 18.4 -32.1 17.8 -32.7C17.1 -33.4 15.5 -35.3 15 -36.1C14.6 -36.8 15 -36.8 15.2 -37.2C15.4 -37.6 16 -38.3 16.2 -38.5ZM13.5 -34.7C13.7 -34.8 13.8 -34.8 14 -34.7C14.2 -34.6 14 -34.8 14.6 -34.1C15.2 -33.5 17.3 -31.4 17.7 -30.5C18.1 -29.6 17.1 -29 17 -28.5C16.9 -28 17.2 -27.9 17 -27.6C16.9 -27.2 16.3 -26.9 16.2 -26.5C16 -26.1 16.3 -25.7 16.2 -25.3C16.1 -25 15.7 -24.9 15.5 -24.4C15.3 -24 15.6 -23.3 15.1 -22.7C14.5 -22 12.7 -21 12 -20.6C11.2 -20.1 10.9 -20.4 10.6 -20.1C10.2 -19.9 10.5 -19.5 9.9 -19.1C9.4 -18.6 8 -18 7.3 -17.5C6.6 -16.9 6.1 -16.2 5.8 -15.7C5.4 -15.3 5.6 -15 5.3 -14.7C5 -14.4 4.3 -14.2 3.9 -13.9C3.6 -13.6 3.8 -13.2 3.5 -13C3.2 -12.8 2.6 -12.5 2.2 -12.7C1.8 -13 1.3 -14.1 1.2 -14.7C1.1 -15.2 1.2 -15.7 1.5 -16C1.8 -16.3 2.4 -16.2 2.9 -16.5C3.3 -16.8 3.4 -17.5 4 -17.7C4.6 -17.9 5.9 -17.8 6.4 -18C7 -18.2 7.1 -18.5 7.2 -18.8C7.3 -19 7 -19.3 7.1 -19.6C7.1 -19.8 7.1 -19.8 7.5 -20.2C7.9 -20.7 9.1 -21.6 9.5 -22.1C10 -22.6 9.7 -22.9 10 -23.3C10.3 -23.7 10.9 -24.1 11.2 -24.4C11.4 -24.8 11.2 -25 11.4 -25.3C11.7 -25.6 12.4 -25.9 12.6 -26.3C12.8 -26.6 12.6 -26.9 12.8 -27.4C13 -27.9 13.9 -28.6 14 -29.3C14.1 -30.1 13.5 -31.3 13.4 -31.9C13.4 -32.4 13.6 -32.4 13.6 -32.7C13.5 -33 13.2 -33.4 13.2 -33.7C13.2 -34 13.4 -34.5 13.5 -34.7ZM21.2 -28.7C21.7 -28.5 23.4 -27.3 24 -26.8C24.5 -26.3 24.5 -26.7 24.5 -25.8C24.4 -24.9 24 -22.4 23.7 -21.5C23.5 -20.6 23 -20.7 22.9 -20.3C22.7 -20 23 -19.7 22.8 -19.4C22.7 -19 22.3 -18.3 22 -18.3C21.7 -18.3 20.9 -19 20.8 -19.4C20.8 -19.7 21.6 -19.9 21.8 -20.4C22.1 -20.9 22.3 -21.7 22.4 -22.4C22.4 -23 22.6 -23.5 22.4 -24.2C22.1 -25 21.1 -26.3 20.9 -27C20.6 -27.7 20.9 -28.1 21 -28.4C21 -28.7 20.7 -29 21.2 -28.7ZM-1.6 -14.3C-0.9 -14.5 -0.8 -14.1 -0.5 -13.9C-0.3 -13.8 -0.1 -13.6 0 -13.3C0.2 -13 0.1 -12.3 0.3 -11.9C0.4 -11.6 0.9 -11.4 0.9 -11.1C1 -10.7 1.2 -10.6 0.6 -10.1C-0 -9.6 -1.9 -8.3 -2.6 -7.9C-3.3 -7.5 -3.2 -8.1 -3.7 -7.8C-4.2 -7.5 -4.7 -6.5 -5.7 -6.1C-6.7 -5.8 -8.7 -5.8 -9.5 -5.6C-10.3 -5.3 -9.4 -5.2 -10.6 -4.8C-11.8 -4.4 -14.7 -3.6 -16.8 -3.3C-18.8 -3 -21.8 -2.8 -23 -2.9C-24.2 -3 -23.9 -3.3 -24 -3.8C-24.1 -4.3 -23.6 -5.4 -23.6 -6C-23.5 -6.5 -23.9 -6.8 -23.8 -7.2C-23.7 -7.7 -23.8 -8.2 -22.8 -8.4C-21.8 -8.7 -20 -8.4 -17.8 -8.7C-15.7 -9 -11.4 -9.9 -9.9 -10.2C-8.4 -10.6 -9.8 -10.5 -8.8 -10.9C-7.9 -11.2 -5.7 -11.8 -4.5 -12.4C-3.2 -12.9 -2.2 -14 -1.6 -14.3ZM-35 -11.1C-33.9 -10.8 -30.5 -9.7 -29 -9.2C-27.4 -8.8 -26.3 -8.8 -25.7 -8.6C-25.1 -8.4 -25.3 -8.7 -25.4 -7.8C-25.4 -7 -25.8 -4.3 -25.9 -3.5C-26.1 -2.8 -25.9 -3.3 -26.4 -3.3C-26.9 -3.3 -27.4 -3.2 -28.9 -3.5C-30.3 -3.8 -33.7 -4.6 -35 -5.1C-36.3 -5.5 -36.3 -5.8 -36.6 -6.2C-36.9 -6.5 -37 -6.8 -36.9 -7.1C-36.8 -7.5 -36.5 -7.7 -36.2 -8.3C-36 -8.9 -35.8 -10.2 -35.6 -10.7C-35.4 -11.1 -36.2 -11.3 -35 -11.1ZM8.9 -9.3C9.2 -9.3 9.8 -9.2 10 -9.1C10.3 -9 10.4 -8.8 10.4 -8.6C10.5 -8.4 10.6 -8.3 10.4 -8C10.2 -7.8 9.7 -7.4 9.4 -7C9.1 -6.5 9.1 -5.7 8.6 -5.2C8.1 -4.7 6.7 -4.1 6.3 -4C5.9 -3.8 6 -4.1 6 -4.5C6.1 -4.9 6.1 -5.5 6.5 -6.2C6.9 -6.9 7.8 -8.3 8.2 -8.8C8.6 -9.3 8.6 -9.2 8.9 -9.3ZM-2.6 -0.1C-2 -0.2 -1.9 -0.2 -1.6 -0C-1.3 0.1 -1 0.5 -0.8 0.7C-0.7 0.9 -0.7 1 -0.8 1.2C-0.8 1.3 -1 1.4 -1.2 1.5C-1.4 1.5 -1.8 1.3 -2.1 1.4C-2.3 1.6 -2.5 2.1 -2.7 2.2C-2.9 2.4 -3.2 2.2 -3.5 2.4C-3.8 2.5 -3.6 2.9 -4.4 3C-5.1 3.2 -7.1 3.1 -7.9 3.1C-8.6 3.1 -8.5 3.1 -8.8 3C-9 2.9 -9.2 2.7 -9.2 2.5C-9.2 2.3 -9.3 2.1 -8.8 1.8C-8.2 1.5 -6.6 0.9 -5.6 0.6C-4.6 0.3 -3.3 -0 -2.6 -0.1ZM-30.9 1.6C-30.6 1.6 -30.3 1.6 -29.6 1.7C-28.8 1.9 -27.3 2.5 -26.6 2.6C-26 2.7 -26 2.3 -25.6 2.4C-25.3 2.5 -25.1 3 -24.7 3C-24.2 3.1 -23.5 2.6 -23.1 2.6C-22.7 2.7 -22.1 3.3 -22.2 3.6C-22.2 3.9 -23 4.4 -23.3 4.5C-23.6 4.6 -23.9 4.4 -24.1 4.3C-24.3 4.2 -24.2 3.7 -24.6 3.8C-24.9 3.8 -25.5 4.5 -26.2 4.6C-26.9 4.6 -28.3 4 -28.9 3.9C-29.4 3.8 -29.2 4.1 -29.6 3.9C-29.9 3.8 -30.9 3.3 -31.2 3C-31.5 2.7 -31.3 2.4 -31.3 2.2C-31.2 2 -31.2 1.7 -30.9 1.6Z", "light": "M1.6 -43.2C3.5 -43.1 7.2 -42.9 9.2 -42.5C11.2 -42.2 12.9 -41.6 13.7 -41.3C14.5 -41.1 14.1 -41.2 14.1 -40.9C14.1 -40.6 13.9 -39.9 13.8 -39.6C13.6 -39.3 14.2 -39.1 13.3 -39.2C12.4 -39.4 9.8 -40.1 8.4 -40.3C7.1 -40.5 6.6 -40.6 5 -40.6C3.4 -40.6 0.2 -40.1 -1.1 -40.4C-2.4 -40.6 -2.5 -41.7 -2.7 -42.1C-3 -42.5 -3.4 -42.6 -2.7 -42.8C-2 -43 -0.4 -43.2 1.6 -43.2ZM-5.7 -42.4C-4.5 -42.6 -4.9 -42.1 -4.5 -41.8C-4.1 -41.5 -3.5 -40.8 -3.4 -40.5C-3.2 -40.3 -2.5 -40.4 -3.5 -40.1C-4.4 -39.8 -7.3 -39.3 -8.9 -38.7C-10.6 -38.1 -11.9 -37.6 -13.5 -36.8C-15.2 -35.9 -17.1 -34.8 -18.8 -33.6C-20.5 -32.4 -22.4 -30 -23.5 -29.6C-24.6 -29.2 -25.2 -30.7 -25.2 -31.3C-25.3 -31.8 -24.4 -32.5 -23.9 -33C-23.4 -33.5 -23.4 -33.6 -22.3 -34.4C-21.3 -35.2 -19.4 -36.8 -17.5 -37.8C-15.7 -38.9 -13.4 -39.9 -11.4 -40.7C-9.4 -41.5 -6.8 -42.2 -5.7 -42.4ZM-26.6 -30.2C-25.6 -30.7 -24.3 -29.6 -24.9 -28.2C-25.4 -26.9 -28.6 -23.8 -29.9 -22C-31.2 -20.2 -31.8 -19 -32.7 -17.3C-33.6 -15.7 -34.7 -12.9 -35.2 -12C-35.8 -11.1 -35.6 -11.9 -35.8 -11.9C-36 -12 -36.3 -12.2 -36.4 -12.3C-36.5 -12.5 -37 -11.7 -36.5 -12.8C-36.1 -14 -34.9 -17.2 -33.9 -19.3C-32.9 -21.3 -31.7 -23.4 -30.5 -25.2C-29.3 -27 -27.5 -29.7 -26.6 -30.2ZM15.9 -20.5C17.2 -21.2 16.7 -20.3 16.9 -20.1C17 -20 18 -20.5 16.9 -19.6C15.9 -18.8 12.6 -17 10.4 -15.1C8.2 -13.1 5.1 -9.4 3.8 -8C2.4 -6.6 2.7 -6.9 2.4 -6.7C2.1 -6.5 2.1 -6.6 2 -6.8C1.8 -6.9 1.6 -7.3 1.6 -7.4C1.5 -7.6 1.1 -7.3 1.7 -7.8C2.2 -8.4 3.7 -9.6 4.9 -10.9C6.2 -12.2 7.4 -14.3 9.2 -15.9C11.1 -17.5 14.7 -19.8 15.9 -20.5ZM-0.2 -6.5C0.8 -6.9 0.3 -6.5 0.4 -6.3C0.6 -6.1 1.2 -5.8 0.6 -5.3C0 -4.8 -1.5 -4 -3.1 -3.3C-4.6 -2.7 -7.2 -1.9 -8.8 -1.5C-10.3 -1 -11.8 -0.9 -12.6 -0.8C-13.3 -0.7 -13.1 -0.8 -13.1 -1C-13.1 -1.1 -13.9 -1.2 -12.7 -1.7C-11.4 -2.1 -7.8 -2.8 -5.7 -3.6C-3.7 -4.4 -1.3 -6 -0.2 -6.5ZM-16.1 -1.2C-15.3 -1.2 -15.3 -1.3 -15.1 -1.2C-14.9 -1.1 -14.8 -0.8 -14.9 -0.7C-14.9 -0.6 -14.3 -0.5 -15.1 -0.5C-15.9 -0.4 -18.6 -0.4 -19.5 -0.4C-20.4 -0.4 -20.3 -0.5 -20.4 -0.6C-20.5 -0.7 -20.8 -0.8 -20.1 -0.9C-19.4 -1 -16.9 -1.1 -16.1 -1.2Z", "seams": "M-4 -42.7C-3.7 -42.7 -4.2 -43.4 -3.3 -42.5C-2.4 -41.7 -0.6 -38.3 1.4 -37.5C3.5 -36.6 7.1 -37.6 9 -37.5C11 -37.4 12.2 -36.5 13.2 -36.8C14.3 -37.1 14.9 -38.7 15.4 -39.2C15.9 -39.6 15.9 -39.6 16.1 -39.6C16.2 -39.7 16.3 -39.8 16.2 -39.4C16 -39 15.2 -37.6 15 -37.1C14.7 -36.6 14.7 -36.6 14.8 -36.3C14.9 -35.9 15 -35.7 15.5 -35.1C16.1 -34.4 17.6 -32.8 18.1 -32.2C18.5 -31.7 18.3 -31.9 18.4 -31.7C18.4 -31.5 18.4 -31.2 18.4 -31.1C18.4 -31 18.3 -30.9 18.2 -30.9C18.1 -30.9 18.2 -30.6 17.6 -31.2C17 -31.8 15.2 -33.8 14.5 -34.5C13.8 -35.2 14.2 -35.1 13.4 -35.4C12.6 -35.6 10.9 -35.9 9.8 -36C8.7 -36.1 8.1 -36.2 6.8 -36.2C5.5 -36.2 2.9 -36.2 2 -36.1C1.1 -36 2.1 -36.8 1.2 -35.7C0.3 -34.5 -2.5 -30.7 -3.4 -29.3C-4.3 -28 -5.2 -30.4 -4.3 -27.7C-3.5 -24.9 0.6 -15.7 1.7 -13C2.8 -10.3 2.4 -11.9 2.5 -11.5C2.6 -11.2 2.3 -11.1 2.2 -10.9C2 -10.7 1.8 -10.5 1.6 -10.5C1.4 -10.5 1.6 -10.2 1.2 -11C0.8 -11.7 0.3 -12.6 -0.6 -14.8C-1.5 -16.9 -3.4 -21.7 -4.2 -23.8C-5.1 -25.8 -5.2 -26.3 -5.7 -26.9C-6.3 -27.4 -6.6 -27 -7.4 -26.9C-8.1 -26.9 -9 -26.7 -10.2 -26.5C-11.5 -26.3 -13.2 -26 -14.8 -25.6C-16.4 -25.3 -19 -24.7 -19.9 -24.3C-20.8 -23.9 -19.8 -25 -20.3 -23.5C-20.7 -21.9 -22 -17.5 -22.6 -15C-23.1 -12.4 -23.5 -9.9 -23.8 -8C-24.1 -6.2 -24.1 -4.8 -24.3 -3.9C-24.4 -3.1 -24.6 -3 -24.9 -2.9C-25.1 -2.7 -25.4 -2.9 -25.5 -2.9C-25.7 -3 -25.7 -2.9 -25.7 -3.2C-25.7 -3.6 -25.7 -3.8 -25.6 -5.1C-25.5 -6.4 -25.4 -8.4 -24.9 -11C-24.4 -13.5 -23.4 -18 -22.8 -20.2C-22.3 -22.5 -21.6 -23.6 -21.6 -24.5C-21.5 -25.5 -21.8 -25.2 -22.6 -26.1C-23.3 -27 -25.5 -29.3 -26.2 -30C-26.8 -30.7 -26.5 -30.3 -26.4 -30.5C-26.3 -30.7 -25.7 -31.2 -25.5 -31.3C-25.4 -31.4 -26.1 -32.2 -25.3 -31.3C-24.4 -30.4 -22.1 -26.3 -20.3 -25.7C-18.4 -25 -16.6 -26.8 -14.2 -27.3C-11.8 -27.8 -8.1 -27.1 -5.7 -28.6C-3.4 -30.2 -0.9 -35 -0.1 -36.5C0.8 -38 0.2 -36.7 -0.6 -37.6C-1.4 -38.6 -4.4 -41.5 -5 -42.3C-5.5 -43.2 -4.3 -42.7 -4 -42.7ZM16.9 -21.6C17.1 -21.7 17.3 -21.6 17.6 -21.3C18 -21.1 18.4 -20.7 19 -20.2C19.6 -19.6 20.6 -18.6 21 -18.1C21.5 -17.7 21.5 -17.5 21.5 -17.3C21.6 -17.1 21.5 -17.2 21.4 -17.1C21.3 -17 21 -16.8 20.8 -16.7C20.7 -16.7 20.8 -16.5 20.4 -16.8C20.1 -17.1 19.6 -17.9 18.9 -18.5C18.3 -19.1 16.9 -20.1 16.5 -20.5C16.1 -20.9 16.3 -20.7 16.4 -20.9C16.4 -21.1 16.7 -21.5 16.9 -21.6ZM1.1 -7.4C1.3 -7.6 1.2 -8 1.5 -7.4C1.8 -6.9 2.5 -5 3.1 -4C3.7 -3 4.8 -2.1 5.1 -1.6C5.3 -1.1 5.2 -0.7 4.6 -1C4.1 -1.2 2.5 -2.3 1.8 -3.2C1.1 -4.2 0.4 -6 0.3 -6.7C0.2 -7.4 0.9 -7.3 1.1 -7.4ZM-31.1 -1.4C-30.8 -1.5 -29.7 -1.7 -29.7 -1.3C-29.7 -0.8 -30.9 0.5 -31.2 1.2C-31.5 2 -31.4 2.8 -31.5 3.2C-31.6 3.6 -31.8 3.8 -31.9 3.9C-32 4 -32.1 3.9 -32.2 3.7C-32.3 3.5 -32.5 3 -32.5 2.6C-32.6 2.3 -32.6 2 -32.5 1.6C-32.5 1.3 -32.4 0.9 -32.2 0.5C-32 0 -31.7 -0.6 -31.5 -0.9C-31.3 -1.2 -31.4 -1.3 -31.1 -1.4ZM-14.1 -1.5C-13.9 -1.5 -13.8 -1.5 -13.6 -1.5C-13.5 -1.4 -13.3 -1.4 -13.2 -1.2C-13.2 -1 -13.4 -0.8 -13.5 -0.4C-13.5 0 -13.5 0.8 -13.5 1.2C-13.5 1.7 -13.5 2 -13.4 2.5C-13.2 3 -12.7 3.8 -12.7 4.2C-12.6 4.5 -12.7 4.5 -12.9 4.5C-13.1 4.5 -13.5 4.6 -13.8 4.2C-14.1 3.8 -14.6 3 -14.7 2.1C-14.9 1.2 -14.8 -0.5 -14.7 -1.1C-14.7 -1.7 -14.6 -1.3 -14.5 -1.4C-14.4 -1.5 -14.2 -1.5 -14.1 -1.5Z"},
      head: {"pivot": [128, 106], "shape": "M8.1 -59.8C9.4 -59.8 10.5 -59.8 11.6 -59.7C12.8 -59.5 13.8 -59.4 15.3 -59.1C16.7 -58.7 18.8 -58.1 20.2 -57.6C21.7 -57 22.7 -56.5 23.8 -55.9C24.8 -55.4 25.2 -55.2 26.3 -54.4C27.3 -53.6 29 -52.3 30.1 -51.3C31.1 -50.3 32 -49.4 32.9 -48.3C33.7 -47.1 34.7 -45.6 35.4 -44.4C36.1 -43.1 36.5 -42.5 37.1 -40.7C37.7 -38.8 38.3 -35.2 39.2 -33.1C40.1 -31.1 41.7 -29.8 42.4 -28.6C43.2 -27.4 43.3 -26.9 43.6 -25.9C43.9 -25 44.1 -23.7 44.2 -22.9C44.3 -22 44.3 -21.6 44.2 -20.8C44.1 -20.1 44.1 -19.4 43.8 -18.6C43.6 -17.8 43.3 -16.9 42.8 -16.2C42.3 -15.4 41.2 -14.9 40.8 -14.1C40.3 -13.4 40.6 -12.9 39.9 -11.7C39.2 -10.4 37.3 -7.9 36.4 -6.8C35.5 -5.7 35.7 -5.8 34.5 -4.9C33.3 -4 30.7 -2.2 29.4 -1.4C28.2 -0.7 28.6 -0.9 26.9 -0.5C25.2 -0.1 20.5 0.7 19.2 0.9C17.8 1.2 18.5 1 18.7 0.9C18.8 0.8 19.9 0.5 20.1 0.3C20.3 0.2 20.7 -0.1 20 -0C19.4 -0 17.3 0.3 16.1 0.4C15 0.4 14.1 0.5 13 0.3C11.9 0.1 10.9 -0.2 9.5 -0.8C8.1 -1.4 6.1 -2.8 4.9 -3.3C3.7 -3.8 3.3 -3.8 2.5 -3.9C1.6 -4 1 -3.9 -0.3 -3.7C-1.5 -3.4 -3.5 -2.8 -5.1 -2.5C-6.6 -2.2 -8.6 -2.1 -9.4 -1.9C-10.3 -1.7 -9.7 -1.3 -10 -1.3C-10.3 -1.3 -11 -2 -11.3 -2.1C-11.6 -2.2 -11.5 -2 -11.6 -1.9C-11.7 -1.8 -11.6 -1.3 -11.8 -1.2C-12 -1.1 -12.5 -1.3 -12.8 -1.4C-13 -1.5 -13 -1.5 -13.2 -1.7C-13.3 -1.9 -13.1 -2.3 -13.5 -2.7C-14 -3.1 -14.9 -3.5 -15.6 -4C-16.2 -4.6 -17 -5.8 -17.5 -6.1C-17.9 -6.4 -18.1 -5.8 -18.2 -5.8C-18.4 -5.8 -18.4 -5.8 -18.5 -6.1C-18.7 -6.3 -19.2 -7 -19.2 -7.4C-19.2 -7.8 -18.5 -7.5 -18.7 -8.4C-18.9 -9.4 -19.8 -11.9 -20.3 -13.2C-20.9 -14.5 -21.5 -15.7 -21.8 -16.4C-22.2 -17 -22.3 -16.7 -22.5 -16.9C-22.7 -17.2 -22.6 -16.4 -22.9 -18C-23.2 -19.6 -24 -24.2 -24.2 -26.3C-24.5 -28.4 -24.3 -29.4 -24.2 -30.6C-24.2 -31.8 -24.1 -32.4 -23.9 -33.5C-23.7 -34.6 -23.5 -35.9 -23.1 -37.2C-22.8 -38.6 -22.2 -40.2 -21.7 -41.4C-21.1 -42.7 -20.6 -43.7 -19.9 -44.8C-19.3 -45.8 -18.6 -46.8 -18 -47.7C-17.3 -48.6 -16.8 -49.1 -16 -49.9C-15.2 -50.8 -14.2 -51.8 -13.1 -52.7C-11.9 -53.6 -10.3 -54.7 -9.2 -55.4C-8 -56.1 -7 -56.5 -6.1 -56.9C-5.3 -57.3 -5.2 -57.4 -4.1 -57.8C-3 -58.1 -0.7 -58.8 0.6 -59.1C1.9 -59.4 2.5 -59.4 3.7 -59.6C5 -59.7 6.8 -59.8 8.1 -59.8Z", "outline": "M-18.8 -8.1C-18.6 -8.1 -18.8 -8.1 -18.3 -8.1C-17.8 -8.1 -16.3 -8.3 -15.7 -8.1C-15.1 -7.9 -14.9 -7.1 -14.6 -6.8C-14.3 -6.4 -14.2 -6.3 -13.7 -5.9C-13.3 -5.6 -12.2 -5 -11.7 -4.8C-11.2 -4.6 -11.2 -4.8 -10.9 -4.7C-10.7 -4.6 -10.5 -4.7 -10.2 -4.4C-9.8 -4.2 -8.9 -3.6 -8.7 -3.3C-8.4 -3.1 -8.6 -3.1 -8.6 -3.1C-8.5 -3 -8.5 -2.9 -8.6 -2.9C-8.7 -2.8 -8.7 -2.7 -9 -2.7C-9.2 -2.7 -10.1 -3 -10.3 -3C-10.6 -3 -10.5 -3 -10.4 -2.8C-10.3 -2.5 -9.9 -1.8 -9.9 -1.6C-9.8 -1.4 -9.9 -1.5 -9.9 -1.4C-10 -1.4 -10 -1.3 -10.1 -1.3C-10.2 -1.3 -10.4 -1.3 -10.6 -1.5C-10.8 -1.7 -11.2 -2.1 -11.3 -2.3C-11.5 -2.4 -11.4 -2.4 -11.5 -2.4C-11.5 -2.4 -11.6 -2.4 -11.6 -2.3C-11.6 -2.2 -11.7 -2.2 -11.6 -1.9C-11.6 -1.6 -11.4 -1 -11.4 -0.6C-11.4 -0.3 -11.4 -0.1 -11.5 0.1C-11.5 0.2 -11.6 0.1 -11.7 0.1C-11.8 0.2 -12 0.2 -12.2 0.1C-12.4 0.1 -12.8 -0 -13 -0.1C-13.1 -0.2 -13.2 -0.2 -13.2 -0.4C-13.3 -0.7 -13.2 -1.3 -13.2 -1.8C-13.3 -2.3 -13.3 -2.7 -13.4 -3.3C-13.6 -3.8 -13.9 -4.7 -14.1 -5C-14.2 -5.4 -14 -5.1 -14.3 -5.4C-14.7 -5.8 -15.7 -6.8 -16 -7.2C-16.4 -7.5 -16.4 -7.4 -16.5 -7.5C-16.6 -7.5 -16.6 -7.7 -16.9 -7.4C-17.1 -7.2 -17.7 -6.4 -18 -6C-18.3 -5.5 -18.6 -4.7 -18.7 -4.5C-18.9 -4.2 -18.9 -4.4 -19 -4.5C-19.1 -4.5 -19.2 -4.6 -19.4 -4.8C-19.5 -5.1 -19.9 -5.7 -20 -5.9C-20.1 -6.1 -20.1 -6 -20 -6.2C-19.9 -6.4 -19.8 -6.7 -19.7 -7C-19.5 -7.2 -19.3 -7.5 -19.2 -7.7C-19 -7.8 -18.9 -8 -18.8 -8.1ZM21.1 0.1C21.6 -0 21.9 -0.2 22 0.1C22.2 0.3 22.1 1.2 22.1 1.5C22 1.8 22 1.8 21.8 1.9C21.6 2 21.3 2 20.9 2.1C20.5 2.1 19.7 2.1 19.3 2.2C18.8 2.3 18.8 2.4 18.4 2.5C18 2.5 17.5 2.6 16.7 2.7C15.9 2.7 14.3 2.7 13.6 2.7C12.9 2.7 12.8 2.6 12.3 2.5C11.9 2.5 11.1 2.2 10.9 2.1C10.6 2.1 10.7 2.1 10.7 2C10.7 2 10.7 1.9 10.9 1.9C11 1.8 11 1.8 11.6 1.7C12.3 1.7 14.2 1.6 15 1.5C15.7 1.5 15.5 1.5 16.2 1.3C17 1.2 18.7 0.8 19.6 0.6C20.4 0.4 20.7 0.1 21.1 0.1Z", "lines": "", "shade": "M-19.7 -39.9C-19.5 -39.9 -19.1 -39.5 -19.1 -39C-19.1 -38.5 -19.6 -37.5 -19.6 -36.8C-19.7 -36.1 -19.4 -35.4 -19.5 -34.8C-19.5 -34.2 -19.8 -34.4 -19.9 -33.1C-20 -31.9 -20.3 -28.7 -20.1 -27.3C-20 -25.9 -19.1 -25.5 -18.8 -24.8C-18.5 -24.2 -18.4 -23.9 -18.4 -23.6C-18.3 -23.2 -18.7 -23.3 -18.5 -22.8C-18.3 -22.3 -17.6 -21.3 -17.3 -20.6C-17 -19.9 -17 -19.1 -16.8 -18.6C-16.6 -18.1 -16.7 -18.9 -16 -17.9C-15.3 -17 -13.6 -14.1 -12.8 -12.9C-12 -11.8 -12 -11.8 -11.3 -11.1C-10.6 -10.4 -8.9 -9.2 -8.4 -8.6C-7.9 -8.1 -8.3 -8.1 -8.2 -7.9C-8 -7.8 -8.6 -8.4 -7.5 -7.8C-6.4 -7.2 -2.9 -4.8 -1.8 -4.2C-0.7 -3.6 -1 -4.1 -0.9 -4C-0.7 -3.9 -0.1 -3.8 -0.8 -3.6C-1.5 -3.3 -4.1 -2.7 -5.1 -2.5C-6 -2.3 -6.2 -2.1 -6.8 -2.4C-7.4 -2.6 -8.3 -3.7 -8.8 -4C-9.3 -4.4 -9 -3.7 -9.8 -4.4C-10.7 -5.2 -13.2 -7.7 -14 -8.5C-14.9 -9.3 -14.9 -8.9 -15.1 -9.2C-15.4 -9.6 -15.4 -10.1 -15.8 -10.6C-16.1 -11.1 -16.8 -11.4 -17.4 -12.2C-17.9 -12.9 -18.6 -14 -19.1 -15.2C-19.6 -16.4 -20 -18.5 -20.3 -19.3C-20.6 -20.1 -20.9 -19.7 -20.9 -19.9C-20.9 -20.1 -20.4 -20.3 -20.4 -20.6C-20.5 -20.8 -20.8 -20.7 -20.9 -21.2C-21.1 -21.8 -21.2 -23.5 -21.4 -24C-21.5 -24.6 -21.9 -24.4 -21.8 -24.6C-21.8 -24.7 -21.3 -24.9 -21.1 -25C-21 -25.2 -20.9 -25.4 -21.1 -25.5C-21.3 -25.6 -21.9 -25.4 -22.1 -25.7C-22.3 -26.1 -22.3 -26.2 -22.3 -27.6C-22.2 -29 -22 -32.8 -21.8 -34C-21.5 -35.2 -21.2 -34.5 -21 -34.8C-20.8 -35.2 -20.5 -35.8 -20.5 -36.1C-20.4 -36.4 -20.8 -36.6 -20.8 -36.8C-20.8 -37 -20.5 -36.9 -20.4 -37.2C-20.4 -37.6 -20.5 -38.6 -20.3 -39C-20.2 -39.4 -19.9 -39.9 -19.7 -39.9ZM28.7 -4.4C29.5 -4.7 29.1 -4.5 29.2 -4.3C29.3 -4.2 29.3 -3.9 29.2 -3.8C29.1 -3.7 28.9 -4 28.5 -3.7C28.1 -3.5 27.6 -2.8 26.8 -2.4C26 -1.9 24.8 -1.4 23.8 -1.1C22.7 -0.7 22.1 -0.4 20.4 -0.2C18.8 0 15.4 0.4 13.9 0.4C12.3 0.4 11.9 0.1 11.2 -0.2C10.4 -0.4 9.6 -0.8 9.3 -1C9 -1.2 8.5 -1.2 9.5 -1.3C10.5 -1.3 13.8 -1 15.5 -1.1C17.1 -1.1 17.8 -1.2 19.4 -1.5C20.9 -1.8 23 -2.3 24.5 -2.8C26.1 -3.2 28 -4.2 28.7 -4.4Z", "light": "M5 -57.6C6.9 -57.6 11.9 -57.7 13.5 -57.4C15.1 -57 15.5 -55.5 14.7 -55.3C13.9 -55.2 10.8 -56.3 8.7 -56.4C6.6 -56.6 3.4 -56 2.3 -56.1C1.1 -56.2 1.8 -56.6 1.8 -56.8C1.7 -57 1.4 -57 1.9 -57.2C2.5 -57.3 3.1 -57.5 5 -57.6ZM21 -54.8C21.6 -54.8 22.7 -54.2 23.6 -53.7C24.5 -53.2 25.8 -52.3 26.3 -51.9C26.8 -51.5 26.6 -51.8 26.5 -51.5C26.3 -51.2 26.9 -49.9 25.6 -50.2C24.3 -50.6 19.8 -53.1 18.6 -53.8C17.5 -54.4 18.5 -54.1 18.7 -54.1C18.9 -54.2 19.6 -54 19.9 -54.2C20.3 -54.3 20.4 -54.9 21 -54.8ZM30.6 -47.3C30.8 -47.5 30.6 -47.9 31.1 -47.2C31.6 -46.6 32.9 -44.7 33.7 -43.3C34.4 -41.9 35.1 -40.4 35.7 -38.6C36.2 -36.9 36.1 -34.9 37.1 -32.9C38 -30.8 40.5 -28.2 41.4 -26.3C42.2 -24.4 42.2 -22.9 42.3 -21.5C42.3 -20.2 41.9 -19 41.6 -18.2C41.3 -17.4 40.8 -17 40.6 -16.8C40.3 -16.6 40.2 -16.3 40.3 -17C40.4 -17.8 41.1 -20.2 41.2 -21.3C41.3 -22.5 41 -23.2 40.8 -24.1C40.5 -24.9 40.5 -25.2 39.7 -26.6C38.8 -28 36.7 -30.1 35.7 -32.3C34.7 -34.4 34.1 -37.8 33.5 -39.5C32.9 -41.2 32.6 -41.6 32 -42.6C31.4 -43.7 30.2 -45.1 29.9 -45.8C29.7 -46.6 30.4 -47.1 30.6 -47.3Z", "spots": "M0.2 -56.8C0.6 -56.9 0.7 -56.9 0.9 -56.8C1.2 -56.7 1.7 -56.7 1.6 -56.2C1.5 -55.7 0.8 -54.5 0.3 -54.1C-0.1 -53.6 -0.7 -53.8 -0.9 -53.7C-1.2 -53.5 -1.2 -53.3 -1.3 -53.2C-1.5 -53.1 -1.8 -53.3 -2 -53.2C-2.2 -53.1 -2.1 -52.8 -2.4 -52.8C-2.7 -52.7 -3.5 -52.7 -3.8 -52.8C-4 -52.8 -3.9 -52.9 -3.8 -53.1C-3.8 -53.2 -3.6 -53.2 -3.4 -53.6C-3.3 -53.9 -3.2 -54.6 -3.1 -54.9C-2.9 -55.3 -2.7 -55.6 -2.5 -55.8C-2.2 -56 -2.2 -56.2 -1.7 -56.3C-1.3 -56.5 -0.3 -56.7 0.2 -56.8ZM7.3 -55.8C7.9 -55.9 9 -55.9 9.4 -55.8C9.8 -55.8 9.6 -55.5 9.8 -55.4C10 -55.4 10.2 -55.7 10.4 -55.7C10.6 -55.8 10.6 -55.8 11 -55.7C11.3 -55.6 11.9 -55.6 12.3 -55.3C12.7 -54.9 13.3 -54.2 13.4 -53.8C13.5 -53.3 13.3 -52.9 12.9 -52.5C12.5 -52.1 11.8 -51.6 11 -51.3C10.1 -50.9 8.7 -50.5 7.8 -50.3C7 -50.1 6.6 -50.1 6 -50.1C5.4 -50.1 4.7 -50.2 4.4 -50.4C4.1 -50.5 4.3 -50.9 4.1 -51C3.9 -51.2 3.4 -51.2 3.2 -51.3C3.1 -51.5 2.9 -51.6 3 -52C3 -52.4 3.3 -53.4 3.5 -53.8C3.7 -54.1 3.9 -54 4.1 -54.2C4.3 -54.3 4.3 -54.6 4.6 -54.9C4.9 -55.1 5.4 -55.3 5.9 -55.5C6.3 -55.6 6.7 -55.7 7.3 -55.8ZM-6.1 -54.5C-6 -54.6 -5.9 -54.6 -5.8 -54.5C-5.7 -54.5 -5.9 -54.1 -5.7 -54C-5.6 -54 -5.1 -54.3 -4.9 -54.3C-4.6 -54.3 -4.5 -54.3 -4.5 -54C-4.4 -53.8 -4.3 -53 -4.4 -52.7C-4.5 -52.3 -4.7 -52.2 -5.1 -52C-5.4 -51.8 -5.8 -51.6 -6.2 -51.5C-6.6 -51.4 -7.1 -51.5 -7.4 -51.5C-7.7 -51.6 -7.8 -51.6 -8 -51.8C-8.1 -52 -8.3 -52.4 -8.3 -52.7C-8.4 -53 -8.2 -53.3 -8 -53.6C-7.9 -53.8 -7.6 -53.9 -7.4 -54C-7.2 -54 -7 -53.9 -6.8 -54C-6.6 -54.1 -6.3 -54.4 -6.1 -54.5ZM19.1 -52C19.6 -52 20.2 -52 20.7 -51.6C21.2 -51.2 21.8 -50.3 22 -49.8C22.2 -49.4 22.2 -49.3 21.9 -49.1C21.6 -48.8 20.8 -48.4 20.2 -48.3C19.7 -48.3 19.1 -48.6 18.7 -48.8C18.3 -49 17.8 -49.2 17.7 -49.7C17.6 -50.1 17.7 -51 17.9 -51.4C18.2 -51.8 18.7 -52 19.1 -52ZM-3.3 -50C-2.6 -50.2 -2.4 -50 -2.1 -49.9C-1.8 -49.7 -1.9 -49.4 -1.7 -49.2C-1.4 -48.9 -1 -48.9 -0.8 -48.6C-0.6 -48.3 -0.3 -48.1 -0.4 -47.5C-0.4 -46.9 -0.7 -45.8 -1.1 -45.2C-1.4 -44.5 -1.9 -44 -2.3 -43.5C-2.8 -43 -3.1 -42.7 -3.7 -42.2C-4.3 -41.8 -5.5 -41 -6.1 -40.7C-6.8 -40.4 -7.2 -40.5 -7.7 -40.6C-8.2 -40.6 -8.6 -40.6 -8.9 -40.9C-9.2 -41.1 -9.4 -41.7 -9.4 -42C-9.5 -42.4 -9.2 -42.7 -9.2 -42.9C-9.2 -43.1 -9.4 -43.1 -9.4 -43.3C-9.4 -43.5 -9.4 -43.7 -9.3 -43.9C-9.2 -44.1 -8.8 -44 -8.7 -44.3C-8.6 -44.6 -8.8 -45.3 -8.8 -45.6C-8.8 -45.8 -8.5 -45.7 -8.4 -45.9C-8.3 -46.2 -8.4 -46.4 -8.1 -46.8C-7.8 -47.3 -7.3 -48.1 -6.5 -48.7C-5.7 -49.2 -4.1 -49.8 -3.3 -50ZM-13.2 -46.6C-13 -46.8 -13.1 -46.7 -13 -46.7C-12.8 -46.6 -12.3 -46.4 -12.2 -46.1C-12 -45.9 -12 -45.7 -12 -45.4C-12 -45 -11.8 -44.7 -12.3 -43.9C-12.7 -43.1 -14 -41.3 -14.6 -40.8C-15.2 -40.3 -15.6 -40.7 -15.9 -40.8C-16.2 -40.9 -16.2 -40.8 -16.3 -41.3C-16.3 -41.7 -16.4 -42.9 -16.1 -43.7C-15.8 -44.5 -15 -45.4 -14.5 -45.8C-14 -46.3 -13.5 -46.5 -13.2 -46.6ZM2.8 -44.8C3 -44.8 3.1 -44.8 3.2 -44.8C3.4 -44.7 3.8 -44.4 4 -44.2C4.1 -43.9 4.1 -43.6 4.1 -43.2C4 -42.8 4 -42.5 3.6 -42C3.3 -41.6 2.2 -40.9 1.8 -40.7C1.4 -40.5 1.4 -40.5 1.1 -40.6C0.8 -40.8 0.2 -41.3 0.1 -41.6C-0.1 -42 0.1 -42.3 0.3 -42.7C0.5 -43.2 1 -44 1.3 -44.4C1.5 -44.7 1.5 -44.7 1.8 -44.7C2 -44.8 2.5 -44.8 2.8 -44.8Z", "arc": "M-10.4 -2C-10.7 -2 -11.7 -2.2 -12.4 -2.4C-13 -2.5 -13.6 -2.8 -14.2 -3.1C-14.8 -3.4 -15.2 -3.8 -15.8 -4.2C-16.3 -4.7 -16.8 -5.4 -17.2 -5.9C-17.6 -6.5 -17.9 -7 -18.2 -7.6C-18.5 -8.2 -18.5 -7.9 -19.1 -9.6C-19.7 -11.3 -21.1 -15.9 -21.7 -17.8C-22.3 -19.7 -22.3 -20 -22.6 -21C-22.8 -21.9 -23 -22.7 -23.1 -23.6C-23.2 -24.4 -23.3 -25.1 -23.4 -25.9C-23.4 -26.7 -23.5 -27.7 -23.5 -28.5C-23.5 -29.4 -23.4 -30.2 -23.3 -31.2C-23.2 -32.1 -23.1 -33.1 -22.9 -34C-22.8 -35 -22.5 -36 -22.3 -36.9C-22.1 -37.7 -21.8 -38.6 -21.5 -39.3C-21.2 -40.1 -21 -40.7 -20.6 -41.5C-20.3 -42.2 -19.9 -43 -19.5 -43.7C-19.1 -44.4 -18.7 -45 -18.2 -45.6C-17.8 -46.3 -17.3 -47 -16.7 -47.7C-16.1 -48.4 -15.5 -49.1 -14.9 -49.8C-14.2 -50.4 -13.7 -50.9 -13 -51.5C-12.4 -52 -11.7 -52.6 -11.1 -53C-10.5 -53.5 -10 -53.9 -9.3 -54.3C-8.6 -54.7 -7.9 -55.1 -7.2 -55.4C-6.4 -55.8 -5.7 -56.1 -4.9 -56.4C-4.1 -56.7 -3.3 -57 -2.4 -57.3C-1.5 -57.5 -0.5 -57.8 0.4 -58C1.2 -58.2 2 -58.4 2.9 -58.5C3.7 -58.7 4.6 -58.8 5.4 -58.9C6.2 -58.9 6.9 -59 7.7 -58.9C8.5 -58.9 9.3 -58.9 10.3 -58.8C11.2 -58.7 12.3 -58.6 13.5 -58.4C14.6 -58.2 16.1 -57.9 17.1 -57.6C18.2 -57.3 19.1 -57 20 -56.7C20.9 -56.4 21.7 -56 22.5 -55.6C23.3 -55.2 23.9 -54.9 24.7 -54.4C25.4 -53.9 26.1 -53.4 26.9 -52.8C27.7 -52.1 28.6 -51.3 29.4 -50.5C30.3 -49.7 31.1 -48.9 31.9 -48C32.6 -47.2 33.3 -46.3 33.9 -45.5C34.4 -44.7 34.8 -43.8 35.2 -43.1C35.5 -42.4 35.6 -42.3 35.9 -41.3C36.2 -40.2 36.8 -38.1 37.1 -37C37.4 -35.9 37.5 -35.6 37.8 -34.9C38.1 -34.2 38.3 -33.9 38.9 -32.8C39.5 -31.7 40.9 -29.4 41.5 -28.3C42.1 -27.3 42.2 -27 42.5 -26.3C42.7 -25.6 43 -24.8 43.1 -24.2C43.3 -23.5 43.3 -22.9 43.4 -22.3C43.4 -21.7 43.4 -21.1 43.3 -20.5C43.2 -19.9 43 -19.3 42.9 -18.7C42.7 -18.1 42.5 -17.6 42.2 -17C41.9 -16.4 41.7 -16 41.2 -15.1C40.6 -14.3 39.9 -13.2 38.9 -11.9C38 -10.6 36.4 -8.5 35.6 -7.4C34.7 -6.3 34.4 -6 33.8 -5.4C33.2 -4.8 32.5 -4.2 32 -3.8C31.4 -3.4 31 -3.2 30.4 -2.9C29.9 -2.6 29.2 -2.3 28.5 -2C27.9 -1.8 27.2 -1.6 26.5 -1.4C25.8 -1.2 25.4 -1.1 24.2 -0.9C23 -0.7 20.5 -0.2 19.2 -0C17.9 0.2 17.3 0.3 16.5 0.4C15.6 0.4 15 0.4 14.3 0.4C13.5 0.4 12.5 0.1 12.1 0.1"}
    },
    headStroke: 2.0,
    eye: {"at": [144.32, 76.1], "outer": "M-0.5 -10.6C-0.1 -10.6 0.2 -10.6 0.6 -10.6C1 -10.6 1.5 -10.6 2 -10.5C2.4 -10.4 2.7 -10.3 3.1 -10.2C3.6 -10 4.4 -9.6 4.9 -9.3C5.4 -9 5.6 -8.9 6.1 -8.5C6.5 -8 7.2 -7.3 7.7 -6.7C8.1 -6 8.5 -6.6 8.7 -4.6C8.8 -2.7 8.7 3.2 8.7 5C8.6 6.7 8.7 5.3 8.5 5.7C8.3 6.1 7.9 6.9 7.5 7.3C7.2 7.8 6.9 8 6.6 8.3C6.2 8.6 6.1 8.8 5.5 9.1C4.9 9.3 3.6 9.8 3.1 10C2.7 10.2 3 10.2 2.7 10.3C2.4 10.4 2 10.5 1.4 10.6C0.7 10.6 -0.5 10.6 -1.1 10.6C-1.6 10.5 -1.9 10.4 -2.1 10.3C-2.4 10.2 -2.4 10.1 -2.7 9.9C-3 9.8 -3.5 9.7 -4 9.4C-4.5 9.2 -5.1 8.8 -5.6 8.4C-6 8 -6.7 7.3 -6.9 7C-7.2 6.7 -6.9 7 -7.1 6.6C-7.3 6.3 -8.1 5.5 -8.4 4.9C-8.7 4.2 -8.8 3.5 -9 2.9C-9.2 2.3 -9.3 1.7 -9.4 1.1C-9.5 0.6 -9.5 0.3 -9.5 -0.2C-9.4 -0.8 -9.4 -1.6 -9.3 -2.3C-9.2 -2.9 -8.9 -3.7 -8.7 -4.2C-8.5 -4.8 -8.5 -5 -8.1 -5.6C-7.8 -6.2 -7.1 -7.1 -6.5 -7.7C-6 -8.3 -5.4 -8.8 -4.7 -9.2C-3.9 -9.6 -2.8 -10.1 -2.1 -10.3C-1.4 -10.5 -1 -10.5 -0.5 -10.6Z", "crescent": "", "grey": "", "shine": "M-3.4 -5.3C-3.1 -5.4 -3.2 -5.3 -3.2 -5.3C-3.2 -5.3 -3 -5.5 -3.2 -5.1C-3.4 -4.7 -3.9 -3.8 -4.2 -3.2C-4.5 -2.5 -4.6 -1.8 -4.7 -1.3C-4.8 -0.8 -4.8 -0.9 -4.8 -0.4C-4.8 0.1 -4.9 1.1 -4.8 1.7C-4.8 2.3 -4.7 2.5 -4.6 3.1C-4.4 3.7 -4.2 4.5 -3.9 5.1C-3.6 5.6 -3.3 6.2 -2.9 6.6C-2.6 7.1 -2.4 7.4 -1.8 7.8C-1.3 8.2 -0.1 8.9 0.2 9.2C0.6 9.4 0.3 9.2 0.3 9.3C0.3 9.3 0.3 9.4 0.1 9.4C-0.1 9.4 -0.3 9.5 -0.8 9.4C-1.3 9.3 -2.3 9 -2.8 8.9C-3.3 8.7 -3.4 8.7 -3.7 8.5C-4 8.3 -4.5 7.9 -4.9 7.6C-5.2 7.3 -5.6 7 -5.9 6.6C-6.2 6.3 -6.5 5.8 -6.7 5.4C-7 5.1 -7.1 4.9 -7.2 4.5C-7.4 4 -7.6 3.2 -7.7 2.8C-7.8 2.4 -7.8 2.5 -7.8 2C-7.9 1.6 -7.9 0.7 -7.8 0.1C-7.8 -0.6 -7.6 -1.4 -7.5 -1.7C-7.4 -2.1 -7.4 -1.8 -7.2 -2C-7 -2.2 -6.8 -2.6 -6.5 -2.9C-6.3 -3.2 -6 -3.5 -5.6 -3.8C-5.3 -4 -5.1 -4.3 -4.7 -4.5C-4.3 -4.8 -3.6 -5.2 -3.4 -5.3ZM4.3 -5.3C4.6 -5.4 5 -5.4 5.3 -5.3C5.6 -5.3 5.9 -5.1 6.2 -4.9C6.4 -4.8 6.5 -4.7 6.7 -4.4C6.8 -4.2 7 -3.8 7.1 -3.4C7.1 -3.1 7.1 -2.8 7.1 -2.5C7 -2.2 6.9 -1.9 6.8 -1.7C6.6 -1.5 6.5 -1.2 6.3 -1.1C6 -0.9 5.7 -0.7 5.4 -0.6C5.1 -0.5 4.9 -0.5 4.6 -0.6C4.3 -0.6 4.1 -0.7 3.8 -0.9C3.6 -1 3.3 -1.2 3.1 -1.5C2.9 -1.7 2.7 -2 2.6 -2.4C2.6 -2.7 2.6 -3.2 2.6 -3.5C2.6 -3.9 2.7 -4 2.8 -4.2C3 -4.5 3.2 -4.7 3.4 -4.9C3.7 -5.1 4 -5.2 4.3 -5.3ZM0.1 3.6C0.2 3.6 0.3 3.6 0.4 3.6C0.5 3.7 0.7 3.7 0.8 3.9C0.9 4 1.1 4.3 1.1 4.6C1.1 4.8 1 5.3 0.9 5.4C0.8 5.6 0.8 5.6 0.7 5.6C0.6 5.7 0.5 5.8 0.4 5.8C0.3 5.8 0.1 5.8 -0.1 5.7C-0.2 5.7 -0.5 5.6 -0.6 5.6C-0.7 5.5 -0.7 5.4 -0.8 5.3C-0.8 5.2 -0.9 5.1 -0.9 5C-0.9 4.8 -0.9 4.5 -0.9 4.4C-0.9 4.2 -0.8 4.1 -0.7 4C-0.6 3.9 -0.4 3.7 -0.3 3.7C-0.1 3.6 -0 3.6 0.1 3.6Z", "greyColour": "#d9d2e6", "irisColour": "#270905"},
    mouth: {"at": [158.12, 90.87], "smile": "M-4.4 -3.7C-4.2 -3.7 -4 -3.7 -3.8 -3.7C-3.7 -3.7 -3.6 -3.6 -3.5 -3.5C-3.4 -3.4 -3.4 -3.2 -3.5 -3.1C-3.5 -3 -3.7 -2.9 -3.8 -2.8C-3.9 -2.7 -3.9 -2.6 -3.9 -2.5C-4 -2.4 -4.1 -2.5 -3.9 -2.3C-3.7 -2.2 -3.2 -1.7 -2.8 -1.4C-2.5 -1.2 -2.1 -1 -1.9 -0.9C-1.7 -0.7 -1.7 -0.6 -1.6 -0.6C-1.5 -0.5 -1.5 -0.6 -1.3 -0.5C-1.1 -0.5 -0.5 -0.2 -0.2 -0.1C0.1 -0 0.1 -0 0.7 0.1C1.2 0.2 2.3 0.4 3.1 0.5C3.9 0.5 4.7 0.5 5.3 0.5C5.9 0.5 6.3 0.4 6.7 0.3C7.1 0.2 7.4 0.1 7.6 0C7.8 0 8 -0.2 7.8 0.1C7.6 0.5 6.8 1.6 6.5 1.9C6.2 2.3 6.2 2.1 5.8 2.1C5.5 2.2 5.1 2.2 4.6 2.2C4.1 2.2 3.3 2.2 2.7 2.1C2.2 2.1 1.9 2 1.4 1.9C0.8 1.8 0 1.7 -0.4 1.5C-0.9 1.4 -0.9 1.4 -1.4 1.2C-1.8 1 -2.6 0.6 -3 0.3C-3.5 0.1 -3.9 -0.2 -4.1 -0.4C-4.4 -0.7 -4.6 -1 -4.8 -1.2C-5 -1.4 -5.1 -1.4 -5.2 -1.4C-5.3 -1.5 -5.3 -1.5 -5.5 -1.4C-5.6 -1.4 -6 -1.1 -6.2 -1C-6.4 -0.9 -6.5 -0.8 -6.6 -0.9C-6.7 -1.1 -6.6 -1.6 -6.6 -1.8C-6.6 -2.1 -6.6 -2.1 -6.3 -2.4C-6.1 -2.7 -5.4 -3.2 -5.1 -3.4C-4.8 -3.6 -4.6 -3.6 -4.4 -3.7Z"},
    nostrils: "M38 -24.8C38.1 -24.8 38.1 -24.9 38.2 -24.8C38.4 -24.6 38.7 -24.2 38.8 -24.1C38.9 -23.9 38.7 -24 38.8 -23.9C38.8 -23.8 39 -23.6 39 -23.5C39.1 -23.4 39.1 -23.3 39 -23.2C38.9 -23.2 38.7 -23.1 38.5 -23.1C38.3 -23.1 38.1 -23.2 38 -23.3C37.9 -23.3 37.8 -23.3 37.7 -23.4C37.6 -23.5 37.6 -23.8 37.5 -23.9C37.5 -24 37.3 -23.9 37.4 -24C37.4 -24.1 37.5 -24.4 37.6 -24.5C37.7 -24.7 37.9 -24.7 38 -24.8Z",
    blush: "M7.5 -20.4C7.9 -20.4 8.7 -20.4 9.1 -20.4C9.5 -20.4 9.7 -20.3 10 -20.3C10.3 -20.3 10.5 -20.5 10.9 -20.4C11.3 -20.4 12 -20.3 12.3 -20.2C12.7 -20.1 12.6 -20 12.8 -19.9C13 -19.9 13.1 -20.1 13.7 -19.8C14.3 -19.4 15.6 -18.3 16.2 -17.8C16.7 -17.3 16.9 -17.2 17.1 -16.6C17.3 -16.1 17.7 -15.3 17.6 -14.6C17.6 -13.9 17.4 -13.1 17 -12.4C16.7 -11.8 16.1 -11.3 15.7 -10.9C15.2 -10.5 14.9 -10.3 14.4 -10C13.8 -9.7 12.8 -9.3 12.3 -9.2C11.8 -9.1 11.6 -9.3 11.4 -9.3C11.1 -9.2 11.1 -9 10.9 -9C10.6 -9 10.2 -9.1 9.8 -9.2C9.4 -9.2 8.8 -9.1 8.5 -9.1C8.2 -9.1 8.3 -9.2 8.1 -9.2C8 -9.2 8.1 -9.1 7.7 -9.1C7.4 -9.1 6.8 -9.1 6.1 -9.5C5.3 -9.8 3.7 -10.6 3.2 -11C2.6 -11.3 2.8 -11.2 2.5 -11.6C2.2 -11.9 1.7 -12.8 1.5 -13.2C1.3 -13.7 1.3 -14 1.2 -14.4C1.2 -14.8 1.2 -15.1 1.2 -15.5C1.3 -15.8 1.3 -16.2 1.6 -16.6C1.9 -17.1 2.5 -17.9 3 -18.4C3.4 -18.8 3.9 -19.3 4.5 -19.6C5.1 -19.9 6 -20.2 6.5 -20.3C7 -20.4 7.1 -20.3 7.5 -20.4Z",
    shadow: {"cx": 98.63, "cy": 157.6, "rx": 62.21, "ry": 7.57}
  };
  // </traced-side>

  let C = TRACED.colours;   // Farben der Ansicht, die rigSVG gerade baut
  const MOUTH = line(2, LINE);
  const MOUTH_FILL = "#7a2320", TONGUE = "#f08b8b";
  // Ansichten: "front" = 3/4-Ansicht wie im Basisbild (Blick nach links), "side" = Profil für Seitscroller (Blick nach rechts).
  // k = -1 dreht Winkel und waagrechte Werte um, damit Clips in beiden Ansichten dasselbe bedeuten (positiv = nach vorn/oben).
  const VIEWS = {
    front: {
      T: TRACED, k: 1, native: "left", farEye: "L", ground: [108, 152], center: [108, 126], neckBase: [92, 124],
      // dir: Richtung der weißen Sichel im Basisbild (die Iris liegt gegenüber), off: wie weit
      eyes: { L: { at: TRACED.eyeL.at, sx: 0.8, sy: 1.05, dir: [-1, 0.15], off: 0.17 }, R: { at: TRACED.eyeR.at, sx: 1, sy: 1, dir: [0.75, 0.66], off: 0.17 } },
      // Brauen gibt es im Basisbild nicht: sie erscheinen nur, wenn ein Gefühl sie braucht (brow > 0).
      brows: { L: { d: "M55 63.6 Q59 61 63 62.2", c: [59, 62] }, R: { d: "M91 63.4 Q97 60.4 103 62.6", c: [97, 62] } },
      tears: { L: [55, 88], R: [100, 90] }, trails: { L: "M55 88 Q52 96 53 104", R: "M100 90 Q103 98 102 106" }, sweat: [110, 66],
      // Einziehen (hide): Drehung, Verschiebung je Flosse in eigenen Koordinaten; Kopf zum Panzer
      tuck: { flipFL: [-55, 10, 4], flipFR: [30, -1, -6], flipBL: [20, 4, -5], flipBR: [-25, -6, -5], tail: [0, -5, 0], head: [7, 8, 8] }
    },
    side: {
      T: TRACED_SIDE, k: -1, native: "right", ground: [100, 152], center: [100, 120], neckBase: [126, 122],
      eyes: { R: { at: TRACED_SIDE.eye.at, sx: 1, sy: 1, dir: [-1, -0.15], off: 0.26 } },
      brows: { R: { d: "M137 60.5 Q143.5 57.6 150 59.6", c: [143.5, 59] } },
      tears: { R: [146, 88] }, trails: { R: "M146 88 Q148 96 147 104" }, sweat: [118, 60],
      tuck: { flipFL: [-25, -4, -6], flipFR: [25, 3, -8], flipBL: [-20, 4, -5], flipBR: [20, 6, -5], tail: [0, 5, 0], head: [-7, -9, 8] }
    }
  };
  VIEWS.side.T.eyeR = VIEWS.side.T.eye;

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
  function pathBox(d) {
    const v = (d.match(/-?\d*\.?\d+/g) || []).map(Number);
    const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (let i = 0; i + 1 < v.length; i += 2) {
      b.x0 = Math.min(b.x0, v[i]); b.x1 = Math.max(b.x1, v[i]); b.y0 = Math.min(b.y0, v[i + 1]); b.y1 = Math.max(b.y1, v[i + 1]);
    }
    return b;
  }
  // Auge mit beweglicher Iris: fester Rand und Lederhaut, Iris samt Glanzpunkten wandert beim Schauen (data-q="iris").
  // Maße und Lage der weißen Sichel kommen aus dem abgenommenen Auge, damit es in Ruhe wie im Basisbild aussieht.
  function eyeGeom(E, side, V) {
    const cfg = V.eyes[side];
    const b = pathBox(E.outer), g = side === "L" && V.T === TRACED ? { cx: 1.1, cy: 0.9, rx: 6.1, ry: 10.1 } :
      { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, rx: (b.x1 - b.x0) / 2 - 0.9, ry: (b.y1 - b.y0) / 2 - 0.9 };
    const l = Math.hypot(cfg.dir[0], cfg.dir[1]);
    g.dir = [cfg.dir[0] / l, cfg.dir[1] / l]; g.off = cfg.off;
    return g;
  }
  function eyeBody(id, side, E, g, extra) {
    const ell = function (rx, ry, cy, attrs) { return '<ellipse cx="' + n(g.cx) + '" cy="' + n(g.cy + (cy || 0)) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" ' + attrs + "/>"; };
    const off = Math.min(g.rx, g.ry) * g.off, ix = -g.dir[0] * off, iy = -g.dir[1] * off;
    return '<clipPath id="sEyeIn' + side + id + '">' + ell(g.rx, g.ry, 0, "") + "</clipPath>" +
      ell(g.rx, g.ry, 0, 'fill="' + E.greyColour + '"') + ell(g.rx * 0.98, g.ry * 0.9, g.ry * 0.16, 'fill="#fff"') +
      '<g clip-path="url(#sEyeIn' + side + id + ')"><g data-q="iris"><g transform="translate(' + n(ix) + " " + n(iy) + ')">' +
        ell(g.rx * 0.9, g.ry * 0.91, 0, 'fill="' + E.irisColour + '"') + ell(g.rx * 0.76, g.ry * 0.78, 0, 'fill="url(#sDots' + id + ')"') +
        "</g></g>" + (extra || "") + "</g>" +
      ell(g.rx, g.ry, 0, 'fill="none" ' + line(1.4, E.irisColour)) +
      // Glanzpunkte wandern mit der Iris, liegen aber über dem Rand (nicht abgeschnitten)
      '<g data-q="iris"><path d="' + E.shine + '" fill="#fff"/></g>';
  }

  function eyeVariants(id, side, V) {
    const E = V.T["eye" + side], m = side === "L" ? 1 : -1, G = eyeGeom(E, side, V);
    // Das linke Auge berührt im Basisbild die Kopfkontur; für die gezeichneten Varianten eine saubere Ellipse in seiner Größe
    const ring = side === "L" && V.T === TRACED ? "M0.8 -10C4.6 -10 7.6 -5.5 7.6 0.8C7.6 7.1 4.6 11.6 0.8 11.6C-3 11.6 -6 7.1 -6 0.8C-6 -5.5 -3 -10 0.8 -10Z" : E.outer;
    const sclera = '<path d="' + ring + '" fill="#fff" ' + line(2.2) + "/>";
    return '<g data-v="open">' + eyeBody(id, side, E, G) + "</g>" +
      // überrascht: größeres Auge mit weißem Rand, große Iris (~3/4), zwei Glanzpunkte
      '<g data-v="wide"><g transform="' + (side === "L" ? "scale(1.08 1.12)" : "scale(1.14 1.18)") + '">' + sclera +
        '<g transform="translate(' + (side === "L" ? 0.8 : 0) + ' 0.8) scale(0.74)"><path d="' + ring + '" fill="' + E.irisColour + '"/><path d="' + E.shine + '" fill="#fff"/></g>' +
        '<circle cx="' + (3.2 * m) + '" cy="3.6" r="1.25" fill="#fff"/></g></g>' +
      '<g data-v="sob"><g transform="scale(1.08)">' + eyeBody(id, side, E, G,
          '<g data-q="pool"><ellipse cx="' + n(G.cx) + '" cy="' + n(G.cy + G.ry * 0.85) + '" rx="' + n(G.rx * 1.2) + '" ry="' + n(G.ry * 0.45) + '" fill="#7cc4f4" opacity=".85"/>' +
          '<path d="M' + n(G.cx - G.rx * 0.6) + " " + n(G.cy + G.ry * 0.6) + " Q" + n(G.cx) + " " + n(G.cy + G.ry * 0.47) + " " + n(G.cx + G.rx * 0.6) + " " + n(G.cy + G.ry * 0.6) + '" fill="none" stroke="#e6f6ff" stroke-width="1.1" stroke-linecap="round"/></g>') +
        '<g data-q="shine"><circle cx="' + n(G.cx - 4 * m) + '" cy="' + n(G.cy - 5) + '" r="1.1" fill="#fff"/><circle cx="' + n(G.cx + 4.5 * m) + '" cy="' + n(G.cy + 1.2) + '" r="0.85" fill="#fff"/></g></g>' +
        '<path data-q="wet" d="M' + n(G.cx - G.rx * 0.85) + " " + n(G.cy + G.ry * 1.05) + " Q" + n(G.cx) + " " + n(G.cy + G.ry * 1.35) + " " + n(G.cx + G.rx * 0.85) + " " + n(G.cy + G.ry * 1.05) + '" fill="none" stroke="#d6f1ff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/></g>' +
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

  // Münder um (0 0) gezeichnet, im Kopf nach T.mouth.at verschoben; "smile" (in rigSVG) ist der abgenommene Mund des Basisbilds.
  function filled(d, fill, tongue) { return '<path d="' + d + '" fill="' + fill + '" ' + MOUTH + "/>" + (tongue || ""); }
  const MOUTHS = {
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

  // Körperteile hinter Flossen bekommen unter ihrer abgenommenen Kontur einen vollen Rand: in Ruhe verdeckt,
  // er schließt die Kante, wenn eine Flosse sich hebt.
  const RIMMED = { under: true, flipFLh: true };
  function part(P_, name, fill, extras) {
    const p = P_[name];
    return '<g data-p="' + name + '"><g transform="translate(' + p.pivot + ')"><path d="' + p.shape + '" fill="' + fill + '"/>' + (extras || "") +
      (RIMMED[name] ? '<path d="' + p.shape + '" fill="none" ' + line(C.stroke || 2) + "/>" : "") +
      (p.lines ? '<path d="' + p.lines + '" fill="' + LINE + '"/>' : "") +
      '<path d="' + p.outline + '" fill="' + LINE + '"/></g></g>';
  }
  function skin(P_, name) {
    const p = P_[name];
    return part(P_, name, C.skin, '<path d="' + p.shade + '" fill="' + C.skinshade + '"/><path d="' + p.light + '" fill="' + C.light + '"/>' +
      '<path d="' + p.spots + '" fill="' + C.spot + '"/>');
  }

  function rigSVG(id, V) {
    const T = V.T, P_ = T.parts;
    C = T.colours;
    function tear(p) {
      return '<g data-p="' + p + '"><path d="M0 -5 C0 -5 5 1 5 4.2 A5 5 0 0 1 -5 4.2 C-5 1 0 -5 0 -5 Z" fill="#9fd8ff" stroke="#3b82c4" stroke-width="1.2"/>' +
        '<circle cx="-1.6" cy="3.4" r="1.2" fill="#fff" opacity=".85"/></g>';
    }
    let mouths = '<g data-v="smile"><path d="' + T.mouth.smile + '" fill="' + LINE + '"/></g>';
    for (const k in MOUTHS) mouths += '<g data-v="' + k + '">' + MOUTHS[k] + "</g>";
    const S = T.shadow, H = P_.head, hp = H.pivot;
    const blush = V === VIEWS.side ? '<path data-p="blushR" d="' + T.blush + '" fill="' + C.blush + '"/>' :
      '<path data-p="blushL" d="' + T.blushL + '" fill="' + C.blush + '"/><path data-p="blushR" d="' + T.blushR + '" fill="' + C.blush + '"/>';
    let eyes = "", brows = "", tears = "";
    ["L", "R"].forEach(function (side) {
      if (!V.eyes[side]) return;
      eyes += '<g data-p="eye' + side + '">' + eyeVariants(id, side, V) + "</g>";
      brows += '<path data-p="brow' + side + '" d="' + V.brows[side].d + '" fill="none" ' + line(2.4) + "/>";
      tears += '<path data-p="trail' + side + '" d="' + V.trails[side] + '" fill="none" stroke="#9fd8ff" stroke-width="2.3" stroke-linecap="round"/>' + tear("tear" + side);
    });

    // Kopf: Fläche, Schatten, Licht, Flecken, Gesicht, Kontur zuletzt. Gesichtsteile in Koordinaten des Basisbilds.
    const head = '<g data-p="head">' +
      '<g transform="translate(' + hp + ')">' +
        '<path d="' + H.shape + '" fill="' + C.skin + '"/>' +
        '<path d="' + H.shade + '" fill="' + C.skinshade + '"/><path d="' + H.light + '" fill="' + C.light + '"/>' +
        '<path d="' + H.spots + '" fill="' + C.spot + '"/>' +
        '<g filter="url(#sSoft' + id + ')">' + blush + "</g>" +
      "</g>" +
      '<g clip-path="url(#sFace' + id + ')"><g data-p="face">' +
        '<path d="' + T.nostrils + '" transform="translate(' + hp + ')" fill="' + LINE + '"/>' +
        eyes + brows +
        '<g data-p="mouth">' + mouths + "</g>" +
      "</g></g>" +
      '<g transform="translate(' + hp + ')"><path d="' + H.arc + '" fill="none" ' + line(T.headStroke) + '/><path d="' + H.outline + '" fill="' + LINE + '"/></g>' +
      '<g data-p="tears">' + tears + "</g>" +
      '<g data-p="sweat"><path d="M0 -4 C0 -4 3.6 0.8 3.6 3 A3.6 3.6 0 0 1 -3.6 3 C-3.6 0.8 0 -4 0 -4 Z" fill="#bfe6ff" stroke="#3b82c4" stroke-width="1"/></g>' +
    "</g>";

    const shell = part(P_, "shell", C.shell, '<path d="' + P_.shell.light + '" fill="#88c64e"/><path d="' + P_.shell.dark + '" fill="' + C.shelldark + '"/>' +
      '<path d="' + P_.shell.seams + '" fill="' + C.seam + '"/>');
    const plastron = part(P_, "plastron", C.plastron, '<path d="' + P_.plastron.shade + '" fill="' + C.plastronshade + '"/><path d="' + P_.plastron.seams + '" fill="#c99c56"/>');

    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      "<defs>" +
        '<filter id="sSoft' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
        '<filter id="sShadow' + id + '" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="0.8"/></filter>' +
        '<pattern id="sDots' + id + '" width="1.3" height="1.3" patternUnits="userSpaceOnUse"><circle cx=".65" cy=".65" r=".3" fill="#5c342b" opacity=".4"/></pattern>' +
        (T.eyeL ? '<clipPath id="sEyeClipL' + id + '"><path d="' + T.eyeL.outer + '"/></clipPath>' : "") +
        '<clipPath id="sFace' + id + '"><path transform="translate(' + T.parts.head.pivot + ')" d="' + T.parts.head.shape + '"/></clipPath>' +
        '<clipPath id="sEyeClipR' + id + '"><path d="' + T.eyeR.outer + '"/></clipPath>' +
      "</defs>" +
      '<g data-p="flip"><ellipse data-p="shadow" cx="' + S.cx + '" cy="' + S.cy + '" rx="' + S.rx + '" ry="' + S.ry + '" fill="' + C.shadow + '" filter="url(#sShadow' + id + ')"/>' +
      '<g data-p="root" class="s-root">' +
        (P_.flipFLh ? skin(P_, "flipFL").replace('<g data-p="flipFL">', '<g data-p="flipFL">' + skin(P_, "flipFLh")) : skin(P_, "flipFL")) + skin(P_, "flipBL") + skin(P_, "tail") + skin(P_, "flipBR") +
        part(P_, "under", C.under, "") + skin(P_, "neck") + plastron + skin(P_, "flipFR") +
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
  function resolve(c, view) { return typeof c === "string" ? (view === "side" && SIDE_CLIPS[c]) || CLIPS[c] : c; }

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

  // Flossen und Schwanz: Federhärte k/Dämpfung c (weich = verspielt), Kopplung an die Körperbewegung, Ruhe-Paddeln
  const LIMBS = [
    { p: "fFL", part: "flipFL", k: 110, c: 6.5, body: 1, wig: 3.5, period: 2.3, phase: 0 },
    { p: "fFR", part: "flipFR", k: 120, c: 7, body: 0.8, wig: 3, period: 2.3, phase: 1.6 },
    { p: "fBL", part: "flipBL", k: 130, c: 8, body: -0.6, wig: 2, period: 2.7, phase: 0.8 },
    { p: "fBR", part: "flipBR", k: 130, c: 8, body: -0.6, wig: 2.2, period: 2.7, phase: 2.4 },
    { p: "tail", part: "tail", k: 90, c: 5, body: -0.8, wig: 5, period: 1.9, phase: 0.4 }
  ];

  function create(stage, opts) {
    opts = opts || {};
    const id = ++uid;
    stage.classList.add("schildkroete-stage");
    const V = VIEWS[opts.view === "side" ? "side" : "front"], P_ = V.T.parts, kx = V.k;
    stage.innerHTML = rigSVG(id, V) + '<div class="schildkroete-fx"></div>';
    const svg = stage.querySelector("svg"), fx = stage.querySelector(".schildkroete-fx");
    const P = {};
    svg.querySelectorAll("[data-p]").forEach(function (el) { P[el.getAttribute("data-p")] = el; });
    function q(root, name) { return root.querySelector('[data-q="' + name + '"]'); }
    function variants(g) {
      const m = {};
      g.querySelectorAll("[data-v]").forEach(function (v) { m[v.getAttribute("data-v")] = v; v.style.display = "none"; });
      return { m: m, cur: null };
    }
    const SIDES = Object.keys(V.eyes);
    const VV = { mouth: variants(P.mouth) };
    SIDES.forEach(function (sd) { VV["eye" + sd] = variants(P["eye" + sd]); });
    const SOB = SIDES.map(function (sd) { const g = VV["eye" + sd].m.sob; return { pool: q(g, "pool"), shine: q(g, "shine"), wet: q(g, "wet") }; });
    const STARS = SIDES.map(function (sd) { return q(VV["eye" + sd].m.star, "star"); });
    const IRIS = SIDES.map(function (sd) { return [].slice.call(P["eye" + sd].querySelectorAll('[data-q="iris"]')); });
    function showV(vv, name) {
      if (vv.cur === name) return;
      if (vv.cur) vv.m[vv.cur].style.display = "none";
      const el = vv.m[name];
      if (el) el.style.display = "";
      vv.cur = name;
    }

    const h = {
      svg: svg, stage: stage,
      cur: null, curLoop: false, loop: null, onEnd: null, t: 0, rate: 1, facing: "left", view: V === VIEWS.side ? "side" : "front", clock: REDUCED ? 0 : Math.random() * 10,
      pose: {}, from: null, blend: 1, drawn: false,
      prev: null,
      sp: { flop: spring(), swing: spring(), cheek: spring(), perk: spring(), head: spring(),
            fFL: spring(), fFR: spring(), fBL: spring(), fBR: spring(), tail: spring(), elbow: spring() },
      flSlow: null,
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
      switchTo(resolve(Array.isArray(h.loop) ? pick(h.loop) : h.loop, h.view), true);
    }
    // play(name, then, ms): einmal abspielen, optional auf ms gestreckt (Spiele geben die Sprungdauer vor)
    h.play = function (name, then, ms) { switchTo(resolve(name, h.view), false, ms); h.onEnd = then || null; };
    h.setLoop = function (l) { h.loop = l; if (!h.cur || h.curLoop) startLoop(); };
    h.destroy = function () { stage.innerHTML = ""; };
    h.setFacing = function (dir) {
      h.facing = dir === "right" || dir === "left" ? dir : V.native;
      P.flip.setAttribute("transform", h.facing !== V.native ? "translate(200 0) scale(-1 1)" : "");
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
      const MA = V.T.mouth.at;
      let mx = MA[0] + ((s.faceX || 0) + (s.headX || 0) + (s.x || 0)) * kx - 9 * kx;
      if (h.facing !== V.native) mx = 200 - mx;
      const my = (MA[1] - 4 + (s.faceY || 0) + (s.headY || 0) + (s.y || 0)) * k;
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
        // Nachschwingen der Flossen: eigene Bewegung läuft nach, Körperbewegung zieht sie mit (vorn heben, hinten wehen nach)
        const body = clamp(vy * 0.03, -14, 14) + (1 - s.sy) * 45;
        LIMBS.forEach(function (L) {
          const own = clamp(-(s[L.p] - h.prev[L.p]) / dt * 0.07, -28, 28);
          stepSpring(h.sp[L.p], own + body * L.body, L.k, L.c, dt);
        });
      }
      // Ellbogen der fernen Vorderflosse: langsame Anteile von fFL dreht die Schulter, schnelle (Winken, Flattern, Wischen)
      // knickt das Paddel im Ellbogen; das Paddel schwingt der Schulter weich nach.
      if (P.flipFLh) {
        if (h.flSlow == null) h.flSlow = s.fFL;
        h.flSlow += (s.fFL - h.flSlow) * (1 - Math.exp(-dt / 0.3));
        const shoulder = h.flSlow + (s.fFL - h.flSlow) * 0.35;
        if (h.prev && dt > 0) stepSpring(h.sp.elbow, clamp(-(shoulder - h.prev.shoulder) / dt * 0.1, -25, 25), 80, 5, dt);
        h.arm = { shoulder: shoulder, elbow: clamp((s.fFL - h.flSlow) * 0.95 + h.sp.elbow.x, -40, 50) };
      }
      h.prev = { y: s.y, rot: s.rot, fFL: s.fFL, fFR: s.fFR, fBL: s.fBL, fBR: s.fBR, tail: s.tail, shoulder: h.arm ? h.arm.shoulder : 0 };

      updateFx(dt);
      draw(s, {
        blink: blink, flop: h.sp.flop.x, swing: h.sp.swing.x, cheek: h.sp.cheek.x, perk: h.sp.perk.x,
        lagL: h.sp.fFL.x, lagR: h.sp.fFR.x, quiver: M.quiver || 0, star: M.starSpin || 0, idle: !M.noBreath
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
      const gx = V.ground[0], gy = V.ground[1], cx = V.center[0], cy = V.center[1];
      P.root.setAttribute("transform",
        "translate(" + n(s.x * kx) + " " + n(s.y) + ") rotate(" + n(s.rot * kx) + " " + cx + " " + cy + ") translate(" + gx + " " + gy + ") scale(" +
        n(s.sx * puff) + " " + n(s.sy / Math.sqrt(puff)) + ") translate(" + -gx + " " + -gy + ")");
      const air = Math.max(0, -s.y), sh = Math.max(0.35, 1 - air / 140);
      const S = V.T.shadow;
      P.shadow.setAttribute("transform", "translate(" + n(S.cx + s.x * kx) + " " + S.cy + ") scale(" + n(sh * s.sx) + " " + n(sh) + ") translate(" + -S.cx + " " + -S.cy + ")");
      P.shadow.setAttribute("opacity", s.y > 20 ? 0 : n(0.4 + sh * 0.6));

      // Schüchtern einziehen: Kopf sinkt zwischen die Schultern zum Panzer, Flossen klappen an den Körper
      const hide = clamp(s.hide, 0, 1), tuck = 1 - hide * 0.25, U = V.tuck;
      // Flossen leben: Feder-Nachlauf, leichtes Strecken bei schnellen Bewegungen, in Ruhe ein leises, versetztes Paddeln
      LIMBS.forEach(function (L) {
        const sp = h.sp[L.p], u = U[L.part];
        const wig = f.idle && !REDUCED ? Math.sin(T * Math.PI * 2 / L.period + L.phase) * L.wig * (1 - hide) : 0;
        const stretch = 1 + clamp(Math.abs(sp.v) * 0.0009, 0, 0.07);
        const a = L.p === "fFL" && h.arm && !REDUCED ? h.arm.shoulder : s[L.p];
        pivotRot(P[L.part], P_[L.part].pivot, (a + sp.x + wig) * kx + hide * u[0], hide * u[1], hide * u[2], tuck * stretch);
      });
      if (P.flipFLh) {
        const el = h.arm && !REDUCED ? h.arm.elbow : 0;
        const wig = f.idle && !REDUCED ? Math.sin(T * Math.PI * 2 / 2.3 + 1.1) * 4 * (1 - hide) : 0;
        pivotRot(P.flipFLh, P_.flipFLh.pivot, (el + wig) * kx, 0, 0, 1);
      }
      const hx = s.headX * kx + hide * U.head[1], hy = s.headY + hide * U.head[2] + f.perk + f.flop * 0.12;
      // Der Hals streckt sich mit, wenn der Kopf sich hebt (Drehpunkt unten am Hals)
      const lift = Math.max(0, -hy), NB = V.neckBase;
      P.neck.setAttribute("transform", "translate(" + n(hx * 0.5) + " " + n(Math.max(0, hy) * 0.5) + ") rotate(" + n(s.head * kx * 0.3) + " " + NB + ")" +
        " translate(" + NB + ") scale(1 " + n(1 + lift / 16) + ") translate(" + -NB[0] + " " + -NB[1] + ")");
      pivotRot(P.head, P_.head.pivot, (s.head + f.swing * 0.5 + f.flop * 0.08) * kx + hide * U.head[0], hx, hy, 1 - hide * 0.1);

      P.face.setAttribute("transform", "translate(" + n(s.faceX * kx) + " " + n(s.faceY) + ")");
      P.tears.setAttribute("transform", "translate(" + n(s.faceX * kx) + " " + n(s.faceY) + ")");
      if (P.blushL) P.blushL.setAttribute("opacity", n(clamp(s.blush, 0, 1)));
      P.blushR.setAttribute("opacity", n(clamp(s.blush, 0, 1)));

      const canBlink = s.eyes === "open" || s.eyes === "wide" || s.eyes === "sob" || s.eyes === "star";
      const b = canBlink ? f.blink : 1;
      SIDES.forEach(function (sd) { showV(VV["eye" + sd], s.eyes); });
      const qs = s.eyes === "sob" ? 1 + Math.sin(T * 17) * 0.018 * f.quiver : 1;
      const traced = s.eyes === "open" || s.eyes === "sob";
      SIDES.forEach(function (sd) {
        const E = V.eyes[sd], ex = (traced ? 1 : E.sx) * qs, ey = (traced ? 1 : E.sy) * qs * b;
        // Augen bleiben im Gesicht; das ferne am Kopfrand wandert perspektivisch nur halb mit. Geschaut wird mit der Iris.
        const dx = sd === V.farEye ? -s.faceX * 0.5 + s.lookX * 0.1 : s.lookX * 0.15;
        P["eye" + sd].setAttribute("transform", "translate(" + n(E.at[0] + dx * kx) + " " + n(E.at[1] + s.lookY * 0.2) + ") scale(" + n(ex) + " " + n(ey) + ")");
        const lx = clamp(s.lookX * 0.6, -2.6, 2.6) * kx * (sd === V.farEye ? 0.7 : 1), ly = clamp(s.lookY * 0.55, -2.4, 2.4);
        IRIS[SIDES.indexOf(sd)].forEach(function (el) { el.setAttribute("transform", "translate(" + n(lx) + " " + n(ly) + ")"); });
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
        STARS.forEach(function (el) { el.setAttribute("transform", sp); });
      }

      const bq = f.quiver ? Math.sin(T * 38) * 0.35 * f.quiver * (1 + s.shiver) : 0;
      const bo = clamp(s.brow * 1.6, 0, 1);
      const browX = s.lookX * kx * 0.3, browY = s.browY * s.brow, browTilt = s.browTilt * s.brow;
      SIDES.forEach(function (sd) {
        const el = P["brow" + sd], tilt = sd === "L" ? -browTilt : browTilt * kx;
        el.setAttribute("opacity", n(bo));
        el.setAttribute("transform", "translate(" + n(browX) + " " + n(browY + (sd === "L" ? bq : -bq)) + ") rotate(" + n(tilt) + " " + V.brows[sd].c + ")");
      });

      showV(VV.mouth, s.mouth);
      const MA = V.T.mouth.at;
      P.mouth.setAttribute("transform", "translate(" + n(MA[0] + (f.quiver ? Math.sin(T * 47) * 0.45 * f.quiver : 0)) + " " + MA[1] + ")");

      if (P.tearL) {
        drawTear(P.tearL, s.tear, V.tears.L[0], V.tears.L[1], 1);
        P.trailL.setAttribute("opacity", n(clamp(s.trailL, 0, 1) * 0.7));
      }
      // nur ein Auge sichtbar: die Träne kommt sofort, nicht erst als zweite
      drawTear(P.tearR, P.tearL ? s.tear2 : Math.max(s.tear, s.tear2), V.tears.R[0], V.tears.R[1], -kx);
      P.trailR.setAttribute("opacity", n(clamp(P.tearL ? s.trailR : Math.max(s.trailL, s.trailR), 0, 1) * 0.7));
      const sw = clamp(s.sweat, 0, 1);
      P.sweat.style.display = sw > 0 ? "" : "none";
      if (sw > 0) P.sweat.setAttribute("transform", "translate(" + V.sweat[0] + " " + n(V.sweat[1] + (1 - sw) * -4) + ") scale(" + n(0.4 + sw * 0.6) + ")");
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
      const c = resolve(opts.clip, h.view);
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
