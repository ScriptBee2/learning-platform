import "../core/svg-icon.js";
import { escapeHtml } from "../core/dom.js";
import { siteUrl } from "../core/site.js";

// Leichte Schräglage je Zettel, reihum: wirkt hingelegt statt ausgerichtet (für beliebig viele Zettel)
const TILT = [-1.5, 0.8, -0.5, 1.2, -1, 0.6];

// Auswahl-Zettel der Start- und Fachseiten.
// kind "stack": Post-it-Stapel (Startseite, ein Fach), kind "card": karierte Karteikarte (Fachseite, ein Thema).
// accent ist die Fachfarbe; auf der Fachseite tragen alle Karten die Farbe des Fachs.
export function choiceCardHtml({ href, accent, icon, title, text, draft, index = 0, kind = "stack" }, t) {
  const tilt = "--r:" + TILT[index % TILT.length] + "deg";
  const badge = draft ? '<span class="badge">' + t("card.draft") + "</span>" : "";
  const textHtml = text ? '<p class="choice__text">' + escapeHtml(text) + "</p>" : "";
  const inner =
    '<div class="choice__icon" aria-hidden="true"><svg-icon src="' + siteUrl(icon).href + '"></svg-icon></div>' +
    '<h2 class="choice__title">' + escapeHtml(title) + "</h2>" +
    textHtml +
    badge;
  if (kind === "card") {
    return '<a class="choice choice--card accent-' + accent + '" style="' + tilt + '" href="' + escapeHtml(href) + '">' + inner + "</a>";
  }
  return '<div class="stack accent-' + accent + '" style="' + tilt + '">' +
    '<span class="stack__sheet" aria-hidden="true"></span><span class="stack__sheet" aria-hidden="true"></span>' +
    '<a class="choice choice--postit" href="' + escapeHtml(href) + '">' + inner + "</a>" +
  "</div>";
}
