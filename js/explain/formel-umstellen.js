import { register } from "../engine/explainer.js";
import { siteUrl } from "../core/site.js";
import "../core/svg-icon.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Auf dem Handy stehen die Rechenschritte links (k: Schriftfaktor), die Umformung rechts daneben.
var PC = {
  h: 340, cx: 300, k: 1, gap: 48, opX: 520, opAtArrow: false,
  rows: { y: [85, 175, 270], s: [22, 30], magnetX: 118, plateX: 310, slide: 46, lockX: 92,
          main: { x: 360, dy: -11 }, sub: { x: 360, dy: 15 } }
};
var HANDY = {
  viewBox: "0 0 260 270",
  h: 270, cx: 130, k: 0.72, gap: 34, opX: 150, opAtArrow: true,   // Umformung neben dem Pfeil
  // Magnet und Plättchen kleiner, Stichwort rechts daneben, Erklärung darunter über die ganze Breite
  rows: { y: [32, 112, 206], s: [16, 22], magnetX: 34, plateX: 200, slide: 34, lockX: 8,
          main: { x: 168, dy: 2 }, sub: { x: 8, dy: 42 } }
};
var M = PC, CX = PC.cx;   // aktuelles Maßblatt, gesetzt von szenen()

function line(D, y, str, o) {
  o = o || {};
  var attrs = { x: o.x != null ? o.x : CX, y: y, opacity: 0 };
  if (o.anchor) attrs["text-anchor"] = o.anchor;
  if (o.role === "result") {
    attrs.class = "num-result";
    if (o.size) attrs.style = "--fs: " + o.size + "px";
  } else {
    attrs.class = "num-step" + (o.role === "accent" ? " num-step--accent" : "");
    attrs.style = "--fs: " + (o.size || 28) + "px";
  }
  return D.txt(str, attrs);
}
function op(D, y, str) {
  // .note zentriert (gewinnt gegen text-anchor); auf dem Handy linksbündig neben dem Pfeil
  return D.txt("|  " + str, { x: M.opX, y: y, "text-anchor": "start", class: "note small op-note" + (M.opAtArrow ? " text-start" : ""), opacity: 0 });
}
function arrow(D, yc, len) {
  len = len || 28;
  var w = len * 32 / 42;
  var fo = D.el("foreignObject", { x: CX - w / 2, y: yc - len / 2, width: w, height: len, opacity: 0 });
  var icon = document.createElement("svg-icon");
  icon.setAttribute("class", "step-arrow");
  icon.setAttribute("src", siteUrl("assets/arrow-down.svg").href);
  fo.appendChild(icon);
  return fo;
}
function frac(D, cx, y, num, den, size, accent) {
  size = size || 28;
  var g = D.el("g", { opacity: 0 });
  var w = Math.max(String(num).length, String(den).length) * size * 0.6 + 10;
  var cls = "num-step num-step--bold" + (accent ? " num-step--done" : "");
  D.txt(String(num), { x: cx, y: y - size * 0.72, class: cls, style: "--fs: " + size + "px" }, g);
  D.el("line", { x1: cx - w / 2, y1: y, x2: cx + w / 2, y2: y, class: "frac-bar" + (accent ? " frac-bar--done" : "") }, g);
  D.txt(String(den), { x: cx, y: y + size * 0.72, class: cls, style: "--fs: " + size + "px" }, g);
  return g;
}

