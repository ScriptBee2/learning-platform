import { startSession, withLanguage } from "../core/session.js";
import { contentLanguage, loadModulContent } from "../core/catalog.js";
import { isVisible } from "../core/profile.js";
import { hubLink } from "../core/navigation.js";
import { initSidebar } from "../core/sidebar.js";
import { loadExplanations, initExplainer, openFromHash } from "../engine/explainer.js";
import { showWelcome, showUnavailable } from "./messages.js";
import { runPage } from "./startup.js";

function closePageDialogs() {
  document.querySelectorAll(".overlay:not(#explOverlay)").forEach(overlay => { overlay.hidden = true; });
}

async function enter(modulId) {
  const session = await startSession(location.search);
  const modul = session.catalog.findModul(modulId);
  if (!modul) throw new Error(`Unknown module: ${modulId}`);
  if (!session.profile) {
    showWelcome(session);
    return null;
  }
  if (!isVisible(modul, session.profile)) {
    showUnavailable(session);
    return null;
  }

  const pageSession = await withLanguage(session, contentLanguage(modul, session.lang));
  const [content] = await Promise.all([loadModulContent(modul, pageSession.lang), loadExplanations(modul.explain)]);
  document.querySelector(".back").href = hubLink(session.catalog.findFach(modul.fach), pageSession);
  initSidebar(document.getElementById("sidebar"), document.getElementById("sidebarToggle"));
  initExplainer(pageSession.t, closePageDialogs);
  return { session: pageSession, modul, content };
}

export function runCustomPage(modulId, start) {
  return runPage(async () => {
    const page = await enter(modulId);
    if (!page) return;
    start(page);
    document.body.hidden = false;
    openFromHash();
  });
}
