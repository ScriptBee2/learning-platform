// Bond film: draws the plan of planBond into an <svg> and plays by itself.
// Atoms with faces as in the player stage; shared pairs become lines at the end.
// say(html) shows the sentence below the stage (texts contain <b>), done() after the end (the page shows the result).
// reducedMotion: every movement jumps to its end, the reading pauses for the sentences stay.
// follow (a MediaQueryList, e.g. the phone limit): while it matches, a calm camera follows the drawing
// (the viewBox moves to what is drawn, with a margin, never narrower than CAMERA.min); otherwise the whole surface.
import { valence, isMetal, bondsNeeded, electronsTaken } from "./bond.js";

const NS = "http://www.w3.org/2000/svg";
const WIDTH = 420, HEIGHT = 380, MIDDLE_Y = 185;
// camera: narrowest view (viewBox units), margin around the drawing, share of the way per 1/60 s
const CAMERA = { min: 300, pad: 22, speed: 0.06 };
const kebab = key => key.replace(/[A-Z]/g, c => "-" + c.toLowerCase());

export function createBondFilm(svg, plan, { t, name, say: show, done, reducedMotion = false, follow = null }) {
  const FULL = [0, 0, WIDTH, HEIGHT];
  const setView = box => svg.setAttribute("viewBox", box.map(v => +v.toFixed(1)).join(" "));
  setView(FULL);
  let token = 0;
  const frames = new Set();
  const frame = callback => {
    const id = requestAnimationFrame(now => { frames.delete(id); callback(now); });
    frames.add(id);
  };
  const cancelFrames = () => { frames.forEach(id => cancelAnimationFrame(id)); frames.clear(); };

  const electrons = n => t(n === 1 ? "film.electron-one" : "film.electron-many", { n });

  const node = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(n);
    return n;
  };
  const text = (s, attrs, parent) => { const n = node("text", attrs, parent); n.textContent = s; return n; };

  const easeInOut = k => .5 - Math.cos(Math.PI * k) / 2;
  const easeBack = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // Pause: real time, also with reduced motion
  const pause = (ms, step) => {
    const mine = token;
    return new Promise(resolve => {
      const start = performance.now();
      (function tick(now) {
        if (mine !== token) return;
        const k = ms > 0 ? Math.min(1, (now - start) / ms) : 1;
        if (step) step(k);
        if (k < 1) frame(tick); else resolve();
      })(start);
    });
  };
  // Movement: with reduced motion it jumps to its end
  const tween = (ms, step, ease = easeInOut) => {
    if (reducedMotion) {
      step(ease(1));
      return Promise.resolve();
    }
    return pause(ms, k => step(ease(k)));
  };
  const wait = ms => pause(ms);
  const fadeIn = (n, ms = 400) => tween(ms, k => n.setAttribute("opacity", k));
  const polar = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];

  // Every sentence stays long enough to read
  let readUntil = 0;
  const say = async html => {
    const rest = readUntil - performance.now();
    if (rest > 0) await wait(rest);
    show(html);
    readUntil = performance.now() + 1800 + html.replace(/<[^>]+>/g, "").length * 55;
  };

  function sparkle(x, y, radius) {
    for (let i = 0; i < 6; i++) {
      const q = polar(radius + 8, i * 60 + 15);
      const at = `translate(${x + q[0]} ${y + q[1]})`;
      const s = node("path", { d: "M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z", class: "spark", transform: `${at} scale(0)` });
      tween(900, k => s.setAttribute("transform", `${at} scale(${Math.sin(Math.PI * k)})`));
    }
  }

  // Atom: only the outer shell with 8 places (period 1: 2); free places blink
  function makeAtom(element, x, y) {
    const duo = element.period === 1, radius = duo ? 34 : 52;
    const g = node("g", { class: `tone-${kebab(element.category)}`, transform: `translate(${x} ${y})`, opacity: 0 });
    const atom = { element, g, x, y, radius, slots: [], shared: 0, capacity: duo ? 2 : 8, k: 1 };
    node("circle", { r: radius, class: "atom-bg" }, g);
    atom.outer = node("circle", { r: radius, class: "ring outer" }, g);
    const sides = duo ? [-90] : [-90, 0, 90, 180];
    sides.forEach((angle, side) => [-1, 1].forEach(j =>
      atom.slots.push({ side, angle: angle + j * (duo ? 22 : 16), e: null, seat: null })));
    const fillOrder = duo ? [0, 1] : [0, 2, 4, 6, 1, 3, 5, 7];
    for (let i = 0; i < valence(element); i++) {
      const slot = atom.slots[fillOrder[i]], q = polar(radius, slot.angle);
      slot.e = node("circle", { cx: q[0], cy: q[1], r: 0, class: "e" }, g);
    }
    if (!isMetal(element)) {
      atom.slots.filter(s => !s.e).forEach(s => {
        const q = polar(radius, s.angle);
        s.seat = node("circle", { cx: q[0], cy: q[1], r: 5.5, class: "seat", opacity: 0 }, g);
      });
    }
    const core = node("g", { transform: "scale(0)" }, g);
    node("circle", { r: 17, class: "atom-core" }, core);
    node("circle", { cx: -4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    node("circle", { cx: 4.5, cy: -3, r: 1.8, class: "atom-eye" }, core);
    atom.mouth = node("path", { d: "M-4 5 L4 5", class: "atom-mouth" }, core);
    atom.core = core;
    atom.sym = text(element.symbol, { class: "sym", y: radius + 24 }, g);
    atom.face = mood => atom.mouth.setAttribute("d",
      mood === "happy" ? "M-5 3 Q0 9 5 3" : mood === "sad" ? "M-5 7 Q0 1 5 7" : "M-4 5 L4 5");
    atom.moveTo = (nx, ny) => {
      atom.x = nx; atom.y = ny;
      g.setAttribute("transform", `translate(${nx} ${ny}) scale(${atom.k})`);
      // the name keeps its size when the atom shrinks: below the ring, scaled back
      atom.sym.setAttribute("y", radius * atom.k + 24);
      atom.sym.setAttribute("transform", `scale(${1 / atom.k})`);
    };
    atom.scale = k => { atom.k = k; atom.moveTo(atom.x, atom.y); };
    atom.own = () => atom.slots.filter(s => s.e).length;
    atom.full = () => atom.own() + atom.shared >= atom.capacity;
    atom.finish = () => { atom.outer.classList.add("ok"); atom.face("happy"); };
    return atom;
  }

  async function appear(atom) {
    atom.g.setAttribute("opacity", 1);
    await tween(420, k => atom.core.setAttribute("transform", `scale(${k})`), easeBack);
    for (const s of atom.slots) {
      if (!s.e) continue;
      const e = s.e;
      tween(240, k => e.setAttribute("r", Math.max(0, 5 * k)), easeBack);
      await wait(45);
    }
    atom.slots.forEach(s => s.seat && fadeIn(s.seat, 300));
    atom.face(isMetal(atom.element) ? "neutral" : "sad");
  }

  const onShell = (atom, angle) => { const q = polar(atom.radius, angle); return [atom.x + q[0], atom.y + q[1]]; };
  const direction = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const angleDistance = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);

  // Ionic bond: one electron flies from the metal into a free place
  async function fly(metal, nonmetal) {
    const from = [...metal.slots].reverse().find(s => s.e), toward = direction(nonmetal, metal);
    const target = nonmetal.slots.filter(s => s.seat)
      .sort((a, b) => angleDistance(a.angle, toward) - angleDistance(b.angle, toward))[0];
    const start = onShell(metal, from.angle), end = onShell(nonmetal, target.angle);
    from.e.remove(); from.e = null;
    const flying = node("circle", { cx: start[0], cy: start[1], r: 5, class: "e" });
    await tween(1100, k => {
      flying.setAttribute("cx", start[0] + (end[0] - start[0]) * k);
      flying.setAttribute("cy", start[1] + (end[1] - start[1]) * k - Math.sin(Math.PI * k) * 55);
    });
    flying.remove(); target.seat.remove(); target.seat = null;
    const q = polar(nonmetal.radius, target.angle);
    target.e = node("circle", { cx: q[0], cy: q[1], r: 5, class: "e" }, nonmetal.g);
  }
  // ion name: symbol, the charge raised as a normal sign („Mg“ + „2+“), not as a Unicode superscript
  const ionLabel = (atom, q) => {
    atom.sym.textContent = atom.element.symbol;
    if (q) node("tspan", { class: "sym__charge" }, atom.sym).textContent = (Math.abs(q) > 1 ? Math.abs(q) : "") + (q > 0 ? "+" : "−");
  };

  // After the exchange: the metal ion shrinks clearly (outer shell gone), the non-metal only a little;
  // then plus and minus attract and move together. No lines: a line would be a shared pair.
  async function ionPull(atoms) {
    const metals = atoms.filter(a => isMetal(a.element));
    await tween(700, q => atoms.forEach(a => a.scale(1 - (isMetal(a.element) ? .3 : .12) * q)));
    const pairs = [];
    for (const m of metals) {
      for (const x of atoms.filter(a => !isMetal(a.element))) {
        if (Math.hypot(m.x - x.x, m.y - x.y) < 175) pairs.push([m, x]);
      }
    }
    // small attraction arrows → ← in the gap
    const arrows = pairs.map(([m, x]) => {
      const d = Math.hypot(x.x - m.x, x.y - m.y), ux = (x.x - m.x) / d, uy = (x.y - m.y) / d;
      const g0 = m.radius * m.k, g1 = d - x.radius * x.k, mid = (g0 + g1) / 2, len = Math.min(14, (g1 - g0) / 2 - 3);
      const point = s => [m.x + ux * s, m.y + uy * s];
      const head = (s, dir) => {
        const [hx, hy] = point(s), bx = -ux * dir, by = -uy * dir;
        return `M${hx + bx * 6 - uy * 4} ${hy + by * 6 + ux * 4}L${hx} ${hy}L${hx + bx * 6 + uy * 4} ${hy + by * 6 - ux * 4}`;
      };
      const [a0, a1] = [point(mid - 3 - len), point(mid - 3)], [b0, b1] = [point(mid + 3 + len), point(mid + 3)];
      const d1 = `M${a0[0]} ${a0[1]}L${a1[0]} ${a1[1]}${head(mid - 3, 1)}M${b0[0]} ${b0[1]}L${b1[0]} ${b1[1]}${head(mid + 3, -1)}`;
      return node("path", { d: d1, class: "pull", opacity: 0 });
    });
    await tween(500, q => arrows.forEach(n => n.setAttribute("opacity", q)));
    await wait(700);
    const cx = atoms.reduce((s, a) => s + a.x, 0) / atoms.length, cy = atoms.reduce((s, a) => s + a.y, 0) / atoms.length;
    const starts = atoms.map(a => [a.x, a.y]);
    await tween(1000, q => {
      atoms.forEach((a, i) => a.moveTo(starts[i][0] + (cx - starts[i][0]) * .09 * q, starts[i][1] + (cy - starts[i][1]) * .09 * q));
      arrows.forEach(n => n.setAttribute("opacity", 1 - Math.min(1, q * 1.5)));
    }, easeBack);
    arrows.forEach(n => n.remove());
  }

  // Electron-pair bond: one electron of each atom moves into the middle
  async function share(a, b, offset) {
    const d = direction(a, b);
    const pick = (atom, dir) => {
      const sides = {};
      atom.slots.forEach(s => { (sides[s.side] ||= []).push(s); });
      const singles = Object.values(sides).filter(list => list.filter(s => s.e).length === 1);
      singles.sort((p, q) => angleDistance(p[0].angle, dir) - angleDistance(q[0].angle, dir));
      const side = singles[0];
      return [side.find(s => s.e), side.find(s => s.seat)];
    };
    const [electronA, seatA] = pick(a, d), [electronB, seatB] = pick(b, d + 180);
    const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2], nx = -Math.sin(d * Math.PI / 180), ny = Math.cos(d * Math.PI / 180);
    const targets = [-1, 1].map(j => [mid[0] + nx * (offset + j * 7), mid[1] + ny * (offset + j * 7)]);
    const go = async (atom, slot, seat, to) => {
      const from = onShell(atom, slot.angle);
      slot.e.remove(); slot.e = null;
      if (seat) { seat.seat.remove(); seat.seat = null; }
      const moving = node("circle", { cx: from[0], cy: from[1], r: 5, class: "e" });
      await tween(800, q => {
        moving.setAttribute("cx", from[0] + (to[0] - from[0]) * q);
        moving.setAttribute("cy", from[1] + (to[1] - from[1]) * q);
      });
      return moving;
    };
    const [fromA, fromB] = await Promise.all([go(a, electronA, seatA, targets[0]), go(b, electronB, seatB, targets[1])]);
    a.shared += 2; b.shared += 2;
    const cx = (targets[0][0] + targets[1][0]) / 2, cy = (targets[0][1] + targets[1][1]) / 2;
    const pair = node("ellipse", { cx, cy, rx: 10, ry: 17, class: "pair", opacity: 0, transform: `rotate(${d} ${cx} ${cy})` });
    await fadeIn(pair, 300);
    return { fromA, fromB, pair, offset };
  }

  // The shared pairs become lines; the partner atom moves out to its distance
  async function toLines(a, b, pairs, to) {
    const d = direction(a, b), rad = d * Math.PI / 180;
    const nx = -Math.sin(rad), ny = Math.cos(rad), ux = Math.cos(rad), uy = Math.sin(rad);
    const x0 = b.x, y0 = b.y;
    const lines = pairs.map(() => {
      const line = document.createElementNS(NS, "line");
      line.setAttribute("class", "bond");
      line.setAttribute("opacity", 0);
      svg.insertBefore(line, svg.firstChild);
      return line;
    });
    await tween(900, q => {
      b.moveTo(x0 + (to[0] - x0) * q, y0 + (to[1] - y0) * q);
      const m = [(a.x + b.x) / 2, (a.y + b.y) / 2];
      pairs.forEach(p => {
        [p.fromA, p.fromB].forEach((e, j) => {
          const o = p.offset + (j ? 7 : -7);
          e.setAttribute("cx", m[0] + nx * o); e.setAttribute("cy", m[1] + ny * o); e.setAttribute("opacity", 1 - q);
        });
        const px = m[0] + nx * p.offset, py = m[1] + ny * p.offset;
        p.pair.setAttribute("cx", px); p.pair.setAttribute("cy", py);
        p.pair.setAttribute("transform", `rotate(${d} ${px} ${py})`);
        p.pair.setAttribute("opacity", 1 - q);
      });
      lines.forEach((line, i) => {
        const o = pairs[i].offset;
        line.setAttribute("x1", a.x + ux * (a.radius - 2) + nx * o); line.setAttribute("y1", a.y + uy * (a.radius - 2) + ny * o);
        line.setAttribute("x2", b.x - ux * (b.radius - 2) + nx * o); line.setAttribute("y2", b.y - uy * (b.radius - 2) + ny * o);
        line.setAttribute("opacity", q);
      });
    });
    pairs.forEach(p => { p.fromA.remove(); p.fromB.remove(); p.pair.remove(); });
  }

  // After bonding: the other electrons as pairs on the sides away from the lines
  async function relayout(atom, directions) {
    if (atom.element.period === 1) return;
    const SIDE = [-90, 0, 90, 180];
    const score = angle => Math.min(...directions.map(b => angleDistance(angle, b)));
    const sideOrder = [0, 1, 2, 3].sort((x, y) => score(SIDE[y]) - score(SIDE[x]));
    const moving = atom.slots.filter(s => s.e).map(s => ({ e: s.e, from: s.angle }));
    const targets = [];
    sideOrder.forEach(side => {
      for (const j of [0, 1]) {
        if (targets.length < moving.length) targets.push(atom.slots.find(s => s.side === side && s.angle === SIDE[side] + (j ? 16 : -16)));
      }
    });
    atom.slots.forEach(s => { s.e = null; });
    moving.forEach((m, i) => { m.turn = ((targets[i].angle - m.from) % 360 + 540) % 360 - 180; targets[i].e = m.e; });
    await tween(600, q => moving.forEach(m => {
      const r = polar(atom.radius, m.from + m.turn * q);
      m.e.setAttribute("cx", r[0]); m.e.setAttribute("cy", r[1]);
    }));
  }

  // End positions: one in the middle, the others around it
  const pairOf = plan.elements.length === 1 ? [plan.elements[0], plan.elements[0]] : plan.elements;
  const around = k => k === 1 ? [0] : k === 2 ? [180, 0] : k === 3 ? [180, 0, -90] : [180, 0, -90, 90];
  function place() {
    if (plan.kind === "ionic") {
      const [metalCount, nonmetalCount] = plan.counts, R = 120;
      if (metalCount === 1 || nonmetalCount === 1) {
        const [centerElement, otherElement, k] = metalCount === 1
          ? [plan.metal, plan.nonmetal, nonmetalCount] : [plan.nonmetal, plan.metal, metalCount];
        const cx = WIDTH / 2 - (k === 1 ? R / 2 : 0);
        return {
          center: { element: centerElement, x: cx, y: MIDDLE_Y },
          around: around(k).map(a => ({ element: otherElement,
            x: cx + R * Math.cos(a * Math.PI / 180), y: MIDDLE_Y + R * Math.sin(a * Math.PI / 180) * .95 })),
        };
      }
      const row = (element, n, y) => Array.from({ length: n }, (_, i) => ({ element, x: WIDTH / 2 + (i - (n - 1) / 2) * 118, y }));
      return { rows: [row(plan.metal, metalCount, MIDDLE_Y - 70), row(plan.nonmetal, nonmetalCount, MIDDLE_Y + 80)] };
    }
    const k = plan.central ? plan.counts[1] : 1;
    const center = plan.central || pairOf[0], other = plan.central ? plan.elements[1] : pairOf[1];
    const radiusOf = e => e.period === 1 ? 34 : 52, d = radiusOf(center) + radiusOf(other) + 30;
    const cx = k === 1 ? WIDTH / 2 - d / 2 : WIDTH / 2;
    return {
      center: { element: center, x: cx, y: MIDDLE_Y },
      around: around(k).map(a => ({ element: other,
        x: cx + d * Math.cos(a * Math.PI / 180), y: MIDDLE_Y + d * Math.sin(a * Math.PI / 180) })),
    };
  }

  // Metallic bond: six atoms in a lattice give their outer electrons into an electron gas that drifts between the ions
  async function playMetallic(alive) {
    const [a, b] = pairOf;
    const atoms = [];
    // lattice 2 × 3 atoms, on the phone 2 × 2 (bigger with the camera); the gas reaches 16 beyond the outer atoms
    const cols = follow?.matches ? 2 : 3, gasWidth = (cols - 1) * 128 + 2 * 52 + 32, gasX = (WIDTH - gasWidth) / 2;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        atoms.push(makeAtom((r + c) % 2 ? b : a, WIDTH / 2 + (c - (cols - 1) / 2) * 128, MIDDLE_Y + (r - .5) * 140 - 12));
      }
    }
    const gas = document.createElementNS(NS, "rect");
    for (const [k, v] of Object.entries({ x: gasX, y: MIDDLE_Y - 152, width: gasWidth, height: 280, rx: 36, class: "gas", opacity: 0 })) gas.setAttribute(k, v);
    svg.insertBefore(gas, svg.firstChild);
    await say(plan.elements.length === 1
      ? t("film.metal.start-one", { a: name(a.symbol), n: electrons(valence(a)) })
      : t("film.metal.start-two", { a: name(a.symbol), b: name(b.symbol) }));
    for (const atom of atoms) { appear(atom); await wait(160); }
    await wait(1800); if (!alive()) return;
    await say(t("film.metal.release"));
    await wait(900);
    // electrons come loose and drift freely
    const free = [];
    for (const atom of atoms) {
      for (const s of atom.slots) {
        if (!s.e) continue;
        const [x, y] = onShell(atom, s.angle); s.e.remove(); s.e = null;
        const angle = Math.random() * Math.PI * 2, speed = .6 + Math.random() * .5;
        free.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, n: node("circle", { cx: x, cy: y, r: 5, class: "e" }) });
      }
    }
    fadeIn(gas, 900);
    if (!reducedMotion) {
      const mine = token, box = [gasX + 12, MIDDLE_Y - 140, gasX + gasWidth - 12, MIDDLE_Y + 116];
      (function drift() {
        if (mine !== token) return;
        for (const f of free) {
          f.x += f.vx; f.y += f.vy;
          if (f.x < box[0] || f.x > box[2]) f.vx *= -1;
          if (f.y < box[1] || f.y > box[3]) f.vy *= -1;
          f.n.setAttribute("cx", f.x); f.n.setAttribute("cy", f.y);
        }
        frame(drift);
      })();
    }
    await wait(1200);
    atoms.forEach(atom => { atom.finish(); ionLabel(atom, valence(atom.element)); });
    sparkle(WIDTH / 2, MIDDLE_Y - 12, 60);
    await say(t("film.metal.ions"));
    await wait(1400); if (!alive()) return;
    await say(t(plan.elements.length === 1 ? "film.metal.end-one" : "film.metal.end-two"));
  }

  async function playIonic(alive) {
    const { metal, nonmetal } = plan;
    const layout = place();
    const spots = layout.rows ? [...layout.rows[0], ...layout.rows[1]] : [layout.center, ...layout.around];
    const atoms = [];
    const add = async element => {
      const spot = spots.splice(spots.findIndex(s => s.element === element), 1)[0];
      const atom = makeAtom(element, spot.x, spot.y);
      atoms.push(atom);
      await appear(atom);
      return atom;
    };
    await say(t("film.ion.start", { m: name(metal.symbol), x: name(nonmetal.symbol),
      nm: electrons(valence(metal)), nx: electrons(valence(nonmetal)) }));
    await add(metal); await add(nonmetal); if (!alive()) return;
    await wait(1500);
    await say(t("film.ion.give", { m: metal.symbol, x: nonmetal.symbol,
      collect: 8 - valence(metal), need: electrons(electronsTaken(nonmetal)) }));
    await wait(1600);
    for (let guard = 0; guard < 30 && alive(); guard++) {
      const m = atoms.find(a => isMetal(a.element) && a.own() > 0), x = atoms.find(a => !isMetal(a.element) && !a.full());
      if (!m && !x) break;
      if (m && !x) {
        await say(t("film.ion.more-x", { m: metal.symbol, x: nonmetal.symbol, left: electrons(m.own()) }));
        await add(nonmetal); await wait(700); continue;
      }
      if (!m && x) {
        await say(t("film.ion.more-m", { m: metal.symbol, x: nonmetal.symbol }));
        await add(metal); await wait(700); continue;
      }
      await say(t("film.ion.fly", { m: metal.symbol, x: nonmetal.symbol }));
      await fly(m, x);
      if (x.full()) { x.finish(); ionLabel(x, -electronsTaken(nonmetal)); sparkle(x.x, x.y, x.radius); }
      if (m.own() === 0) { m.finish(); ionLabel(m, valence(metal)); }
      await wait(500);
    }
    if (!alive()) return;
    await say(t("film.ion.end", { m: metal.symbol, x: nonmetal.symbol }));
    await ionPull(atoms);
  }

  async function playCovalent(alive) {
    const layout = place();
    const center = layout.center, others = layout.around;
    const middle = makeAtom(center.element, center.x, center.y);
    await say(plan.elements.length === 1
      ? t("film.cov.start-same", { a: name(center.element.symbol), need: electrons(bondsNeeded(center.element)) })
      : t("film.cov.start", { a: name(center.element.symbol), na: electrons(bondsNeeded(center.element)),
        b: name(others[0].element.symbol), nb: electrons(bondsNeeded(others[0].element)) }));
    await appear(middle);
    const atoms = [middle];
    for (let i = 0; i < others.length && alive(); i++) {
      const spot = others[i], dx = spot.x - center.x, dy = spot.y - center.y, len = Math.hypot(dx, dy);
      const partner = makeAtom(spot.element, spot.x + dx / len * 70, spot.y + dy / len * 70);
      if (i > 0) await say(t("film.cov.more", { a: center.element.symbol, b: spot.element.symbol }));
      await appear(partner); atoms.push(partner);
      if (i === 0) { await wait(1300); await say(t("film.cov.share")); await wait(1200); }
      const x0 = partner.x, y0 = partner.y, near = .74 * (middle.radius + partner.radius);
      const ox = center.x + dx / len * near, oy = center.y + dy / len * near;
      await tween(900, q => partner.moveTo(x0 + (ox - x0) * q, y0 + (oy - y0) * q));
      const n = plan.order, pairs = [];
      for (let k = 0; k < n && alive(); k++) {
        const key = k === 0 ? "film.cov.pair" : k === 1 ? "film.cov.pair2" : "film.cov.pair3";
        await say(t(key, { a: center.element.symbol, b: spot.element.symbol }));
        pairs.push(await share(middle, partner, (k - (n - 1) / 2) * 16));
        await wait(500);
      }
      if (!alive()) return;
      await say(n > 1 ? t("film.cov.lines", { n }) : t("film.cov.line"));
      await toLines(middle, partner, pairs, [spot.x, spot.y]);
      await relayout(partner, [direction(partner, middle)]);
      if (partner.full()) { partner.finish(); sparkle(partner.x, partner.y, partner.radius); }
      await wait(400);
    }
    if (!alive()) return;
    await relayout(middle, atoms.slice(1).map(b => direction(middle, b)));
    middle.finish(); sparkle(middle.x, middle.y, middle.radius);
    await say(t("film.cov.end"));
  }

  // the camera: the bounding box of the drawing plus margin, in the proportions of the surface
  function camera(alive) {
    let view = null, last = performance.now();
    const target = () => {
      let b;
      try { b = svg.getBBox(); } catch { return null; }
      if (!b.width) return null;
      let w = Math.max(CAMERA.min, b.width + 2 * CAMERA.pad, (b.height + 2 * CAMERA.pad) * WIDTH / HEIGHT);
      const h = w * HEIGHT / WIDTH;
      return [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h];
    };
    (function tick(now) {
      if (!alive()) return;
      const goal = follow?.matches ? target() : FULL;
      if (goal) {
        const k = reducedMotion || !view ? 1 : 1 - Math.pow(1 - CAMERA.speed, (now - last) / (1000 / 60));
        view = view ? view.map((v, i) => v + (goal[i] - v) * k) : goal;
        setView(view);
      }
      last = now;
      frame(tick);
    })(last);
  }

  async function play() {
    stop();
    readUntil = 0;
    while (svg.firstChild) svg.firstChild.remove();
    const mine = token, alive = () => mine === token;
    setView(FULL);
    if (follow) camera(alive);
    if (plan.kind === "metallic") await playMetallic(alive);
    else if (plan.kind === "ionic") await playIonic(alive);
    else if (plan.kind === "covalent") await playCovalent(alive);
    else return;
    if (!alive()) return;
    await wait(Math.max(1200, readUntil - performance.now()));
    if (alive()) done();
  }

  function stop() {
    token++;
    cancelFrames();
  }

  return { play, stop };
}
