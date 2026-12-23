// Panel „Funktion zeichnen“ (design/draw-function.md): two straight lines f(x) = m·x + n in a coordinate plane.
// m is set as a fraction (rise over run) and n with arrows, or by dragging the two knobs in the plane: (0 | n) moves
// only up and down, (run | n + rise) sets the gradient, also left of the y-axis (run < 0). Zeros, the intersection, the gradient triangle and a point
// with its coordinates can be shown. The values stay while the page is open.
import { cloneTemplate, translateDom, setAccent } from "../core/dom.js";
import { MathTex, setMath } from "../core/math.js";
import { openOverlay, closeButton } from "../core/dialog.js";
import { iconSvg } from "../core/icons.js";
import { panelStart } from "../core/learning-round.js";

export const PANEL = { key: "draw-function", title: "draw-function.title", icon: "graph", accent: "indigo", start: "draw-function.start" };

const NAMES = ["f", "g"];
const RANGE = 8;            // the plane goes from −8 to 8
const UNIT = 24;            // one unit in the viewBox (420 × 420)
const CENTER = 210;
const SIZE = 420;
const LIMIT = 9;            // rise and run −9 … 9, run never 0
const GRAB = 22;            // a press this close to a knob takes it
const TEX_COLOR = { f: "blue", g: "purple", m: "orange", n: "green" };

// ---------- numbers: fractions [numerator, denominator], denominator > 0, reduced ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a) || 1);
function frac(z, d = 1) {
  const sign = d < 0 ? -1 : 1;
  const g = gcd(z, d);
  return [(sign * z) / g, Math.abs(d) / g];
}
const plus = (a, b) => frac(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a, b) => plus(a, [-b[0], b[1]]);
const times = (a, b) => frac(a[0] * b[0], a[1] * b[1]);
const over = (a, b) => frac(a[0] * b[1], a[1] * b[0]);
const value = a => a[0] / a[1];
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const texOf = a => (a[0] < 0 ? "-" : "") + (a[1] === 1 ? `${Math.abs(a[0])}` : `\\tfrac{${Math.abs(a[0])}}{${a[1]}}`);
const sign = number => String(number).replace("-", "−");
const clamp = (number, low, high) => Math.max(low, Math.min(high, number));

const gradient = line => frac(line.rise, line.run);
const zero = line => over(frac(-line.n), gradient(line));
function crossing(f, g) {
  const mf = gradient(f);
  const mg = gradient(g);
  if (same(mf, mg)) return null;
  const x = over(minus(frac(g.n), frac(f.n)), minus(mf, mg));
  return [x, plus(times(mf, x), frac(f.n))];
}

// ---------- data ----------
const whole = (number, low, high, fallback) => (Number.isInteger(number) ? clamp(number, low, high) : fallback);
function adaptLine(raw, fallback) {
  return {
    rise: whole(raw?.rise, -LIMIT, LIMIT, fallback.rise),
    run: raw?.run === 0 ? fallback.run : whole(raw?.run, -LIMIT, LIMIT, fallback.run),
    n: whole(raw?.n, -RANGE, RANGE, fallback.n),
    shown: typeof raw?.shown === "boolean" ? raw.shown : fallback.shown,
  };
}
// draw-function.json → the start state
function adapt(raw) {
  const flag = (value, fallback) => (typeof value === "boolean" ? value : fallback);
  const point = Array.isArray(raw?.point) ? raw.point : [];
  return {
    lines: {
      f: adaptLine(raw?.lines?.f, { rise: 1, run: 1, n: 0, shown: true }),
      g: adaptLine(raw?.lines?.g, { rise: -1, run: 1, n: 2, shown: false }),
    },
    show: {
      gradient: flag(raw?.show?.gradient, true),
      points: flag(raw?.show?.points, true),
      point: flag(raw?.show?.point, false),
    },
    point: [whole(point[0], -RANGE, RANGE, 4), whole(point[1], -RANGE, RANGE, 3)],
  };
}

// ---------- plane ----------
const px = x => CENTER + x * UNIT;
const py = y => CENTER - y * UNIT;
const inside = (x, y) => Math.abs(x) <= RANGE + 1e-9 && Math.abs(y) <= RANGE + 1e-9;
const text = (x, y, content, ink, { anchor = "start", size = 15, italic = false } = {}) =>
  `<text class="plot-ink--${ink}" x="${x}" y="${y}" fill="currentColor" font-size="${size}" font-weight="700" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ""}>${content}</text>`;
const dot = (x, y, ink, r = 6) => (inside(x, y)
  ? `<circle class="plot-ink--${ink} plot-ring" cx="${px(x)}" cy="${py(y)}" r="${r}" fill="currentColor" stroke-width="2"/>`
  : "");

