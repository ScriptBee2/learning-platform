import { bruchErklaerung, br } from "./bruch-rechnung.js";
// Erweitern und Kürzen: erst das Bausteinbild, dann echte Zahlen. Blau = der Faktor oder Teiler und das Ergebnis.
bruchErklaerung("brueche-erweitern", [
  async R => { await R.bild("erweitern"); R.cheer(); },
  async R => {
    await R.rechnung([
      [br("3", "4")],
      ["= ", br(["3", ["m", " · 5"]], ["4", ["m", " · 5"]])],
      ["= ", br([["m", "15"]], [["m", "20"]])]
    ]);
    R.cheer();
  },
  async R => {
    await R.rechnung([
      [br("12", "18")],
      ["= ", br(["12", ["m", " : 6"]], ["18", ["m", " : 6"]])],
      ["= ", br([["m", "2"]], [["m", "3"]])]
    ]);
    R.cheer();
  }
], [
  "113 21 375 307",
  "113 17 375 307",
  "113 17 375 307"
]);
