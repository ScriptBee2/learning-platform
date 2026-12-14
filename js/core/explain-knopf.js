// Knöpfe, die eine Schritt-für-Schritt-Erklärung öffnen (data-explain, siehe js/engine/explainer.js).
// Ein Knopf: zweizeilig mit rundem Play-Punkt. Mehrere Erklärungen: je Thema eine Zeile, die selbst der Knopf ist.
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l15-8.5z"/></svg>';

export function explainKnopf(id, t) {
  return '<button type="button" class="sfs-knopf" data-explain="' + id + '">' +
    '<span class="sfs-punkt">' + PLAY + "</span>" +
    '<span class="sfs-knopf__text"><b>' + t("lernkarten.explain") + "</b><small>" + t("lernkarten.explainSub") + "</small></span></button>";
}

export function explainZeilen(eintraege) {
  return '<ul class="sfs-zeilen">' + eintraege.map(e =>
    '<li><button type="button" class="sfs-zeile" data-explain="' + e.id + '">' + e.label +
    '<span class="sfs-punkt">' + PLAY + "</span></button></li>").join("") + "</ul>";
}
