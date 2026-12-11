import { startSession, withLanguage } from "../core/session.js";
import { contentLanguage, loadModulContent } from "../core/catalog.js";
import { isVisible } from "../core/profile.js";
import { hubLink, startLink } from "../core/navigation.js";
import { initSidebar } from "../core/sidebar.js";
import { translateDom } from "../core/dom.js";
import { createTranslator } from "../core/i18n.js";
import { loadExplanations, initExplainer, openFromHash } from "../engine/explainer.js";
import { showWelcome, showUnavailable } from "./messages.js";
import { runPage } from "./startup.js";
import { backArrowSvg, homeButtonSvg } from "./back-arrow.js";

async function enter(modulId) {
  const session = await startSession(location.search);
  const modul = session.catalog.findModul(modulId);
  if (!modul) throw new Error(`Unknown module: ${modulId}`);
  if (!session.profile) {
    await showWelcome(session);
    return null;
  }
  if (!isVisible(modul, session.profile)) {
    showUnavailable(session);
    return null;
  }

  const pageSession = await withLanguage(session, contentLanguage(modul, session.lang));
  const [content] = await Promise.all([loadModulContent(modul, pageSession.lang), loadExplanations(modul.explain, pageSession.lang)]);
  document.querySelector(".back").href = hubLink(session.catalog.findFach(modul.fach), pageSession);
  const texts = createTranslator(content.texte, pageSession.t);
  translateDom(document.documentElement, texts);
  const back = document.querySelector(".back");
  back.innerHTML = backArrowSvg(pageSession.t("common.backSign"));
  back.setAttribute("aria-label", pageSession.t("common.back"));
  document.querySelector(".home").href = startLink(pageSession);
  document.querySelector(".home").innerHTML = homeButtonSvg();
  document.querySelector(".home").setAttribute("aria-label", pageSession.t("common.home"));
  initSidebar(document.getElementById("sidebar"), document.getElementById("sidebarToggle"));
  return { session: pageSession, modul, content, texts };
}

export function runCustomPage(modulId, start) {
  return runPage(async () => {
    const page = await enter(modulId);
    if (!page) return;
    const dialogs = await start(page);
    initExplainer(page.session.t, page.session.mascot, dialogs.close);
    document.body.hidden = false;
    openFromHash();
  });
}
