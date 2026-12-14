import { register } from "../engine/explainer.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
const PC = {
  rows: {                                        // die drei Formeln
    y: [85, 165, 245], disc: { x: 70, r: 26 },
    formula: { x: 112, dy: -7 }, tag: { x: 112, dy: 17 }
  },
  plus: { x0: 110, y0: 30, a: 140, b: 70 },      // (a + b)²
  minus: { x0: 130, y0: 30, a: 150, b: 60 },     // (a − b)²
  third: { x0: 90, y0: 20, a: 160, b: 60 },      // (a + b)(a − b)
  sum: { x: 300, y: [295, 295, 300], lines: false },
  dimSide: 1,                                    // Maßlinien wie bisher (innen am oberen Rand)
  compare: {                                      // Zahlenbeispiel: zwei Spalten
    cols: [150, 450], head: 50, sep: [70, 250], rows: [115, 165, 215], done: 288, fs: null
  }
};
const HANDY = {
  viewBox: "0 0 260 270",
  // Nummer und Stichwort in einer Zeile, die Formel darunter über die ganze Breite
  rows: {
    y: [24, 110, 196], disc: { x: 22, r: 18 },
    formula: { x: 8, dy: 40 }, tag: { x: 50, dy: 1 }
  },
  plus: { x0: 40, y0: 30, a: 120, b: 60 },
  minus: { x0: 50, y0: 30, a: 160, b: 64 },
  third: { x0: 50, y0: 30, a: 170, b: 70 },
  sum: { x: 130, y: [248, 240, 250], lines: true },   // lange Summe zweizeilig, vor dem „=“ umbrochen
  dimSide: -1,                                   // Maßlinien über dem Quadrat, nicht darin
  compare: {
    cols: [66, 196], head: 30, sep: [50, 200], rows: [80, 125, 170], done: 240, fs: ["16px", "26px"]
  }
};

const C = {
  a2:  "area-a2",
  ab:  "area-ab",
  b2:  "area-b2",
  abN: "area-ab-neg",
  b2N: "area-b2-neg"
};

// area: Klasse der Fläche (Farbe in explainer.css)
function rect(D, x, y, w, h, area, label, labelX, labelY) {
  const g = D.el("g", { opacity: 0 });
  D.el("rect", { x: x, y: y, width: w, height: h, rx: 4,
    class: "area " + area }, g);
  if (label) {
    D.txt(label, { x: labelX != null ? labelX : x + w / 2,
                   y: labelY != null ? labelY : y + h / 2,
                   "text-anchor": "middle", "dominant-baseline": "central",
                   class: "note area-text" }, g);
  }
  return g;
}

function fadeRect(D, g, ms) { return D.fadeIn(g, ms || 480); }

function dim(D, x1, y1, x2, y2, label, offset) {
  offset = offset || 18;
  const horiz = y1 === y2;
  const ox = horiz ? 0 : offset, oy = horiz ? -offset : 0;
  const g = D.el("g", { opacity: 0 });
  const mx = (x1 + x2) / 2 + ox, my = (y1 + y2) / 2 + oy;
  D.el("line", { x1: x1 + ox, y1: y1 + oy, x2: x2 + ox, y2: y2 + oy,
    class: "measure", "stroke-width": 1.5 }, g);
  D.txt(label, { x: mx + (horiz ? 0 : 7), y: my,
    "text-anchor": horiz ? "middle" : "start", "dominant-baseline": "central",
    class: "note measure-note" }, g);
  return g;
}

