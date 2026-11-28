import { register } from "../engine/explainer.js";
import { siteUrl } from "../core/site.js";
import "../core/svg-icon.js";

var CX = 300;

function line(D, y, str, o) {
  o = o || {};
  var attrs = { x: o.x != null ? o.x : CX, y: y, opacity: 0 };
  if (o.anchor) attrs["text-anchor"] = o.anchor;
  if (o.role === "result") {
    attrs.class = "num-result";
    if (o.size) attrs.style = "font-size:" + o.size + "px";
  } else {
    attrs.class = "num-step";
    var st = "font-size:" + (o.size || 28) + "px;";
    if (o.role === "accent") st += "fill:var(--accent);font-weight:800;";
    attrs.style = st;
  }
  return D.txt(str, attrs);
}
function op(D, y, str) {
  return D.txt("|  " + str, { x: 520, y: y, "text-anchor": "start", class: "note small",
    style: "font-size:18px", opacity: 0 });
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
  var st = "font-size:" + size + "px;font-weight:700" + (accent ? ";fill:var(--success)" : "");
  D.txt(String(num), { x: cx, y: y - size * 0.72, class: "num-step", style: st }, g);
  D.el("line", { x1: cx - w / 2, y1: y, x2: cx + w / 2, y2: y,
    style: "stroke:var(--" + (accent ? "success" : "text") + ");stroke-width:2" }, g);
  D.txt(String(den), { x: cx, y: y + size * 0.72, class: "num-step", style: st }, g);
  return g;
}

function horseshoe(D, mx, my, s) {
  var g = D.el("g", { opacity: 0 });
  var arm = s, gap = s * 0.46, rad = gap, sw = s * 0.4, tipX = mx + arm;
  var d = "M " + tipX + " " + (my - gap) +
          " L " + (mx - arm * 0.15) + " " + (my - gap) +
          " A " + rad + " " + rad + " 0 0 0 " + (mx - arm * 0.15) + " " + (my + gap) +
          " L " + tipX + " " + (my + gap);
  D.el("path", { d: d, style: "fill:none;stroke:#9ca3af;stroke-width:" + sw }, g);
  var pw = sw * 1.2;
  function pole(cy, color, letter) {
    D.el("rect", { x: tipX - pw / 2, y: cy - pw / 2, width: pw, height: pw, rx: 2, style: "fill:" + color }, g);
    D.txt(letter, { x: tipX, y: cy + 1, "text-anchor": "middle", "dominant-baseline": "central",
      style: "font-size:" + (pw * 0.6) + "px;font-weight:800;fill:#fff" }, g);
  }
  pole(my - gap, "#ef4444", "N");
  pole(my + gap, "#3b82f6", "S");
  return { g: g, tipX: tipX };
}
function plate(D, cx, cy, label) {
  var g = D.el("g", { opacity: 0 });
  var w = 50, h = 50;
  D.el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 8,
    style: "fill:#d4dae3;stroke:#64748b;stroke-width:1.6" }, g);
  D.el("rect", { x: cx - w / 2 + 5, y: cy - h / 2 + 5, width: w - 10, height: 7, rx: 3,
    style: "fill:#eef2f7;opacity:0.8" }, g);
  D.txt(label, { x: cx, y: cy + 3, "text-anchor": "middle", "dominant-baseline": "central",
    style: "font-size:22px;font-weight:800;fill:#1e293b" }, g);
  var P = { g: g, x0: cx, y0: cy, cx: cx, cy: cy };
  P.moveTo = function (nx) { g.setAttribute("transform", "translate(" + (nx - cx) + " 0)"); P.cx = nx; };
  return P;
}

async function scene1(D) {
  var rows = [
    { y: 85,  s: 22, ops: "+  −",           main: "weak",   sub: "weakHint",   kind: "weak" },
    { y: 175, s: 30, ops: D.t("strongOps"), main: "strong", sub: "strongHint", kind: "strong" },
    { y: 270,         ops: "( ) √",          main: "case",   sub: "caseHint",   kind: "case" }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];

    if (r.kind === "case") {
      var bx = 92, by = r.y, bw = 92, bh = 62;
      var box = D.el("g", { opacity: 0 });
      D.el("rect", { x: bx, y: by - bh / 2, width: bw, height: bh, rx: 9,
        style: "fill:none;stroke:var(--green);stroke-width:4" }, box);
      D.txt("( ) √", { x: bx + bw / 2, y: by + 4, "text-anchor": "middle", "dominant-baseline": "central",
        style: "font-size:22px;font-weight:800;fill:var(--green)" }, box);
      var lx = bx + bw / 2, ly = by - bh / 2;
      var shackle = D.el("path", { d: "M " + (lx - 6) + " " + ly + " V " + (ly - 10) +
        " A 6 6 0 0 1 " + (lx + 6) + " " + (ly - 10) + " V " + ly,
        style: "fill:none;stroke:var(--green);stroke-width:3", opacity: 0 }, box);
      D.el("rect", { x: lx - 10, y: ly - 2, width: 20, height: 15, rx: 2, style: "fill:var(--green)" }, box);
      await D.fadeIn(box, 380);
      await D.fadeIn(shackle, 320);
    } else {
      var mag = horseshoe(D, 118, r.y, r.s);
      await D.fadeIn(mag.g, 340);
      var pl = plate(D, 310, r.y, r.ops);
      D.fadeIn(pl.g, 280);
      var target = mag.tipX + 32;
      await D.tween(650, (function (pl, target) {
        return function (t) { pl.moveTo(310 + (target - 310) * t); };
      })(pl, target), D.ease.back);
      if (r.kind === "strong") {
        await D.tween(300, (function (pl, target) {
          return function (t) { pl.moveTo(target + Math.sin(t * Math.PI * 3) * 3); };
        })(pl, target));
        pl.moveTo(target);
      } else {
        await D.wait(220);
        await D.tween(650, (function (pl, target) {
          return function (t) { pl.moveTo(target + 46 * t); };
        })(pl, target));
      }
    }

    var mainT = D.txt(D.t(r.main), { x: 360, y: r.y - 11, class: "formula",
      style: "font-size:24px;font-weight:800", opacity: 0 });
    var subT = D.txt(D.t(r.sub), { x: 360, y: r.y + 15, class: "formula-tag",
      style: "font-size:15px", opacity: 0 });
    D.fadeIn(mainT, 340);
    await D.fadeIn(subT, 340);
    await D.wait(140);
  }
  D.cheer();
}

