// Werkzeugkasten für Physik-Erklärungen (Licht): Lampe, Wand, Körper, Lichtstrahlen, Schatten, Spiegel, Brechung.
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

  // Lichtstrahl, der sich von der Lampe aus zeichnet (ms = 0: sofort da); parent: z. B. eine Gruppe, die neu gezeichnet wird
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

  // Fächer aus Strahlen zwischen zwei Winkeln
  function rays(from, fromDeg, toDeg, step, wallX, bodies, ms, parent) {
    const lines = [];
    for (let deg = fromDeg; deg <= toDeg + 0.001; deg += step) lines.push(ray(from, deg, wallX, bodies, ms, parent));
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

  // --- Spiegel ---

  // waagerechter Spiegel von x1 bis x2 auf Höhe y, mit Schraffur darunter
  function mirror(x1, x2, y, text) {
    el("rect", { x: x1, y, width: x2 - x1, height: 14, rx: 3, class: "mirror" });
    el("line", { x1: x1 + 6, y1: y + 3, x2: x2 - 6, y2: y + 3, class: "mirror__shine" });
    for (let x = x1 + 10; x <= x2 - 4; x += 20) el("line", { x1: x, y1: y + 14, x2: x - 12, y2: y + 28, class: "mirror__hatch" });
    label(text, x2 + 34, y + 12);
  }

  // raue Fläche (z. B. Papier) als Zickzack
  function rough(x1, x2, y, text) {
    let d = `M${x1} ${y}`;
    for (let x = x1 + 20, k = 0; x <= x2; x += 20, k++) d += ` L${x} ${y - (k % 2 ? 4 : 12)}`;
    el("path", { d: d + ` L${x2} ${y + 12} L${x1} ${y + 12} Z`, class: "rough" });
    label(text, (x1 + x2) / 2, y + 34);
  }

  // Punkt im Abstand len vom Auftreffpunkt p, Winkel deg zum Lot; side -1 links (ankommend), +1 rechts (weggehend)
  function fromNormal(p, deg, side, len) {
    const a = deg * Math.PI / 180;
    return { x: p.x + side * Math.sin(a) * len, y: p.y - Math.cos(a) * len };
  }

  // gerader Lichtstrahl von from nach to, zeichnet sich in ms auf; Rückgabe wartet auf das Ende
  function beam(from, to, ms, parent) {
    const line = el("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, class: "ray" }, parent);
    if (!ms) return Promise.resolve(line);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    return tween(ms, t => { line.style.strokeDashoffset = length * (1 - t); }).then(() => line);
  }

  // Pfeilspitze in der Mitte eines Strahls (zeigt die Richtung des Lichts)
  function arrow(from, to, parent) {
    const a = Math.atan2(to.y - from.y, to.x - from.x), mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
    const points = [[10, 0], [-6, -6], [-6, 6]]
      .map(([u, v]) => (mx + u * Math.cos(a) - v * Math.sin(a)) + "," + (my + u * Math.sin(a) + v * Math.cos(a))).join(" ");
    return el("polygon", { points, class: "ray-arrow" }, parent);
  }

  // Taschenlampe, die von pos aus auf target zeigt
  function torch(pos, target, parent) {
    const deg = Math.atan2(target.y - pos.y, target.x - pos.x) * 180 / Math.PI;
    const g = el("g", { transform: `translate(${pos.x} ${pos.y}) rotate(${deg})` }, parent);
    el("rect", { x: -34, y: -9, width: 30, height: 18, rx: 4, class: "torch" }, g);
    el("rect", { x: -6, y: -12, width: 10, height: 24, rx: 3, class: "torch__head" }, g);
    return g;
  }

  // gestricheltes Lot über dem Punkt p
  function normal(p, height, text, parent) {
    const line = el("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y - height, class: "normal" }, parent);
    if (text) txt(text, { class: "note small", x: p.x, y: p.y - height - 8 }, parent);
    return line;
  }

  // Winkelbogen zwischen Lot und Strahl; kind "in" (gelb, ankommend) oder "out" (blau, weggehend / gebrochen);
  // below: Bogen unterhalb von p (Strahl im Wasser)
  function angleArc(p, deg, side, r, kind, parent, below) {
    const end = below ? belowNormal(p, deg, side, r) : fromNormal(p, deg, side, r);
    const sweep = (side > 0) !== !!below ? 1 : 0;
    return el("path", { d: `M${p.x} ${p.y} L${p.x} ${p.y + (below ? r : -r)} A${r} ${r} 0 0 ${sweep} ${end.x} ${end.y} Z`, class: "angle angle--" + kind }, parent);
  }

  // --- Brechung ---

  // wie fromNormal, aber unterhalb von p (im Wasser)
  function belowNormal(p, deg, side, len) {
    const a = deg * Math.PI / 180;
    return { x: p.x + side * Math.sin(a) * len, y: p.y + Math.cos(a) * len };
  }

  // Winkel zum Lot nach der Brechung (Luft → Stoff mit Brechzahl n; n < 1 für Stoff → Luft)
  function refracted(deg, n) {
    return Math.asin(Math.min(1, Math.sin(deg * Math.PI / 180) / n)) * 180 / Math.PI;
  }

  // Luft oben, Wasser unten, Grenze auf Höhe y
  function water(y, width, height, airText, waterText) {
    el("rect", { x: 0, y: 0, width, height: y, class: "air" });
    el("rect", { x: 0, y, width, height: height - y, class: "water" });
    el("line", { x1: 0, y1: y, x2: width, y2: y, class: "surface" });
    if (airText) txt(airText, { class: "note small", x: 40, y: y - 12 });
    if (waterText) txt(waterText, { class: "note small water-label", x: 46, y: y + 24 });
  }

  // gestricheltes Lot durch p, von top bis bottom
  function normalLine(p, top, bottom, text, parent) {
    el("line", { x1: p.x, y1: top, x2: p.x, y2: bottom, class: "normal" }, parent);
    if (text) txt(text, { class: "note small", x: p.x + 20, y: top + 12 }, parent);
  }

  // Auge bei pos, schaut in Richtung target
  function eye(pos, target, parent) {
    const deg = Math.atan2(target.y - pos.y, target.x - pos.x) * 180 / Math.PI + 180;
    const g = el("g", { transform: `translate(${pos.x} ${pos.y}) rotate(${deg})` }, parent);
    el("path", { d: "M-22 0 Q0 -16 22 0 Q0 16 -22 0 Z", class: "eye" }, g);
    el("circle", { r: 6, class: "eye__pupil" }, g);
    return g;
  }

  return { lamp, wall, ball, ray, rays, shadowSpan, shade, shadowCone, mirror, rough, fromNormal, beam, arrow, torch, normal, angleArc,
    belowNormal, refracted, water, normalLine, eye };
}
