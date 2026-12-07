import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const L = 120, R = 480, TOP = 80, BOTTOM = 270;   // Rechteck des Stromkreises
const BAT = 220, SW1 = 360, SW2 = 410;            // Batterie und Schalter (bzw. Lücke) unten
const LONG = 600000, SPEED = 110, linear = t => t;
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
  const flow = withFlow ? D.currentFlow(LOOP, true, 16) : null;   // vor den Lampen: die Punkte laufen hinter ihnen durch
  const lamps = lampXs.map(x => D.lampSymbol(x, TOP));
  return { lamps, flow };
}

const SCENES = [
  {
    // der Stromkreis
    run: async function (D) {
      const { lamps, flow } = circuit(D, [300]);
      D.switchSymbol(SW1, SW2, BOTTOM);
      lamps[0].set(1);
      D.txt(D.t("battery"), { class: "note", x: BAT, y: BOTTOM + 44 });
      D.txt(D.t("lamp"), { class: "note", x: 300, y: TOP - 42 });
      D.txt(D.t("wire"), { class: "note small text-start", x: L + 10, y: 180 });
      await run(D, (s, dt) => flow.step(dt, SPEED));
    }
  },
  {
    // der Schalter
    run: async function (D) {
      const { lamps, flow } = circuit(D, [300]);
      const sw = D.switchSymbol(SW1, SW2, BOTTOM);
      const label = D.txt("", { class: "note note--big", x: 300, y: 190 });
      D.txt(D.t("switch"), { class: "note", x: (SW1 + SW2) / 2, y: BOTTOM + 44 });
      // 3 s zu, dann öffnen, 3 s offen, dann schließen …
      await run(D, (s, dt) => {
        const phase = s % 6, open = phase < 3 ? 0 : Math.min(1, (phase - 3) * 4) * (phase < 5.75 ? 1 : (6 - phase) * 4);
        sw.set(open);
        lamps[0].set(open > 0.05 ? 0 : 1);
        label.textContent = open > 0.05 ? D.t("openOff") : D.t("closedOn");
        flow.step(dt, open > 0.05 ? 0 : SPEED);
      });
    }
  },
  {
    // Leiter oder Isolator
    run: async function (D) {
      const { lamps, flow } = circuit(D, [300]);
      D.el("circle", { cx: SW1, cy: BOTTOM, r: 5, class: "clip" });
      D.el("circle", { cx: SW2, cy: BOTTOM, r: 5, class: "clip" });
      const holder = D.el("g", {}), title = D.txt("", { class: "note note--big", x: 300, y: 175 });
      const verdict = D.txt("", { class: "note", x: 300, y: 205 });
      const tests = [["nail", true], ["wood", false], ["paperclip", true], ["eraser", false]];
      await run(D, (s, dt) => {
        const k = Math.floor(s / 3) % tests.length, [thing, conducts] = tests[k];
        if (holder.dataset.thing !== thing) {
          holder.dataset.thing = thing;
          while (holder.firstChild) holder.removeChild(holder.firstChild);
          D.el("rect", { x: SW1 - 8, y: BOTTOM - 7, width: SW2 - SW1 + 16, height: 14, rx: 4, class: "test-thing test-thing--" + thing }, holder);
          title.textContent = D.t(thing);
          verdict.textContent = conducts ? D.t("conductor") : D.t("insulator");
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
      const { lamps } = circuit(D, [300], false);
      D.switchSymbol(SW1, SW2, BOTTOM).set(1);
      lamps[0].set(0);
      const notes = [[D.t("lampSign"), 300, TOP - 42], [D.t("batterySign"), BAT, BOTTOM + 44], [D.t("switchSign"), (SW1 + SW2) / 2, BOTTOM + 44]];
      for (const [text, x, y] of notes) { await D.fadeIn(D.txt(text, { class: "note", x, y, opacity: 0 }), 400); await D.wait(300); }
      D.fadeIn(D.txt(D.t("ruler"), { class: "note small", x: 300, y: 180, opacity: 0 }));
    }
  },
  {
    // hintereinander (unverzweigt)
    run: async function (D) {
      const { lamps, flow } = circuit(D, [240, 360]);
      D.switchSymbol(SW1, SW2, BOTTOM);
      lamps.forEach(lamp => lamp.set(1));
      D.txt(D.t("series"), { class: "note note--big", x: 300, y: 30 });
      let broken = false;
      await run(D, (s, dt) => {
        if (!broken && s > 2.5) {
          broken = true;
          lamps[1].broken();
          lamps.forEach(lamp => lamp.set(0));
          D.fadeIn(D.txt(D.t("allOff"), { class: "note verdict--no", x: 300, y: 185, opacity: 0 }));
        }
        flow.step(dt, broken ? 0 : SPEED);
      });
    }
  },
  {
    // verzweigt
    run: async function (D) {
      const MID = 175;
      const bat = D.batterySymbol(BAT, BOTTOM);
      D.wire([{ x: bat.left, y: BOTTOM }, { x: L, y: BOTTOM }, { x: L, y: TOP }, { x: R, y: TOP }, { x: R, y: BOTTOM }, { x: bat.right, y: BOTTOM }]);
      D.wire([{ x: L, y: MID }, { x: R, y: MID }]);
      D.el("circle", { cx: L, cy: MID, r: 5, class: "node" });
      D.el("circle", { cx: R, cy: MID, r: 5, class: "node" });
      const main = D.currentFlow(LOOP, true, 16), branch = D.currentFlow([{ x: L, y: MID }, { x: R, y: MID }], false, 6);
      const top = D.lampSymbol(300, TOP), mid = D.lampSymbol(300, MID);
      top.set(1); mid.set(1);
      D.txt(D.t("parallel"), { class: "note note--big", x: 300, y: 30 });
      let broken = false;
      await run(D, (s, dt) => {
        if (!broken && s > 2.5) {
          broken = true;
          mid.broken(); mid.set(0);
          D.fadeIn(D.txt(D.t("otherOn"), { class: "note verdict--yes", x: 300, y: 230, opacity: 0 }));
        }
        main.step(dt, SPEED);
        branch.step(dt, broken ? 0 : SPEED);
      });
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      const { lamps, flow } = circuit(D, [300]);
      D.switchSymbol(SW1, SW2, BOTTOM);
      lamps[0].set(1);
      D.txt(D.t("closedOn"), { class: "note note--big", x: 300, y: 185 });
      D.cheer();
      await run(D, (s, dt) => flow.step(dt, SPEED));
    }
  }
];

register("stromkreis", {
  accent: "green",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
