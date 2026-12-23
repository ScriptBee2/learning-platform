import { sceneLines, texLabel, toTex, WORDS } from "./katex-lines.js";
import { STAGE_SIZE, viewBoxOf } from "../engine/stage-size.js";
// Coordinate plane on the stage of the explanation player (design/player.md), shared by the explanations of linear
// functions. Same picture language as the rule-card pictures (tools/images/math.py, assets/images/math/linear-*.svg):
// grid of whole units, axes with arrows, numbers at every unit except 0 (black); colors as in the table of
// design/player.md („Schrift und Farben auf der Bühne“), chosen for these cards: the line of a task blue (a second
// line purple), the slope triangle dashed orange, n green; each card names its colors in its own file.
// Colors come only from classes (css/values/player.css, block „Coordinate plane“), never from the code.
// All writing (axis names, numbers, labels, formulas) is KaTeX (texLabel in katex-lines.js), in the size of the rows.
//
// Color words (tone) for lines, points and texts: the colors of the stage, "blue", "purple", "orange", "green",
// "red", "yellow", "dark" (--st-…); a card word in the same color is <b class="st-…">.
//
// Layout sheet (one per stage, PC and phone), all numbers in units of the viewBox:
//   { x: [-3, 3], y: [-1, 5], unit: 40, center: [180, 170] }
//   x, y: whole numbers, first and last grid line; unit: length of one unit; center: where the middle of the grid sits.
//
// Usage in a scene:
//   const plane = coordinatePlane(D, M.plane);
//   plane.frame();                                          grid, axes, names, numbers (at once)
//   await plane.point(0, 1, { tone: "green", ms: 400 });    point pops up
//   await plane.triangle(0, 2, 1, { labels: { run: "1", rise: "m = 2" }, ms: 1400 });
//   await plane.line(2, 1, { name: "f", ms: 1200 });        line draws itself from left to right
//   await plane.guide([3, 0], [3, 2], 700);                 dashed help line
// A step of a flashcard with the plane as its picture: planeStep(D, sheet, { top, lines, result }) (below).
// Every animation runs over D.tween, so the player can stop it; ms = 0 (default) draws at once.

export const TONES = WORDS;
const tone = (word, fallback) => {
  if (word === undefined) return fallback;
  if (TONES.includes(word)) return word;
  console.warn(`coordinate-plane: unknown color ${word}`);
  return fallback;
};
// Number as on the cards: minus sign − instead of the hyphen.
export const num = value => String(value).replace("-", "−");

// Point (x | y) as the language writes it: label "point" of the explanation („({x} | {y})“, in English „({x}, {y})“).
export const pointText = (D, x, y) => D.t("point", { x: num(x), y: num(y) });

// Letter of the y-intercept in the language: label "intercept" of the explanation (n, in English c).
export const interceptLetter = D => D.t("intercept");

// Ends of the line y = m·x + n inside the grid (x0…x1, y0…y1), from left to right; null if it misses the grid.
export function clipLine(m, n, [x0, x1], [y0, y1]) {
  const ends = [];
  for (const x of [x0, x1]) {
    const y = m * x + n;
    if (y >= y0 && y <= y1) ends.push([x, y]);
  }
  if (m) {
    for (const y of [y0, y1]) {
      const x = (y - n) / m;
      if (x > x0 && x < x1) ends.push([x, y]);
    }
  }
  if (ends.length < 2) return null;
  ends.sort((a, b) => a[0] - b[0]);
  return [ends[0], ends[ends.length - 1]];
}

// Text of a label or a formula → TeX: the bar of a point „(1 | 2)“ as a relation with room around it.
export const coordTex = text => toTex(text).replace(/\s*\|\s*/g, " \\mid ");

// The picture of a plane in the layout of the solution stage (sceneLines in katex-lines.js): its viewBox, the grid
// with room around it for the arrows, the axis names and the numbers: margin [top, right, bottom, left] in units of
// the grid (more room on the left when the numbers of the y-axis stand outside the grid, x from 0 on).
export function planeViewBox({ x: [x0, x1], y: [y0, y1], unit, center }, [top, right, bottom, left] = [0.9, 0.9, 0.9, 0.9]) {
  const x = center[0] - ((x1 - x0) / 2 + left) * unit, y = center[1] - ((y1 - y0) / 2 + top) * unit;
  return [x, y, (x1 - x0 + left + right) * unit, (y1 - y0 + top + bottom) * unit].map(n => Math.round(n)).join(" ");
}

