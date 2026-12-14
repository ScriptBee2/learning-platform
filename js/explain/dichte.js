import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
// Auf dem Handy sind die Würfel kleiner (28 statt 40), die Schrift bleibt gleich groß.
const PC = {
  size: 40,                                         // Kantenlänge eines Würfels (1 cm³)
  volume: {                                         // Volumen mit Würfelzucker
    one: [80, 200], oneLabel: [110, 230], big: [240, 260],
    marks: [[300, 288], [400, 266], [222, 225]],    // 3, 2 (Tiefe), 2 (Höhe)
    calc: [300, 60]
  },
  balance: { k: 1, dx: 0, dy: 0, wood: [130, 300], iron: [470, 300], weightDy: 28, same: [300, 30] },
  lift: {                                           // wie schwer ist 1 cm³?
    wood: [70, 280], iron: [380, 280], labelDy: 30, labelDx: [60, 60],
    move: [30, -70], cm3: [[212, 160], [522, 160]], cm3Cls: "note text-start",
    calc: [[150, 60], [450, 60]]
  },
  formula: { at: [300, 110], rows: [[300, 200], [300, 260]], lines: false },
  swim: {
    tank: [60, 90, 480, 320], waterY: 150, waterLabel: [74, 300],
    wood: 160, iron: 400, start: 40, floats: [236, 140], sinks: [476, 300]
  },
  sum: {
    formula: [300, 90], wood: [110, 290], iron: [390, 290],
    value: [[170, 322], [450, 322]], word: [[170, 160], [450, 160]]
  }
};
const HANDY = {
  viewBox: "0 0 260 270",
  size: 28,
  volume: {
    one: [20, 140], oneLabel: [41, 166], big: [100, 220],
    marks: [[142, 244], [214, 222], [86, 196]],
    calc: [130, 40]
  },
  // Waage aus dem PC-Bild verkleinert, die Schrift darum herum in voller Größe
  balance: { k: 0.43, dx: 1, dy: 62, wood: [60, 222], iron: [203, 222], weightDy: 24, same: [130, 30] },
  lift: {
    wood: [20, 220], iron: [150, 220], labelDy: 24, labelDx: [36, 42],
    move: [20, -48], cm3: [[88, 98], [218, 98]], cm3Cls: "note",   // über dem gehobenen Würfel
    calc: [[130, 28], [130, 56]]                     // beide Rechnungen untereinander
  },
  formula: { at: [130, 46], rows: [[130, 110], [130, 190]], lines: true },   // Rechnungen zweizeilig
  swim: {
    tank: [10, 60, 240, 260], waterY: 110, waterLabel: [20, 250],
    wood: 50, iron: 140, start: 16, floats: [102, 100], sinks: [192, 250]
  },
  sum: {
    formula: [130, 46], wood: [20, 200], iron: [150, 200],
    value: [[55, 226], [185, 226]], word: [[55, 116], [185, 116]]
  }
};

// beschriftete Rechnung, Ergebnis farbig; zweizeilig: „= Ergebnis“ in der zweiten Zeile
function result(D, [x, y], left, right, zweizeilig) {
  const node = D.txt("", { class: "calc", x, y, opacity: 0 });
  if (zweizeilig) {
    D.el("tspan", { x }, node).textContent = left;
    D.el("tspan", { x, dy: "1.3em" }, node).textContent = "= ";
  } else {
    D.el("tspan", {}, node).textContent = left + " = ";
  }
  D.el("tspan", { class: "calc__result" }, node).textContent = right;
  return D.fadeIn(node, 500);
}

// zeichnet draw() verkleinert um k, verschoben um (dx, dy); k = 1 zeichnet unverändert
function skaliert(D, k, dx, dy, draw) {
  if (k === 1) return draw();
  const before = D.svg.childNodes.length, out = draw();
  const added = [...D.svg.childNodes].slice(before);
  const g = D.el("g", { transform: `translate(${dx} ${dy}) scale(${k})` });
  added.forEach(node => g.appendChild(node));
  return out;
}

