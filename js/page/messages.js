import { startLink } from "../core/navigation.js";
import { siteUrl } from "../core/site.js";
import { escapeHtml } from "../core/dom.js";
import { loadFigure, MASCOT_TYPES } from "../core/mascot.js";
import { backArrowSvg } from "./back-arrow.js";

const WELCOME_NOTES = [
  { key: "rules", accent: "blue", tilt: -1.5 },
  { key: "cards", accent: "yellow", tilt: 0.8 },
  { key: "games", accent: "red", tilt: -0.5 },
  { key: "mascot", accent: "green", tilt: 1.2 }
];

function showMessage(session, text, backHref) {
  const { t } = session;
  document.title = t("start.documentTitle");
  document.body.className = "page page--hub";
  document.body.innerHTML =
    (backHref ? '<div class="nav-buttons"><a class="back" href="' + backHref + '" aria-label="' + t("common.back") + '">' + backArrowSvg(t("common.backSign")) + '</a></div>' : "") +
    '<header class="hero"><h1 class="hero__title">' + t("start.title") + '</h1><p class="hero__subtitle">' + text + "</p></header>";
  document.body.hidden = false;
}

/* Seite ohne (gültige) ID: kurz zeigen, was NUBNUB ist. Die Zettel sind keine Links. */
export function showWelcome(session) {
  const { t } = session;
  document.title = t("start.documentTitle");
  document.body.className = "page page--hub page--welcome";
  document.body.innerHTML =
    '<header class="hero"><h1 class="hero__title"><img class="hero__logo" src="' + siteUrl("assets/logo/nubnub.svg").href + '" alt="">' +
      '<span class="sr-only">' + t("start.title") + '</span></h1><p class="hero__subtitle welcome__lead">' + escapeHtml(t("welcome.text")) + "</p></header>" +
    '<main class="choices welcome__notes">' +
      WELCOME_NOTES.map(note =>
        '<div class="stack accent-' + note.accent + '" style="--r:' + note.tilt + 'deg">' +
          '<span class="stack__sheet" aria-hidden="true"></span><span class="stack__sheet" aria-hidden="true"></span>' +
          '<div class="choice choice--postit welcome__note"><h2 class="choice__title">' + escapeHtml(t(`welcome.${note.key}.title`)) + "</h2>" +
          '<p class="choice__text">' + escapeHtml(t(`welcome.${note.key}.text`)) + "</p></div>" +
        "</div>").join("") +
    "</main>" +
    '<div class="welcome__mascots" aria-hidden="true">' + MASCOT_TYPES.map(() => "<div></div>").join("") + "</div>";
  document.body.hidden = false;
  const slots = document.querySelectorAll(".welcome__mascots > div");
  MASCOT_TYPES.forEach((typ, i) => loadFigure(typ).then(figure => {
    slots[i].innerHTML = '<div class="' + typ + '-stage"></div>';
    figure.create(slots[i].firstChild, { mood: "great" });
  }).catch(() => {}));
}

export function showUnavailable(session) {
  showMessage(session, session.t("unavailable.text"), startLink(session));
}