function horseshoe(D, mx, my, s) {
  var g = D.el("g", { opacity: 0 });
  var arm = s, gap = s * 0.46, rad = gap, sw = s * 0.4, tipX = mx + arm;
  var d = "M " + tipX + " " + (my - gap) +
          " L " + (mx - arm * 0.15) + " " + (my - gap) +
          " A " + rad + " " + rad + " 0 0 0 " + (mx - arm * 0.15) + " " + (my + gap) +
          " L " + tipX + " " + (my + gap);
  D.el("path", { d: d, class: "magnet", "stroke-width": sw }, g);
  var pw = sw * 1.2;
  function pole(cy, cls, letter) {
    D.el("rect", { x: tipX - pw / 2, y: cy - pw / 2, width: pw, height: pw, rx: 2, class: cls }, g);
    D.txt(letter, { x: tipX, y: cy + 1, "text-anchor": "middle", "dominant-baseline": "central",
      class: "magnet-pole", "font-size": pw * 0.6 }, g);
  }
  pole(my - gap, "magnet-n", "N");
  pole(my + gap, "magnet-s", "S");
  return { g: g, tipX: tipX };
}
function plate(D, cx, cy, label) {
  var g = D.el("g", { opacity: 0 });
  var w = 50, h = 50;
  D.el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 8,
    class: "plate" }, g);
  D.el("rect", { x: cx - w / 2 + 5, y: cy - h / 2 + 5, width: w - 10, height: 7, rx: 3,
    class: "plate-shine" }, g);
  D.txt(label, { x: cx, y: cy + 3, "text-anchor": "middle", "dominant-baseline": "central",
    class: "plate-text" }, g);
  var P = { g: g, x0: cx, y0: cy, cx: cx, cy: cy };
  P.moveTo = function (nx) { g.setAttribute("transform", "translate(" + (nx - cx) + " 0)"); P.cx = nx; };
  return P;
}

async function scene1(D) {
  var R = M.rows;
  var rows = [
    { y: R.y[0], s: R.s[0], ops: "+  −",           main: "weak",   sub: "weakHint",   kind: "weak" },
    { y: R.y[1], s: R.s[1], ops: D.t("strongOps"), main: "strong", sub: "strongHint", kind: "strong" },
    { y: R.y[2],            ops: "( ) √",          main: "case",   sub: "caseHint",   kind: "case" }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];

    if (r.kind === "case") {
      var bx = R.lockX, by = r.y, bw = 92, bh = 62;
      var box = D.el("g", { opacity: 0 });
      D.el("rect", { x: bx, y: by - bh / 2, width: bw, height: bh, rx: 9,
        class: "lock" }, box);
      D.txt("( ) √", { x: bx + bw / 2, y: by + 4, "text-anchor": "middle", "dominant-baseline": "central",
        class: "lock-text" }, box);
      var lx = bx + bw / 2, ly = by - bh / 2;
      var shackle = D.el("path", { d: "M " + (lx - 6) + " " + ly + " V " + (ly - 10) +
        " A 6 6 0 0 1 " + (lx + 6) + " " + (ly - 10) + " V " + ly,
        class: "lock-shackle", opacity: 0 }, box);
      D.el("rect", { x: lx - 10, y: ly - 2, width: 20, height: 15, rx: 2, class: "lock-body" }, box);
      await D.fadeIn(box, 380);
      await D.fadeIn(shackle, 320);
    } else {
      var mag = horseshoe(D, R.magnetX, r.y, r.s);
      await D.fadeIn(mag.g, 340);
      var pl = plate(D, R.plateX, r.y, r.ops);
      D.fadeIn(pl.g, 280);
      var target = mag.tipX + 32;
      await D.tween(650, (function (pl, target) {
        return function (t) { pl.moveTo(R.plateX + (target - R.plateX) * t); };
      })(pl, target), D.ease.back);
      if (r.kind === "strong") {
        await D.tween(300, (function (pl, target) {
          return function (t) { pl.moveTo(target + Math.sin(t * Math.PI * 3) * 3); };
        })(pl, target));
        pl.moveTo(target);
      } else {
        await D.wait(220);
        await D.tween(650, (function (pl, target) {
          return function (t) { pl.moveTo(target + R.slide * t); };
        })(pl, target));
      }
    }

    var mainT = D.txt(D.t(r.main), { x: R.main.x, y: r.y + R.main.dy, class: "formula formula--big", opacity: 0 });
    var subT = D.txt(D.t(r.sub), { x: R.sub.x, y: r.y + R.sub.dy, class: "formula-tag formula-tag--big", opacity: 0 });
    D.fadeIn(mainT, 340);
    await D.fadeIn(subT, 340);
    await D.wait(140);
  }
  D.cheer();
}

function fadeAll(D, els, ms) {
  return Promise.all(els.map(function (e) { return D.fadeIn(e, ms || 400); }));
}
function hText(s) { return s * M.k * 1.15; }
function hFrac(s) { return s * M.k * 2.5; }
// Schriftgröße und Abstand zur Mitte im aktuellen Maßblatt
function z(s) { return s * M.k; }

