// Forscher-Labor: die Versuche als Zeichnungen mit Animation. Texte (auch Beschriftungen im Bild) stehen in der
// Spieldatei unter versuche[].labels; hier nur Zeichnen und Bewegen. Bühne 600 × 300.
// Jeder Versuch: setup() zeichnet den Aufbau, run() spielt den Versuch ab (Promise). Zustand liegt an `this`.

export const VERSUCH_IDS = ["schatten", "eisen", "baumstamm", "reihe", "flasche", "brechung", "spiegel", "tinte", "verzweigt", "autos"];

const NS = "http://www.w3.org/2000/svg";

// Palette der Zeichnungen: Farben, die in mehreren Versuchen vorkommen (Abstufungen wie in der Seitenpalette).
// Einzeltöne (Holz, Rinde, Haut, Wasser …) stehen direkt beim gezeichneten Teil.
const F = {
  weiss: "#fff",
  schiefer50: "#f8fafc", grau200: "#e5e7eb", schiefer300: "#cbd5e1", schiefer400: "#94a3b8", schiefer500: "#64748b",
  schiefer600: "#475569", schiefer700: "#334155", schiefer800: "#1e293b", grau800: "#1f2937", schiefer900: "#0f172a", eisenKante: "#3f4852",
  rot500: "#ef4444", rot600: "#dc2626", rot900: "#7f1d1d",
  blau100: "#dbeafe", blau300: "#93c5fd", blau500: "#3b82f6", blau700: "#1d4ed8",
  gelb100: "#fef9c3", gelb300: "#fde047",
  bernstein500: "#f59e0b", bernstein600: "#d97706", bernstein700: "#b45309", bernstein800: "#92400e", bernstein900: "#78350f",
  orange900: "#7c2d12", rindeKante: "#4a2c12"
};

