import { bruchErklaerung, br } from "./bruch-rechnung.js";
// Multiplizieren: erst das Bausteinbild, dann echte Zahlen. Grün = Zähler, lila = Nenner, blau = kürzen.
bruchErklaerung("brueche-multiplizieren", [
  async R => { await R.bild("multiplizieren"); R.cheer(); },
  async R => {
    await R.rechnung([
      [br("2", "3"), " · ", br("4", "5")],
      ["= ", br([["s", "2 · 4"]], [["p", "3 · 5"]])],
      ["= ", br([["s", "8"]], [["p", "15"]])]
    ]);
    R.cheer();
  },
  // ganze Zahl mal Bruch: die ganze Zahl als Bruch mit dem Nenner 1
  async R => {
    await R.rechnung([
      ["3 · ", br("2", "5")],
      ["= ", br([["d", "3"]], [["d", "1"]]), " · ", br("2", "5")],
      ["= ", br([["s", "3 · 2"]], [["p", "1 · 5"]])],
      ["= ", br([["s", "6"]], [["p", "5"]])]
    ], true);
    R.cheer();
  },
  // zum Schluss kürzen
  async R => {
    await R.rechnung([
      [br("3", "4"), " · ", br("2", "9")],
      ["= ", br([["s", "3 · 2"]], [["p", "4 · 9"]])],
      ["= ", br([["s", "6"]], [["p", "36"]])],
      ["= ", br(["6", ["m", " : 6"]], ["36", ["m", " : 6"]])],
      ["= ", br([["m", "1"]], [["m", "6"]])]
    ], true);
    R.cheer();
  }
], [
  "72 -13 456 373",
  "113 17 375 307",
  "99 6 401 328",
  "77 -12 445 364"
]);