function grid() {
  let svg = "";
  for (let i = -RANGE; i <= RANGE; i++) {
    const ink = i % 5 ? "grid" : "major";
    svg += `<line class="plot-ink--${ink}" x1="${px(i)}" y1="${py(-RANGE)}" x2="${px(i)}" y2="${py(RANGE)}" stroke="currentColor"/>`;
    svg += `<line class="plot-ink--${ink}" x1="${px(-RANGE)}" y1="${py(i)}" x2="${px(RANGE)}" y2="${py(i)}" stroke="currentColor"/>`;
  }
  const end = px(RANGE);
  const top = py(RANGE);
  svg += `<g class="plot-ink--axis" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round">`
    + `<line x1="${px(-RANGE) - 6}" y1="${CENTER}" x2="${end + 12}" y2="${CENTER}"/><path d="M${end + 5} ${CENTER - 5}L${end + 12} ${CENTER}L${end + 5} ${CENTER + 5}"/>`
    + `<line x1="${CENTER}" y1="${py(-RANGE) + 6}" x2="${CENTER}" y2="${top - 12}"/><path d="M${CENTER - 5} ${top - 5}L${CENTER} ${top - 12}L${CENTER + 5} ${top - 5}"/></g>`;
  for (let i = -RANGE; i <= RANGE; i += 2) {
    if (i === 0) continue;
    svg += text(px(i), CENTER + 15, sign(i), "num", { anchor: "middle", size: 11 });
    svg += text(CENTER - 6, py(i) + 4, sign(i), "num", { anchor: "end", size: 11 });
  }
  return svg + text(end + 10, CENTER - 9, "x", "axis", { anchor: "end", size: 16, italic: true })
    + text(CENTER + 9, top - 4, "y", "axis", { size: 16, italic: true });
}

// where the line leaves the plane
function ends(line) {
  const m = value(gradient(line));
  const points = [];
  for (const x of [-RANGE, RANGE]) if (Math.abs(m * x + line.n) <= RANGE + 1e-9) points.push([x, m * x + line.n]);
  if (m) for (const y of [-RANGE, RANGE]) if (Math.abs((y - line.n) / m) < RANGE) points.push([(y - line.n) / m, y]);
  points.sort((a, b) => a[0] - b[0]);
  return points.length < 2 ? null : [points[0], points.at(-1)];
}
function graph(name, line) {
  const end = ends(line);
  if (!end) return "";
  const [a, b] = end;
  return `<line class="plot-ink--${name}" x1="${px(a[0])}" y1="${py(a[1])}" x2="${px(b[0])}" y2="${py(b[1])}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`;
}
// the gradient triangle from (0 | n) to the second knob: run to the side, rise up or down, each with its number
function triangle(line) {
  const y1 = line.n;
  const y2 = line.n + line.rise;
  const tag = (x, y, content) => `<rect class="plot-ink--tag" x="${x - 15}" y="${y - 12}" width="30" height="22" rx="5" fill="currentColor"/>`
    + text(x, y + 4, content, "m", { anchor: "middle", size: 14 });
  return `<path class="plot-ink--m" d="M${px(0)} ${py(y1)}L${px(line.run)} ${py(y1)}L${px(line.run)} ${py(y2)}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>`
    + tag((px(0) + px(line.run)) / 2, py(y1) + (line.rise > 0 ? 16 : -16), sign(line.run))
    + tag(px(line.run) + (line.run > 0 ? 22 : -22), (py(y1) + py(y2)) / 2, sign(line.rise));
}
const knob = (x, y, ink) => (inside(x, y)
  ? `<g class="plot-knob plot-ink--${ink}"><circle class="plot-halo" cx="${px(x)}" cy="${py(y)}" r="15" fill="currentColor"/>`
    + `<circle class="plot-ring" cx="${px(x)}" cy="${py(y)}" r="8" fill="currentColor" stroke-width="2.5"/></g>`
  : "");
// the point with a bubble of its coordinates; the bubble sits above, at the top edge below
const bubbleAbove = y => py(y) > 70;
function bubble([x, y]) {
  const cx = px(x);
  const cy = py(y);
  const up = bubbleAbove(y);
  const top = up ? cy - 52 : cy + 18;
  const tip = up ? `M${cx - 8} ${top + 34}L${cx} ${cy - 8}L${cx + 8} ${top + 34}` : `M${cx - 8} ${top}L${cx} ${cy + 8}L${cx + 8} ${top}`;
  return dot(x, y, "p")
    + `<g class="plot-knob"><path class="plot-ink--bubble" d="${tip}" fill="currentColor"/>`
    + `<rect class="plot-ink--bubble" x="${cx - 44}" y="${top}" width="88" height="34" rx="8" fill="currentColor"/>`
    + `<rect class="plot-ink--face" x="${cx - 38}" y="${top + 5}" width="76" height="24" rx="6" fill="currentColor"/>`
    + text(cx, top + 22, `(${sign(x)} | ${sign(y)})`, "p", { anchor: "middle", size: 14 }) + "</g>";
}

