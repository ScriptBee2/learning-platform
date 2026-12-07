// Werkzeugkasten für Physik-Erklärungen (Licht): Lampe, Wand, Körper, Lichtstrahlen, Schatten.
// Beschriftungen kommen fertig übersetzt von der Erklärung (D.t), hier steht kein Text.

const LAMP_R = 22;

export function physikWerkzeug({ el, txt, tween }) {
  function label(text, x, y, cls) {
    if (text) txt(text, { class: "note small " + (cls || ""), x, y });
  }

  function lamp(x, y, text) {
    const g = el("g", { class: "lamp" });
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

  // Körper als Kreis; group erlaubt das Verschieben (moveTo)
  function ball(x, y, r, text) {
    const g = el("g", { class: "body" });
    const circle = el("circle", { cx: x, cy: y, r }, g);
    const name = text ? txt(text, { class: "note small", x, y: y + r + 20 }, g) : null;
    const b = { x, y, r, g };
    b.moveTo = nx => { b.x = nx; circle.setAttribute("cx", nx); if (name) name.setAttribute("x", nx); };
    return b;
  }

  // Länge eines Strahls von from in Richtung deg: bis zur Wand oder bis zum ersten getroffenen Körper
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

  // Lichtstrahl, der sich von der Lampe aus zeichnet (ms = 0: sofort da)
  function ray(from, deg, wallX, bodies, ms) {
    const { dx, dy, length } = rayLength(from, deg, wallX, bodies);
    const start = LAMP_R + 2, run = Math.max(0, length - start);
    const line = el("line", { x1: from.x + dx * start, y1: from.y + dy * start, x2: from.x + dx * length, y2: from.y + dy * length, class: "ray" });
    if (ms) {
      line.style.strokeDasharray = run;
      line.style.strokeDashoffset = run;
      tween(ms, t => { line.style.strokeDashoffset = run * (1 - t); });
    }
    return line;
  }

  // Fächer aus Strahlen zwischen zwei Winkeln
  function rays(from, fromDeg, toDeg, step, wallX, bodies, ms) {
    const lines = [];
    for (let deg = fromDeg; deg <= toDeg + 0.001; deg += step) lines.push(ray(from, deg, wallX, bodies, ms));
    return lines;
  }

  // Bereich auf der Wand, in dem der Körper das Licht der Lampe abhält: [oben, unten]
  function shadowSpan(from, b, wallX) {
    const base = Math.atan2(b.y - from.y, b.x - from.x), off = Math.asin(b.r / Math.hypot(b.x - from.x, b.y - from.y));
    const yAt = angle => from.y + Math.tan(angle) * (wallX - from.x);
    return [yAt(base - off), yAt(base + off)];
  }

  // kind: "core" (ganz dunkel), "half" (halb hell); parent: z. B. eine Gruppe, die neu gezeichnet wird
  function shade(wallX, span, kind, parent) {
    return el("rect", { x: wallX, y: span[0], width: 22, height: span[1] - span[0], class: "shadow shadow--" + kind }, parent);
  }

  // dunkler Keil hinter dem Körper bis zur Wand
  function shadowCone(b, span, wallX, parent) {
    return el("polygon", { points: `${b.x},${b.y - b.r} ${wallX},${span[0]} ${wallX},${span[1]} ${b.x},${b.y + b.r}`, class: "shadow-cone" }, parent);
  }

  return { lamp, wall, ball, ray, rays, shadowSpan, shade, shadowCone };
}
