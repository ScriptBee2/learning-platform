// Werkzeugkasten für Physik-Erklärungen (Licht): Lampe, Wand, Körper, Lichtstrahlen, Schatten, Spiegel, Brechung, Linse;
// Bewegung: Straße, Fahrzeuge, Uhr, Stunden-Stücke; Dichte: Würfel, Waage, Wasserbecken.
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

  // --- Linse ---

  // Sonne als Lichtquelle (Kreis mit kurzen Strahlen)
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

  // Sammellinse (seitlich): Mitte bei x, Achse y, halbe Höhe half, Dicke in der Mitte thick
  function lens(x, y, half, thick, text, parent) {
    const g = el("g", {}, parent);
    el("path", { d: `M${x} ${y - half} Q${x + thick} ${y} ${x} ${y + half} Q${x - thick} ${y} ${x} ${y - half} Z`, class: "lens" }, g);
    if (text) txt(text, { class: "note small", x, y: y - half - 12 }, g);
    return g;
  }

  // optische Achse (gestrichelt)
  function axis(y, x1, x2, parent) {
    return el("line", { x1, y1: y, x2, y2: y, class: "optic-axis" }, parent);
  }

  // Weg eines Strahls, der parallel zur Achse in Höhe y0 auf die Linse trifft und durch den Brennpunkt geht.
  // Er knickt zweimal: an der Vorderseite ein bisschen, an der Rückseite noch einmal.
  function lensRay(x0, y0, lensX, axisY, focal, thick, half, xEnd) {
    const h = y0 - axisY, focus = { x: lensX + focal, y: axisY };
    const edge = thick / 2 * (1 - (h / half) ** 2);         // halbe Linsendicke in dieser Höhe (ungefähr)
    const front = { x: lensX - edge, y: y0 };
    const outSlope = -h / focal;                            // Richtung nach der Linse: zum Brennpunkt
    const back = { x: lensX + edge, y: y0 + outSlope * edge };   // innen: halber Knick (halbe Steigung über 2 · edge)
    const slope = (focus.y - back.y) / (focus.x - back.x);
    const end = { x: xEnd, y: back.y + slope * (xEnd - back.x) };
    return [{ x: x0, y: y0 }, front, back, end];
  }

  // Linienzug, der sich in ms aufzeichnet
  function beamPath(points, ms, parent) {
    const line = el("polyline", { points: points.map(p => p.x + "," + p.y).join(" "), class: "ray" }, parent);
    if (!ms) return Promise.resolve(line);
    let length = 0;
    for (let k = 1; k < points.length; k++) length += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    return tween(ms, t => { line.style.strokeDashoffset = length * (1 - t); }).then(() => line);
  }

  // Gegenstand als Pfeil von der Achse nach oben (kind "real" oder "seen" für das vergrößerte Bild)
  function objectArrow(x, axisY, height, kind, parent) {
    const g = el("g", { class: "object object--" + kind }, parent);
    el("line", { x1: x, y1: axisY, x2: x, y2: axisY - height + 10, class: "object__stem" }, g);
    el("polygon", { points: `${x},${axisY - height} ${x - 8},${axisY - height + 14} ${x + 8},${axisY - height + 14}`, class: "object__head" }, g);
    return g;
  }

  // leuchtender, heißer Punkt (pulsiert)
  function hotSpot(x, y, ms) {
    const glow = el("circle", { cx: x, cy: y, r: 0, class: "hot-spot" });
    el("circle", { cx: x, cy: y, r: 4, class: "hot-spot__core" });
    return tween(ms, t => glow.setAttribute("r", 6 + 10 * Math.abs(Math.sin(t * Math.PI * 3))));
  }

  // --- Bewegung ---
  // Strecken in km; scale = { x0, km } rechnet km in x um (x0 + km · px pro km)

  function street(scale, y, toKm) {
    const x = km => scale.x0 + km * scale.km;
    el("rect", { x: scale.x0 - 10, y, width: toKm * scale.km + 20, height: 22, rx: 4, class: "street" });
    el("line", { x1: x(0), y1: y + 11, x2: x(toKm), y2: y + 11, class: "street__line" });
  }

  // Ortsschild: Pfosten und Name über der Straße
  function place(scale, km, y, name) {
    const x = scale.x0 + km * scale.km;
    el("line", { x1: x, y1: y - 34, x2: x, y2: y, class: "place__post" });
    txt(name, { class: "place__name", x, y: y - 42 });
  }

  // Fahrzeug, vorne an der Position; kind "bus" oder "car"; at(km) fährt dorthin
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

  // Uhr mit Stunden- und Minutenzeiger; set(h) zeigt die vergangene Zeit, units = { h, min }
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

  // n Stunden-Stücke à kmEach ab km from: farbige Streifen unter der Straße, oben Zeit, unten Strecke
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

  // geschweifte Klammer unter der Straße von km1 bis km2
  function brace(scale, km1, km2, y, text) {
    const x1 = scale.x0 + km1 * scale.km, x2 = scale.x0 + km2 * scale.km, mid = (x1 + x2) / 2;
    el("path", { d: `M${x1} ${y} q0 10 10 10 L${mid - 8} ${y + 10} q8 0 8 10 q0 -10 8 -10 L${x2 - 10} ${y + 10} q10 0 10 -10`, class: "brace" });
    txt(text, { class: "hour-piece__km", x: mid, y: y + 42 });
  }

  // --- Dichte ---

  // Quader aus nx · ny · nz kleinen Würfeln (Schrägbild), unten links vorne bei (x0, y0), Kantenlänge size;
  // material: "sugar", "wood", "iron"; gibt die Würfel in Zeichenreihenfolge zurück (hinten → vorne, unten → oben)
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

  // Tafelwaage: Mitte cx, Fuß bei baseY; tilt(deg) kippt (positiv = rechts unten).
  // Die Schalen sitzen auf kurzen Stangen über den Balkenenden und bleiben waagerecht.
  // left/right sind Gruppen auf den Schalen: Ursprung = vordere linke Ecke der Schalenoberseite,
  // passend für cubes(…, 0, 0, …) mit Kantenlänge depth / 2 und 2 Würfeln Tiefe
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

  // Wasserbecken: links oben (x, y), Wasserstand waterY
  function tank(x, y, width, height, waterY) {
    el("rect", { x, y: waterY, width, height: y + height - waterY, class: "water" });
    el("line", { x1: x, y1: waterY, x2: x + width, y2: waterY, class: "surface" });
    el("path", { d: `M${x} ${y} L${x} ${y + height} L${x + width} ${y + height} L${x + width} ${y}`, class: "tank" });
  }

  return { lamp, wall, ball, ray, rays, shadowSpan, shade, shadowCone, mirror, rough, fromNormal, beam, arrow, torch, normal, angleArc,
    belowNormal, refracted, water, normalLine, eye, sun, lens, axis, lensRay, beamPath, objectArrow, hotSpot,
    street, place, vehicle, clock, hourPieces, brace, cubes, balance, tank };
}
