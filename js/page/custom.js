import { startSession, withLanguage } from "../core/session.js";
import { contentLanguage, contentPath, customTyp } from "../core/catalog.js";
import { isVisible } from "../core/profile.js";
import { hubLink } from "../core/navigation.js";
import { fetchJson } from "../core/site.js";
import { initSidebar } from "../core/sidebar.js";
import { loadExplanations, initExplainer, openFromHash } from "../engine/explainer.js";
import { showWelcome, showUnavailable } from "./messages.js";

async function loadInhalte(modul, lang) {
  const entries = await Promise.all(customTyp(modul).inhalte.map(async name =>
    [name, await fetchJson(contentPath(modul, name, lang))]));
  return Object.fromEntries(entries);
}

export async function enterCustomPage(modulId) {
  const session = await startSession(location.search);
  const modul = session.catalog.findModul(modulId);
  if (!session.profile) {
    showWelcome(session);
    return null;
  }
  if (!isVisible(modul, session.profile)) {
    showUnavailable(session);
    return null;
  }

  const pageSession = await withLanguage(session, contentLanguage(modul, session.lang));
  const content = await loadInhalte(modul, pageSession.lang);
  document.querySelector(".back").href = hubLink(session.catalog.findFach(modul.fach), pageSession);
  initSidebar(document.getElementById("sidebar"), document.getElementById("sidebarToggle"));
  if (modul.explain.length > 0) {
    await loadExplanations(modul.explain);
    initExplainer(pageSession.t);
  }
  document.body.hidden = false;
  openFromHash();
  return { session: pageSession, modul, content };
}