function fadeAll(D, els, ms) {
  return Promise.all(els.map(function (e) { return D.fadeIn(e, ms || 400); }));
}
function hText(s) { return s * 1.15; }
function hFrac(s) { return s * 2.5; }

async function flow(D, lines) {
  var GAP = 48;
  var total = 0;
  lines.forEach(function (l, i) { total += l.h + (i ? GAP : 0); });
  var y = Math.max(20, (340 - total) / 2);
  var mids = lines.map(function (l) { var m = y + l.h / 2; y += l.h + GAP; return m; });

  for (var i = 0; i < lines.length; i++) {
    var els = lines[i].draw(mids[i]);
    if (lines[i].op) els.push(op(D, mids[i], lines[i].op));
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
    { h: hText(34), op: D.t("divideBy", { d: 5 }), draw: function (yc) { return [line(D, yc, "5 · x = 30", { size: 34 })]; } },
    { h: hText(30),            draw: function (yc) { return [line(D, yc, "x = 30 " + D.t("divideBy", { d: 5 }), { size: 30 })]; } },
    { h: hText(40),            draw: function (yc) { return [line(D, yc, "x = 6", { role: "result", size: 40 })]; } }
  ]);
}

function scene3(D) {
  return flow(D, [
    { h: hFrac(30), op: "· x", draw: function (yc) { return [line(D, yc, "y =", { size: 30, x: CX - 52, anchor: "end" }), frac(D, CX + 14, yc, "a", "x", 30)]; } },
    { h: hText(30), op: D.t("divideBy", { d: "y" }), draw: function (yc) { return [line(D, yc, "y · x = a", { size: 30 })]; } },
    { h: hFrac(30),            draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: 34, x: CX - 52, anchor: "end" }), frac(D, CX + 14, yc, "a", "y", 30, true)]; } }
  ]);
}

function scene4(D) {
  return flow(D, [
    { h: hText(28), op: "− b · x",   draw: function (yc) { return [line(D, yc, "a · x = b · x + c", { size: 28 })]; } },
    { h: hText(28),                  draw: function (yc) { return [line(D, yc, "a · x − b · x = c", { size: 28 })]; } },
    { h: hText(30), op: D.t("divideBy", { d: "(a − b)" }), draw: function (yc) { return [line(D, yc, "x · (a − b) = c", { role: "accent", size: 30 })]; } },
    { h: hFrac(26),                  draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: 30, x: CX - 64, anchor: "end" }), frac(D, CX + 6, yc, "c", "a − b", 26, true)]; } }
  ]);
}

function scene5(D) {
  return flow(D, [
    { h: hFrac(24), op: "· (x + n)", draw: function (yc) { return [line(D, yc, "m =", { size: 24, x: CX - 58, anchor: "end" }), frac(D, CX + 6, yc, "x", "x + n", 24)]; } },
    { h: hText(25), op: "− m·x",     draw: function (yc) { return [line(D, yc, "m·x + m·n = x", { size: 25 })]; } },
    { h: hText(25), op: D.t("divideBy", { d: "(1 − m)" }), draw: function (yc) { return [line(D, yc, "m·n = x · (1 − m)", { role: "accent", size: 25 })]; } },
    { h: hFrac(24),                  draw: function (yc) { return [line(D, yc, "x =", { role: "result", size: 28, x: CX - 72, anchor: "end" }), frac(D, CX, yc, "m · n", "1 − m", 24, true)]; } }
  ]);
}

register("formel-umstellen", {
  accent: "indigo",
  scenes: [{ run: scene1 }, { run: scene2 }, { run: scene3 }, { run: scene4 }, { run: scene5 }]
});