function drawPlane(svg, state) {
  const shown = NAMES.filter(name => state.lines[name].shown).reverse();   // f on top of g
  let content = grid();
  if (state.show.gradient) for (const name of shown) content += triangle(state.lines[name]);
  for (const name of shown) content += graph(name, state.lines[name]);
  if (state.show.points) {
    for (const name of shown) {
      const line = state.lines[name];
      if (line.rise) content += dot(value(zero(line)), 0, "p");
    }
    const cross = state.lines.f.shown && state.lines.g.shown && crossing(state.lines.f, state.lines.g);
    if (cross) {
      const [x, y] = cross.map(value);
      content += dot(x, y, "n", 7);
      if (inside(x, y)) content += text(px(x) + 10, py(y) + 18, "S", "n");
    }
  }
  for (const name of shown) {
    const line = state.lines[name];
    content += knob(0, line.n, "n") + knob(line.run, line.n + line.rise, name);
  }
  if (state.show.point) content += bubble(state.point);
  svg.innerHTML = content;
}

// ---------- side ----------
function term(name, line) {
  const m = gradient(line);
  let tex = `\\st{${TEX_COLOR[name]}}{${name}(x)} = `;
  if (m[0]) tex += `\\st{orange}{${same(m, [1, 1]) ? "" : same(m, [-1, 1]) ? "-" : texOf(m)}}x`;
  if (line.n || !m[0]) tex += (m[0] ? (line.n > 0 ? " + " : " - ") : "") + `\\st{green}{${m[0] ? Math.abs(line.n) : line.n}}`;
  return tex;
}
function facts(name, line, t) {
  const m = gradient(line);
  const course = m[0] > 0 ? "rising" : m[0] < 0 ? "falling" : "flat";
  const zeroText = m[0]
    ? `${t("draw-function.zero")} ${MathTex.tex(`(${texOf(zero(line))} \\mid 0)`)}`
    : t(line.n ? "draw-function.no-zero" : "draw-function.on-axis");
  return [
    MathTex.tex(term(name, line)),
    `${MathTex.tex(`\\st{orange}{m = ${texOf(m)}}`)} ${t(`draw-function.${course}`)}`,
    MathTex.tex(`\\st{green}{n = ${line.n}}`),
    zeroText,
  ];
}
function crossText(state, t) {
  const { f, g } = state.lines;
  if (!f.shown || !g.shown) return t("draw-function.cross-off");
  const cross = crossing(f, g);
  if (cross) return `${t("draw-function.cross")} ${MathTex.tex(`S(${texOf(cross[0])} \\mid ${texOf(cross[1])})`)}`;
  return t(same(frac(f.n), frac(g.n)) ? "draw-function.same" : "draw-function.parallel");
}

function stepper(name, key, kind, t, onStep) {
  const step = cloneTemplate("draw-function-stepper").firstElementChild;
  translateDom(step, t);
  step.classList.add(`plot-step--${kind}`);
  for (const arrow of step.querySelectorAll(".plot-step__arrow")) arrow.addEventListener("click", () => onStep(name, key, Number(arrow.dataset.step)));
  return step;
}

function buildLine(name, t, onStep, onShow) {
  const box = cloneTemplate("draw-function-line").firstElementChild;
  box.classList.add(`plot-line--${name}`);
  box.querySelector(".plot-row .plot-dot").classList.add(`plot-ink--${name}`);
  const tick = box.querySelector(".plot-line__tick input");
  tick.setAttribute("aria-label", t("draw-function.show-line", { name }));
  tick.addEventListener("change", () => onShow(name, tick.checked));
  box.querySelector(".plot-eq__name").innerHTML = MathTex.tex(`\\st{${TEX_COLOR[name]}}{${name}(x)} = {}`);
  const fraction = box.querySelector(".plot-frac");
  fraction.prepend(stepper(name, "rise", "m", t, onStep));
  fraction.append(stepper(name, "run", "m", t, onStep));
  const x = box.querySelector(".plot-eq__x");
  x.innerHTML = MathTex.tex("x + {}");
  x.after(stepper(name, "n", "n", t, onStep));
  return box;
}