export function createLab(svg, timers) {
  const lBoard = svg;
  let lToken = 0, L = {}, current = null;
  function el(tag, attrs, parent) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; }
  function txt(text, attrs, parent) { const n = el("text", attrs, parent); n.textContent = text; return n; }
  const easeIO = p => 0.5 - Math.cos(Math.PI * p) / 2;
  // Animation über die Spiel-Timer: timers.clear() oder ein neuer Versuch (lToken) stoppt sie
  function tw(ms, step, ease = easeIO) {
    const my = lToken;
    return new Promise(res => {
      const t0 = performance.now();
      (function f(now) { if (my !== lToken) return; const p = Math.min(1, (now - t0) / ms); step(ease(p)); p < 1 ? timers.frame(f) : res(); })(t0);
    });
  }

  const lin = p => p;
  const W = (a, parent = lBoard) => el("g", a || {}, parent);

  /* ---------- Bausteine ---------- */
  function stageDefs() {
    const d = el("defs", {}, lBoard);
    const grad = (tag, id, stops, a = {}) => { const g = el(tag, { id: "lab-" + id, ...a }, d); stops.forEach(([o, c, op = 1]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": op }, g)); };
    const down = { x1: 0, y1: 0, x2: 0, y2: 1 }, across = { x1: 0, y1: 0, x2: 1, y2: 0 };
    grad("linearGradient", "gWall", [[0, "#f8f3ea"], [1, "#ede4d4"]], down);
    grad("linearGradient", "gWood", [[0, "#dcb88a"], [1, "#c09163"]], down);
    grad("linearGradient", "gWoodFront", [[0, "#a8774a"], [1, "#86592f"]], down);
    grad("linearGradient", "gWater", [[0, "#d4ebfb"], [1, "#86bbea"]], down);
    grad("linearGradient", "gMetal", [[0, "#f1f5f9"], [0.45, "#a3b1c2"], [1, "#5f6e80"]], down);
    grad("linearGradient", "gIron", [[0, "#a3adb8"], [1, "#59636f"]], down);
    grad("linearGradient", "gBark", [[0, "#9a6634"], [0.35, "#b27a42"], [1, "#6a4020"]], down);
    grad("radialGradient", "gEnd", [[0, "#f5dcb0"], [1, "#d6a467"]]);
    grad("radialGradient", "gGlow", [[0, F.gelb100, 1], [0.35, F.gelb300, 0.6], [1, F.gelb300, 0]]);
    grad("linearGradient", "gBeam", [[0, "#fde68a", 0.7], [1, "#fde68a", 0.15]], across);
    grad("linearGradient", "gGlass", [[0, "#ffffff", 0.7], [0.5, "#e0f2fe", 0.35], [1, "#ffffff", 0.55]], across);
    grad("linearGradient", "gFreezer", [[0, "#eef5fa"], [1, "#cddfec"]], down);
    grad("linearGradient", "gBattery", [[0, F.schiefer600], [0.4, F.schiefer800], [1, F.schiefer900]], down);
    grad("linearGradient", "gCopper", [[0, "#fcd34d"], [0.5, F.bernstein600], [1, F.bernstein800]], down);
    grad("linearGradient", "gSkin", [[0, "#f8d3b5"], [1, "#e9ab84"]], across);
    const tiles = el("pattern", { id: "lab-pTiles", width: 44, height: 44, patternUnits: "userSpaceOnUse" }, d);
    el("rect", { width: 44, height: 44, fill: "none", stroke: "#e3d8c5", "stroke-width": 1.2 }, tiles);
    const blur = el("filter", { id: "lab-fBlur", x: "-80%", y: "-80%", width: "260%", height: "260%" }, d); el("feGaussianBlur", { stdDeviation: 5 }, blur);
    const soft = el("filter", { id: "lab-fSoft", x: "-50%", y: "-50%", width: "200%", height: "200%" }, d); el("feGaussianBlur", { stdDeviation: 2.5 }, soft);
    return d;
  }
  // Laborwand mit Fliesen + Holztisch
  function room(tableY = 262) {
    const d = stageDefs();
    el("rect", { x: 0, y: 0, width: 600, height: tableY, fill: "url(#lab-gWall)" }, lBoard);
    el("rect", { x: 0, y: 0, width: 600, height: tableY, fill: "url(#lab-pTiles)" }, lBoard);
    el("rect", { x: 0, y: tableY, width: 600, height: 300 - tableY, fill: "url(#lab-gWood)" }, lBoard);
    for (let k = 0; k < 4; k++) el("path", { d: `M0 ${tableY + 9 + k * 8} Q 150 ${tableY + 5 + k * 8} 300 ${tableY + 10 + k * 8} T 600 ${tableY + 8 + k * 8}`, fill: "none", stroke: "#9c6a3c", "stroke-opacity": 0.25, "stroke-width": 1.5 }, lBoard);
    el("rect", { x: 0, y: tableY, width: 600, height: 3, fill: "#f0d3a8" }, lBoard);
    return d;
  }
  function shadow(cx, cy, rx, parent = lBoard) { return el("ellipse", { cx, cy, rx, ry: 5, fill: "#3b2a1a", opacity: 0.16 }, parent); }
  function tag(text, x, y, color = F.schiefer700, parent = lBoard) {
    const g = W({}, parent), w = text.length * 8 + 20;
    el("rect", { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, fill: F.weiss, stroke: color, "stroke-width": 2 }, g);
    txt(text, { x, y: y + 4.5, "text-anchor": "middle", "font-size": 13.5, "font-weight": 800, fill: color }, g);
    return g;
  }
  function wave(x, y, w, amp = 2.2) { let d = `M${x} ${y}`; for (let k = 0; k < w; k += 20) d += ` q 5 ${-amp} 10 0 t 10 0`; return d; }
  // Aquarium: gibt die Ebene zwischen Wasser und Glas zurück (dort liegen Dinge "im" Wasser)
  function aquarium(x, y, w, h, waterY) {
    shadow(x + w / 2, y + h + 1, w / 2 + 8);
    const back = W(), mid = W(), front = W();
    el("rect", { x, y: waterY, width: w, height: y + h - waterY, fill: "url(#lab-gWater)" }, back);
    for (let k = 0; k < 3; k++) el("path", { d: wave(x + 30 + k * w / 3.4, waterY + 30 + k * 22, 60, 3), fill: "none", stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, back);
    const stones = ["#d8c9a8", "#bba987", "#e6dabd", "#c9b893"];
    for (let i = 0; i * 8 < w - 6; i++) el("ellipse", { cx: x + 6 + i * 8 + (i % 3), cy: y + h - 5 - (i % 2) * 3, rx: 5.5, ry: 3.6, fill: stones[i % 4], stroke: "#a3916f", "stroke-width": 0.6 }, back);
    el("rect", { x, y: waterY, width: w, height: y + h - waterY, fill: F.blau500, opacity: 0.13 }, front);
    el("path", { d: wave(x, waterY, w), fill: "none", stroke: F.blau500, "stroke-width": 2.5 }, front);
    el("line", { x1: x + 4, y1: waterY + 4, x2: x + w - 4, y2: waterY + 4, stroke: F.weiss, "stroke-opacity": 0.6, "stroke-width": 1.5 }, front);
    el("rect", { x: x - 3, y, width: w + 6, height: h + 3, rx: 5, fill: "none", stroke: "#9fb4c8", "stroke-width": 4 }, front);
    el("rect", { x: x - 6, y: y - 5, width: w + 12, height: 8, rx: 3, fill: F.schiefer600 }, front);
    el("rect", { x: x - 6, y: y + h - 2, width: w + 12, height: 9, rx: 3, fill: F.schiefer600 }, front);
    el("line", { x1: x + 10, y1: y + 14, x2: x + 10, y2: y + h - 16, stroke: F.weiss, "stroke-opacity": 0.65, "stroke-width": 4, "stroke-linecap": "round" }, front);
    el("line", { x1: x + 19, y1: y + 22, x2: x + 19, y2: y + h * 0.45, stroke: F.weiss, "stroke-opacity": 0.5, "stroke-width": 2, "stroke-linecap": "round" }, front);
    return mid;
  }
  function ripple(cx, y, parent, size = 60) {
    for (let k = 0; k < 2; k++) {
      const r = el("ellipse", { cx, cy: y, rx: 4, ry: 2, fill: "none", stroke: F.weiss, "stroke-width": 2.5 }, parent);
      timers.later(() => tw(900, t => { r.setAttribute("rx", 4 + size * t); r.setAttribute("ry", 2 + size * 0.12 * t); r.setAttribute("opacity", 1 - t); }, lin), k * 220);
    }
    for (let k = 0; k < 6; k++) {
      const drop = el("circle", { cx, cy: y, r: 2.6, fill: F.blau300, stroke: F.weiss, "stroke-width": 1 }, parent), vx = (k - 2.5) * 14;
      tw(600, t => { drop.setAttribute("cx", cx + vx * t); drop.setAttribute("cy", y - 34 * Math.sin(Math.PI * t) * (1 - Math.abs(k - 2.5) / 5)); drop.setAttribute("opacity", 1 - t * 0.7); }, lin).then(() => drop.remove());
    }
  }
  function bubbles(x, y, topY, parent, n = 6) {
    for (let k = 0; k < n; k++) {
      const b = el("circle", { cx: x, cy: y, r: 2 + (k % 3), fill: F.weiss, "fill-opacity": 0.4, stroke: F.weiss, "stroke-width": 1.2 }, parent);
      timers.later(() => tw(1100, t => { b.setAttribute("cy", y - (y - topY) * t); b.setAttribute("cx", x + Math.sin(t * 9 + k) * 5 + (k - 3) * 3); }, lin).then(() => b.remove()), k * 140);
    }
  }
  // Laserpointer (Spitze an x,y, zeigt in Richtung deg)
  function laser(x, y, deg, parent = lBoard) {
    const g = W({ transform: `translate(${x} ${y}) rotate(${deg})` }, parent);
    el("rect", { x: -78, y: -8, width: 72, height: 16, rx: 5, fill: "url(#lab-gMetal)", stroke: F.schiefer600, "stroke-width": 1.5 }, g);
    el("rect", { x: -8, y: -5.5, width: 8, height: 11, rx: 2, fill: F.grau800 }, g);
    el("rect", { x: -48, y: -11, width: 12, height: 4, rx: 2, fill: F.rot500 }, g);
    el("line", { x1: -70, y1: -3, x2: -14, y2: -3, stroke: F.weiss, "stroke-opacity": 0.7, "stroke-width": 2, "stroke-linecap": "round" }, g);
    return g;
  }
  function beam(x1, y1, parent = lBoard) {
    const glow = el("line", { x1, y1, x2: x1, y2: y1, stroke: "#f87171", "stroke-width": 10, "stroke-opacity": 0.35, "stroke-linecap": "round", filter: "url(#lab-fSoft)" }, parent);
    const core = el("line", { x1, y1, x2: x1, y2: y1, stroke: F.rot600, "stroke-width": 3.2, "stroke-linecap": "round" }, parent);
    return { to(x, y) { [glow, core].forEach(n => { n.setAttribute("x2", x); n.setAttribute("y2", y); }); } };
  }
  function dashed(x1, y1, x2, y2, parent = lBoard, color = F.schiefer500) { return el("line", { x1, y1, x2, y2, stroke: color, "stroke-width": 2, "stroke-dasharray": "6 6", "stroke-linecap": "round" }, parent); }
  function snowflake(x, y, r, parent) {
    const g = W({ transform: `translate(${x} ${y})`, stroke: F.weiss, "stroke-width": 1.8, "stroke-linecap": "round" }, parent);
    for (let k = 0; k < 3; k++) { const a = k * 60; const s = W({ transform: `rotate(${a})` }, g); el("line", { x1: -r, y1: 0, x2: r, y2: 0 }, s); for (const sx of [-1, 1]) { el("line", { x1: sx * r * 0.55, y1: 0, x2: sx * r * 0.85, y2: -r * 0.25 }, s); el("line", { x1: sx * r * 0.55, y1: 0, x2: sx * r * 0.85, y2: r * 0.25 }, s); } }
  }
  // Glühbirne in Fassung, Fuß bei (cx, baseY)
  function bulb(cx, baseY, state, parent) {
    const g = W({}, parent), on = state === "on", gy = baseY - 72;
    if (on) {
      el("circle", { cx, cy: gy, r: 78, fill: "url(#lab-gGlow)" }, g);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2; if (Math.sin(a) > 0.55) continue; el("line", { x1: cx + Math.cos(a) * 40, y1: gy + Math.sin(a) * 40, x2: cx + Math.cos(a) * 52, y2: gy + Math.sin(a) * 52, stroke: F.bernstein500, "stroke-width": 3, "stroke-linecap": "round" }, g); }
    }
    shadow(cx, baseY + 1, 30, g);
    el("rect", { x: cx - 28, y: baseY - 18, width: 56, height: 18, rx: 4, fill: F.schiefer700, stroke: F.schiefer800, "stroke-width": 1.5 }, g);
    el("rect", { x: cx - 26, y: baseY - 17, width: 52, height: 4, rx: 2, fill: F.schiefer500 }, g);
    for (const sx of [-1, 1]) { el("circle", { cx: cx + sx * 19, cy: baseY - 8, r: 4, fill: "url(#lab-gCopper)", stroke: F.bernstein900, "stroke-width": 1 }, g); el("line", { x1: cx + sx * 19 - 2.5, y1: baseY - 8, x2: cx + sx * 19 + 2.5, y2: baseY - 8, stroke: F.bernstein900, "stroke-width": 1 }, g); }
    el("rect", { x: cx - 12, y: baseY - 38, width: 24, height: 20, rx: 2, fill: "url(#lab-gMetal)", stroke: F.schiefer500, "stroke-width": 1.2 }, g);
    for (let k = 0; k < 4; k++) el("line", { x1: cx - 12, y1: baseY - 34 + k * 4.5, x2: cx + 12, y2: baseY - 36 + k * 4.5, stroke: F.schiefer500, "stroke-width": 1.2 }, g);
    const glass = `M${cx - 11} ${baseY - 38} C${cx - 12} ${gy + 24}, ${cx - 30} ${gy + 18}, ${cx - 30} ${gy} A30 30 0 1 1 ${cx + 30} ${gy} C${cx + 30} ${gy + 18}, ${cx + 12} ${gy + 24}, ${cx + 11} ${baseY - 38} Z`;
    el("path", { d: glass, fill: on ? F.gelb100 : state === "broken" ? F.grau200 : F.schiefer50, "fill-opacity": on ? 0.95 : 0.75, stroke: "#7c8ea3", "stroke-width": 2.5 }, g);
    const wire = on ? F.bernstein700 : F.schiefer600;
    el("path", { d: `M${cx - 5} ${baseY - 38} L${cx - 9} ${gy + 2} M${cx + 5} ${baseY - 38} L${cx + 9} ${gy + 2}`, stroke: wire, "stroke-width": 1.6, fill: "none" }, g);
    if (state === "broken") {
      el("path", { d: `M${cx - 9} ${gy + 2} q 2 -5 4 0 t 3 -1`, stroke: wire, "stroke-width": 2, fill: "none" }, g);
      el("path", { d: `M${cx + 9} ${gy + 2} q -2 -5 -4 0 t -2 -3`, stroke: wire, "stroke-width": 2, fill: "none" }, g);
      el("circle", { cx, cy: gy - 4, r: 9, fill: F.schiefer600, opacity: 0.25, filter: "url(#lab-fSoft)" }, g);
    } else {
      el("path", { d: `M${cx - 9} ${gy + 2} q 2.25 -6 4.5 0 t 4.5 0 t 4.5 0 t 4.5 0`, stroke: on ? "#f97316" : wire, "stroke-width": on ? 2.6 : 2, fill: "none" }, g);
    }
    el("path", { d: `M${cx - 19} ${gy - 6} A21 21 0 0 1 ${cx - 4} ${gy - 22}`, stroke: F.weiss, "stroke-width": 4, "stroke-opacity": 0.85, fill: "none", "stroke-linecap": "round" }, g);
    return g;
  }
  function cable(d, color, parent) {
    el("path", { d, fill: "none", stroke: F.grau800, "stroke-width": 6.5, "stroke-linecap": "round" }, parent);
    el("path", { d, fill: "none", stroke: color, "stroke-width": 4, "stroke-linecap": "round" }, parent);
    el("path", { d, fill: "none", stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 1.2, "stroke-linecap": "round", transform: "translate(0 -1)" }, parent);
  }
  function label(t, x, y, extra = {}) { return txt(t, { x, y, "text-anchor": "middle", "font-size": 14, fill: F.schiefer600, "font-weight": 800, ...extra }, lBoard); }

  /* ---------- Versuche ---------- */
  const EXP = {
    schatten: {
      setup() {
        const d = room();
        const g = el("radialGradient", { id: "lab-gBall", cx: 0.35, cy: 0.3, r: 0.75 }, d);
        [[0, "#fca5a5"], [0.45, F.rot500], [1, "#991b1b"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, g));
        const wall = "460,40 590,14 590,242 460,268";
        el("clipPath", { id: "lab-cWall" }, lBoard).appendChild(document.createElementNS(NS, "polygon")).setAttribute("points", wall);
        shadow(525, 262, 70);
        el("polygon", { points: wall, fill: "#fbf7ef", stroke: "#cdbb9f", "stroke-width": 2.5, "stroke-linejoin": "round" }, lBoard);
        el("polygon", { points: "460,262 590,236 590,242 460,268", fill: "#cdbb9f" }, lBoard);
        el("polygon", { points: "100,170 460,40 460,268", fill: "url(#lab-gBeam)" }, lBoard);
        el("polygon", { points: wall, fill: "#fef3c7", opacity: 0.55 }, lBoard);
        [[18, 236, 96, 26, "#2563eb", "#1e40af"], [26, 212, 84, 24, "#16a34a", "#166534"], [14, 189, 92, 23, F.bernstein500, F.bernstein700]].forEach(([x, y, w, h, c, c2]) => {
          el("rect", { x, y, width: w, height: h, rx: 3, fill: c, stroke: c2, "stroke-width": 2 }, lBoard);
          el("rect", { x: x + w - 10, y: y + 3, width: 7, height: h - 6, fill: "#fefce8", opacity: 0.9 }, lBoard);
          el("line", { x1: x + 8, y1: y + 7, x2: x + w - 20, y2: y + 7, stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, lBoard);
        });
        shadow(58, 187, 38);
        el("circle", { cx: 100, cy: 170, r: 34, fill: "url(#lab-gGlow)" }, lBoard);
        el("rect", { x: 22, y: 160, width: 58, height: 20, rx: 6, fill: "url(#lab-gBattery)", stroke: F.schiefer900, "stroke-width": 1.5 }, lBoard);
        for (let k = 0; k < 4; k++) el("line", { x1: 30 + k * 6, y1: 162, x2: 30 + k * 6, y2: 178, stroke: F.schiefer600, "stroke-width": 2 }, lBoard);
        el("rect", { x: 56, y: 156, width: 12, height: 5, rx: 2, fill: F.rot500, stroke: "#991b1b", "stroke-width": 1 }, lBoard);
        el("path", { d: "M80 158 L96 152 L96 188 L80 182 Z", fill: "url(#lab-gMetal)", stroke: F.schiefer600, "stroke-width": 1.8, "stroke-linejoin": "round" }, lBoard);
        el("ellipse", { cx: 97, cy: 170, rx: 4, ry: 18, fill: F.gelb100, stroke: F.schiefer600, "stroke-width": 1.5 }, lBoard);
        el("line", { x1: 28, y1: 164, x2: 76, y2: 164, stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, lBoard);
        tag(L.taschenlampe, 70, 284); tag(L.wand, 525, 284);
        this.live = W();
        this.draw = x => {
          this.live.innerHTML = "";
          const R = 22, s = (525 - 100) / (x - 100), m = "matrix(0.55 -0.2 0 1 0 0)";
          const sh = W({ "clip-path": "url(#lab-cWall)", opacity: 0.8 }, this.live);
          const sg = W({ transform: `translate(525 170) ${m} scale(${s})` }, sh);
          el("circle", { cx: 0, cy: 0, r: R, fill: "#3f4a5a" }, sg);
          el("rect", { x: -2.5, y: R - 2, width: 5, height: 70, fill: "#3f4a5a" }, sg);
          dashed(100, 170, 525, 170 - R * s, this.live, F.bernstein600); dashed(100, 170, 525, 170 + R * s, this.live, F.bernstein600);
          shadow(x, 262, 22, this.live);
          el("ellipse", { cx: x, cy: 258, rx: 20, ry: 5, fill: F.schiefer600 }, this.live);
          el("rect", { x: x - 2.5, y: 190, width: 5, height: 68, fill: "url(#lab-gMetal)", stroke: F.schiefer600, "stroke-width": 1 }, this.live);
          el("circle", { cx: x, cy: 170, r: R, fill: "url(#lab-gBall)", stroke: F.rot900, "stroke-width": 2 }, this.live);
          el("path", { d: `M${x - R} 170 Q${x} 180 ${x + R} 170`, fill: "none", stroke: F.weiss, "stroke-width": 3, "stroke-opacity": 0.8 }, this.live);
          el("ellipse", { cx: x - 8, cy: 161, rx: 6, ry: 4, fill: F.weiss, opacity: 0.7 }, this.live);
        };
        this.draw(340);
      },
      async run() { await tw(1900, t => this.draw(340 - 140 * t)); } },

    eisen: {
      setup() {
        room(); this.mid = aquarium(150, 84, 300, 176, 124);
        this.c = W({ transform: "translate(284 22)" }, this.mid);
        el("polygon", { points: "0,0 8,-7 32,-7 24,0", fill: "#c4ccd5", stroke: F.eisenKante, "stroke-width": 1.5, "stroke-linejoin": "round" }, this.c);
        el("polygon", { points: "24,0 32,-7 32,17 24,24", fill: "#4b5563", stroke: F.eisenKante, "stroke-width": 1.5, "stroke-linejoin": "round" }, this.c);
        el("rect", { x: 0, y: 0, width: 24, height: 24, fill: "url(#lab-gIron)", stroke: F.eisenKante, "stroke-width": 1.5 }, this.c);
        el("circle", { cx: 7, cy: 16, r: 2, fill: F.bernstein800, opacity: 0.5 }, this.c); el("circle", { cx: 16, cy: 7, r: 1.4, fill: F.bernstein800, opacity: 0.4 }, this.c);
        this.tag = W(); tag(L.eisen, 370, 22, F.schiefer700, this.tag);
        el("line", { x1: 340, y1: 22, x2: 320, y2: 26, stroke: F.schiefer700, "stroke-width": 2 }, this.tag);
      },
      async run() {
        let wet = false;
        await tw(1900, p => {
          const y = p < 0.22 ? 22 + 80 * (p / 0.22) ** 2 : 102 + 126 * (1 - (1 - (p - 0.22) / 0.78) ** 1.6);
          this.c.setAttribute("transform", `translate(284 ${y})`); this.tag.setAttribute("opacity", Math.max(0, 1 - p * 6));
          if (!wet && y + 24 > 124) { wet = true; ripple(300, 124, this.mid, 50); bubbles(296, 150, 126, this.mid); }
        }, lin);
      } },

    baumstamm: {
      setup() {
        room(); this.mid = aquarium(64, 104, 472, 156, 160);
        this.c = W({ transform: "translate(160 32)" }, this.mid);
        el("path", { d: "M70 2 L58 -16 L68 -19 L80 2 Z", fill: "#8b5a2b", stroke: F.rindeKante, "stroke-width": 2, "stroke-linejoin": "round" }, this.c);
        el("rect", { x: 0, y: 0, width: 280, height: 56, rx: 26, fill: "url(#lab-gBark)", stroke: F.rindeKante, "stroke-width": 2.5 }, this.c);
        [[30, 14, 120], [60, 30, 170], [22, 42, 90], [140, 18, 110], [170, 40, 80]].forEach(([x, y, w]) => el("path", { d: `M${x} ${y} q ${w / 4} -3 ${w / 2} 0 t ${w / 2} 0`, fill: "none", stroke: "#5c3716", "stroke-width": 1.8, "stroke-opacity": 0.7, "stroke-linecap": "round" }, this.c));
        el("ellipse", { cx: 110, cy: 30, rx: 9, ry: 6, fill: "#6a4020", stroke: F.rindeKante, "stroke-width": 1.5 }, this.c);
        el("ellipse", { cx: 266, cy: 28, rx: 14, ry: 27, fill: "url(#lab-gEnd)", stroke: F.rindeKante, "stroke-width": 2.5 }, this.c);
        [20, 13, 6].forEach(r => el("ellipse", { cx: 266, cy: 28, rx: r * 0.5, ry: r, fill: "none", stroke: "#b07a44", "stroke-width": 1.4 }, this.c));
        this.tag = tag(L.schwer, 330, 28, F.bernstein800, this.c);
      },
      async run() {
        let wet = false;
        await tw(2600, p => {
          const y = p < 0.3 ? 32 + 124 * (p / 0.3) ** 2 : 136 + 20 * Math.cos((p - 0.3) * 16) * Math.exp(-(p - 0.3) * 5.5) - 6 * (1 - Math.exp(-(p - 0.3) * 5.5));
          this.c.setAttribute("transform", `translate(160 ${y})`); this.tag.setAttribute("opacity", Math.max(0, 1 - p * 5));
          if (!wet && y + 56 > 160) { wet = true; ripple(300, 160, this.mid, 170); }
        }, lin);
      } },

    reihe: {
      setup() {
        room();
        shadow(300, 262, 250);
        el("polygon", { points: "70,196 530,196 548,250 52,250", fill: "#e5c697", stroke: "#a8774a", "stroke-width": 2, "stroke-linejoin": "round" }, lBoard);
        el("rect", { x: 52, y: 250, width: 496, height: 11, fill: "url(#lab-gWoodFront)" }, lBoard);
        for (let k = 0; k < 3; k++) el("line", { x1: 90, y1: 208 + k * 14, x2: 510, y2: 208 + k * 14, stroke: "#c9a171", "stroke-width": 1.2, "stroke-opacity": 0.6 }, lBoard);
        this.g = W();
        this.draw = broken => {
          this.g.innerHTML = "";
          cable("M249 201 C 222 203, 190 232, 161 222", F.schiefer600, this.g);
          cable("M357 201 C 384 203, 410 232, 439 222", F.rot500, this.g);
          cable("M199 222 C 236 256, 364 256, 401 222", F.bernstein500, this.g);
          shadow(302, 210, 54, this.g);
          el("rect", { x: 250, y: 186, width: 102, height: 26, rx: 7, fill: "url(#lab-gBattery)", stroke: F.schiefer900, "stroke-width": 1.5 }, this.g);
          el("rect", { x: 316, y: 186, width: 36, height: 26, rx: 0, fill: "url(#lab-gCopper)" }, this.g);
          el("rect", { x: 250, y: 186, width: 102, height: 26, rx: 7, fill: "none", stroke: F.schiefer900, "stroke-width": 1.5 }, this.g);
          el("rect", { x: 352, y: 193, width: 7, height: 12, rx: 2, fill: "url(#lab-gMetal)", stroke: F.schiefer600, "stroke-width": 1 }, this.g);
          el("line", { x1: 256, y1: 190, x2: 346, y2: 190, stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, this.g);
          txt("−", { x: 262, y: 205, "font-size": 15, "font-weight": 800, fill: "#e2e8f0" }, this.g);
          txt("+", { x: 336, y: 205, "font-size": 15, "font-weight": 800, fill: F.bernstein900, "text-anchor": "middle" }, this.g);
          bulb(180, 226, broken ? "off" : "on", this.g); bulb(420, 226, broken ? "broken" : "on", this.g);
          if (broken) tag(L.kaputt, 420, 54, F.rot600, this.g);
        };
        this.draw(false);
      },
      async run() { await tw(700, () => {}); this.draw(true); await tw(400, () => {}); } },

    flasche: {
      setup() {
        stageDefs();
        el("rect", { x: 0, y: 0, width: 600, height: 300, fill: "#e9e1d3" }, lBoard);
        // Gefrierfach über die ganze Bühne wie die anderen Versuche (Wand bis an den Rand), Flasche in der Mitte
        el("rect", { x: 4, y: 8, width: 592, height: 292, rx: 18, fill: F.schiefer50, stroke: F.schiefer300, "stroke-width": 3 }, lBoard);
        el("rect", { x: 26, y: 28, width: 548, height: 272, rx: 8, fill: "url(#lab-gFreezer)", stroke: "#b6c8d6", "stroke-width": 2 }, lBoard);
        el("path", { d: "M26 44 q 20 8 40 0 t 40 2 t 40 -2 t 40 3 t 40 -3 t 40 2 t 40 -1 t 40 1 t 40 -2 t 40 2 t 40 -1 t 40 1 t 40 -2 t 28 1 L574 28 L26 28 Z", fill: F.weiss, opacity: 0.9 }, lBoard);
        el("path", { d: "M26 28 L26 300 L38 300 q 6 -30 0 -60 t 2 -70 t -2 -80 t 0 -62 Z", fill: F.weiss, opacity: 0.8 }, lBoard);
        el("path", { d: "M574 28 L574 300 L562 300 q -6 -40 0 -80 t -2 -70 t 2 -60 t 0 -62 Z", fill: F.weiss, opacity: 0.8 }, lBoard);
        [[80, 90, 9], [190, 150, 6], [400, 130, 7], [530, 150, 6], [120, 238, 7], [460, 232, 10], [70, 170, 5], [540, 236, 6]].forEach(([x, y, r]) => snowflake(x, y, r, lBoard));
        el("rect", { x: 476, y: 54, width: 78, height: 30, rx: 7, fill: F.schiefer800, stroke: F.schiefer900, "stroke-width": 2 }, lBoard);
        txt("−18 °C", { x: 515, y: 74.5, "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: "#67e8f9" }, lBoard);
        el("rect", { x: 30, y: 262, width: 540, height: 5, rx: 2.5, fill: F.schiefer400 }, lBoard);
        for (let k = 0; k < 18; k++) el("line", { x1: 45 + k * 30, y1: 267, x2: 45 + k * 30, y2: 300, stroke: "#b6c3cf", "stroke-width": 2.5 }, lBoard);
        const bottle = "M287 86 L287 112 C287 126, 262 132, 262 150 L262 252 Q262 260 270 260 L330 260 Q338 260 338 252 L338 150 C338 132, 313 126, 313 112 L313 86 Z";
        el("clipPath", { id: "lab-cBottle" }, lBoard).appendChild(document.createElementNS(NS, "path")).setAttribute("d", bottle);
        shadow(300, 262, 44);
        this.g = W();
        this.draw = t => {
          this.g.innerHTML = "";
          const ice = t > 0.45, k = Math.min(1, Math.max(0, (t - 0.45) / 0.4));
          el("path", { d: bottle, fill: F.weiss, "fill-opacity": 0.45 }, this.g);
          const inner = W({ "clip-path": "url(#lab-cBottle)" }, this.g), level = 96 - 22 * k;
          el("rect", { x: 250, y: level, width: 100, height: 270 - level, fill: ice ? "#eef7fd" : F.blau300, opacity: 0.95 }, inner);
          if (ice) for (let i = 0; i < 9; i++) el("path", { d: `M${266 + (i * 37) % 68} ${150 + (i * 53) % 100} l 8 -6 m -8 6 l 6 8 m -6 -8 l -7 2`, stroke: "#bfdbfe", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round", opacity: k }, inner);
          else el("path", { d: wave(262, level, 76, 1.5), stroke: F.blau500, "stroke-width": 1.5, fill: "none" }, inner);
          const lift = 24 * Math.max(0, (t - 0.6) / 0.4);
          if (lift > 0) el("rect", { x: 288, y: 86 - lift, width: 24, height: lift + 2, fill: "#eef7fd", stroke: "#bfdbfe", "stroke-width": 1.2 }, this.g);
          el("path", { d: bottle, fill: "url(#lab-gGlass)", stroke: "#7c8ea3", "stroke-width": 3, "stroke-linejoin": "round" }, this.g);
          el("line", { x1: 271, y1: 158, x2: 271, y2: 244, stroke: F.weiss, "stroke-width": 4, "stroke-opacity": 0.85, "stroke-linecap": "round" }, this.g);
          el("line", { x1: 292, y1: 92, x2: 292, y2: 110, stroke: F.weiss, "stroke-width": 2.5, "stroke-opacity": 0.8, "stroke-linecap": "round" }, this.g);
          const cy = 70 - lift;
          el("rect", { x: 283, y: cy, width: 34, height: 18, rx: 3, fill: "#2563eb", stroke: "#1e3a8a", "stroke-width": 1.8 }, this.g);
          for (let i = 0; i < 6; i++) el("line", { x1: 287 + i * 5.2, y1: cy + 3, x2: 287 + i * 5.2, y2: cy + 15, stroke: "#1e40af", "stroke-width": 1.5 }, this.g);
          if (t > 0.85) {
            const crack = (d) => { el("path", { d, stroke: F.schiefer700, "stroke-width": 2.2, fill: "none", "stroke-linejoin": "round" }, this.g); el("path", { d, stroke: F.weiss, "stroke-width": 0.9, fill: "none", transform: "translate(1.5 0.5)" }, this.g); };
            crack("M338 168 L326 180 L333 194 L318 206 L324 222"); crack("M326 180 L314 178"); crack("M262 200 L274 214 L268 228 L280 240");
          }
          tag(ice ? L.eis : L.wasser, 205, 200, ice ? "#0369a1" : F.blau700, this.g);
          el("line", { x1: 232, y1: 200, x2: 268, y2: 205, stroke: F.schiefer700, "stroke-width": 2 }, this.g);
        };
        this.draw(0);
      },
      async run() { await tw(2600, t => this.draw(t), lin); } },

    brechung: {
      setup() {
        room(); this.mid = aquarium(40, 110, 520, 150, 150);
        dashed(300, 36, 300, 254); label(L.lot, 318, 50);
        dashed(300, 150, 427, 252, this.mid, F.schiefer400);
        txt(L.geradeWeiter, { x: 392, y: 206, "font-size": 13, "font-weight": 700, fill: F.schiefer500 }, this.mid);
        const inBeam = beam(190, 62, this.mid); inBeam.to(300, 150);
        this.out = beam(300, 150, this.mid);
        laser(190, 62, Math.atan2(120, 150) * 180 / Math.PI);
      },
      async run() {
        const dy = 102, ex = 300 + Math.tan(Math.asin(Math.sin(Math.atan(150 / 120)) / 1.33)) * dy;
        await tw(1200, t => this.out.to(300 + (ex - 300) * t, 150 + dy * t));
        const hit = el("circle", { cx: 300, cy: 150, r: 6, fill: "#fecaca", filter: "url(#lab-fSoft)" }, this.mid);
      } },

    spiegel: {
      setup() {
        room();
        shadow(300, 263, 160);
        el("rect", { x: 140, y: 246, width: 320, height: 16, rx: 3, fill: "url(#lab-gWoodFront)", stroke: "#5c3a1c", "stroke-width": 1.5 }, lBoard);
        el("rect", { x: 148, y: 241, width: 304, height: 7, rx: 2, fill: "#cfe8f7", stroke: F.schiefer500, "stroke-width": 1.5 }, lBoard);
        el("line", { x1: 156, y1: 243, x2: 270, y2: 243, stroke: F.weiss, "stroke-width": 2, "stroke-linecap": "round" }, lBoard);
        tag(L.spiegel, 300, 283);
        dashed(300, 34, 300, 241);
        const opts = [["A", 520, 168], ["B", 456, 85], ["C", 372, 30]];
        opts.forEach(([n, x, y]) => dashed(300, 241, x, y, lBoard, F.schiefer400));
        const inBeam = beam(150, 91); inBeam.to(300, 241);
        this.ray = beam(300, 241);
        opts.forEach(([n, x, y]) => { const bx = x + (x - 300) * 0.07, by = y + (y - 241) * 0.07; el("circle", { cx: bx, cy: by, r: 15, fill: F.weiss, stroke: F.schiefer500, "stroke-width": 2.5 }, lBoard); txt(n, { x: bx, y: by + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: F.schiefer700 }, lBoard); });
        laser(150, 91, 45);
      },
      async run() {
        await tw(1100, t => this.ray.to(300 + 156 * t, 241 - 156 * t));
        el("circle", { cx: 300, cy: 241, r: 7, fill: "#fecaca", filter: "url(#lab-fSoft)" }, lBoard);
      } },

    tinte: {
      setup() {
        room(); this.glasses = [];
        [[90, L.kalt, F.blau700, "#cfe6fb"], [360, L.warm, F.rot600, "#fde4cf"]].forEach(([bx, name, color, water], k) => {
          const w = 150, top = 96, bottom = 258, level = 122, cx = bx + w / 2;
          shadow(cx, 262, 82);
          const shape = `M${bx - 5} ${top} L${bx} ${top + 4} L${bx} ${bottom - 8} Q${bx} ${bottom} ${bx + 8} ${bottom} L${bx + w - 8} ${bottom} Q${bx + w} ${bottom} ${bx + w} ${bottom - 8} L${bx + w} ${top + 4} L${bx + w + 5} ${top}`;
          el("clipPath", { id: "lab-cInk" + k }, lBoard).appendChild(document.createElementNS(NS, "rect")).setAttribute("x", bx + 2);
          const cp = lBoard.querySelector("#lab-cInk" + k + " rect"); [["y", level], ["width", w - 4], ["height", bottom - level - 2], ["rx", 6]].forEach(([a, v]) => cp.setAttribute(a, v));
          el("rect", { x: bx + 2, y: level, width: w - 4, height: bottom - level - 2, rx: 6, fill: water }, lBoard);
          el("path", { d: wave(bx + 2, level, w - 4, 1.5), stroke: k ? "#fb923c" : "#60a5fa", "stroke-width": 2, fill: "none" }, lBoard);
          const ink = W({ "clip-path": `url(#lab-cInk${k})` });
          if (k === 0) [[bx + 30, level - 6, 8], [bx + 98, level - 4, -12]].forEach(([x, y, r]) => { const ic = W({ transform: `translate(${x} ${y}) rotate(${r})` }); el("rect", { x: 0, y: 0, width: 22, height: 20, rx: 4, fill: "#f8fdff", "fill-opacity": 0.85, stroke: F.blau300, "stroke-width": 2 }, ic); el("line", { x1: 4, y1: 5, x2: 10, y2: 5, stroke: F.weiss, "stroke-width": 2.5, "stroke-linecap": "round" }, ic); });
          else for (let i = 0; i < 3; i++) el("path", { d: `M${bx + 40 + i * 34} ${top - 6} q -10 -12 0 -24 t 0 -24`, stroke: F.schiefer400, "stroke-width": 3, "stroke-opacity": 0.45, fill: "none", "stroke-linecap": "round" }, lBoard);
          // Thermometer
          const th = W({ transform: `translate(${bx + w - 28} 74) rotate(8)` });
          el("rect", { x: -5, y: 0, width: 10, height: 150, rx: 5, fill: F.weiss, stroke: F.schiefer400, "stroke-width": 1.5 }, th);
          el("circle", { cx: 0, cy: 152, r: 8, fill: F.rot500, stroke: "#b91c1c", "stroke-width": 1.5 }, th);
          el("rect", { x: -2, y: k ? 30 : 108, width: 4, height: k ? 122 : 44, fill: F.rot500 }, th);
          for (let i = 0; i < 7; i++) el("line", { x1: 5, y1: 20 + i * 18, x2: i % 2 ? 1 : -1, y2: 20 + i * 18, stroke: F.schiefer400, "stroke-width": 1.2 }, th);
          el("path", { d: shape, fill: "url(#lab-gGlass)", stroke: "#8aa1b6", "stroke-width": 3.5, "stroke-linejoin": "round" }, lBoard);
          for (let i = 0; i < 6; i++) el("line", { x1: bx, y1: 140 + i * 20, x2: bx + (i % 2 ? 10 : 18), y2: 140 + i * 20, stroke: "#8aa1b6", "stroke-width": 1.6 }, lBoard);
          el("line", { x1: bx + 28, y1: 112, x2: bx + 28, y2: 236, stroke: F.weiss, "stroke-width": 4, "stroke-opacity": 0.6, "stroke-linecap": "round" }, lBoard);
          // Pipette
          const px = cx, pip = W();
          el("path", { d: `M${px - 5} 62 L${px - 5} 82 L${px - 1.5} 92 L${px + 1.5} 92 L${px + 5} 82 L${px + 5} 62 Z`, fill: "#f1f5f9", "fill-opacity": 0.8, stroke: F.schiefer500, "stroke-width": 1.5 }, pip);
          el("path", { d: `M${px - 3.5} 76 L${px - 3.5} 82 L${px - 1} 89 L${px + 1} 89 L${px + 3.5} 82 L${px + 3.5} 76 Z`, fill: "#6d28d9" }, pip);
          el("rect", { x: px - 9, y: 18, width: 18, height: 44, rx: 9, fill: F.grau800, stroke: F.schiefer900, "stroke-width": 1.5 }, pip);
          el("line", { x1: px - 4, y1: 24, x2: px - 4, y2: 52, stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, pip);
          tag(name, cx, 283, color);
          this.glasses.push({ cx: px, level, ink, k, drop: null });
        });
      },
      async run() {
        const drops = this.glasses.map(g => el("ellipse", { cx: g.cx, cy: 93, rx: 3, ry: 4, fill: "#6d28d9" }, lBoard));
        await tw(450, t => drops.forEach(d => d.setAttribute("cy", 93 + 29 * t)), t => t * t);
        drops.forEach(d => d.remove());
        const blobs = this.glasses.map(g => { ripple(g.cx, g.level, lBoard, 26); return Array.from({ length: 16 }, (_, i) => ({ n: el("circle", { cx: g.cx, cy: g.level + 6, r: 6, fill: i % 3 ? "#7c3aed" : "#5b21b6", filter: "url(#lab-fBlur)" }, g.ink), a: Math.random() * Math.PI, d: 0.35 + Math.random() * 0.65, g })); });
        await tw(3200, t => blobs.forEach((list, k) => list.forEach(b => {
          const f = k ? 1 : 0.22, sx = Math.cos(b.a) * 80 * b.d * f * t, sy = (Math.sin(b.a) * 70 + 40) * b.d * f * t + (k ? 0 : 26 * t * b.d);
          b.n.setAttribute("cx", b.g.cx + sx); b.n.setAttribute("cy", b.g.level + 6 + sy);
          b.n.setAttribute("r", 6 + (k ? 26 : 5) * t); b.n.setAttribute("opacity", k ? 0.85 - 0.45 * t : 0.9);
        })), lin);
      } },
    verzweigt: {
      setup() {
        const d = stageDefs();
        const g0 = el("linearGradient", { id: "lab-gNight", x1: 0, y1: 0, x2: 0, y2: 1 }, d);
        [[0, "#1e2a5a"], [1, "#4b5a8f"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, g0));
        el("rect", { x: 0, y: 0, width: 600, height: 300, fill: "url(#lab-gNight)" }, lBoard);
        [[30, 24], [70, 64], [530, 40], [575, 96], [500, 14], [24, 110], [565, 150], [160, 20]].forEach(([x, y], k) => el("circle", { cx: x, cy: y, r: k % 2 ? 1.6 : 2.2, fill: F.gelb100 }, lBoard));
        el("circle", { cx: 548, cy: 60, r: 16, fill: F.gelb100 }, lBoard); el("circle", { cx: 556, cy: 54, r: 14, fill: "#2d3b6e" }, lBoard);
        el("rect", { x: 0, y: 264, width: 600, height: 36, fill: "#3f6b35" }, lBoard);
        el("rect", { x: 0, y: 264, width: 600, height: 4, fill: "#558b47" }, lBoard);
        // Haus
        el("polygon", { points: "92,108 300,22 508,108", fill: F.bernstein700, stroke: F.orange900, "stroke-width": 3, "stroke-linejoin": "round" }, lBoard);
        el("rect", { x: 380, y: 34, width: 22, height: 40, fill: "#9a3412", stroke: F.orange900, "stroke-width": 2 }, lBoard);
        el("rect", { x: 110, y: 104, width: 380, height: 162, fill: "#e7e5e4", stroke: "#57534e", "stroke-width": 3 }, lBoard);
        const rooms = [[116, "#fef3c7"], [303, F.blau100]];
        rooms.forEach(([x, c]) => el("rect", { x, y: 110, width: 181, height: 154, fill: c }, lBoard));
        const win = x => { el("rect", { x, y: 138, width: 40, height: 46, fill: "#1e2a5a", stroke: "#78716c", "stroke-width": 4 }, lBoard); el("line", { x1: x + 20, y1: 138, x2: x + 20, y2: 184, stroke: "#78716c", "stroke-width": 3 }, lBoard); };
        win(130); win(318);
        // Küche: Herd mit Topf
        el("rect", { x: 128, y: 220, width: 62, height: 44, rx: 3, fill: F.schiefer50, stroke: F.schiefer500, "stroke-width": 2 }, lBoard);
        el("rect", { x: 124, y: 214, width: 70, height: 8, rx: 2, fill: F.schiefer400 }, lBoard);
        el("rect", { x: 136, y: 232, width: 46, height: 24, rx: 3, fill: F.grau800 }, lBoard);
        el("path", { d: "M140 214 L142 200 L168 200 L170 214 Z", fill: F.rot600, stroke: F.rot900, "stroke-width": 1.5 }, lBoard);
        // Wohnzimmer: Pflanze
        el("path", { d: "M462 264 L458 242 L482 242 L478 264 Z", fill: "#c2410c", stroke: F.orange900, "stroke-width": 1.5 }, lBoard);
        [[-10, -26], [0, -34], [10, -24], [-4, -18], [6, -16]].forEach(([dx, dy]) => el("ellipse", { cx: 470 + dx, cy: 242 + dy / 1.6, rx: 5, ry: 11, fill: "#16a34a", stroke: "#166534", "stroke-width": 1.2, transform: `rotate(${dx * 3} ${470 + dx} ${242 + dy / 1.6})` }, lBoard));
        this.dark = W();
        // Leitungen: rot oben, blau unten, jede Lampe auf ihrem eigenen Abzweig
        const lamps = [245, 410], TOP = 122, BOT = 260, LY = 224;
        const wire = (pts, c) => { const d2 = "M" + pts.map(p => p.join(" ")).join(" L"); el("path", { d: d2, stroke: F.grau800, "stroke-width": 6, fill: "none", "stroke-linejoin": "round" }, lBoard); el("path", { d: d2, stroke: c, "stroke-width": 3.5, fill: "none", "stroke-linejoin": "round" }, lBoard); };
        wire([[84, 160], [96, 160], [96, TOP], [lamps[1] - 34, TOP]], F.rot500);
        wire([[84, 212], [96, 212], [96, BOT], [lamps[1] + 34, BOT]], F.blau500);
        lamps.forEach(x => { wire([[x - 34, TOP], [x - 34, LY], [x - 20, LY]], F.rot500); wire([[x + 20, LY], [x + 34, LY], [x + 34, BOT]], F.blau500); });
        [[lamps[0] - 34, TOP], [lamps[0] + 34, BOT]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 5, fill: F.grau800 }, lBoard));
        // Strompunkte: je Lampe ein eigener Kreis
        this.flow = W({ "pointer-events": "none" });
        const loop = x => [[84, 160], [96, 160], [96, TOP], [x - 34, TOP], [x - 34, LY], [x + 34, LY], [x + 34, BOT], [96, BOT], [96, 212], [84, 212]];
        this.loops = lamps.map(x => {
          const path = [...loop(x), loop(x)[0]], len = [0];
          for (let k = 1; k < path.length; k++) len.push(len[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
          const total = len[len.length - 1], n = Math.round(total / 34);
          const at = s => { let k = 1; while (k < len.length - 1 && len[k] < s) k++; const f = (s - len[k - 1]) / (len[k] - len[k - 1] || 1); return [path[k - 1][0] + (path[k][0] - path[k - 1][0]) * f, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * f]; };
          return { total, at, dots: Array.from({ length: n }, (_, i) => ({ s: i * total / n + (x > 300 ? 17 : 0), n: el("circle", { r: 3.6, fill: "#fbbf24", stroke: F.bernstein700, "stroke-width": 1.2 }, this.flow) })), on: true };
        });
        // Stromkasten außen
        el("rect", { x: 34, y: 146, width: 52, height: 80, rx: 6, fill: F.schiefer300, stroke: F.schiefer600, "stroke-width": 2.5 }, lBoard);
        el("rect", { x: 40, y: 152, width: 40, height: 68, rx: 4, fill: "#e2e8f0", stroke: F.schiefer400, "stroke-width": 1.5 }, lBoard);
        el("path", { d: "M63 164 L52 184 L60 184 L54 204 L70 180 L62 180 L68 164 Z", fill: "#facc15", stroke: "#a16207", "stroke-width": 1.5, "stroke-linejoin": "round" }, lBoard);
        this.lamps = W(); this.lampX = lamps;
        this.draw = broken => {
          this.lamps.innerHTML = ""; this.dark.innerHTML = "";
          if (broken) el("rect", { x: 303, y: 110, width: 181, height: 154, fill: F.schiefer900, opacity: 0.5 }, this.dark);
          bulb(lamps[0], LY + 8, "on", this.lamps); bulb(lamps[1], LY + 8, broken ? "broken" : "on", this.lamps);
          if (broken) tag(L.kaputt, lamps[1], 160, F.rot600, this.lamps);
        };
        this.draw(false);
        tag(L.kueche, 206, 284, F.bernstein800); tag(L.wohnzimmer, 394, 284, F.blau700);
        let last = 0;
        tw(600000, t => {
          const now = t * 600000, dt = Math.min(50, now - last) / 1000; last = now;
          this.loops.forEach(L => L.dots.forEach(dot => {
            if (L.on) dot.s = (dot.s + 70 * dt) % L.total;
            const [x, y] = L.at(dot.s); dot.n.setAttribute("cx", x); dot.n.setAttribute("cy", y);
            dot.n.setAttribute("opacity", L.on ? 1 : Math.max(0, +dot.n.getAttribute("opacity") - dt * 1.5 || 0));
          }));
        }, lin);
      },
      async run() { await tw(700, () => {}); this.loops[1].on = false; this.loops[1].dots.forEach(d => d.n.setAttribute("opacity", 1)); this.draw(true); await tw(1200, () => {}); } },

    autos: {
      setup() {
        const d = stageDefs();
        const sky = el("linearGradient", { id: "lab-gSky", x1: 0, y1: 0, x2: 0, y2: 1 }, d);
        [[0, "#bfe3f5"], [1, "#e8f6fb"]].forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, sky));
        el("rect", { x: 0, y: 0, width: 600, height: 300, fill: "url(#lab-gSky)" }, lBoard);
        el("circle", { cx: 540, cy: 46, r: 22, fill: F.gelb300, stroke: "#facc15", "stroke-width": 3 }, lBoard);
        el("path", { d: "M0 140 Q 90 92 190 128 T 390 118 T 600 124 L600 160 L0 160 Z", fill: "#a7d98b" }, lBoard);
        el("path", { d: "M0 150 Q 120 120 260 146 T 600 140 L600 160 L0 160 Z", fill: "#86c96b" }, lBoard);
        [[60, 140], [250, 142], [430, 134]].forEach(([x, y]) => { el("rect", { x: x - 3, y: y - 14, width: 6, height: 16, fill: "#7c4a21" }, lBoard); el("circle", { cx: x, cy: y - 24, r: 15, fill: "#4d9b3a", stroke: "#3b7a2c", "stroke-width": 2 }, lBoard); });
        el("rect", { x: 0, y: 156, width: 600, height: 108, fill: "#6b7280" }, lBoard);
        el("rect", { x: 0, y: 156, width: 600, height: 4, fill: F.grau200 }, lBoard);
        el("rect", { x: 0, y: 260, width: 600, height: 4, fill: F.grau200 }, lBoard);
        for (let x = 0; x < 600; x += 46) el("rect", { x, y: 208, width: 26, height: 4, rx: 2, fill: F.schiefer50 }, lBoard);
        el("rect", { x: 0, y: 264, width: 600, height: 36, fill: "#86c96b" }, lBoard);
        for (let r = 0; r < 13; r++) for (let c = 0; c < 2; c++) el("rect", { x: 110 + c * 8, y: 160 + r * 8, width: 8, height: 8, fill: (r + c) % 2 ? F.weiss : F.grau800 }, lBoard);
        const car = (color, dark) => {
          const g = W();
          el("ellipse", { cx: 46, cy: 1, rx: 46, ry: 4, fill: "#000", opacity: 0.2 }, g);
          el("path", { d: "M0 -14 L0 -30 Q2 -34 8 -34 L24 -34 L36 -50 Q38 -52 42 -52 L64 -52 Q68 -52 71 -48 L80 -34 L86 -33 Q92 -32 92 -26 L92 -14 Z", fill: color, stroke: dark, "stroke-width": 2, "stroke-linejoin": "round" }, g);
          el("polygon", { points: "28,-36 39,-49 52,-49 52,-36", fill: F.blau100, stroke: dark, "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
          el("polygon", { points: "56,-36 56,-49 65,-49 74,-36", fill: F.blau100, stroke: dark, "stroke-width": 1.5, "stroke-linejoin": "round" }, g);
          el("line", { x1: 54, y1: -34, x2: 54, y2: -16, stroke: dark, "stroke-width": 1.5 }, g);
          el("line", { x1: 4, y1: -28, x2: 84, y2: -28, stroke: F.weiss, "stroke-opacity": 0.35, "stroke-width": 2, "stroke-linecap": "round" }, g);
          el("ellipse", { cx: 89, cy: -27, rx: 3, ry: 3.5, fill: "#fef08a", stroke: dark, "stroke-width": 1 }, g);
          el("rect", { x: 0, y: -30, width: 3.5, height: 7, fill: F.rot500 }, g);
          for (const wx of [20, 72]) { el("circle", { cx: wx, cy: -12, r: 11, fill: F.grau800 }, g); el("circle", { cx: wx, cy: -12, r: 5, fill: F.schiefer300, stroke: F.schiefer500, "stroke-width": 1 }, g); }
          return g;
        };
        const clock = (x, y) => {
          const g = W({ transform: `translate(${x} ${y})` });
          el("circle", { cx: 0, cy: 0, r: 11, fill: F.weiss, stroke: F.schiefer700, "stroke-width": 2.2 }, g);
          el("rect", { x: -2.5, y: -16, width: 5, height: 4, rx: 1, fill: F.schiefer700 }, g);
          return el("line", { x1: 0, y1: 0, x2: 0, y2: -7.5, stroke: F.rot600, "stroke-width": 2.2, "stroke-linecap": "round" }, g);
        };
        this.blue = car(F.blau500, "#1e3a8a"); this.red = car(F.rot500, F.rot900);
        this.lanes = [204, 254];
        tag(L.blau, 300, 104, F.blau700); this.bHand = clock(140, 104);
        tag(L.rot, 300, 283, "#b91c1c"); this.rHand = clock(220, 283);
        this.place = (bx, rx) => { this.blue.setAttribute("transform", `translate(${bx} ${this.lanes[0]})`); this.red.setAttribute("transform", `translate(${rx} ${this.lanes[1]})`); };
        this.place(14, 14);
      },
      async run() {
        await tw(3400, t => {
          const tb = Math.min(t, 0.5);
          this.place(14 + 800 * tb, 14 + 400 * t);
          this.bHand.setAttribute("transform", `rotate(${tb * 720})`); this.rHand.setAttribute("transform", `rotate(${t * 720})`);
        }, lin);
        dashed(506, 150, 506, 264, lBoard, F.schiefer700);
      } }
  };

  return {
    show(id, labels) {
      lToken++;
      lBoard.replaceChildren();
      L = labels || {};
      current = Object.create(EXP[id]);
      current.setup();
    },
    run: () => current.run(),
    stop() { lToken++; }
  };
}
