import { bruchErklaerung, br } from "./bruch-rechnung.js";
// Addieren und Subtrahieren: erst das Bausteinbild, dann echte Zahlen.
// Lila = Nenner, blau = erweitern, grün = Zähler addieren oder subtrahieren.
bruchErklaerung("brueche-addieren", [
  async R => { await R.bild("addieren"); R.cheer(); },
  // gleicher Nenner
  async R => {
    await R.rechnung([
      [br("1", [["p", "5"]]), " + ", br("2", [["p", "5"]])],
      ["= ", br([["s", "1 + 2"]], "5")],
      ["= ", br([["s", "3"]], [["d", "5"]])]
    ]);
    R.cheer();
  },
  // verschiedene Nenner: ein Bruch wird erweitert
  async R => {
    await R.rechnung([
      [br("1", [["p", "4"]]), " + ", br("1", [["p", "2"]])],
      ["= ", br("1", "4"), " + ", br(["1", ["m", " · 2"]], ["2", ["m", " · 2"]])],
      ["= ", br("1", [["p", "4"]]), " + ", br("2", [["p", "4"]])],
      ["= ", br([["s", "1 + 2"]], "4"), " = ", br([["s", "3"]], [["d", "4"]])]
    ], true);
    R.cheer();
  },
  // Hauptnenner finden: beide Brüche werden erweitert
  async R => {
    await R.rechnung([
      [br("1", [["p", "4"]]), " + ", br("1", [["p", "6"]])],
      ["= ", br(["1", ["m", " · 3"]], ["4", ["m", " · 3"]]), " + ", br(["1", ["m", " · 2"]], ["6", ["m", " · 2"]])],
      ["= ", br("3", [["p", "12"]]), " + ", br("2", [["p", "12"]])],
      ["= ", br([["s", "3 + 2"]], "12"), " = ", br([["s", "5"]], [["d", "12"]])]
    ], true);
    R.cheer();
  },
  // Subtrahieren geht genauso
  async R => {
    await R.rechnung([
      [br("3", [["p", "4"]]), " − ", br("1", [["p", "2"]])],
      ["= ", br("3", "4"), " − ", br(["1", ["m", " · 2"]], ["2", ["m", " · 2"]])],
      ["= ", br("3", [["p", "4"]]), " − ", br("2", [["p", "4"]])],
      ["= ", br([["s", "3 − 2"]], "4"), " = ", br([["s", "1"]], [["d", "4"]])]
    ], true);
    R.cheer();
  }
], [
  "109 2 382 312",
  "113 17 375 307",
  "99 6 401 328",
  "99 6 401 328",
  "99 6 401 328"
]);
