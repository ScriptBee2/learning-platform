// Toolbox for physics explanations. Light: lamp, wall, body, rays, shadow, mirror, refraction, lens;
// motion: road, vehicles, clock, hour pieces; density: cubes, balance, water tank;
// temperature: thermometer, particles; electricity: wires, lamp, battery, switch, flowing current;
// shared helpers: text on two lines, calculation with result, collecting drawn parts, endless loop.
// Labels and units come translated from the explanation (D.t); the only text set here is the sign "+" of the battery.
// Colours come from classes.

const LAMP_R = 22;
const LONG = 600000;   // an endless loop runs this long (until the next step)

// even motion for D.tween (no easing)
export const linear = t => t;

// a text split for two lines: after ":" or "–", before "=", otherwise at the middle word boundary
export function splitTwo(text) {
  const colon = text.match(/^(.*?[:–])\s+(.*)$/);
  if (colon) return [colon[1], colon[2]];
  const equals = text.match(/^(.*?)\s+(=.*)$/);
  if (equals) return [equals[1], equals[2]];
  const words = text.split(" "), half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}

export function drawTools({ el, txt, tween, fadeIn, svg }) {
  function label(text, x, y, cls) {
    if (text) txt(text, { class: "note small " + (cls || ""), x, y });
  }

  // --- shared helpers ---

  // puts rows (list of texts) into node, one below the other at the x of the node; centre: the block centred on its y
  function setRows(node, rows, centre = false) {
    while (node.firstChild) node.removeChild(node.firstChild);
    const x = node.getAttribute("x");
    rows.forEach((row, n) => {
      const first = centre ? -(rows.length - 1) * 0.6 + "em" : 0;
      el("tspan", { x, dy: n ? "1.2em" : first }, node).textContent = row;
    });
    return node;
  }

  // text in rows (list of texts), see setRows
  function rows(list, attrs, parent, centre = false) {
    return setRows(txt("", attrs, parent), list, centre);
  }

  // calculation "left = right" with the result in colour, fades in; twoLines: "= right" on the second line
  function calc([x, y], left, right, twoLines = false) {
    const node = txt("", { class: "calc", x, y, opacity: 0 });
    if (twoLines) {
      el("tspan", { x }, node).textContent = left;
      el("tspan", { x, dy: "1.3em" }, node).textContent = "= ";
    } else {
      el("tspan", {}, node).textContent = left + " = ";
    }
    el("tspan", { class: "calc__result" }, node).textContent = right;
    return fadeIn(node, 500);
  }

  // runs draw() and collects everything it added to the stage into a new group with attrs
  // (e.g. opacity 0 to fade it in together, or a transform); returns { g, out } (out: what draw returned)
  function collect(draw, attrs = {}) {
    const before = new Set(svg.children);
    const out = draw();
    const g = el("g", attrs);
    for (const node of [...svg.children]) if (!before.has(node) && node !== g) g.append(node);
    return { g, out };
  }

  // runs until the next step; frame(seconds, dt) is called every frame (dt at most 0.05 s)
  function loop(frame) {
    let last = 0;
    return tween(LONG, t => {
      const seconds = t * LONG / 1000, dt = Math.min(0.05, seconds - last);
      last = seconds;
      frame(seconds, dt);
    }, linear);
  }

  function lamp(x, y, text) {
    const g = el("g", { class: "lamp" });
    if (!svg.querySelector("#lampGlow")) {                     // soft halo, colours from classes (explainer.css)
      const gradient = el("radialGradient", { id: "lampGlow" }, el("defs", {}));
      el("stop", { offset: "0%", class: "lamp-halo__inner" }, gradient);
      el("stop", { offset: "100%", class: "lamp-halo__outer" }, gradient);
    }
    el("circle", { cx: x, cy: y, r: LAMP_R + 14, fill: "url(#lampGlow)" }, g);
    el("circle", { cx: x, cy: y, r: LAMP_R, class: "lamp__glass" }, g);
    el("circle", { cx: x, cy: y, r: 9, class: "lamp__core" }, g);
    label(text, x, y + LAMP_R + 22);
    return { x, y };
  }

  function wall(x, top, bottom, text) {
    el("rect", { x, y: top, width: 22, height: bottom - top, rx: 4, class: "wall" });
    label(text, x + 11, bottom + 18);
    return { x, top, bottom };
  }

  // body as a circle, its name inside (not on the rays around it); the group allows moving it (moveTo)
  function ball(x, y, r, text) {
    const g = el("g", { class: "body" });
    const circle = el("circle", { cx: x, cy: y, r }, g);
    const name = text ? txt(text, { class: "note small", x, y: y + 6 }, g) : null;
    const b = { x, y, r, g };
    b.moveTo = nx => { b.x = nx; circle.setAttribute("cx", nx); if (name) name.setAttribute("x", nx); };
    return b;
  }

  // length of a ray from `from` in direction deg: up to the wall or the first body it hits
  function rayLength(from, deg, wallX, bodies) {
    const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
    let length = (wallX - from.x) / dx;
    for (const b of bodies || []) {
      const fx = from.x - b.x, fy = from.y - b.y;
      const p = fx * dx + fy * dy, q = fx * fx + fy * fy - b.r * b.r, d = p * p - q;
      if (d >= 0) { const hit = -p - Math.sqrt(d); if (hit > 0 && hit < length) length = hit; }
    }
    return { dx, dy, length };
  }

  // ray that draws itself from the lamp (ms = 0: there at once); parent: e.g. a group that is redrawn
  function ray(from, deg, wallX, bodies, ms, parent) {
    const { dx, dy, length } = rayLength(from, deg, wallX, bodies);
    const start = LAMP_R + 2, run = Math.max(0, length - start);
    const line = el("line", { x1: from.x + dx * start, y1: from.y + dy * start, x2: from.x + dx * length, y2: from.y + dy * length, class: "ray" }, parent);
    if (ms) {
      line.style.strokeDasharray = run;
      line.style.strokeDashoffset = run;
      tween(ms, t => { line.style.strokeDashoffset = run * (1 - t); });
    }
    return line;
  }

  // fan of rays between two angles
  function rays(from, fromDeg, toDeg, step, wallX, bodies, ms, parent) {
    const lines = [];
    for (let deg = fromDeg; deg <= toDeg + 0.001; deg += step) lines.push(ray(from, deg, wallX, bodies, ms, parent));
    return lines;
  }

  // part of the wall where the body blocks the light of the lamp: [top, bottom]
  function shadowSpan(from, b, wallX) {
    const base = Math.atan2(b.y - from.y, b.x - from.x), off = Math.asin(b.r / Math.hypot(b.x - from.x, b.y - from.y));
    const yAt = angle => from.y + Math.tan(angle) * (wallX - from.x);
    return [yAt(base - off), yAt(base + off)];
  }

  // kind: "core" (dark), "half" (half bright); parent: e.g. a group that is redrawn
  function shade(wallX, span, kind, parent) {
    return el("rect", { x: wallX, y: span[0], width: 22, height: span[1] - span[0], class: "shadow shadow--" + kind }, parent);
  }

  // dark wedge behind the body up to the wall
  function shadowCone(b, span, wallX, parent) {
    return el("polygon", { points: `${b.x},${b.y - b.r} ${wallX},${span[0]} ${wallX},${span[1]} ${b.x},${b.y + b.r}`, class: "shadow-cone" }, parent);
  }

  // --- mirror ---

  // horizontal mirror from x1 to x2 at height y, hatching below; name to the right or at `at` ({ x, y })
  function mirror(x1, x2, y, text, at) {
    el("rect", { x: x1, y, width: x2 - x1, height: 14, rx: 3, class: "mirror" });
    el("line", { x1: x1 + 6, y1: y + 3, x2: x2 - 6, y2: y + 3, class: "mirror__shine" });
    for (let x = x1 + 10; x <= x2 - 4; x += 20) el("line", { x1: x, y1: y + 14, x2: x - 12, y2: y + 28, class: "mirror__hatch" });
    label(text, at ? at.x : x2 + 34, at ? at.y : y + 12);
  }

  // rough surface (e.g. paper) as a zigzag
  function rough(x1, x2, y, text) {
    let d = `M${x1} ${y}`;
    for (let x = x1 + 20, k = 0; x <= x2; x += 20, k++) d += ` L${x} ${y - (k % 2 ? 4 : 12)}`;
    el("path", { d: d + ` L${x2} ${y + 12} L${x1} ${y + 12} Z`, class: "rough" });
    label(text, (x1 + x2) / 2, y + 34);
  }

  // point at distance len from the hit point p, angle deg to the normal; side -1 left (incoming), +1 right (outgoing)
  function fromNormal(p, deg, side, len) {
    const a = deg * Math.PI / 180;
    return { x: p.x + side * Math.sin(a) * len, y: p.y - Math.cos(a) * len };
  }

  // straight ray from `from` to `to`, drawn within ms; the promise waits for the end
  function beam(from, to, ms, parent) {
    const line = el("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, class: "ray" }, parent);
    if (!ms) return Promise.resolve(line);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    return tween(ms, t => { line.style.strokeDashoffset = length * (1 - t); }).then(() => line);
  }

  // arrow head in the middle of a ray (direction of the light)
  function arrow(from, to, parent) {
    const a = Math.atan2(to.y - from.y, to.x - from.x), mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
    const points = [[10, 0], [-6, -6], [-6, 6]]
      .map(([u, v]) => (mx + u * Math.cos(a) - v * Math.sin(a)) + "," + (my + u * Math.sin(a) + v * Math.cos(a))).join(" ");
    return el("polygon", { points, class: "ray-arrow" }, parent);
  }

  // torch at pos pointing at target
  function torch(pos, target, parent) {
    const deg = Math.atan2(target.y - pos.y, target.x - pos.x) * 180 / Math.PI;
    const g = el("g", { transform: `translate(${pos.x} ${pos.y}) rotate(${deg})` }, parent);
    el("rect", { x: -34, y: -9, width: 30, height: 18, rx: 4, class: "torch" }, g);
    el("rect", { x: -6, y: -12, width: 10, height: 24, rx: 3, class: "torch__head" }, g);
    return g;
  }

  // dashed normal above the point p
  function normal(p, height, text, parent) {
    const line = el("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y - height, class: "normal" }, parent);
    if (text) txt(text, { class: "note small", x: p.x, y: p.y - height - 8 }, parent);
    return line;
  }

  // angle arc between normal and ray; kind "in" (yellow, incoming) or "out" (blue, outgoing / refracted);
  // below: arc below p (ray in the water)
  function angleArc(p, deg, side, r, kind, parent, below) {
    const end = below ? belowNormal(p, deg, side, r) : fromNormal(p, deg, side, r);
    const sweep = (side > 0) !== !!below ? 1 : 0;
    return el("path", { d: `M${p.x} ${p.y} L${p.x} ${p.y + (below ? r : -r)} A${r} ${r} 0 0 ${sweep} ${end.x} ${end.y} Z`, class: "angle angle--" + kind }, parent);
  }

  // --- refraction ---

  // like fromNormal, but below p (in the water)
  function belowNormal(p, deg, side, len) {
    const a = deg * Math.PI / 180;
    return { x: p.x + side * Math.sin(a) * len, y: p.y + Math.cos(a) * len };
  }

  // angle to the normal after refraction (air → medium with index n; n < 1 for medium → air)
  function refracted(deg, n) {
    return Math.asin(Math.min(1, Math.sin(deg * Math.PI / 180) / n)) * 180 / Math.PI;
  }

  // air above, water below, border at height y
  function water(y, width, height, airText, waterText) {
    el("rect", { x: 0, y: 0, width, height: y, class: "air" });
    el("rect", { x: 0, y, width, height: height - y, class: "water" });
    el("line", { x1: 0, y1: y, x2: width, y2: y, class: "surface" });
    if (airText) txt(airText, { class: "note small", x: 40, y: y - 12 });
    if (waterText) txt(waterText, { class: "note small water-label", x: 46, y: y + 24 });
  }

  // dashed normal through p, from top to bottom
  function normalLine(p, top, bottom, text, parent) {
    el("line", { x1: p.x, y1: top, x2: p.x, y2: bottom, class: "normal" }, parent);
    if (text) txt(text, { class: "note small", x: p.x + 20, y: top + 12 }, parent);
  }

  // eye at pos looking at target: the outline stays level, iris with pupil and shine points looks at the target
  function eye(pos, target, parent) {
    const a = Math.atan2(target.y - pos.y, target.x - pos.x);
    const g = el("g", { transform: `translate(${pos.x} ${pos.y})` }, parent);
    el("path", { d: "M-22 0 Q0 -21 22 0 Q0 16 -22 0 Z", class: "eye" }, g);
    const gaze = el("g", { transform: `translate(${(Math.cos(a) * 5).toFixed(1)} ${(Math.sin(a) * 1.5).toFixed(1)})` }, g);
    el("circle", { cy: -1.3, r: 8.8, class: "eye__iris" }, gaze);
    el("circle", { cy: -1.3, r: 4.2, class: "eye__pupil" }, gaze);
    el("circle", { cx: 3.1, cy: -4.7, r: 2.1, class: "eye__shine" }, gaze);
    el("circle", { cx: -3.1, cy: 1.3, r: 0.9, class: "eye__shine" }, gaze);
    return g;
  }

  // --- lens ---

  // sun as the light source (circle with short rays)
  function sun(x, y, r, text) {
    const g = el("g", { class: "sun" });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      el("line", { x1: x + Math.cos(a) * (r + 5), y1: y + Math.sin(a) * (r + 5), x2: x + Math.cos(a) * (r + 14), y2: y + Math.sin(a) * (r + 14), class: "sun__ray" }, g);
    }
    el("circle", { cx: x, cy: y, r, class: "sun__disc" }, g);
    label(text, x, y + r + 32);
    return g;
  }

  // converging lens (side view): centre at x, axis y, half height half, thickness in the middle thick
  function lens(x, y, half, thick, text, parent) {
    const g = el("g", {}, parent);
    el("path", { d: `M${x} ${y - half} Q${x + thick} ${y} ${x} ${y + half} Q${x - thick} ${y} ${x} ${y - half} Z`, class: "lens" }, g);
    if (text) txt(text, { class: "note small", x, y: y - half - 12 }, g);
    return g;
  }

  // optical axis (dashed)
  function axis(y, x1, x2, parent) {
    return el("line", { x1, y1: y, x2, y2: y, class: "optic-axis" }, parent);
  }

  // path of a ray that hits the lens parallel to the axis at height y0 and goes through the focus.
  // It bends twice: a little at the front, once more at the back.
  function lensRay(x0, y0, lensX, axisY, focal, thick, half, xEnd) {
    const h = y0 - axisY, focus = { x: lensX + focal, y: axisY };
    const edge = thick / 2 * (1 - (h / half) ** 2);         // half the lens thickness at this height (roughly)
    const front = { x: lensX - edge, y: y0 };
    const outSlope = -h / focal;                            // direction after the lens: to the focus
    const back = { x: lensX + edge, y: y0 + outSlope * edge };   // inside: half the bend (half the slope over 2 · edge)
    const slope = (focus.y - back.y) / (focus.x - back.x);
    const end = { x: xEnd, y: back.y + slope * (xEnd - back.x) };
    return [{ x: x0, y: y0 }, front, back, end];
  }

  // polyline that draws itself within ms
  function beamPath(points, ms, parent) {
    const line = el("polyline", { points: points.map(p => p.x + "," + p.y).join(" "), class: "ray" }, parent);
    if (!ms) return Promise.resolve(line);
    let length = 0;
    for (let k = 1; k < points.length; k++) length += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    return tween(ms, t => { line.style.strokeDashoffset = length * (1 - t); }).then(() => line);
  }

  // object as an arrow up from the axis (kind "real" or "seen" for the magnified image)
  function objectArrow(x, axisY, height, kind, parent) {
    const g = el("g", { class: "object object--" + kind }, parent);
    el("line", { x1: x, y1: axisY, x2: x, y2: axisY - height + 10, class: "object__stem" }, g);
    el("polygon", { points: `${x},${axisY - height} ${x - 8},${axisY - height + 14} ${x + 8},${axisY - height + 14}`, class: "object__head" }, g);
    return g;
  }

  // glowing hot point (pulses)
  function hotSpot(x, y, ms) {
    const glow = el("circle", { cx: x, cy: y, r: 0, class: "hot-spot" });
    el("circle", { cx: x, cy: y, r: 4, class: "hot-spot__core" });
    return tween(ms, t => glow.setAttribute("r", 6 + 10 * Math.abs(Math.sin(t * Math.PI * 3))));
  }

  // --- motion ---
  // distances in km; scale = { x0, km } turns km into x (x0 + km · px per km)

  function street(scale, y, toKm) {
    const x = km => scale.x0 + km * scale.km;
    el("rect", { x: scale.x0 - 10, y, width: toKm * scale.km + 20, height: 22, rx: 4, class: "street" });
    el("line", { x1: x(0), y1: y + 11, x2: x(toKm), y2: y + 11, class: "street__line" });
  }

  // place sign: post and name above the road
  function place(scale, km, y, name) {
    const x = scale.x0 + km * scale.km;
    el("line", { x1: x, y1: y - 34, x2: x, y2: y, class: "place__post" });
    txt(name, { class: "place__name", x, y: y - 42 });
  }

  // vehicle, its front at the position; kind "bus" or "car"; at(km) moves it there
  function vehicle(scale, kind, y, parent) {
    const g = el("g", { class: "vehicle vehicle--" + kind }, parent);
    if (kind === "bus") {
      el("rect", { x: -64, y: -34, width: 64, height: 28, rx: 5, class: "vehicle__body" }, g);
      for (let k = 0; k < 4; k++) el("rect", { x: -58 + k * 14, y: -29, width: 10, height: 10, rx: 2, class: "vehicle__window" }, g);
    } else {
      el("path", { d: "M-52 -6 L-52 -18 L-38 -18 L-30 -30 L-12 -30 L-4 -18 L0 -18 L0 -6 Z", class: "vehicle__body" }, g);
      el("rect", { x: -28, y: -27, width: 14, height: 8, rx: 2, class: "vehicle__window" }, g);
    }
    el("circle", { cx: kind === "bus" ? -50 : -40, cy: -5, r: 6, class: "vehicle__wheel" }, g);
    el("circle", { cx: kind === "bus" ? -14 : -12, cy: -5, r: 6, class: "vehicle__wheel" }, g);
    const v = { g, at(km) { g.setAttribute("transform", `translate(${scale.x0 + km * scale.km} ${y})`); } };
    v.at(0);
    return v;
  }

  // clock with hour and minute hand; set(h) shows the time passed, units = { h, min }
  function clock(x, y, units) {
    el("circle", { cx: x, cy: y, r: 32, class: "clock" });
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      el("line", { x1: x + Math.sin(a) * 26, y1: y - Math.cos(a) * 26, x2: x + Math.sin(a) * 30, y2: y - Math.cos(a) * 30, class: "clock__tick" });
    }
    const hourHand = el("line", { x1: x, y1: y, x2: x, y2: y - 16, class: "clock__hour" });
    const minuteHand = el("line", { x1: x, y1: y, x2: x, y2: y - 24, class: "clock__minute" });
    el("circle", { cx: x, cy: y, r: 3, class: "clock__pin" });
    const label = txt("0 " + units.h, { class: "clock__text", x, y: y + 56 });
    function set(h) {
      const m = h * 2 * Math.PI, hh = h * Math.PI / 6;
      minuteHand.setAttribute("x2", x + Math.sin(m) * 24); minuteHand.setAttribute("y2", y - Math.cos(m) * 24);
      hourHand.setAttribute("x2", x + Math.sin(hh) * 16); hourHand.setAttribute("y2", y - Math.cos(hh) * 16);
      const total = Math.round(h * 60), full = Math.floor(total / 60), rest = total % 60;
      label.textContent = rest === 0 ? full + " " + units.h : (full ? full + " " + units.h + " " : "") + rest + " " + units.min;
    }
    return { set };
  }

  // n hour pieces of kmEach from km `from`: coloured strips below the road, time above, distance below
  function hourPieces(scale, y, n, kmEach, from, first, hourText, kmText, parent) {
    const g = el("g", {}, parent);
    for (let k = 0; k < n; k++) {
      const x1 = scale.x0 + (from + k * kmEach) * scale.km, x2 = x1 + kmEach * scale.km;
      el("rect", { x: x1, y: y + 30, width: x2 - x1, height: 14, class: "hour-piece hour-piece--" + ((k + first) % 2 ? "b" : "a") }, g);
      txt(hourText, { class: "hour-piece__time", x: (x1 + x2) / 2, y: y - 50 }, g);
      txt(kmText, { class: "hour-piece__km", x: (x1 + x2) / 2, y: y + 66 }, g);
    }
    return g;
  }

  // curly brace below the road from km1 to km2
  function brace(scale, km1, km2, y, text) {
    const x1 = scale.x0 + km1 * scale.km, x2 = scale.x0 + km2 * scale.km, mid = (x1 + x2) / 2;
    el("path", { d: `M${x1} ${y} q0 10 10 10 L${mid - 8} ${y + 10} q8 0 8 10 q0 -10 8 -10 L${x2 - 10} ${y + 10} q10 0 10 -10`, class: "brace" });
    txt(text, { class: "hour-piece__km", x: mid, y: y + 42 });
  }

  // --- density ---

  // block of nx · ny · nz small cubes (oblique view), front bottom left at (x0, y0), edge length size;
  // material: "sugar", "wood", "iron"; returns the cubes in drawing order (back → front, bottom → top)
  function cubes(x0, y0, size, nx, ny, nz, material, parent) {
    const g = el("g", { class: "cubes cubes--" + material }, parent);
    const dx = size * 0.5, dy = size * 0.4, list = [];
    for (let k = nz - 1; k >= 0; k--) {
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const x = x0 + i * size + k * dx, y = y0 - (j + 1) * size - k * dy;
          const cube = el("g", {}, g);
          el("polygon", { points: `${x},${y} ${x + dx},${y - dy} ${x + size + dx},${y - dy} ${x + size},${y}`, class: "cube__top" }, cube);
          el("polygon", { points: `${x + size},${y} ${x + size + dx},${y - dy} ${x + size + dx},${y + size - dy} ${x + size},${y + size}`, class: "cube__side" }, cube);
          el("rect", { x, y, width: size, height: size, class: "cube__front" }, cube);
          list.push(cube);
        }
      }
    }
    return { g, list };
  }

  // beam balance: centre cx, foot at baseY; tilt(deg) tilts it (positive = right side down).
  // The pans sit on short rods above the beam ends and stay level.
  // left/right are groups on the pans: origin = front left corner of the pan top,
  // fitting cubes(…, 0, 0, …) with edge length depth / 2 and 2 cubes deep
  function balance(cx, baseY, arm, depth = 40) {
    const pivotY = baseY - 110, rod = 28, half = 62, dx = depth, dy = depth * 0.8;
    el("rect", { x: cx - 55, y: baseY - 10, width: 110, height: 10, rx: 3, class: "balance__foot" });
    el("rect", { x: cx - 5, y: pivotY, width: 10, height: 110, class: "balance__post" });
    const beam = el("line", { class: "balance__beam" });
    const pans = [-1, 1].map(side => {
      const stick = el("line", { class: "balance__rod" });
      const pan = el("g", {});
      el("polygon", { points: `${-half},0 ${-half + dx},${-dy} ${half + dx},${-dy} ${half},0`, class: "balance__plate-top" }, pan);
      el("rect", { x: -half, y: 0, width: 2 * half, height: 8, class: "balance__plate" }, pan);
      const load = el("g", { transform: `translate(${-half / 2 - 4} 0)` }, pan);
      return { side, stick, pan, load };
    });
    el("circle", { cx, cy: pivotY, r: 7, class: "balance__pivot" });
    function tilt(deg) {
      const a = deg * Math.PI / 180, ex = Math.cos(a) * arm, ey = Math.sin(a) * arm;
      beam.setAttribute("x1", cx - ex); beam.setAttribute("y1", pivotY - ey);
      beam.setAttribute("x2", cx + ex); beam.setAttribute("y2", pivotY + ey);
      for (const p of pans) {
        const px = cx + p.side * ex, py = pivotY + p.side * ey;
        p.stick.setAttribute("x1", px); p.stick.setAttribute("y1", py);
        p.stick.setAttribute("x2", px); p.stick.setAttribute("y2", py - rod);
        p.pan.setAttribute("transform", `translate(${px - dx / 2} ${py - rod - 8})`);
      }
    }
    tilt(0);
    return { tilt, left: pans[0].load, right: pans[1].load };
  }

  // water tank: top left (x, y), water level waterY
  function tank(x, y, width, height, waterY) {
    el("rect", { x, y: waterY, width, height: y + height - waterY, class: "water" });
    el("line", { x1: x, y1: waterY, x2: x + width, y2: waterY, class: "surface" });
    el("path", { d: `M${x} ${y} L${x} ${y + height} L${x + width} ${y + height} L${x + width} ${y}`, class: "tank" });
  }

  // --- temperature ---

  // thermometer: tube at x from top to bottom (bulb there), range minC…maxC;
  // marks: [{ c, text }] ticks with a label on the right; set(c) sets the column
  function thermometer(x, top, bottom, minC, maxC, marks, parent) {
    const g = el("g", {}, parent);
    const y = c => bottom - 20 - (c - minC) / (maxC - minC) * (bottom - 20 - top - 10);
    el("rect", { x: x - 10, y: top, width: 20, height: bottom - top, rx: 10, class: "thermo__tube" }, g);
    const column = el("rect", { x: x - 5, width: 10, class: "thermo__liquid" }, g);
    el("circle", { cx: x, cy: bottom + 6, r: 18, class: "thermo__bulb" }, g);
    for (const mark of marks) {
      el("line", { x1: x + 12, y1: y(mark.c), x2: x + 26, y2: y(mark.c), class: "thermo__tick" }, g);
      txt(mark.text, { class: "note text-start", x: x + 34, y: y(mark.c) + 5 }, g);
    }
    function set(c) { const top = y(c); column.setAttribute("y", top); column.setAttribute("height", bottom + 6 - top); }
    set(minC);
    return { set, y };
  }

  // colour of a particle: cold (0) → warm (1); the class .particle mixes the colour from --heat
  function setParticleHeat(node, heat) {
    node.style.setProperty("--heat", heat);
  }

  // particles in a box = { x, y, w, h }; kind:
  //   "solid"  fixed places in a grid (cols · rows), trembling on the spot; spacing = distance
  //   "liquid" close together at the bottom (up to fill · height), sliding past each other
  //   "gas"    flying freely through the whole box
  // step(dt, speed) moves them (speed in px/s), setHeat(heat) colours them, setSpacing(s) for "solid";
  // random: source of chance (start places, directions)
  function particles(box, kind, options, parent, random = Math.random) {
    const { n = 12, cols = 4, rows = 3, spacing = 24, fill = 0.5, r = 9 } = options;
    const g = el("g", {}, parent), list = [];
    let gap = spacing, time = 0;
    const count = kind === "solid" ? cols * rows : n;
    for (let k = 0; k < count; k++) {
      const p = { node: el("circle", { r, class: "particle" }, g), phase: random() * 6.3, phase2: random() * 6.3,
        col: k % cols, row: Math.floor(k / cols) };
      const angle = random() * Math.PI * 2;
      p.vx = Math.cos(angle); p.vy = Math.sin(angle);
      const minY = kind === "liquid" ? box.y + box.h * (1 - fill) : box.y;
      p.x = box.x + r + random() * (box.w - 2 * r);
      p.y = minY + r + random() * (box.y + box.h - minY - 2 * r);
      list.push(p);
    }
    function home(p) {
      const width = (cols - 1) * gap, height = (rows - 1) * gap;
      return { x: box.x + box.w / 2 - width / 2 + p.col * gap, y: box.y + box.h - r - 4 - height + p.row * gap };
    }
    function step(dt, speed) {
      time += dt;
      for (const p of list) {
        if (kind === "solid") {
          const h = home(p), a = Math.min(6, speed * 0.03);
          p.x = h.x + Math.sin(time * 9 + p.phase) * a;
          p.y = h.y + Math.sin(time * 11 + p.phase2) * a;
        } else {
          const minY = kind === "liquid" ? box.y + box.h * (1 - fill) : box.y;
          if (kind === "liquid") {            // change the direction a little at random
            const turn = (random() - 0.5) * 4 * dt, c = Math.cos(turn), s = Math.sin(turn);
            [p.vx, p.vy] = [p.vx * c - p.vy * s, p.vx * s + p.vy * c];
          }
          p.x += p.vx * speed * dt; p.y += p.vy * speed * dt;
          if (p.x < box.x + r) { p.x = box.x + r; p.vx = Math.abs(p.vx); }
          if (p.x > box.x + box.w - r) { p.x = box.x + box.w - r; p.vx = -Math.abs(p.vx); }
          if (p.y < minY + r) { p.y = minY + r; p.vy = Math.abs(p.vy); }
          if (p.y > box.y + box.h - r) { p.y = box.y + box.h - r; p.vy = -Math.abs(p.vy); }
        }
        p.node.setAttribute("cx", p.x); p.node.setAttribute("cy", p.y);
      }
    }
    function setHeat(heat) { for (const p of list) setParticleHeat(p.node, heat); }
    function setSpacing(value) { gap = value; }
    function bounds() {   // outline of the particles ("solid")
      const width = (cols - 1) * gap + 2 * r, height = (rows - 1) * gap + 2 * r;
      return { x: box.x + box.w / 2 - width / 2, y: box.y + box.h - 4 - height, w: width, h: height };
    }
    step(0, 0);
    setHeat(0.3);
    return { g, step, setHeat, setSpacing, bounds };
  }

  // box (vessel) for particles
  function vessel(box, parent) {
    return el("rect", { x: box.x - 4, y: box.y - 4, width: box.w + 8, height: box.h + 8, rx: 8, class: "vessel" }, parent);
  }

  // --- electricity (circuit symbols, built in horizontally) ---

  function wire(points, parent) {
    return el("polyline", { points: points.map(p => p.x + "," + p.y).join(" "), class: "wire" }, parent);
  }

  // lamp as a circuit symbol (circle with cross) with glow; set(0…1), broken() shows it broken
  function lampSymbol(x, y, parent) {
    const g = el("g", {}, parent);
    const glow = el("circle", { cx: x, cy: y, r: 34, class: "lamp-glow", opacity: 0 }, g);
    const body = el("circle", { cx: x, cy: y, r: 18, class: "lamp-symbol" }, g);
    const d = 18 / Math.SQRT2;
    el("line", { x1: x - d, y1: y - d, x2: x + d, y2: y + d, class: "lamp-symbol__cross" }, g);
    el("line", { x1: x - d, y1: y + d, x2: x + d, y2: y - d, class: "lamp-symbol__cross" }, g);
    return {
      set(level) { glow.setAttribute("opacity", level); body.classList.toggle("is-on", level > 0.5); },
      broken() {
        el("path", { d: `M${x - 8} ${y - 26} L${x + 2} ${y - 4} L${x - 4} ${y + 2} L${x + 8} ${y + 26}`, class: "lamp-crack" }, g);
      }
    };
  }

  // battery as a circuit symbol: long thin line (plus) left, short thick one right; terminals at x − 6 and x + 6
  function batterySymbol(x, y, parent) {
    const g = el("g", {}, parent);
    el("line", { x1: x - 6, y1: y - 22, x2: x - 6, y2: y + 22, class: "battery__plus" }, g);
    el("line", { x1: x + 6, y1: y - 12, x2: x + 6, y2: y + 12, class: "battery__minus" }, g);
    txt("+", { class: "note small", x: x - 16, y: y - 18 }, g);
    return { left: x - 6, right: x + 6 };
  }

  // switch between x1 and x2; set(open): 0 closed, 1 open (lever at an angle)
  function switchSymbol(x1, x2, y, parent) {
    const g = el("g", {}, parent);
    const lever = el("line", { x1, y1: y, x2, y2: y, class: "switch__lever" }, g);
    el("circle", { cx: x1, cy: y, r: 4, class: "switch__pin" }, g);
    el("circle", { cx: x2, cy: y, r: 4, class: "switch__pin" }, g);
    const length = x2 - x1;
    function set(open) {
      const a = -open * 35 * Math.PI / 180;
      lever.setAttribute("x2", x1 + Math.cos(a) * length);
      lever.setAttribute("y2", y + Math.sin(a) * length);
    }
    set(0);
    return { set };
  }

  // current as small dots moving along a polyline; closed: a loop
  function currentFlow(points, closed, n, parent) {
    const path = closed ? [...points, points[0]] : points, lengths = [0];
    for (let k = 1; k < path.length; k++) lengths.push(lengths[k - 1] + Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y));
    const total = lengths[lengths.length - 1], g = el("g", {}, parent);
    const dots = Array.from({ length: n }, (_, k) => ({ s: k * total / n, node: el("circle", { r: 4, class: "current" }, g) }));
    function at(s) {
      let k = 1;
      while (k < lengths.length - 1 && lengths[k] < s) k++;
      const t = (s - lengths[k - 1]) / (lengths[k] - lengths[k - 1] || 1);
      return { x: path[k - 1].x + (path[k].x - path[k - 1].x) * t, y: path[k - 1].y + (path[k].y - path[k - 1].y) * t };
    }
    function step(dt, speed) {
      for (const dot of dots) {
        dot.s = (dot.s + speed * dt) % total;
        const p = at(dot.s);
        dot.node.setAttribute("cx", p.x); dot.node.setAttribute("cy", p.y);
      }
    }
    step(0, 0);
    return { g, step };
  }

  return { rows, setRows, calc, collect, loop,
    lamp, wall, ball, ray, rays, shadowSpan, shade, shadowCone, mirror, rough, fromNormal, beam, arrow, torch, normal, angleArc,
    belowNormal, refracted, water, normalLine, eye, sun, lens, axis, lensRay, beamPath, objectArrow, hotSpot,
    street, place, vehicle, clock, hourPieces, brace, cubes, balance, tank,
    thermometer, setParticleHeat, particles, vessel,
    wire, lampSymbol, batterySymbol, switchSymbol, currentFlow };
}