function openPlot(state, ctx, onClose) {
  const { t } = ctx;
  const dialog = cloneTemplate("draw-function").firstElementChild;
  translateDom(dialog, t);
  setAccent(dialog, PANEL.accent);
  dialog.setAttribute("aria-label", t(PANEL.title));
  const title = dialog.querySelector(".plot__title");
  setMath(title, iconSvg(PANEL.icon) + MathTex.html(t("draw-function.heading")), t);
  const close = closeButton(t);
  dialog.querySelector(".plot__head").append(close);
  const svg = dialog.querySelector(".plot__plane");
  const cross = dialog.querySelector(".plot-cross");

  const boxes = {};
  function update() {
    drawPlane(svg, state);
    for (const name of NAMES) {
      const line = state.lines[name];
      const box = boxes[name];
      box.classList.toggle("is-off", !line.shown);
      box.querySelector(".plot-line__tick input").checked = line.shown;
      const values = box.querySelectorAll(".plot-step__value");
      ["rise", "run", "n"].forEach((key, i) => (values[i].textContent = sign(line[key])));
      const rows = box.querySelectorAll(".plot-row__text");
      facts(name, line, t).forEach((html, i) => setMath(rows[i], html, t));
    }
    const both = state.lines.f.shown && state.lines.g.shown;
    cross.classList.toggle("is-off", !both);
    setMath(cross, crossText(state, t), t);
  }
  const onStep = (name, key, step) => {
    const line = state.lines[name];
    if (key === "run") line.run = clamp(line.run + step, -LIMIT, LIMIT) || step;   // run skips 0
    else if (key === "rise") line.rise = clamp(line.rise + step, -LIMIT, LIMIT);
    else line.n = clamp(line.n + step, -RANGE, RANGE);
    update();
  };
  const onShow = (name, shown) => {
    state.lines[name].shown = shown;
    update();
  };
  for (const name of NAMES) boxes[name] = buildLine(name, t, onStep, onShow);
  cross.before(boxes.f);
  cross.after(boxes.g);
  for (const option of dialog.querySelectorAll(".plot__options input")) {
    option.checked = state.show[option.name];
    option.addEventListener("change", () => {
      state.show[option.name] = option.checked;
      update();
    });
  }
  connectDragging(svg, state, update);
  update();

  const entry = openOverlay(dialog, { view: "phone", focus: close, onClose });
  close.addEventListener("click", entry.close);
  return entry;
}

// ---------- dragging: (0 | n) only up and down, the second knob anywhere off the y-axis, the point and its bubble ----------
function connectDragging(svg, state, update) {
  let held = null;   // [name, "n" | "end"] or ["point"]
  const at = event => {
    const box = svg.getBoundingClientRect();
    const scale = SIZE / box.width;
    return [(event.clientX - box.left) * scale, (event.clientY - box.top) * scale];
  };
  const snap = ([x, y]) => [clamp(Math.round((x - CENTER) / UNIT), -RANGE, RANGE), clamp(Math.round((CENTER - y) / UNIT), -RANGE, RANGE)];
  svg.addEventListener("pointerdown", event => {
    const [x, y] = at(event);
    const targets = [];
    for (const name of NAMES) {
      const line = state.lines[name];
      if (!line.shown) continue;
      targets.push([[name, "n"], px(0), py(line.n)], [[name, "end"], px(line.run), py(line.n + line.rise)]);
    }
    if (state.show.point) {
      const [pointX, pointY] = state.point;
      targets.push([["point"], px(pointX), py(pointY)], [["point"], px(pointX), py(pointY) + (bubbleAbove(pointY) ? -35 : 35)]);
    }
    let nearest = GRAB;
    for (const [target, tx, ty] of targets) {
      const distance = Math.hypot(tx - x, ty - y);
      if (distance < nearest) {
        nearest = distance;
        held = target;
      }
    }
    if (held) svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener("pointermove", event => {
    if (!held) return;
    const [x, y] = snap(at(event));
    if (held[0] === "point") state.point = [x, y];
    else {
      const line = state.lines[held[0]];
      if (held[1] === "n") {
        const top = line.n + line.rise;
        line.n = y;
        line.rise = clamp(top - y, -LIMIT, LIMIT);
      } else if (x !== 0) {
        line.run = clamp(x, -LIMIT, LIMIT);
        line.rise = clamp(y - line.n, -LIMIT, LIMIT);
      }
    }
    update();
  });
  const release = () => (held = null);
  svg.addEventListener("pointerup", release);
  svg.addEventListener("pointercancel", release);
}

export function mount(slot, raw, ctx) {
  const state = adapt(raw);
  panelStart(slot, ctx.t(PANEL.start), PANEL.key, ctx);
  return {
    open(done) {
      const entry = openPlot(state, ctx, done);
      return () => entry.close();
    },
  };
}
