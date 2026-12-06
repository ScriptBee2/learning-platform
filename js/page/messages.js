import { startLink } from "../core/navigation.js";
import { backArrowSvg } from "./back-arrow.js";

function showMessage(session, text, backHref) {
  const { t } = session;
  document.title = t("start.documentTitle");
  document.body.className = "page page--hub";
  document.body.innerHTML =
    (backHref ? '<div class="nav-buttons"><a class="back" href="' + backHref + '" aria-label="' + t("common.back") + '">' + backArrowSvg(t("common.backSign")) + '</a></div>' : "") +
    '<header class="hero"><h1 class="hero__title">' + t("start.title") + '</h1><p class="hero__subtitle">' + text + "</p></header>";
  document.body.hidden = false;
}

export function showWelcome(session) {
  showMessage(session, session.t("welcome.text"), null);
}

export function showUnavailable(session) {
  showMessage(session, session.t("unavailable.text"), startLink(session));
}