function szenen(M) {
  const SIZE = M.size;

  // 2 · 2 · 2-Block aus Holz oder Eisen; der vordere obere Würfel kommt zuletzt und kann herausgehoben werden
  function block(D, x, y, material, parent, size = SIZE) {
    return D.cubes(x, y, size, 2, 2, 2, material, parent);
  }

  return [
    {
      // Volumen mit Würfelzucker
      run: async function (D) {
        const V = M.volume;
        D.cubes(V.one[0], V.one[1], SIZE, 1, 1, 1, "sugar");
        D.txt(D.t("oneCube"), { class: "note", x: V.oneLabel[0], y: V.oneLabel[1] });
        await D.wait(700);
        const big = D.cubes(V.big[0], V.big[1], SIZE, 3, 2, 2, "sugar");
        big.list.forEach(cube => cube.setAttribute("opacity", 0));
        for (const cube of big.list) await D.fadeIn(cube, 160);
        ["3", "2", "2"].forEach((n, i) => D.txt(n, { class: "note note--big", x: V.marks[i][0], y: V.marks[i][1] }));
        await D.wait(300);
        await result(D, V.calc, "3 · 2 · 2", "12 " + D.t("cm3"));
      }
    },
    {
      // gleich groß, verschieden schwer
      run: async function (D) {
        const B = M.balance;
        // Würfel in der PC-Größe: die ganze Waage wird auf dem Handy als Bild verkleinert
        const scale = skaliert(D, B.k, B.dx, B.dy, () => {
          const s = D.balance(300, 320, 170);
          block(D, 0, 0, "wood", s.left, 40);
          block(D, 0, 0, "iron", s.right, 40);
          return s;
        });
        D.txt(D.t("wood"), { class: "note", x: B.wood[0], y: B.wood[1] });
        D.txt(D.t("iron"), { class: "note", x: B.iron[0], y: B.iron[1] });
        await D.wait(800);
        await D.tween(1400, t => scale.tilt(14 * t), D.ease.back);
        D.fadeIn(D.txt("4 " + D.t("g"), { class: "note note--big", x: B.wood[0], y: B.wood[1] + B.weightDy, opacity: 0 }));
        D.fadeIn(D.txt("64 " + D.t("g"), { class: "note note--big", x: B.iron[0], y: B.iron[1] + B.weightDy, opacity: 0 }));
        D.fadeIn(D.txt(D.t("sameSize"), { class: "note", x: B.same[0], y: B.same[1], opacity: 0 }));
      }
    },
    {
      // wie schwer ist 1 cm³?
      run: async function (D) {
        const L = M.lift;
        const wood = block(D, L.wood[0], L.wood[1], "wood"), iron = block(D, L.iron[0], L.iron[1], "iron");
        D.txt(D.t("wood") + ": 4 " + D.t("g"), { class: "note", x: L.wood[0] + L.labelDx[0], y: L.wood[1] + L.labelDy });
        D.txt(D.t("iron") + ": 64 " + D.t("g"), { class: "note", x: L.iron[0] + L.labelDx[1], y: L.iron[1] + L.labelDy });
        await D.wait(700);
        const lift = cube => D.tween(800, t => cube.setAttribute("transform", `translate(${L.move[0] * t} ${L.move[1] * t})`), D.ease.back);
        await Promise.all([lift(wood.list[7]), lift(iron.list[7])]);
        L.cm3.forEach(([x, y]) => D.fadeIn(D.txt("1 " + D.t("cm3"), { class: L.cm3Cls, x, y, opacity: 0 })));
        await D.wait(400);
        await result(D, L.calc[0], "4 " + D.t("g") + " : 8", "0,5 " + D.t("g"));
        await result(D, L.calc[1], "64 " + D.t("g") + " : 8", "8 " + D.t("g"));
      }
    },
    {
      // die Formel
      run: async function (D) {
        const F = M.formula;
        const formula = D.txt("ρ = m : V", { class: "calc calc--formula", x: F.at[0], y: F.at[1], opacity: 0 });
        await D.fadeIn(formula, 500);
        await D.wait(400);
        await result(D, F.rows[0], D.t("wood") + ": 4 " + D.t("g") + " : 8 " + D.t("cm3"), "0,5 " + D.t("gcm3"), F.lines);
        await result(D, F.rows[1], D.t("iron") + ": 64 " + D.t("g") + " : 8 " + D.t("cm3"), "8 " + D.t("gcm3"), F.lines);
        D.cheer();
      }
    },
    {
      // schwimmen oder sinken
      run: async function (D) {
        const S = M.swim, [left, top, width, bottom] = S.tank, waterY = S.waterY;
        D.tank(left, top, width, bottom - top, waterY);
        D.txt(D.t("water"), { class: "note small water-label text-start", x: S.waterLabel[0], y: S.waterLabel[1] });
        const wood = D.el("g", {}), iron = D.el("g", {});
        D.cubes(0, 0, SIZE, 1, 1, 1, "wood", wood);
        D.cubes(0, 0, SIZE, 1, 1, 1, "iron", iron);
        const place = (g, x, y) => g.setAttribute("transform", `translate(${x} ${y})`);
        place(wood, S.wood, S.start); place(iron, S.iron, S.start);
        // Wasser noch einmal halb durchsichtig davor: man sieht, wie tief die Würfel eintauchen
        D.el("rect", { x: left + 2, y: waterY, width: width - 4, height: bottom - waterY - 2, class: "water water--front" });
        await D.wait(600);
        // Holz (0,5 g/cm³) taucht zur Hälfte ein, Eisen sinkt bis zum Boden
        await Promise.all([
          D.tween(1300, t => place(wood, S.wood, S.start + (waterY + SIZE / 2 - S.start) * t), D.ease.back),
          D.tween(2200, t => place(iron, S.iron, S.start + (bottom - 2 - S.start) * t))
        ]);
        D.fadeIn(D.txt(D.t("floats"), { class: "note note--big text-start", x: S.floats[0], y: S.floats[1], opacity: 0 }));
        D.fadeIn(D.txt(D.t("sinks"), { class: "note note--big text-start", x: S.sinks[0], y: S.sinks[1], opacity: 0 }));
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        const U = M.sum;
        D.txt("ρ = m : V", { class: "calc calc--formula", x: U.formula[0], y: U.formula[1] });
        block(D, U.wood[0], U.wood[1], "wood");
        block(D, U.iron[0], U.iron[1], "iron");
        D.txt("0,5 " + D.t("gcm3"), { class: "note note--big", x: U.value[0][0], y: U.value[0][1] });
        D.txt("8 " + D.t("gcm3"), { class: "note note--big", x: U.value[1][0], y: U.value[1][1] });
        D.txt(D.t("light"), { class: "note small", x: U.word[0][0], y: U.word[0][1] });
        D.txt(D.t("heavy"), { class: "note small", x: U.word[1][0], y: U.word[1][1] });
        D.cheer();
      }
    }
  ];
}

register("dichte", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    "58 13 375 307",
    "34 -44 532 435",
    "45 -46 542 443",
    "100 11 400 327",
    "46 -48 508 415",
    "96 19 428 350"
  ],
  accent: "purple",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
