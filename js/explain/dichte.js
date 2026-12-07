import { register } from "../engine/explainer.js";
import { physikWerkzeug } from "../physik/zeichnen.js";

const SIZE = 40;   // Kantenlänge eines Würfels (1 cm³) in px

// beschriftete Rechnung, Ergebnis farbig
function result(D, x, y, left, right) {
  const node = D.txt("", { class: "calc", x, y, opacity: 0 });
  D.el("tspan", {}, node).textContent = left + " = ";
  D.el("tspan", { class: "calc__result" }, node).textContent = right;
  return D.fadeIn(node, 500);
}

// 2 · 2 · 2-Block aus Holz oder Eisen; der vordere obere Würfel kommt zuletzt und kann herausgehoben werden
function block(D, x, y, material, parent) {
  return D.cubes(x, y, SIZE, 2, 2, 2, material, parent);
}

const SCENES = [
  {
    // Volumen mit Würfelzucker
    run: async function (D) {
      const one = D.cubes(80, 200, SIZE, 1, 1, 1, "sugar");
      D.txt(D.t("oneCube"), { class: "note", x: 110, y: 230 });
      await D.wait(700);
      const big = D.cubes(240, 260, SIZE, 3, 2, 2, "sugar");
      big.list.forEach(cube => cube.setAttribute("opacity", 0));
      for (const cube of big.list) await D.fadeIn(cube, 160);
      D.txt("3", { class: "note note--big", x: 300, y: 288 });
      D.txt("2", { class: "note note--big", x: 400, y: 266 });
      D.txt("2", { class: "note note--big", x: 222, y: 225 });
      await D.wait(300);
      await result(D, 300, 60, "3 · 2 · 2", "12 " + D.t("cm3"));
    }
  },
  {
    // gleich groß, verschieden schwer
    run: async function (D) {
      const scale = D.balance(300, 320, 170);
      block(D, 0, 0, "wood", scale.left);
      block(D, 0, 0, "iron", scale.right);
      D.txt(D.t("wood"), { class: "note", x: 130, y: 300 });
      D.txt(D.t("iron"), { class: "note", x: 470, y: 300 });
      await D.wait(800);
      await D.tween(1400, t => scale.tilt(14 * t), D.ease.back);
      D.fadeIn(D.txt("4 " + D.t("g"), { class: "note note--big", x: 130, y: 328, opacity: 0 }));
      D.fadeIn(D.txt("64 " + D.t("g"), { class: "note note--big", x: 470, y: 328, opacity: 0 }));
      D.fadeIn(D.txt(D.t("sameSize"), { class: "note", x: 300, y: 30, opacity: 0 }));
    }
  },
  {
    // wie schwer ist 1 cm³?
    run: async function (D) {
      const wood = block(D, 70, 280, "wood"), iron = block(D, 380, 280, "iron");
      D.txt(D.t("wood") + ": 4 " + D.t("g"), { class: "note", x: 130, y: 310 });
      D.txt(D.t("iron") + ": 64 " + D.t("g"), { class: "note", x: 440, y: 310 });
      await D.wait(700);
      const lift = cube => D.tween(800, t => cube.setAttribute("transform", `translate(${30 * t} ${-70 * t})`), D.ease.back);
      await Promise.all([lift(wood.list[7]), lift(iron.list[7])]);
      D.fadeIn(D.txt("1 " + D.t("cm3"), { class: "note text-start", x: 212, y: 160, opacity: 0 }));
      D.fadeIn(D.txt("1 " + D.t("cm3"), { class: "note text-start", x: 522, y: 160, opacity: 0 }));
      await D.wait(400);
      await result(D, 150, 60, "4 " + D.t("g") + " : 8", "0,5 " + D.t("g"));
      await result(D, 450, 60, "64 " + D.t("g") + " : 8", "8 " + D.t("g"));
    }
  },
  {
    // die Formel
    run: async function (D) {
      const formula = D.txt("ρ = m : V", { class: "calc calc--formula", x: 300, y: 110, opacity: 0 });
      await D.fadeIn(formula, 500);
      await D.wait(400);
      await result(D, 300, 200, D.t("wood") + ": 4 " + D.t("g") + " : 8 " + D.t("cm3"), "0,5 " + D.t("gcm3"));
      await result(D, 300, 260, D.t("iron") + ": 64 " + D.t("g") + " : 8 " + D.t("cm3"), "8 " + D.t("gcm3"));
      D.cheer();
    }
  },
  {
    // schwimmen oder sinken
    run: async function (D) {
      const top = 90, bottom = 320, waterY = 150;
      D.tank(60, top, 480, bottom - top, waterY);
      D.txt(D.t("water"), { class: "note small water-label text-start", x: 74, y: 300 });
      const wood = D.el("g", {}), iron = D.el("g", {});
      D.cubes(0, 0, SIZE, 1, 1, 1, "wood", wood);
      D.cubes(0, 0, SIZE, 1, 1, 1, "iron", iron);
      const place = (g, x, y) => g.setAttribute("transform", `translate(${x} ${y})`);
      place(wood, 160, 40); place(iron, 400, 40);
      // Wasser noch einmal halb durchsichtig davor: man sieht, wie tief die Würfel eintauchen
      D.el("rect", { x: 62, y: waterY, width: 476, height: bottom - waterY - 2, class: "water water--front" });
      await D.wait(600);
      // Holz (0,5 g/cm³) taucht zur Hälfte ein, Eisen sinkt bis zum Boden
      await Promise.all([
        D.tween(1300, t => place(wood, 160, 40 + (waterY + SIZE / 2 - 40) * t), D.ease.back),
        D.tween(2200, t => place(iron, 400, 40 + (bottom - 2 - 40) * t))
      ]);
      D.fadeIn(D.txt(D.t("floats"), { class: "note note--big text-start", x: 236, y: 140, opacity: 0 }));
      D.fadeIn(D.txt(D.t("sinks"), { class: "note note--big text-start", x: 476, y: 300, opacity: 0 }));
    }
  },
  {
    // das Wichtigste
    run: async function (D) {
      D.txt("ρ = m : V", { class: "calc calc--formula", x: 300, y: 90 });
      block(D, 110, 290, "wood");
      block(D, 390, 290, "iron");
      D.txt("0,5 " + D.t("gcm3"), { class: "note note--big", x: 170, y: 322 });
      D.txt("8 " + D.t("gcm3"), { class: "note note--big", x: 450, y: 322 });
      D.txt(D.t("light"), { class: "note small", x: 170, y: 160 });
      D.txt(D.t("heavy"), { class: "note small", x: 450, y: 160 });
      D.cheer();
    }
  }
];

register("dichte", {
  accent: "purple",
  werkzeug: physikWerkzeug,
  scenes: SCENES
});
