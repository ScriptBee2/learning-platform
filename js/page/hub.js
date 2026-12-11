import { isVisible } from "../core/profile.js";
import { startLink, modulLink } from "../core/navigation.js";
import { escapeHtml } from "../core/dom.js";
import { choiceCardHtml } from "./cards.js";
import { showUnavailable } from "./messages.js";
import { backArrowSvg } from "./back-arrow.js";

export function renderHub(session, fachId) {
  const { catalog, profile, t, text } = session;
  const fach = catalog.findFach(fachId);
  const module = fach ? catalog.moduleOfFach(fach.id).filter(modul => isVisible(modul, profile)) : [];
  if (module.length === 0) {
    showUnavailable(session);
    return;
  }

  document.title = text(fach.titel);
  document.body.className = "page page--hub page--fach";
  document.body.innerHTML =
    '<div class="nav-buttons"><a class="back" href="' + startLink(session) + '" aria-label="' + t("common.back") + '">' + backArrowSvg(t("common.backSign")) + '</a></div>' +
    '<header class="hero"><h1 class="hero__title">' + escapeHtml(text(fach.titel)) + "</h1></header>" +
    '<main class="choices choices--cards">' +
      module.map((modul, index) => choiceCardHtml({
        index,
        kind: "card",
        href: modulLink(modul, session),
        accent: fach.accent,   // Fachfarbe statt Themenfarbe: Mathe bleibt lila
        icon: modul.icon,
        title: text(modul.titel),
        text: text(modul.text),
        draft: modul.draft
      }, t)).join("") +
    "</main>";
}
