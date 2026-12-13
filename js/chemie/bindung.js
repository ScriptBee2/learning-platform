// Bindung bauen: Plan nach der Oktettregel (nur Hauptgruppen) und ein Film, der von selbst abläuft.
// Atome mit Gesicht wie in der Erklärung „Oktettregel“; geteilte Paare werden am Ende zu Strichen.
// tx(key, params) liefert die Texte der Seite (texte.json → i18n/, Schlüssel film.*), name(sym) den Elementnamen.

const NS = "http://www.w3.org/2000/svg";
const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sub = n => n === 1 ? "" : String(n).split("").map(d => SUB[d]).join("");
const charge = (n, sign) => n === 0 ? "" : (n === 1 ? "" : String(n).split("").map(d => SUP[d]).join("")) + (sign > 0 ? "⁺" : "⁻");

export const isMain = e => e.group === 18 || (e.group >= 1 && e.group <= 2) || (e.group >= 13 && e.group <= 17);
const ve = e => e.z === 2 ? 2 : e.group <= 2 ? e.group : e.group - 10;
const isMetal = e => ["alkali", "erdalkali", "metall"].includes(e.cat);
const bonds = e => e.sym === "H" ? 1 : ve(e) <= 4 ? ve(e) : 8 - ve(e);   // Elektronenpaarbindungen bis zum Oktett
const takes = e => e.sym === "H" ? 1 : 8 - ve(e);                         // Nichtmetall in der Ionenbindung
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ANIONS = ["F", "Cl", "Br", "I", "O", "S", "Se", "N", "P", "H", "C"];
const MOLECULES = ["H₂", "O₂", "N₂", "F₂", "Cl₂", "Br₂", "I₂", "H₂O", "NH₃", "CH₄", "CO₂", "HCl", "HF", "HBr", "HI", "H₂S",
  "CCl₄", "PH₃", "SiO₂", "OF₂", "NCl₃", "PCl₃", "SiH₄", "CS₂"];

// Was kommt nach der Oktettregel heraus? kind: "ion" | "kov" | "metal" | "stop"
export function planBond(els, tx, name) {
  const stop = (key, params) => ({ kind: "stop", title: tx("film.stop." + key + ".title", params), text: tx("film.stop." + key + ".text", params) });
  const neben = els.find(e => !isMain(e));
  if (neben) return stop("sub", { el: name(neben.sym) });
  const edel = els.find(e => e.cat === "edelgas");
  if (edel) return stop("noble", { el: name(edel.sym), n: ve(edel) });
  if (els.length === 1) {
    const e = els[0];
    if (isMetal(e)) return { kind: "metal", els: [e], formula: e.sym, name: tx("film.metal.nameOne", { el: name(e.sym) }) };
    if (bonds(e) > 3) return stop("lattice", { el: name(e.sym) });
    const formula = e.sym + "₂";
    return { kind: "kov", els: [e], counts: [2], central: null, order: bonds(e), formula, name: molName(formula, tx) };
  }
  const [a, b] = els;
  if (isMetal(a) && isMetal(b)) return { kind: "metal", els: [a, b], formula: a.sym + " + " + b.sym, name: tx("film.metal.nameTwo") };
  if (isMetal(a) || isMetal(b)) {
    const M = isMetal(a) ? a : b, X = M === a ? b : a, g = ve(M), k = takes(X), l = g * k / gcd(g, k);
    const nM = l / g, nX = l / k;
    return { kind: "ion", els: [M, X], counts: [nM, nX], M, X, formula: M.sym + sub(nM) + X.sym + sub(nX),
      name: ANIONS.includes(X.sym) ? tx("film.saltName", { metal: name(M.sym), anion: tx("film.anion." + X.sym) }) : "" };
  }
  const ba = bonds(a), bb = bonds(b);
  if (ba === bb) {
    if (ba > 3) return stop("lattice2", {});
    const [p, q] = a.en <= b.en ? [a, b] : [b, a];
    const formula = p.sym + q.sym;
    return { kind: "kov", els: [p, q], counts: [1, 1], central: null, order: ba, formula, name: molName(formula, tx) };
  }
  const C = ba > bb ? a : b, T = C === a ? b : a, bc = bonds(C), bt = bonds(T);
  if (bc % bt) return stop("ratio", { a: name(C.sym), na: bc, b: name(T.sym), nb: bt });
  const n = bc / bt;
  const formula = T.sym === "H" && C.group >= 16 ? "H" + sub(n) + C.sym : C.sym + T.sym + sub(n);
  return { kind: "kov", els: [C, T], counts: [1, n], central: C, order: bt, formula, name: molName(formula, tx) };
}

