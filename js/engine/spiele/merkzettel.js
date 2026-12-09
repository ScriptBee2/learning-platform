// Merkzettel für die Auswertung der Wortarten-Spiele: lief die Runde schlecht (weniger als die Hälfte),
// werden die Wortarten der Runde noch einmal erklärt – Merksatz und 2–3 Beispiele aus der Spieldatei
// (arten.<key>.merksatz / .beispiele). Der Zettel trägt die Farbe des Spiels, nicht die der Wortart.
// Mehrere Wortarten: ein Zettel mit Reitern (wie bei einer Kartei). Alle Seiten liegen übereinander,
// der Zettel ist so hoch wie die längste – beim Umschalten hüpft nichts. Umschalten ohne Skript (Radio-Knöpfe).
let zaehler = 0;

export function merkzettelHtml(arten, keys, t) {
  const liste = keys.filter(key => arten[key]?.merksatz);
  if (!liste.length) return "";
  const name = "spielMerk" + (++zaehler);
  const reiter = liste.length > 1
    ? '<div class="spiel-merk__tabs">' + liste.map((key, i) =>
        '<label class="spiel-merk__tab"><input type="radio" name="' + name + '"' + (i === 0 ? " checked" : "") + ">" +
        arten[key].label + "</label>").join("") + "</div>"
    : "";
  const seiten = liste.map(key => {
    const art = arten[key];
    const beispiele = (art.beispiele || []).map(b => "<li>" + b + "</li>").join("");
    return '<div class="spiel-merk__page">' +
      '<p class="spiel-merk__art">' + art.label + (art.hint ? " <span>" + art.hint + "</span>" : "") + "</p>" +
      '<p class="spiel-merk__satz">' + art.merksatz + "</p>" +
      (beispiele ? '<ul class="spiel-merk__bsp">' + beispiele + "</ul>" : "") +
    "</div>";
  }).join("");
  return '<p class="spiel-merk__title">' + t("spiele.explainTitle") + "</p>" +
    '<div class="spiel-merk paper">' + reiter + '<div class="spiel-merk__pages">' + seiten + "</div></div>";
}

// Auswertung zusammensetzen. Mit Merkzettel: Kopf (Maskottchen, Ergebnis), Zettel und Knöpfe in einem Raster,
// das ohne Scrollen passt – am PC Zettel rechts neben Kopf und Knöpfen, auf dem Handy untereinander.
export function ergebnisHtml(kopfHtml, merkHtml, knoepfeHtml) {
  if (!merkHtml) return kopfHtml + knoepfeHtml;
  return '<div class="spiel-result">' +
    '<div class="spiel-result__head">' + kopfHtml + "</div>" +
    '<div class="spiel-result__merk">' + merkHtml + "</div>" +
    '<div class="spiel-result__btns">' + knoepfeHtml + "</div>" +
  "</div>";
}
