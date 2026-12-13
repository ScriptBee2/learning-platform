import { contentLanguage, customTyp, loadModulContent } from "../core/catalog.js";
import { isVisible } from "../core/profile.js";
import { hubLink, modulLink, startLink } from "../core/navigation.js";
import { escapeHtml } from "../core/dom.js";
import { initSidebar } from "../core/sidebar.js";
import { backArrowSvg, homeButtonSvg } from "./back-arrow.js";
import { loadExplanations, initExplainer, openFromHash } from "../engine/explainer.js";
import { ENGINES } from "../engine/registry.js";
import { ladeVorlagen } from "../core/vorlagen.js";
import { bildSprache } from "../core/bilder.js";
import { createMath } from "../core/math.js";
import { loadTranslator } from "../core/i18n.js";
import { showUnavailable } from "./messages.js";
import { baueLeiste } from "./leiste.js";

function renderShell(session, modul, fach, withSidebar, hinweis) {
  const { t, text } = session;
  document.title = text(fach.titel) + " – " + text(modul.titel);
  document.body.className = "page page--scroll page--thema" + (withSidebar ? " page--with-sidebar" : "");
  document.body.innerHTML =
    '<div class="thema-kopf"><div class="nav-buttons"><a class="back" href="' + hubLink(fach, session) + '" aria-label="' + t("common.back") + '">' + backArrowSvg(t("common.backSign")) + '</a>' +
    '<a class="home" href="' + startLink(session) + '" aria-label="' + t("common.home") + '">' + homeButtonSvg() + '</a></div>' +
    '<header class="topbar"><div class="topbar__row"><h1 class="topbar__title">' + escapeHtml(text(modul.seitentitel)) + "</h1>" +
      (hinweis ? '<span class="topbar__hint">' + escapeHtml(t(hinweis)) + "</span>" : "") + "</div></header></div>" +
    '<main class="container"></main>' +
    (withSidebar
      ? '<aside class="sidebar" id="sidebar">' +
          '<button type="button" class="sidebar__toggle" aria-label="' + t("sidebar.toggle") + '" aria-controls="sidebar">&rsaquo;</button>' +
          '<div class="sidebar__content"></div>' +
        "</aside>"
      : "");
  return {
    main: document.body.querySelector("main"),
    aside: document.body.querySelector(".sidebar__content")
  };
}

export async function renderThema(session, modulId) {
  const { catalog, profile, t } = session;
  const modul = catalog.findModul(modulId);
  if (!modul || !isVisible(modul, profile)) {
    showUnavailable(session);
    return;
  }
  if (customTyp(modul)) {
    location.replace(modulLink(modul, session));
    return;
  }

  const mounted = [];
  const closeDialogs = () => mounted.forEach(engine => engine.close());
  const lang = contentLanguage(modul, session.lang);
  bildSprache(lang);   // Texte in den SVG-Bildern in der Sprache des Inhalts
  // Gerüste der Bausteine (html/vorlagen/): jede Engine nennt ihre Dateien in VORLAGEN
  const vorlagen = modul.typen.flatMap(entry => ENGINES[entry.typ].VORLAGEN ?? []);
  const [content, , , contentT] = await Promise.all([loadModulContent(modul, lang), loadExplanations(modul.explain, lang), ladeVorlagen(vorlagen), loadTranslator(lang)]);
  const withSidebar = modul.typen.some(entry => entry.slot === "aside");
  const fach = catalog.findFach(modul.fach);
  const mainTyp = modul.typen.find(entry => entry.slot === "main")?.typ;
  const slots = renderShell(session, modul, fach, withSidebar, ENGINES[mainTyp]?.HINWEIS);
  if (withSidebar) initSidebar(document.getElementById("sidebar"), document.querySelector(".sidebar__toggle"));
  initExplainer(t, session.mascot, closeDialogs);

  const sections = content[mainTyp]?.sections ?? [];
  const math = createMath(contentT);   // Formeln in der Sprache des Inhalts
  // Seitenleiste in fester Reihenfolge des Lernwegs (PANEL.rank), Hauptfläche wie im Katalog
  const rank = entry => (entry.slot === "aside" ? ENGINES[entry.typ].PANEL?.rank ?? 99 : 0);
  const ordered = [...modul.typen].sort((a, b) => rank(a) - rank(b));
  for (const entry of ordered) {
    const ctx = { t, text: session.text, modul, typ: entry, sections, math, mascot: session.mascot };
    mounted.push(ENGINES[entry.typ].mount(slots[entry.slot] ?? null, content[entry.typ], ctx));
  }
  if (withSidebar) baueLeiste({ t, sidebar: document.getElementById("sidebar"), accent: fach.accent, schliesseFenster: closeDialogs });
  openFromHash();
}