function molName(formula, tx) {
  return MOLECULES.includes(formula) ? tx("film.mol." + formula) : "";
}

export function bondType(p, tx) {
  if (p.kind === "ion") return tx("film.type.ion");
  if (p.kind === "metal") return tx("film.type.metal");
  const [a, b] = p.els.length === 1 ? [p.els[0], p.els[0]] : p.els;
  return tx("film.type.kov") + " · " + tx(Math.abs(a.en - b.en) < 0.4 ? "film.type.nonpolar" : "film.type.polar");
}

// Film in ein <svg> zeichnen; say(html) zeigt den Satz unten, done() blendet das Ergebnis ein
export function createBondFilm(svg, p, { tx, name, say: show, done }) {
  const W = 420, H = 380, CY = 185;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  let token = 0;
  const electrons = n => tx(n === 1 ? "film.electronOne" : "film.electronMany", { n });

  const el = (tag, a, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); (parent || svg).appendChild(n); return n; };
  const txt = (s, a, parent) => { const n = el("text", a, parent); n.textContent = s; return n; };
  const io = k => .5 - Math.cos(Math.PI * k) / 2;
  const back = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const tween = (ms, step, ease) => {
    const my = token;
    return new Promise(res => {
      const t0 = performance.now();
      (function f(now) { if (my !== token) return; const k = Math.min(1, (now - t0) / ms); step((ease || io)(k)); if (k < 1) requestAnimationFrame(f); else res(); })(t0);
    });
  };
  const wait = ms => tween(ms, () => {});
  const fadeIn = (n, ms) => tween(ms || 400, k => n.setAttribute("opacity", k));
  const pol = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
  // Jeder Satz bleibt lange genug zum Lesen stehen
  let readUntil = 0;
  const say = async html => {
    const rest = readUntil - performance.now();
    if (rest > 0) await wait(rest);
    show(html);
    readUntil = performance.now() + 1800 + html.replace(/<[^>]+>/g, "").length * 55;
  };
  function sparkle(x, y, rad) {
    for (let i = 0; i < 6; i++) {
      const q = pol(rad + 8, i * 60 + 15);
      const s = el("path", { d: "M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z", class: "spark", transform: "translate(" + (x + q[0]) + " " + (y + q[1]) + ") scale(0)" });
      tween(900, k => s.setAttribute("transform", "translate(" + (x + q[0]) + " " + (y + q[1]) + ") scale(" + Math.sin(Math.PI * k) + ")"));
    }
  }

  // Atom: nur die Außenschale mit 8 Plätzen (H: 2), freie Plätze blinken
  function makeAtom(e, x, y) {
    const duo = e.period === 1, RO = duo ? 34 : 52;
    const g = el("g", { class: "tone-" + e.cat, transform: "translate(" + x + " " + y + ")", opacity: 0 });
    const A = { e, g, x, y, RO, slots: [], shared: 0, cap: duo ? 2 : 8 };
    el("circle", { r: RO, class: "atom-bg" }, g);
    A.outer = el("circle", { r: RO, class: "ring outer" }, g);
    const sides = duo ? [-90] : [-90, 0, 90, 180];
    sides.forEach((a, s) => [-1, 1].forEach(j => A.slots.push({ side: s, angle: a + j * (duo ? 22 : 16), e: null, seat: null })));
    const order = duo ? [0, 1] : [0, 2, 4, 6, 1, 3, 5, 7];
    for (let k = 0; k < ve(e); k++) { const s = A.slots[order[k]]; const q = pol(RO, s.angle); s.e = el("circle", { cx: q[0], cy: q[1], r: 0, class: "e" }, g); }
    if (!isMetal(e)) A.slots.filter(s => !s.e).forEach(s => { const q = pol(RO, s.angle); s.seat = el("circle", { cx: q[0], cy: q[1], r: 5.5, class: "seat", opacity: 0 }, g); });
    const core = el("g", { transform: "scale(0)" }, g);
    el("circle", { r: 17, class: "atom-core" }, core);
    el("circle", { cx: -4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    el("circle", { cx: 4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    A.mouth = el("path", { d: "M-4 5 L4 5", class: "atom-mouth" }, core);
    A.core = core;
    A.sym = txt(e.sym, { class: "sym", y: RO + 24 }, g);
    A.face = m => A.mouth.setAttribute("d", m === "happy" ? "M-5 3 Q0 9 5 3" : m === "sad" ? "M-5 7 Q0 1 5 7" : "M-4 5 L4 5");
    A.k = 1;
    A.moveTo = (nx, ny) => { A.x = nx; A.y = ny; g.setAttribute("transform", "translate(" + nx + " " + ny + ") scale(" + A.k + ")"); };
    A.scale = k => { A.k = k; A.moveTo(A.x, A.y); };
    A.own = () => A.slots.filter(s => s.e).length;
    A.full = () => A.own() + A.shared >= A.cap;
    A.done = () => { A.outer.classList.add("ok"); A.face("happy"); };
    return A;
  }
  async function appear(A) {
    A.g.setAttribute("opacity", 1);
    await tween(420, k => A.core.setAttribute("transform", "scale(" + k + ")"), back);
    for (const s of A.slots) if (s.e) { tween(240, k => s.e.setAttribute("r", Math.max(0, 5 * k)), back); await wait(45); }
    A.slots.forEach(s => s.seat && fadeIn(s.seat, 300));
    A.face(isMetal(A.e) ? "neutral" : "sad");
  }
  const abs = (A, angle) => { const q = pol(A.RO, angle); return [A.x + q[0], A.y + q[1]]; };
  const dirTo = (A, B) => Math.atan2(B.y - A.y, B.x - A.x) * 180 / Math.PI;
  const angDist = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);

  // Ionenbindung: ein Elektron fliegt vom Metall in einen freien Platz
  async function fly(M, X) {
    const s = [...M.slots].reverse().find(x => x.e), d = dirTo(X, M);
    const target = X.slots.filter(x => x.seat).sort((a, b) => angDist(a.angle, d) - angDist(b.angle, d))[0];
    const from = abs(M, s.angle), to = abs(X, target.angle);
    s.e.remove(); s.e = null;
    const f = el("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
    await tween(1100, k => { f.setAttribute("cx", from[0] + (to[0] - from[0]) * k); f.setAttribute("cy", from[1] + (to[1] - from[1]) * k - Math.sin(Math.PI * k) * 55); });
    f.remove(); target.seat.remove(); target.seat = null;
    const q = pol(X.RO, target.angle);
    target.e = el("circle", { cx: q[0], cy: q[1], r: 5, class: "e" }, X.g);
  }
  const ionLabel = (A, q) => { A.sym.textContent = A.e.sym + charge(Math.abs(q), q); };

  // Nach dem Wechsel: das Metall-Ion schrumpft deutlich (äußere Schale weg), das Nichtmetall nur etwas, dann ziehen sich Plus und Minus an und rücken zusammen.
  // Keine Striche: ein Strich wäre ein geteiltes Elektronenpaar, das gibt es bei der Ionenbindung nicht.
  async function ionPull(atoms) {
    const metals = atoms.filter(a => isMetal(a.e));
    await tween(700, q => atoms.forEach(a => a.scale(1 - (isMetal(a.e) ? .3 : .12) * q)));
    const pairs = [];
    for (const m of metals) for (const x of atoms.filter(a => !isMetal(a.e)))
      if (Math.hypot(m.x - x.x, m.y - x.y) < 175) pairs.push([m, x]);
    // kleine Anziehungs-Pfeile → ← in der Lücke
    const arrows = pairs.map(([m, x]) => {
      const d = Math.hypot(x.x - m.x, x.y - m.y), ux = (x.x - m.x) / d, uy = (x.y - m.y) / d;
      const g0 = m.RO * m.k, g1 = d - x.RO * x.k, mid = (g0 + g1) / 2, len = Math.min(14, (g1 - g0) / 2 - 3);
      const pt = t => [m.x + ux * t, m.y + uy * t];
      const head = (t, dir) => { const [hx, hy] = pt(t), bx = -ux * dir, by = -uy * dir; return "M" + (hx + bx * 6 - uy * 4) + " " + (hy + by * 6 + ux * 4) + "L" + hx + " " + hy + "L" + (hx + bx * 6 + uy * 4) + " " + (hy + by * 6 - ux * 4); };
      const [a0, a1] = [pt(mid - 3 - len), pt(mid - 3)], [b0, b1] = [pt(mid + 3 + len), pt(mid + 3)];
      const d1 = "M" + a0[0] + " " + a0[1] + "L" + a1[0] + " " + a1[1] + head(mid - 3, 1) + "M" + b0[0] + " " + b0[1] + "L" + b1[0] + " " + b1[1] + head(mid + 3, -1);
      return el("path", { d: d1, class: "pull", opacity: 0 });
    });
    await tween(500, q => arrows.forEach(n => n.setAttribute("opacity", q)));
    await wait(700);
    const cx = atoms.reduce((s, a) => s + a.x, 0) / atoms.length, cy = atoms.reduce((s, a) => s + a.y, 0) / atoms.length;
    const st = atoms.map(a => [a.x, a.y]);
    await tween(1000, q => {
      atoms.forEach((a, i) => a.moveTo(st[i][0] + (cx - st[i][0]) * .09 * q, st[i][1] + (cy - st[i][1]) * .09 * q));
      arrows.forEach(n => n.setAttribute("opacity", 1 - Math.min(1, q * 1.5)));
    }, back);
    arrows.forEach(n => n.remove());
  }

  // Elektronenpaarbindung: je ein Elektron wandert in die Mitte
  async function share(A, B, k) {
    const d = dirTo(A, B);
    const pick = (X, dir) => {
      const sides = {};
      X.slots.forEach(s => { (sides[s.side] ||= []).push(s); });
      const singles = Object.values(sides).filter(ss => ss.filter(s => s.e).length === 1);
      singles.sort((a, b) => angDist(a[0].angle, dir) - angDist(b[0].angle, dir));
      const side = singles[0];
      return [side.find(s => s.e), side.find(s => s.seat)];
    };
    const [ea, sa] = pick(A, d), [eb, sb] = pick(B, d + 180);
    const mid = [(A.x + B.x) / 2, (A.y + B.y) / 2], nx = -Math.sin(d * Math.PI / 180), ny = Math.cos(d * Math.PI / 180);
    const targets = [-1, 1].map(j => [mid[0] + nx * (k + j * 7), mid[1] + ny * (k + j * 7)]);
    const go = async (X, s, seat, to) => {
      const from = abs(X, s.angle);
      s.e.remove(); s.e = null;
      if (seat) { seat.seat.remove(); seat.seat = null; }
      const f = el("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
      await tween(800, q => { f.setAttribute("cx", from[0] + (to[0] - from[0]) * q); f.setAttribute("cy", from[1] + (to[1] - from[1]) * q); });
      return f;
    };
    const [fa, fb] = await Promise.all([go(A, ea, sa, targets[0]), go(B, eb, sb, targets[1])]);
    A.shared += 2; B.shared += 2;
    const cx = (targets[0][0] + targets[1][0]) / 2, cy = (targets[0][1] + targets[1][1]) / 2;
    const pair = el("ellipse", { cx, cy, rx: 10, ry: 17, class: "pair", opacity: 0, transform: "rotate(" + d + " " + cx + " " + cy + ")" });
    await fadeIn(pair, 300);
    return { fa, fb, pair, k };
  }
  // Die geteilten Paare werden zu Strichen; das Partner-Atom rückt dabei auf Abstand
  async function toLines(A, B, pairs, to) {
    const d = dirTo(A, B), rad = d * Math.PI / 180, nx = -Math.sin(rad), ny = Math.cos(rad), ux = Math.cos(rad), uy = Math.sin(rad);
    const x0 = B.x, y0 = B.y;
    const lines = pairs.map(() => { const l = el("line", { class: "bond", opacity: 0 }); svg.insertBefore(l, svg.firstChild); return l; });
    await tween(900, q => {
      B.moveTo(x0 + (to[0] - x0) * q, y0 + (to[1] - y0) * q);
      const m = [(A.x + B.x) / 2, (A.y + B.y) / 2];
      pairs.forEach(pp => {
        [pp.fa, pp.fb].forEach((f, j) => { const o = pp.k + (j ? 7 : -7); f.setAttribute("cx", m[0] + nx * o); f.setAttribute("cy", m[1] + ny * o); f.setAttribute("opacity", 1 - q); });
        const px = m[0] + nx * pp.k, py = m[1] + ny * pp.k;
        pp.pair.setAttribute("cx", px); pp.pair.setAttribute("cy", py);
        pp.pair.setAttribute("transform", "rotate(" + d + " " + px + " " + py + ")");
        pp.pair.setAttribute("opacity", 1 - q);
      });
      lines.forEach((l, i) => {
        const o = pairs[i].k;
        l.setAttribute("x1", A.x + ux * (A.RO - 2) + nx * o); l.setAttribute("y1", A.y + uy * (A.RO - 2) + ny * o);
        l.setAttribute("x2", B.x - ux * (B.RO - 2) + nx * o); l.setAttribute("y2", B.y - uy * (B.RO - 2) + ny * o);
        l.setAttribute("opacity", q);
      });
    });
    pairs.forEach(pp => { pp.fa.remove(); pp.fb.remove(); pp.pair.remove(); });
  }
  // Nach dem Binden: die übrigen Elektronen als Paare auf die Seiten weg von den Strichen
  async function relayout(A, dirs) {
    if (A.e.period === 1) return;
    const SIDE = [-90, 0, 90, 180];
    const score = a => Math.min(...dirs.map(b => angDist(a, b)));
    const order = [0, 1, 2, 3].sort((x, y) => score(SIDE[y]) - score(SIDE[x]));
    const es = A.slots.filter(s => s.e).map(s => ({ e: s.e, from: s.angle }));
    const targets = [];
    order.forEach(si => { for (const j of [0, 1]) if (targets.length < es.length) targets.push(A.slots.find(s => s.side === si && s.angle === SIDE[si] + (j ? 16 : -16))); });
    A.slots.forEach(s => { s.e = null; });
    es.forEach((x, i) => { x.dd = ((targets[i].angle - x.from) % 360 + 540) % 360 - 180; targets[i].e = x.e; });
    await tween(600, q => es.forEach(x => { const r = pol(A.RO, x.from + x.dd * q); x.e.setAttribute("cx", r[0]); x.e.setAttribute("cy", r[1]); }));
  }

  // Endpositionen: eines in der Mitte, die anderen drumherum
  const els = p.els.length === 1 ? [p.els[0], p.els[0]] : p.els;
  const around = k => k === 1 ? [0] : k === 2 ? [180, 0] : k === 3 ? [180, 0, -90] : [180, 0, -90, 90];
  function place() {
    if (p.kind === "ion") {
      const [nM, nX] = p.counts, R = 120;
      if (nM === 1 || nX === 1) {
        const [cEl, oEl, k] = nM === 1 ? [p.M, p.X, nX] : [p.X, p.M, nM];
        const cx = W / 2 - (k === 1 ? R / 2 : 0);
        return { center: { e: cEl, x: cx, y: CY }, around: around(k).map(a => ({ e: oEl, x: cx + R * Math.cos(a * Math.PI / 180), y: CY + R * Math.sin(a * Math.PI / 180) * .95 })) };
      }
      const row = (e, n, y) => Array.from({ length: n }, (_, i) => ({ e, x: W / 2 + (i - (n - 1) / 2) * 118, y }));
      return { rows: [row(p.M, nM, CY - 70), row(p.X, nX, CY + 80)] };
    }
    const k = p.central ? p.counts[1] : 1, C = p.central || els[0], T = p.central ? p.els[1] : els[1];
    const rr = e => e.period === 1 ? 34 : 52, d = rr(C) + rr(T) + 30;
    const cx = k === 1 ? W / 2 - d / 2 : W / 2;
    return { center: { e: C, x: cx, y: CY }, around: around(k).map(a => ({ e: T, x: cx + d * Math.cos(a * Math.PI / 180), y: CY + d * Math.sin(a * Math.PI / 180) })) };
  }

  // Metallbindung: sechs Atome im Gitter geben ihre Außenelektronen ab, die als Elektronengas zwischen den Ionen umherschwirren
  async function playMetal(alive) {
    const [a, b] = p.els.length === 1 ? [p.els[0], p.els[0]] : p.els;
    const atoms = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const e = (r + c) % 2 ? b : a;
      atoms.push(makeAtom(e, W / 2 + (c - 1) * 128, CY + (r - .5) * 140 - 12));
    }
    const gas = el("rect", { x: 14, y: CY - 152, width: W - 28, height: 280, rx: 36, class: "gas", opacity: 0 });
    svg.insertBefore(gas, svg.firstChild);
    await say(p.els.length === 1
      ? tx("film.metal.startOne", { a: name(a.sym), n: electrons(ve(a)) })
      : tx("film.metal.startTwo", { a: name(a.sym), b: name(b.sym) }));
    for (const A of atoms) { appear(A); await wait(160); }
    await wait(1800); if (!alive()) return;
    await say(tx("film.metal.release"));
    await wait(900);
    // Elektronen lösen sich und schwirren frei
    const free = [];
    for (const A of atoms) for (const s of A.slots) if (s.e) {
      const [x, y] = abs(A, s.angle); s.e.remove(); s.e = null;
      const ang = Math.random() * Math.PI * 2, v = .6 + Math.random() * .5;
      free.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, n: el("circle", { cx: x, cy: y, r: 5, class: "e" }) });
    }
    fadeIn(gas, 900);
    const my = token, box = [26, CY - 140, W - 26, CY + 116];
    (function drift() {
      if (my !== token) return;
      for (const f of free) {
        f.x += f.vx; f.y += f.vy;
        if (f.x < box[0] || f.x > box[2]) f.vx *= -1;
        if (f.y < box[1] || f.y > box[3]) f.vy *= -1;
        f.n.setAttribute("cx", f.x); f.n.setAttribute("cy", f.y);
      }
      requestAnimationFrame(drift);
    })();
    await wait(1200);
    atoms.forEach(A => { A.done(); ionLabel(A, ve(A.e)); });
    sparkle(W / 2, CY - 12, 60);
    await say(tx("film.metal.ions"));
    await wait(1400); if (!alive()) return;
    await say(tx(p.els.length === 1 ? "film.metal.endOne" : "film.metal.endTwo"));
  }

  async function play() {
    token++; readUntil = 0;
    while (svg.firstChild) svg.firstChild.remove();
    const my = token, alive = () => my === token;
    if (p.kind === "metal") {
      await playMetal(alive);
      await wait(Math.max(1200, readUntil - performance.now()));
      if (alive()) done();
      return;
    }
    const L = place();
    if (p.kind === "ion") {
      const { M, X } = p;
      const spots = L.rows ? [...L.rows[0], ...L.rows[1]] : [L.center, ...L.around];
      const atoms = [];
      const add = async e => { const i = spots.findIndex(s => s.e === e); const s = spots.splice(i, 1)[0]; const A = makeAtom(e, s.x, s.y); atoms.push(A); await appear(A); return A; };
      await say(tx("film.ion.start", { m: name(M.sym), x: name(X.sym), nm: electrons(ve(M)), nx: electrons(ve(X)) }));
      await add(M); await add(X); if (!alive()) return;
      await wait(1500);
      await say(tx("film.ion.give", { m: M.sym, x: X.sym, collect: 8 - ve(M), need: electrons(takes(X)) }));
      await wait(1600);
      for (let guard = 0; guard < 30 && alive(); guard++) {
        const m = atoms.find(a => isMetal(a.e) && a.own() > 0), x = atoms.find(a => !isMetal(a.e) && !a.full());
        if (!m && !x) break;
        if (m && !x) { await say(tx("film.ion.moreX", { m: M.sym, x: X.sym, left: electrons(m.own()) })); await add(X); await wait(700); continue; }
        if (!m && x) { await say(tx("film.ion.moreM", { m: M.sym, x: X.sym })); await add(M); await wait(700); continue; }
        await say(tx("film.ion.fly", { m: M.sym, x: X.sym }));
        await fly(m, x);
        if (x.full()) { x.done(); ionLabel(x, -takes(X)); sparkle(x.x, x.y, x.RO); }
        if (m.own() === 0) { m.done(); ionLabel(m, ve(M)); }
        await wait(500);
      }
      if (!alive()) return;
      await say(tx("film.ion.end", { m: M.sym, x: X.sym }));
      await ionPull(atoms);
    } else {
      const C = L.center, T = L.around;
      const ca = makeAtom(C.e, C.x, C.y);
      await say(p.els.length === 1
        ? tx("film.kov.startSame", { a: name(C.e.sym), need: electrons(bonds(C.e)) })
        : tx("film.kov.start", { a: name(C.e.sym), na: electrons(bonds(C.e)), b: name(T[0].e.sym), nb: electrons(bonds(T[0].e)) }));
      await appear(ca);
      const atoms = [ca];
      for (let i = 0; i < T.length && alive(); i++) {
        const s = T[i], dx = s.x - C.x, dy = s.y - C.y, len = Math.hypot(dx, dy);
        const B = makeAtom(s.e, s.x + dx / len * 70, s.y + dy / len * 70);
        if (i > 0) await say(tx("film.kov.more", { a: C.e.sym, b: s.e.sym }));
        await appear(B); atoms.push(B);
        if (i === 0) { await wait(1300); await say(tx("film.kov.share")); await wait(1200); }
        const x0 = B.x, y0 = B.y, dO = .74 * (ca.RO + B.RO), ox = C.x + dx / len * dO, oy = C.y + dy / len * dO;
        await tween(900, q => B.moveTo(x0 + (ox - x0) * q, y0 + (oy - y0) * q));
        const n = p.order, pairs = [];
        for (let k = 0; k < n && alive(); k++) {
          await say(tx(k === 0 ? "film.kov.pair" : k === 1 ? "film.kov.pair2" : "film.kov.pair3", { a: C.e.sym, b: s.e.sym }));
          pairs.push(await share(ca, B, (k - (n - 1) / 2) * 16));
          await wait(500);
        }
        if (!alive()) return;
        await say(n > 1 ? tx("film.kov.lines", { n }) : tx("film.kov.line"));
        await toLines(ca, B, pairs, [s.x, s.y]);
        await relayout(B, [dirTo(B, ca)]);
        if (B.full()) { B.done(); sparkle(B.x, B.y, B.RO); }
        await wait(400);
      }
      if (!alive()) return;
      await relayout(ca, atoms.slice(1).map(b => dirTo(ca, b)));
      ca.done(); sparkle(ca.x, ca.y, ca.RO);
      await say(tx("film.kov.end"));
    }
    await wait(Math.max(1200, readUntil - performance.now()));
    if (alive()) done();
  }

  return { play, stop() { token++; } };
}
