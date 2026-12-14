import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const LONG = 600000, linear = t => t;

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Schaltzeichen bleiben gleich groß, nur der Stromkreis ist schmaler; lange Sätze stehen auf dem Handy in zwei Zeilen.
const PC = {
  l: 120, r: 480, top: 80, bottom: 270,  // Rechteck des Stromkreises
  bat: 220, sw1: 360, sw2: 410,          // Batterie und Schalter (bzw. Lücke) unten
  mid: 175,                              // Zweig in der Mitte (verzweigt)
  cx: 300, speed: 110, dots: 16, branchDots: 6,
  below: 44,                             // Namen unter dem Stromkreis
  lampLabel: 42,
  wireLabel: [130, 180],
  inside: 190,                           // Satz in der Mitte des Stromkreises
  test: [175, 205],                      // Leiter oder Isolator: Gegenstand, Urteil
  ruler: 180, title: 30, allOff: 185, otherOn: 230, sum: 185,
  series: [240, 360],
  lines: false, sentence: "note note--big"
};
const HANDY = {
  viewBox: "0 0 260 270",
  l: 20, r: 240, top: 62, bottom: 206,
  bat: 70, sw1: 150, sw2: 196,
  mid: 134,
  cx: 130, speed: 70, dots: 12, branchDots: 5,
  below: 44,
  lampLabel: 42,
  wireLabel: [30, 140],
  inside: 124,
  test: [118, 146],
  ruler: 124, title: 22, allOff: 128, otherOn: 238, sum: 124,
  series: [90, 170],
  lines: true, sentence: "note text-bold"
};

// Text, auf dem Handy in zwei Zeilen: nach „:“ oder „–“, sonst an der mittleren Wortgrenze
function satz(D, M, text, attrs) {
  if (!M.lines || text.length <= 18) return D.txt(text, attrs);
  const node = D.txt("", attrs);
  setSatz(node, M, text);
  return node;
}
function setSatz(node, M, text) {
  if (!M.lines || text.length <= 18) { node.textContent = text; return; }   // kurze Sätze bleiben einzeilig
  const m = text.match(/^(.*?[:–])\s+(.*)$/), words = text.split(" "), half = Math.ceil(words.length / 2);
  const lines = m ? [m[1], m[2]] : [words.slice(0, half).join(" "), words.slice(half).join(" ")];
  while (node.firstChild) node.removeChild(node.firstChild);
  lines.forEach((line, n) => {
    const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    tspan.setAttribute("x", node.getAttribute("x"));
    tspan.setAttribute("dy", n ? "1.2em" : 0);
    tspan.textContent = line;
    node.appendChild(tspan);
  });
}

