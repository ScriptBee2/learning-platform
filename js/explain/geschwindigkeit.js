import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

// Ein Maßblatt je Bühne: PC quer (600 × 340), Handy hoch (260 × 270), wie bei Licht-Schatten.
const PC = {
  scale: { x0: 50, km: 5 },             // A bei x = 50, 5 px pro km
  roadY: 230,
  clock: { x: 520, y: 70 },
  race: { carY: 130, busY: 250, clock: { x: 520, y: 60 } },   // wer ist schneller?
  calc: { perHour: [300, 80], longer: [260, 90], pause: [230, 90] },
  formula: [300, 80]
};
const HANDY = {
  viewBox: "0 0 260 270",
  scale: { x0: 24, km: 2.1 },           // 100 km passen in die Breite
  roadY: 192,
  clock: { x: 222, y: 80 },             // Uhr rechts unter der Rechnung
  race: { carY: 110, busY: 210, clock: { x: 215, y: 45 } },
  calc: { perHour: [130, 28], longer: [130, 28], pause: [130, 28] },   // Rechnung oben über die ganze Breite
  formula: [130, 50]
};
const ROAD_KM = 100;
const linear = t => t;

function units(D) { return { h: D.t("h"), min: D.t("min") }; }
function km(D, n) { return n + " " + D.t("km"); }
function hours(D, n) { return n + " " + D.t("h"); }

// Fahrzeug fährt von km a nach b, die Uhr von h0 nach h1
function drive(D, vehicle, clock, a, b, h0, h1, ms) {
  return D.tween(ms, t => { vehicle.at(a + (b - a) * t); clock.set(h0 + (h1 - h0) * t); }, linear);
}

// große Rechnung oben, das Ergebnis blau
function result(D, [x, y], left, right) {
  const node = D.txt("", { class: "calc", x, y, opacity: 0 });
  D.el("tspan", {}, node).textContent = left + " = ";
  D.el("tspan", { class: "calc__result" }, node).textContent = right;
  return D.fadeIn(node, 500);
}

function szenen(M) {
  const SCALE = M.scale, ROAD_Y = M.roadY;

  function route(D, withB) {
    D.street(SCALE, ROAD_Y, ROAD_KM);
    D.place(SCALE, 0, ROAD_Y, D.t("a"));
    if (withB) D.place(SCALE, 60, ROAD_Y, D.t("b"));
  }

  return [
    {
      // ein Bus fährt von A nach B
      run: async function (D) {
        route(D, true);
        const clock = D.clock(M.clock.x, M.clock.y, units(D)), bus = D.vehicle(SCALE, "bus", ROAD_Y);
        await D.wait(600);
        await drive(D, bus, clock, 0, 60, 0, 2, 3200);
        D.brace(SCALE, 0, 60, ROAD_Y + 30, km(D, 60));
      }
    },
    {
      // wer ist schneller?
      run: async function (D) {
        const { carY, busY } = M.race;
        D.street(SCALE, carY, ROAD_KM);
        D.street(SCALE, busY, ROAD_KM);
        D.txt(D.t("car"), { class: "note small text-start", x: SCALE.x0 - 6, y: carY + 44 });
        D.txt(D.t("bus"), { class: "note small text-start", x: SCALE.x0 - 6, y: busY + 44 });
        const clock = D.clock(M.race.clock.x, M.race.clock.y, units(D));
        const car = D.vehicle(SCALE, "car", carY), bus = D.vehicle(SCALE, "bus", busY);
        await D.wait(600);
        await D.tween(3000, t => { car.at(60 * t); bus.at(30 * t); clock.set(t); }, linear);
        D.fadeIn(D.txt(km(D, 60), { class: "hour-piece__km", x: SCALE.x0 + 60 * SCALE.km, y: carY + 44, opacity: 0 }));
        D.fadeIn(D.txt(km(D, 30), { class: "hour-piece__km", x: SCALE.x0 + 30 * SCALE.km, y: busY + 44, opacity: 0 }));
      }
    },
    {
      // wie weit in 1 Stunde?
      run: async function (D) {
        route(D, true);
        const pieces = D.hourPieces(SCALE, ROAD_Y, 2, 30, 0, 0, hours(D, 1), km(D, 30));
        pieces.setAttribute("opacity", 0);
        await D.fadeIn(pieces, 900);
        await D.wait(500);
        await result(D, M.calc.perHour, km(D, 60) + " : " + hours(D, 2), km(D, 30).replace(D.t("km"), D.t("kmh")));
        D.cheer();
      }
    },
    {
      // länger fahren
      run: async function (D) {
        route(D, false);
        const clock = D.clock(M.clock.x, M.clock.y, units(D)), bus = D.vehicle(SCALE, "bus", ROAD_Y);
        await D.wait(500);
        for (let k = 0; k < 3; k++) {
          await drive(D, bus, clock, k * 30, (k + 1) * 30, k, k + 1, 1300);
          const piece = D.hourPieces(SCALE, ROAD_Y, 1, 30, k * 30, k, hours(D, 1), km(D, 30));
          piece.setAttribute("opacity", 0);
          D.fadeIn(piece, 300);
        }
        await D.wait(300);
        await result(D, M.calc.longer, "3 · " + km(D, 30), km(D, 90));
      }
    },
    {
      // Pausen zählen mit
      run: async function (D) {
        route(D, true);
        const clock = D.clock(M.clock.x, M.clock.y, units(D)), bus = D.vehicle(SCALE, "bus", ROAD_Y);
        await D.wait(500);
        await drive(D, bus, clock, 0, 30, 0, 1, 1500);
        const pause = D.txt(D.t("pause"), { class: "pause-label", x: SCALE.x0 + 30 * SCALE.km, y: ROAD_Y - 58 });
        await D.tween(1500, t => { clock.set(1 + t); pause.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.cos(t * Math.PI * 3))); }, linear);
        pause.setAttribute("opacity", 1);
        await drive(D, bus, clock, 30, 60, 2, 3, 1500);
        D.brace(SCALE, 0, 60, ROAD_Y + 30, km(D, 60));
        await result(D, M.calc.pause, km(D, 60) + " : " + hours(D, 3), "20 " + D.t("kmh"));
      }
    },
    {
      // das Wichtigste
      run: async function (D) {
        route(D, true);
        D.hourPieces(SCALE, ROAD_Y, 2, 30, 0, 0, hours(D, 1), km(D, 30));
        D.vehicle(SCALE, "bus", ROAD_Y).at(60);
        const formula = D.txt("v = s : t", { class: "calc calc--formula", x: M.formula[0], y: M.formula[1], opacity: 0 });
        await D.fadeIn(formula, 500);
        D.cheer();
      }
    }
  ];
}

register("geschwindigkeit", {
  // Ausschnitt je PC-Szene (null = ganze Bühne), gemessen am genutzten Bereich
  ausschnitte: [
    null,
    null,
    "26 -44 548 448",
    null,
    null,
    "26 -48 548 448"
  ],
  accent: "blue",
  werkzeug: physikWerkzeug,
  scenes: szenen(PC),
  handy: { viewBox: HANDY.viewBox, scenes: szenen(HANDY) }
});
