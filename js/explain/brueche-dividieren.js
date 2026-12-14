import { bruchErklaerung, br } from "./bruch-rechnung.js";
// Dividieren: erst das Bausteinbild, dann echte Zahlen. Gelb = Kehrwert, grün = Zähler, lila = Nenner, blau = kürzen.
bruchErklaerung("brueche-dividieren", [
  async R => { await R.bild("dividieren"); R.cheer(); },
  // der Kehrwert: Zähler und Nenner vertauscht
  async R => {
    await R.rechnung([
      [br("3", "8"), "  →  ", br([["y", "8"]], [["y", "3"]])],
      ["4 = ", br("4", "1"), "  →  ", br([["y", "1"]], [["y", "4"]])]
    ], false, [0, 1]);
    R.cheer();
  },
  async R => {
    await R.rechnung([
      [br("3", "4"), ["y", " : "], br([["y", "3"]], [["y", "8"]])],
      ["= ", br("3", "4"), ["y", " · "], br([["y", "8"]], [["y", "3"]])],
      ["= ", br([["s", "24"]], [["p", "12"]])],
      ["= ", ["m", "2"]]
    ], true);
    R.cheer();
  },
  // durch eine ganze Zahl
  async R => {
    await R.rechnung([
      [br("2", "3"), ["y", " : 4"]],
      ["= ", br("2", "3"), ["y", " · "], br([["y", "1"]], [["y", "4"]])],
      ["= ", br([["s", "2"]], [["p", "12"]])],
      ["= ", br([["m", "1"]], [["m", "6"]])]
    ], true);
    R.cheer();
  }
], [
  "61 -22 478 391",
  "113 17 375 307",
  "108 6 384 314",
  "99 6 401 328"
]);
