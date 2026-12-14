import { bruchErklaerung, br } from "./bruch-rechnung.js";
// Ein Beispiel mit allem. Jede Szene zeigt zuerst ihre Ausgangszeile, darunter ist grau, was gerade nicht
// interessiert. Rot = Klammer, lila = Nenner, grün = Zähler, gelb = Kehrwert, blau = kürzen.
const klammerRot = [["k", "("], br([["k", "1"]], [["k", "2"]]), ["k", " + "], br([["k", "1"]], [["k", "4"]]), ["k", ")"]];
const rest = [" : ", br("3", "8"), " − ", br("1", "2")];

bruchErklaerung("brueche-zusammen", [
  // die Aufgabe
  async R => { await R.rechnung([["(", br("1", "2"), " + ", br("1", "4"), ")", ...rest]], true); R.cheer(); },
  // erst die Klammer: Hauptnenner bilden, dann die Zähler addieren
  async R => {
    await R.rechnung([
      [...klammerRot, ...rest],
      ["= (", br([["s", "2"]], [["p", "4"]]), " + ", br([["s", "1"]], [["p", "4"]]), ")", ...rest],
      ["= ", br([["s", "3"]], "4"), ...rest]
    ], true);
    R.cheer();
  },
  // dann dividieren: mit dem Kehrwert multiplizieren und kürzen
  async R => {
    await R.rechnung([
      [br("3", "4"), ["y", " : "], br([["y", "3"]], [["y", "8"]]), " − ", br("1", "2")],
      ["= ", br("3", "4"), ["y", " · "], br([["y", "8"]], [["y", "3"]]), " − ", br("1", "2")],
      ["= ", ["m", "2"], " − ", br("1", "2")]
    ], true);
    R.cheer();
  },
  // zum Schluss subtrahieren: Hauptnenner bilden, dann die Zähler subtrahieren
  async R => {
    await R.rechnung([
      ["2 − ", br("1", "2")],
      ["= ", br("4", [["p", "2"]]), " − ", br("1", [["p", "2"]])],
      ["= ", br([["s", "3"]], [["d", "2"]])]
    ], true);
    R.cheer();
  },
  // die ganze Rechnung, das Ergebnis hervorgehoben
  async R => {
    await R.rechnung([
      ["(", br("1", "2"), " + ", br("1", "4"), ")", ...rest],
      ["= ", br("3", "4"), ...rest],
      ["= ", br("3", "4"), " · ", br("8", "3"), " − ", br("1", "2")],
      ["= 2 − ", br("1", "2")],
      ["= ", br([["d", "3"]], [["d", "2"]])]
    ], true);
    R.cheer();
  }
], [
  "113 17 375 307",
  "113 17 375 307",
  "113 17 375 307",
  "113 17 375 307",
  "77 -12 445 364"
]);
