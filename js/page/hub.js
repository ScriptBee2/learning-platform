import { isVisible } from "../core/profile.js";
import { startLink, modulLink } from "../core/navigation.js";
import { escapeHtml } from "../core/dom.js";
import { choiceCardHtml } from "./cards.js";
import { showUnavailable } from "./messages.js";

export function renderHub(session, fachId) {
  const { catalog, profile, t, text } = session;
  const fach = catalog.findFach(fachId);
  const module = fach ? catalog.moduleOfFach(fach.id).filter(modul => isVisible(modul, profile)) : [];
  if (module.length === 0) {
    showUnavailable(session);
    return;
  }

  document.title = text(fach.titel);
  document.body.className = "page page--hub";
  document.body.innerHTML =
    '<a class="back" href="' + startLink(session) + '">&#8592; ' + t("common.back") + "</a>" +
    '<header class="hero"><h1 class="hero__title">' + escapeHtml(text(fach.titel)) + '</h1><p class="hero__subtitle">' + t("hub.subtitle") + "</p></header>" +
    '<main class="choices">' +
      module.map(modul => choiceCardHtml({
        href: modulLink(modul, session),
        accent: modul.accent,
        icon: modul.icon,
        title: text(modul.titel),
        text: text(modul.text),
        draft: modul.draft
      }, t)).join("") +
    "</main>";
}