async function flow(D, lines) {
  var GAP = M.gap;
  var total = 0;
  lines.forEach(function (l, i) { total += l.h + (i ? GAP : 0); });
  var y = Math.max(20, (M.h - total) / 2);
  var mids = lines.map(function (l) { var m = y + l.h / 2; y += l.h + GAP; return m; });

  for (var i = 0; i < lines.length; i++) {
    var els = lines[i].draw(mids[i]);
    if (lines[i].op) els.push(op(D, M.opAtArrow ? mids[i] + lines[i].h / 2 + GAP / 2 : mids[i], lines[i].op));
    await fadeAll(D, els, 400);
    if (i < lines.length - 1) {
      await D.wait(110);
      await D.fadeIn(arrow(D, mids[i] + lines[i].h / 2 + GAP / 2), 300);
      await D.wait(110);
    }
  }
  D.sparkle(CX, mids[lines.length - 1], 28);
  D.cheer();
}

function scene2(D) {
  return flow(D, [
    { h: hText(34), op: D.t("divideBy", { d: 5 }), draw: function (yc) { return [line(D, yc, "5 · x = 30", { size: z(34) })]; } },
    { h: hText(30),            draw: function (yc) { return [line(D, yc, "x = 30 " + D.t("divideBy", { d: 5 }), { size: z(30) })]; } },
    { h: hText(40),            draw: function (yc) { return [line(D, yc, "x = 6", { role: "result", size: z(40) })]; } }
  ]);
}

function scene3(D) {
  return flow(D, [
    { h: hFrac(30), op: "· x", draw: function (yc) { return [line(D, yc, "y =", { size: z(30), x: CX - z(52), anchor: "end" }), frac(D, CX + z(14), yc, "a", "x", z(30))]; } },
    { h: hText(30), op: D.t("divideBy", { d: "y" }), draw: function (yc) { return [line(D, yc, "y · x = a", { size: z(30) })]; } },
    { h: hFrac(30),            draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: z(34), x: CX - z(52), anchor: "end" }), frac(D, CX + z(14), yc, "a", "y", z(30), true)]; } }
  ]);
}

function scene4(D) {
  return flow(D, [
    { h: hText(28), op: "− b · x",   draw: function (yc) { return [line(D, yc, "a · x = b · x + c", { size: z(28) })]; } },
    { h: hText(28),                  draw: function (yc) { return [line(D, yc, "a · x − b · x = c", { size: z(28) })]; } },
    { h: hText(30), op: D.t("divideBy", { d: "(a − b)" }), draw: function (yc) { return [line(D, yc, "x · (a − b) = c", { role: "accent", size: z(30) })]; } },
    { h: hFrac(26),                  draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: z(30), x: CX - z(64), anchor: "end" }), frac(D, CX + z(6), yc, "c", "a − b", z(26), true)]; } }
  ]);
}

function scene5(D) {
  return flow(D, [
    { h: hFrac(24), op: "· (x + n)", draw: function (yc) { return [line(D, yc, "m =", { size: z(24), x: CX - z(58), anchor: "end" }), frac(D, CX + z(6), yc, "x", "x + n", z(24))]; } },
    { h: hText(25), op: "− m·x",     draw: function (yc) { return [line(D, yc, "m·x + m·n = x", { size: z(25) })]; } },
    { h: hText(25), op: D.t("divideBy", { d: "(1 − m)" }), draw: function (yc) { return [line(D, yc, "m·n = x · (1 − m)", { role: "accent", size: z(25) })]; } },
    { h: hFrac(24),                  draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: z(28), x: CX - z(72), anchor: "end" }), frac(D, CX, yc, "m · n", "1 − m", z(24), true)]; } }
  ]);
}

// dieselben Szenen mit dem Maßblatt der Bühne
function szenen(blatt) {
  return [scene1, scene2, scene3, scene4, scene5].map(function (scene) {
    return { run: function (D) { M = blatt; CX = blatt.cx; return scene(D); } };
  });
}

register("formel-umstellen", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "78 -35 527 431",
    "195 26 375 307",
    "185 13 387 316",
    "168 4 422 345",
    "166 4 428 350"
  ],
  accent: "indigo",
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
