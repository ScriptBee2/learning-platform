import { drawTools, splitTwo } from "../engine/draw.js";

// One layout sheet per stage: PC landscape (600 × 340), phone portrait (260 × 270), as in light-shadow.
// Circuit symbols stay the same size, only the circuit is narrower; long sentences go on two lines on the phone.
const PC = {
  l: 120, r: 480, top: 80, bottom: 270,  // rectangle of the circuit
  bat: 220, sw1: 360, sw2: 410,          // battery and switch (or gap) at the bottom
  mid: 175,                              // branch in the middle (parallel)
  cx: 300, speed: 110, dots: 16, branchDots: 6,
  below: 44,                             // names below the circuit
  lampLabel: 42,
  wireLabel: [130, 180],
  inside: 190,                           // sentence in the middle of the circuit
  test: [175, 205],                      // conductor or insulator: object, verdict
  ruler: 180, title: 30, allOff: 185, otherOn: 230, sum: 185,
  series: [240, 360],
  lines: false, sentence: "note note--big"
};
const PHONE = {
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

// text, on the phone on two lines (after ":" or "–", otherwise at the middle word boundary);
// short sentences stay on one line
const rowsOf = (M, text) => (M.lines && text.length > 18 ? splitTwo(text) : [text]);
function sentence(D, M, text, attrs) { return D.rows(rowsOf(M, text), attrs); }
function setSentence(D, node, M, text) { D.setRows(node, rowsOf(M, text)); }

// the dots of the current only show while it flows
function showFlow(flow, on) { flow.g.setAttribute("opacity", on ? 1 : 0); }

function scenes(M) {
  const L = M.l, R = M.r, TOP = M.top, BOTTOM = M.bottom, BAT = M.bat, SW1 = M.sw1, SW2 = M.sw2, CX = M.cx, SPEED = M.speed;
  const LOOP = [{ x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }];

  // simple circuit: battery and switch/gap at the bottom, lamps at the top at lampXs; bridge: a wire across the gap
  function circuit(D, lampXs, withFlow = true, bridge = false) {
    const bat = D.batterySymbol(BAT, BOTTOM);
    D.wire([{ x: bat.left, y: BOTTOM }, { x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }, { x: SW2, y: BOTTOM }]);
    D.wire([{ x: SW1, y: BOTTOM }, { x: bat.right, y: BOTTOM }]);
    if (bridge) D.wire([{ x: SW1, y: BOTTOM }, { x: SW2, y: BOTTOM }]);
    const flow = withFlow ? D.currentFlow(LOOP, true, M.dots) : null;   // before the lamps: the dots run behind them
    const lamps = lampXs.map(x => D.lampSymbol(x, TOP));
    return { lamps, flow };
  }

  return [
    {
      // the circuit (without a switch: the wire goes through)
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX], true, true);
        lamps[0].set(1);
        D.txt(D.t("battery"), { class: "note", x: BAT, y: BOTTOM + M.below });
        D.txt(D.t("lamp"), { class: "note", x: CX, y: TOP - M.lampLabel });
        D.txt(D.t("wire"), { class: "note small text-start", x: M.wireLabel[0], y: M.wireLabel[1] });
        await D.loop((s, dt) => flow.step(dt, SPEED));
      }
    },
    {
      // the circuit diagram
      run: async function (D) {
        const { lamps } = circuit(D, [CX], false);
        D.switchSymbol(SW1, SW2, BOTTOM).set(1);
        lamps[0].set(0);
        const notes = [[D.t("lampSign"), CX, TOP - M.lampLabel], [D.t("batterySign"), BAT, BOTTOM + M.below], [D.t("switchSign"), (SW1 + SW2) / 2, BOTTOM + M.below]];
        for (const [text, x, y] of notes) { await D.fadeIn(D.txt(text, { class: "note", x, y, opacity: 0 }), 400); await D.wait(300); }
        D.fadeIn(sentence(D, M, D.t("ruler"), { class: "note small", x: CX, y: M.ruler, opacity: 0 }));
      }
    },
    {
      // the switch
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        const sw = D.switchSymbol(SW1, SW2, BOTTOM);
        const label = D.txt("", { class: M.sentence, x: CX, y: M.inside });
        D.txt(D.t("switch"), { class: "note", x: (SW1 + SW2) / 2, y: BOTTOM + M.below });
        // 3 s closed, then open, 3 s open, then close …
        let shown = null;
        await D.loop((s, dt) => {
          const phase = s % 6, open = phase < 3 ? 0 : Math.min(1, (phase - 3) * 4) * (phase < 5.75 ? 1 : (6 - phase) * 4);
          sw.set(open);
          const closed = open <= 0.05;
          lamps[0].set(closed ? 1 : 0);
          const text = closed ? D.t("closedOn") : D.t("openOff");
          if (text !== shown) { shown = text; setSentence(D, label, M, text); }
          showFlow(flow, closed);
          flow.step(dt, closed ? SPEED : 0);
        });
      }
    },
    {
      // conductor or insulator
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        D.el("circle", { cx: SW1, cy: BOTTOM, r: 5, class: "clip" });
        D.el("circle", { cx: SW2, cy: BOTTOM, r: 5, class: "clip" });
        const holder = D.el("g", {}), title = D.txt("", { class: "note note--big", x: CX, y: M.test[0] });
        const verdict = D.txt("", { class: "note", x: CX, y: M.test[1] });
        const tests = [["nail", true], ["wood", false], ["paperclip", true], ["eraser", false]];
        await D.loop((s, dt) => {
          const k = Math.floor(s / 3) % tests.length, [thing, conducts] = tests[k];
          if (holder.dataset.thing !== thing) {
            holder.dataset.thing = thing;
            while (holder.firstChild) holder.removeChild(holder.firstChild);
            D.el("rect", { x: SW1 - 8, y: BOTTOM - 7, width: SW2 - SW1 + 16, height: 14, rx: 4, class: "item item--" + thing }, holder);
            title.textContent = D.t(thing);
            setSentence(D, verdict, M, conducts ? D.t("conductor") : D.t("insulator"));
            verdict.setAttribute("class", "note " + (conducts ? "verdict--yes" : "verdict--no"));
            lamps[0].set(conducts ? 1 : 0);
            showFlow(flow, conducts);
          }
          flow.step(dt, conducts ? SPEED : 0);
        });
      }
    },
    {
      // one after the other (series)
      run: async function (D) {
        const { lamps, flow } = circuit(D, M.series);
        D.switchSymbol(SW1, SW2, BOTTOM);
        lamps.forEach(lamp => lamp.set(1));
        D.txt(D.t("series"), { class: "note note--big", x: CX, y: M.title });
        let broken = false;
        await D.loop((s, dt) => {
          if (!broken && s > 2.5) {
            broken = true;
            lamps[1].broken();
            lamps.forEach(lamp => lamp.set(0));
            showFlow(flow, false);
            D.fadeIn(sentence(D, M, D.t("allOff"), { class: "note verdict--no", x: CX, y: M.allOff, opacity: 0 }));
          }
          flow.step(dt, broken ? 0 : SPEED);
        });
      }
    },
    {
      // parallel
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
        await D.loop((s, dt) => {
          if (!broken && s > 2.5) {
            broken = true;
            mid.broken(); mid.set(0);
            showFlow(branch, false);
            D.fadeIn(sentence(D, M, D.t("otherOn"), { class: "note verdict--yes", x: CX, y: M.otherOn, opacity: 0 }));
          }
          main.step(dt, SPEED);
          branch.step(dt, broken ? 0 : SPEED);
        });
      }
    },
    {
      // the key point
      run: async function (D) {
        const { lamps, flow } = circuit(D, [CX]);
        D.switchSymbol(SW1, SW2, BOTTOM);
        lamps[0].set(1);
        sentence(D, M, D.t("closedOn"), { class: M.sentence, x: CX, y: M.sum });
        D.cheer();
        await D.loop((s, dt) => flow.step(dt, SPEED));
      }
    }
  ];
}

export default {
  accent: "green",
  tools: drawTools,
  scenes: scenes(PC),
  phone: { viewBox: PHONE.viewBox, scenes: scenes(PHONE) }
};