function szenen(M) {
  // Summe unter dem Bild; zweizeilig: vor dem „=“ umbrechen
  function sum(D, text, y) {
    const node = D.txt(M.sum.lines ? "" : text, { x: M.sum.x, y, "text-anchor": "middle", class: "note note--sum", opacity: 0 });
    if (M.sum.lines) {
      const [left, right] = text.split(/\s+=\s+/);
      if (left.length + right.length < 22) { node.textContent = left + " = " + right; return node; }
      D.el("tspan", { x: M.sum.x, dy: "-0.6em" }, node).textContent = left;
      D.el("tspan", { x: M.sum.x, dy: "1.25em" }, node).textContent = "= " + right;
    }
    return node;
  }

  async function scene1(D) {
    const R = M.rows, cx = R.disc.x;
    const rows = [
      { y: R.y[0], accent: "blue",  nr: "1", tex: "(a + b)²  =  a² + 2ab + b²", tag: "tagExpand" },
      { y: R.y[1], accent: "red",   nr: "2", tex: "(a − b)²  =  a² − 2ab + b²", tag: "tagMinus" },
      { y: R.y[2], accent: "green", nr: "3", tex: "(a + b)(a − b)  =  a² − b²", tag: "tagFactorise" }
    ];
    const circles = [];
    for (const r of rows) {
      const g = D.el("g", { class: "accent-" + r.accent });
      const disc = D.el("circle", { cx, cy: r.y, r: R.disc.r, class: "area-disc" });
      disc.setAttribute("transform", "translate(" + cx + " " + r.y + ") scale(0) translate(" + (-cx) + " " + (-r.y) + ")");
      g.appendChild(disc);
      const nr = D.txt(r.nr, { x: cx, y: r.y + 1, class: "area-label area-label--nr" }, g);
      const formula = D.txt(r.tex, { x: R.formula.x, y: r.y + R.formula.dy, class: "formula", opacity: 0 }, g);
      const tag = D.txt(D.t(r.tag), { x: R.tag.x, y: r.y + R.tag.dy, class: "formula-tag", opacity: 0 }, g);
      circles.push({ cx, cy: r.y });
      await D.tween(420, function (t) {
        disc.setAttribute("transform",
          "translate(" + cx + " " + r.y + ") scale(" + t + ") translate(" + (-cx) + " " + (-r.y) + ")");
        nr.setAttribute("opacity", t);
      }, D.ease.back);
      D.fadeIn(formula, 380);
      await D.fadeIn(tag, 380);
      await D.wait(160);
    }
    await D.wait(200);
    circles.forEach(function (c) { D.sparkle(c.cx, c.cy, R.disc.r); });
    D.cheer();
  }

  async function scene2(D) {
    const { x0, y0, a, b } = M.plus;
    const W = a + b, H = a + b;

    const frame = D.el("rect", { x: x0, y: y0, width: W, height: H, rx: 6,
      class: "frame", "stroke-width": 2, opacity: 0 });
    await D.fadeIn(frame, 400);

    const lv = D.el("line", { x1: x0 + a, y1: y0, x2: x0 + a, y2: y0 + H,
      class: "guide", "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 });
    const lh = D.el("line", { x1: x0, y1: y0 + a, x2: x0 + W, y2: y0 + a,
      class: "guide", "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 });
    await Promise.all([D.fadeIn(lv, 350), D.fadeIn(lh, 350)]);

    const da = dim(D, x0, y0, x0 + a, y0, "a", -22 * M.dimSide);
    const db = dim(D, x0 + a, y0, x0 + W, y0, "b", -22 * M.dimSide);
    await Promise.all([D.fadeIn(da, 300), D.fadeIn(db, 300)]);

    const rA2 = rect(D, x0, y0, a, a, C.a2, "a²");
    await fadeRect(D, rA2);
    await D.wait(200);

    const rAB1 = rect(D, x0 + a, y0, b, a, C.ab, "ab");
    await fadeRect(D, rAB1);
    await D.wait(200);

    const rAB2 = rect(D, x0, y0 + a, a, b, C.ab, "ab");
    await fadeRect(D, rAB2);
    await D.wait(200);

    const rB2 = rect(D, x0 + a, y0 + a, b, b, C.b2, "b²");
    await fadeRect(D, rB2);
    await D.wait(600);

    await D.fadeIn(sum(D, "a² + ab + ab + b²  =  a² + 2ab + b²", M.sum.y[0]), 500);
    D.cheer();
  }

  async function scene3(D) {
    const { x0, y0, a, b } = M.minus;
    const W = a, H = a;

    const frame = D.el("rect", { x: x0, y: y0, width: W, height: H, rx: 6,
      class: "frame", "stroke-width": 2, opacity: 0 });
    await D.fadeIn(frame, 400);

    const lv = D.el("line", { x1: x0 + a - b, y1: y0, x2: x0 + a - b, y2: y0 + H,
      class: "guide", "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 });
    const lh = D.el("line", { x1: x0, y1: y0 + a - b, x2: x0 + W, y2: y0 + a - b,
      class: "guide", "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 });
    await Promise.all([D.fadeIn(lv, 350), D.fadeIn(lh, 350)]);

    const d1 = dim(D, x0, y0, x0 + a - b, y0, "a−b", -22 * M.dimSide);
    const d2 = dim(D, x0 + a - b, y0, x0 + a, y0, "b", -22 * M.dimSide);
    await Promise.all([D.fadeIn(d1, 300), D.fadeIn(d2, 300)]);

    const rCore = rect(D, x0, y0, a - b, a - b, C.a2, "(a−b)²");
    await fadeRect(D, rCore);
    await D.wait(200);

    const rS1 = rect(D, x0 + a - b, y0, b, a - b, C.abN, "−ab");
    const rS2 = rect(D, x0, y0 + a - b, a - b, b, C.abN, "−ab");
    await Promise.all([fadeRect(D, rS1), fadeRect(D, rS2)]);
    await D.wait(200);

    const rB2 = rect(D, x0 + a - b, y0 + a - b, b, b, C.b2N, "+b²");
    await fadeRect(D, rB2);
    await D.wait(600);

    await D.fadeIn(sum(D, "a² − 2ab + b²  =  (a − b)²", M.sum.y[1]), 500);
    D.cheer();
  }

  async function scene4(D) {
    const { x0, y0, a, b } = M.third;

    const bigSq = D.el("rect", { x: x0, y: y0, width: a, height: a, rx: 6,
      class: "frame", "stroke-width": 2, opacity: 0 });
    const lA2 = D.txt("a²", { x: x0 + a / 2, y: y0 + a / 2 - 10,
      "text-anchor": "middle", "dominant-baseline": "central", class: "note note--big", opacity: 0 });
    await D.fadeIn(bigSq, 400);
    await D.fadeIn(lA2, 300);
    await D.wait(500);

    const rB2 = rect(D, x0 + a - b, y0 + a - b, b, b, C.b2N, "−b²");
    rB2.setAttribute("opacity", 1);
    await D.wait(400);

    const lv = D.el("line", { x1: x0 + a - b, y1: y0, x2: x0 + a - b, y2: y0 + a,
      class: "guide", "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 });
    const lh = D.el("line", { x1: x0, y1: y0 + a - b, x2: x0 + a, y2: y0 + a - b,
      class: "guide", "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 });
    await Promise.all([D.fadeIn(lv, 350), D.fadeIn(lh, 350)]);

    await D.tween(600, function (t) { rB2.setAttribute("opacity", 1 - t); });
    await D.wait(300);

    const dAB = dim(D, x0, y0, x0 + a - b, y0, "a−b", -24 * M.dimSide);
    const dB  = dim(D, x0 + a - b, y0, x0 + a, y0, "b", -24 * M.dimSide);
    const dA  = dim(D, x0, y0, x0, y0 + a, "a", -28);
    await Promise.all([D.fadeIn(dAB, 300), D.fadeIn(dB, 300), D.fadeIn(dA, 300)]);
    await D.wait(600);

    const rL = rect(D, x0, y0, a - b, a, C.a2, "(a−b)·a");
    await fadeRect(D, rL, 400);
    await D.wait(300);

    const rR = rect(D, x0 + a - b, y0, b, a - b, C.ab, "b·(a−b)");
    await fadeRect(D, rR, 400);
    await D.wait(500);

    await D.fadeIn(sum(D, "(a + b)(a − b)  =  a² − b²", M.sum.y[2]), 500);
    D.cheer();
  }

  async function scene5(D) {
    const K = M.compare, [xL, xR] = K.cols, mid = (xL + xR) / 2;
    // auf dem Handy kleinere Zahlen (--fs), damit beide Spalten nebeneinander passen
    const fs = cls => K.fs ? { style: "--fs: " + (cls === "num-result" ? K.fs[1] : K.fs[0]) } : {};
    const headL = D.txt(D.t("directly"), { x: xL, y: K.head, class: "col-head", opacity: 0 });
    const headR = D.txt(D.t("withFormula"), { x: xR, y: K.head, class: "col-head", opacity: 0 });
    const sep = D.el("line", { x1: mid, y1: K.sep[0], x2: mid, y2: K.sep[1], class: "sep", opacity: 0 });
    await Promise.all([D.fadeIn(headL, 300), D.fadeIn(headR, 300), D.fadeIn(sep, 300)]);
    await D.wait(200);

    const left  = ["(3 + 4)²", "= 7²", "= 49"];
    const right = ["3² + 2·3·4 + 4²", "= 9 + 24 + 16", "= 49"];

    for (let i = 0; i < left.length; i++) {
      const last = i === left.length - 1;
      const cls = last ? "num-result" : "num-step";
      const tL = D.txt(left[i],  { x: xL, y: K.rows[i], class: cls, opacity: 0, ...fs(cls) });
      const tR = D.txt(right[i], { x: xR, y: K.rows[i], class: cls, opacity: 0, ...fs(cls) });
      await Promise.all([D.fadeIn(tL, 380), D.fadeIn(tR, 380)]);
      await D.wait(220);
    }

    const ey = K.rows[2];
    const eq = D.txt("=", { x: mid, y: ey, class: "num-eq",
      transform: "translate(" + mid + " " + ey + ") scale(0) translate(" + (-mid) + " " + (-ey) + ")" });
    await D.tween(460, function (t) {
      eq.setAttribute("transform",
        "translate(" + mid + " " + ey + ") scale(" + t + ") translate(" + (-mid) + " " + (-ey) + ")");
    }, D.ease.back);
    await D.wait(200);

    const done = D.txt(D.t("bothWays", { n: 49 }), { x: mid, y: K.done, class: "num-done", opacity: 0 });
    await D.fadeIn(done, 450);
    D.sparkle(mid, ey, 30);
    D.cheer();
  }

  return [{ run: scene1 }, { run: scene2 }, { run: scene3 }, { run: scene4 }, { run: scene5 }];
}

register("binomische-formeln", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "9 12 375 307",
    "96 5 393 321",
    "90 13 375 307",
    "48 5 389 318",
    "53 -35 485 396"
  ],
  accent: "red",
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