// A step of a flashcard with the plane as its picture, in the layout of the solution stage (sceneLines in
// katex-lines.js, design/player.md „Lernkarten-Schritt“): the rows beside the plane (PC) or below it (phone).
// sheet: { plane, margin, beside } (plane: layout sheet of coordinatePlane; margin: planeViewBox).
// options: grey (as in sceneLines). Returns the plane, grid and axes drawn.
export function planeStep(D, sheet, step, { grey = false } = {}) {
  sceneLines(D, step, { grey, picture: planeViewBox(sheet.plane, sheet.margin), beside: sheet.beside });
  const plane = coordinatePlane(D, sheet.plane);
  plane.frame();
  return plane;
}

// The stages of an explanation with planes: scenes(M) builds the scenes from the layout sheets M of one stage
// (pc, phone; each a set of sheets of the explanation's own making). The phone gets the viewBox of its stage.
// zoom: on the PC the stage switches between the plane large and the rows large (design/player.md, „Bild und Rechnung
// umschalten“, js/engine/stage.js).
export const planeExplanation = (scenes, { pc, phone }) =>
  ({ scenes: scenes(pc), phone: { viewBox: viewBoxOf(STAGE_SIZE.phone), scenes: scenes(phone) }, zoom: true });

export function coordinatePlane(D, sheet) {
  const { x: xs, y: ys, unit, center } = sheet;
  const ox = center[0] - ((xs[0] + xs[1]) / 2) * unit;   // stage position of (0 | 0)
  const oy = center[1] + ((ys[0] + ys[1]) / 2) * unit;
  const px = x => ox + x * unit;
  const py = y => oy - y * unit;
  const group = D.el("g", { class: "coord" });
  // layers: grid and axes below, then triangles, lines, points and labels on top
  const layers = Object.fromEntries(["frame", "steps", "lines", "points", "labels"].map(name => [name, D.el("g", {}, group)]));

  // the axes reach a bit beyond the grid (as in the rule-card pictures: 10/36 and 18/36 of a unit)
  function frame() {
    const g = layers.frame;
    const [x0, x1] = xs, [y0, y1] = ys;
    for (let x = x0; x <= x1; x++) D.el("line", { class: "coord__grid", x1: px(x), y1: py(y0), x2: px(x), y2: py(y1) }, g);
    for (let y = y0; y <= y1; y++) D.el("line", { class: "coord__grid", x1: px(x0), y1: py(y), x2: px(x1), y2: py(y) }, g);
    const ax0 = px(x0) - unit * 0.28, ax1 = px(x1) + unit * 0.5, ay0 = py(y0) + unit * 0.28, ay1 = py(y1) - unit * 0.5;
    const head = unit * 0.28, wing = unit * 0.17;
    D.el("path", { class: "coord__axis", d: `M${ax0} ${oy} L${ax1} ${oy} M${ax1 - head} ${oy - wing} L${ax1} ${oy} L${ax1 - head} ${oy + wing}` +
      ` M${ox} ${ay0} L${ox} ${ay1} M${ox - wing} ${ay1 + head} L${ox} ${ay1} L${ox + wing} ${ay1 + head}` }, g);
    texLabel(D, ax1, oy - unit * 0.5, "x", { anchor: "end", parent: g });
    texLabel(D, ox + unit * 0.3, ay1 + unit * 0.3, "y", { anchor: "start", parent: g });
    for (let x = x0; x <= x1; x++) if (x) texLabel(D, px(x), oy + unit * 0.5, coordTex(num(x)), { parent: g });
    for (let y = y0; y <= y1; y++) if (y) texLabel(D, ox - unit * 0.2, py(y), coordTex(num(y)), { anchor: "end", parent: g });
    return g;
  }

  // Graph of y = m·x + n, cut off at the edge of the grid; it draws itself from left to right in ms.
  // name: letter at the upper end of the line (f, g) in the color of the line.
  async function line(m, n, { tone: word, name, ms = 0 } = {}) {
    const color = tone(word, "blue");
    const ends = clipLine(m, n, xs, ys);
    if (!ends) { console.warn(`coordinate-plane: y = ${m}x + ${n} misses the grid`); return null; }
    const [[a, fa], [b, fb]] = ends;
    const node = D.el("line", { class: `coord__line coord__line--${color}`, x1: px(a), y1: py(fa), x2: px(a), y2: py(fa) }, layers.lines);
    await D.tween(ms, k => {
      node.setAttribute("x2", px(a + (b - a) * k));
      node.setAttribute("y2", py(fa + (fb - fa) * k));
    });
    if (name) {
      const [lx, ly] = fb >= fa ? [b, fb] : [a, fa];   // at the upper end, beside the line
      label(lx, ly, name, { tone: color, anchor: fb >= fa ? "start" : "end", dx: fb >= fa ? 0.3 : -0.3, dy: -0.1 });
    }
    return node;
  }

  // Point (x | y), pops up in ms. tone: "green" for n or the point asked for, "dark" for any point (default).
  async function point(x, y, { tone: word, ms = 0 } = {}) {
    const node = D.el("circle", { class: `coord__point coord__point--${tone(word, "dark")}`, cx: px(x), cy: py(y), r: 0 }, layers.points);
    const r = unit * 0.19;
    // back easing dips just below 0 at the start (−1e-15): a negative radius is an error in the SVG
    await D.tween(ms, k => node.setAttribute("r", Math.max(0, r * k)), D.ease.back);
    return node;
  }

  // Text at the point (x | y) of the grid, moved by dx, dy (in units of the grid, dy upwards).
  // anchor: "start" | "middle" | "end"; tone: color word (default dark). hidden: opacity 0, to fade it in.
  // text: TeX or text with · − | (coordTex).
  function label(x, y, text, { tone: word, anchor = "middle", dx = 0, dy = 0, hidden = false } = {}) {
    return texLabel(D, px(x + dx), py(y + dy), coordTex(text), { tone: tone(word, "dark"), anchor, hidden, parent: layers.labels });
  }

  // Slope triangle on y = m·x + n from the point at x: run units to the right, then up (or down) to the line again.
  // It draws itself in ms: first across, then up; each label appears after its side.
  // labels: { run, rise } (texts, both optional): run below the side across (above it when the line falls),
  // rise to the right of the side up or down.
  async function triangle(x, m, n, { run = 1, labels = {}, ms = 0 } = {}) {
    const y = m * x + n, rise = m * run;
    const across = D.el("line", { class: "coord__step", x1: px(x), y1: py(y), x2: px(x), y2: py(y) }, layers.steps);
    const up = D.el("line", { class: "coord__step", x1: px(x + run), y1: py(y), x2: px(x + run), y2: py(y) }, layers.steps);
    // the label of the side across sits away from the line, the one of the side up beside its middle
    const side = (text, at, options) => (text ? label(...at, text, { tone: "orange", hidden: Boolean(ms), ...options }) : null);
    const runLabel = side(labels.run, [x + run / 2, y + (rise >= 0 ? -0.4 : 0.4)]);
    const riseLabel = side(labels.rise, [x + run, y + rise / 2], { anchor: "start", dx: 0.25 });
    await D.tween(ms / 2, k => across.setAttribute("x2", px(x + run * k)));
    if (runLabel && ms) D.fadeIn(runLabel, 300);
    await D.tween(ms / 2, k => up.setAttribute("y2", py(y + rise * k)));
    if (riseLabel && ms) await D.fadeIn(riseLabel, 300);
    return { across, up };
  }

  // Dashed help line from (x0 | y0) to (x1 | y1), drawn in ms; it lies with the triangles below the lines and points.
  async function guide([x0, y0], [x1, y1], ms = 0) {
    const node = D.el("line", { class: "guide", "stroke-width": 2, "stroke-dasharray": "6 5",
      x1: px(x0), y1: py(y0), x2: px(x0), y2: py(y0) }, layers.steps);
    await D.tween(ms, k => {
      node.setAttribute("x2", px(x0 + (x1 - x0) * k));
      node.setAttribute("y2", py(y0 + (y1 - y0) * k));
    });
    return node;
  }

  return { px, py, unit, group, frame, line, point, label, triangle, guide };
}