function szenen(M) {
  const L = M.l, R = M.r, TOP = M.top, BOTTOM = M.bottom, BAT = M.bat, SW1 = M.sw1, SW2 = M.sw2, CX = M.cx, SPEED = M.speed;
  const LOOP = [{ x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }];

  // läuft bis zum nächsten Schritt; frame(sekunden, dt) wird jedes Bild aufgerufen
  function run(D, frame) {
    let last = 0;
    return D.tween(LONG, t => { const s = t * LONG / 1000, dt = Math.min(0.05, s - last); last = s; frame(s, dt); }, linear);
  }

  // einfacher Stromkreis: Batterie und Schalter/Lücke unten, Lampen oben bei lampXs
  function circuit(D, lampXs, withFlow = true) {
    const bat = D.batterySymbol(BAT, BOTTOM);
    D.wire([{ x: bat.left, y: BOTTOM }, { x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }, { x: SW2, y: BOTTOM }]);
    D.wire([{ x: SW1, y: BOTTOM }, { x: bat.right, y: BOTTOM }]);
    const flow = withFlow ? D.currentFlow(LOOP, true, M.dots) : null;   // vor den Lampen: die Punkte laufen hinter ihnen durch
    const lamps = lampXs.map(x => D.lampSymbol(x, TOP));
    return { lamps, flow };
  }

  return [
    {
      // der Stromkreis
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        D.switchSymbol(SW1, SW2, BOTTOM);
        lamps[0].set(1);
        D.txt(D.t("battery"), { class: "note", x: BAT, y: BOTTOM + M.below });
        D.txt(D.t("lamp"), { class: "note", x: CX, y: TOP - M.lampLabel });
        D.txt(D.t("wire"), { class: "note small text-start", x: M.wireLabel[0], y: M.wireLabel[1] });
        await run(D, (s, dt) => flow.step(dt, SPEED));
      }
    },
    {
      // der Schalter
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        const sw = D.switchSymbol(SW1, SW2, BOTTOM);
        const label = D.txt("", { class: M.sentence, x: CX, y: M.inside });
        D.txt(D.t("switch"), { class: "note", x: (SW1 + SW2) / 2, y: BOTTOM + M.below });
        // 3 s zu, dann öffnen, 3 s offen, dann schließen …
        let shown = null;
        await run(D, (s, dt) => {
          const phase = s % 6, open = phase < 3 ? 0 : Math.min(1, (phase - 3) * 4) * (phase < 5.75 ? 1 : (6 - phase) * 4);
          sw.set(open);
          lamps[0].set(open > 0.05 ? 0 : 1);
          const text = open > 0.05 ? D.t("openOff") : D.t("closedOn");
          if (text !== shown) { shown = text; setSatz(label, M, text); }
          flow.step(dt, open > 0.05 ? 0 : SPEED);
        });
      }
    },
    {
      // Leiter oder Isolator
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        D.el("circle", { cx: SW1, cy: BOTTOM, r: 5, class: "clip" });
        D.el("circle", { cx: SW2, cy: BOTTOM, r: 5, class: "clip" });
        const holder = D.el("g", {}), title = D.txt("", { class: "note note--big", x: CX, y: M.test[0] });
        const verdict = D.txt("", { class: "note", x: CX, y: M.test[1] });
        const tests = [["nail", true], ["wood", false], ["paperclip", true], ["eraser", false]];
        await run(D, (s, dt) => {
          const k = Math.floor(s / 3) % tests.length, [thing, conducts] = tests[k];
          if (holder.dataset.thing !== thing) {
            holder.dataset.thing = thing;
            while (holder.firstChild) holder.removeChild(holder.firstChild);
            D.el("rect", { x: SW1 - 8, y: BOTTOM - 7, width: SW2 - SW1 + 16, height: 14, rx: 4, class: "test-thing test-thing--" + thing }, holder);
            title.textContent = D.t(thing);
            setSatz(verdict, M, conducts ? D.t("conductor") : D.t("insulator"));
            verdict.setAttribute("class", "note " + (conducts ? "verdict--yes" : "verdict--no"));
            lamps[0].set(conducts ? 1 : 0);
          }
          flow.step(dt, conducts ? SPEED : 0);
        });
      }
    },
    {
      // der Schaltplan
      run: async function (D) {
        const { lamps } = circuit(D, [CX], false);
        D.switchSymbol(SW1, SW2, BOTTOM).set(1);
        lamps[0].set(0);
        const notes = [[D.t("lampSign"), CX, TOP - M.lampLabel], [D.t("batterySign"), BAT, BOTTOM + M.below], [D.t("switchSign"), (SW1 + SW2) / 2, BOTTOM + M.below]];
        for (const [text, x, y] of notes) { await D.fadeIn(D.txt(text, { class: "note", x, y, opacity: 0 }), 400); await D.wait(300); }
        D.fadeIn(satz(D, M, D.t("ruler"), { class: "note small", x: CX, y: M.ruler, opacity: 0 }));
      }
    },
    {
      // hintereinander (unverzweigt)
      run: async function (D) {
        const { lamps, flow } = circuit(D, M.series);
        D.switchSymbol(SW1, SW2, BOTTOM);
        lamps.forEach(lamp => lamp.set(1));
        D.txt(D.t("series"), { class: "note note--big", x: CX, y: M.title });
        let broken = false;
        await run(D, (s, dt) => {
          if (!broken && s > 2.5) {
            broken = true;
            lamps[1].broken();
            lamps.forEach(lamp => lamp.set(0));
            D.fadeIn(satz(D, M, D.t("allOff"), { class: "note verdict--no", x: CX, y: M.allOff, opacity: 0 }));
          }
          flow.step(dt, broken ? 0 : SPEED);
        });
      }
    },
    {
      // verzweigt
      run: async function (D) {
        const MID = M.mid;
        const bat = D.batterySymbol(BAT, BOTTOM);
        D.wire([{ x: bat.left, y: BOTTOM }, { x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }, { x: bat.right, y: BOTTOM }]);
        D.wire([{ x: L, y: MID }, { x: R, y: MID }]);
        D.el("circle", { cx: L, cy: MID, r: 5, class: "node" });
        D.el("circle", { cx: R, cy: MID, r: 5, class: "node" });
        const main = D.currentFlow(LOOP, true, M.dots), branch = D.currentFlow([{ x: L, y: MID }, { x: R, y: MID }], false, M.branchDots);
        const top = D.lampSymbol(CX, TOP), mid = D.lampSymbol(CX, MID);
        top.set(1); mid.set(1);
        D.txt(D.t("parallel"), { class: "note note--big", x: CX, y: M.title });
        let broken = false;
        await run(D, (s, dt) => {
          if (!broken && s > 2.5) {
            broken = true;
            mid.broken(); mid.set(0);
            D.fadeIn(satz(D, M, D.t("otherOn"), { class: "note verdict--yes", x: CX, y: M.otherOn, opacity: 0 }));
          }
          main.step(dt, SPEED);
          branch.step(dt, broken ? 0 : SPEED);
        });
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        D.switchSymbol(SW1, SW2, BOTTOM);
        lamps[0].set(1);
        satz(D, M, D.t("closedOn"), { class: M.sentence, x: CX, y: M.sum });
        D.cheer();
        await run(D, (s, dt) => flow.step(dt, SPEED));
      }
    }
  ];
}

register("stromkreis", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "100 6 400 327",
    "102 21 396 324",
    "102 7 396 324",
    "100 6 400 327",
    "102 -10 396 324",
    "101 -11 398 325",
    "102 7 396 324"
  ],
  accent: "green",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
