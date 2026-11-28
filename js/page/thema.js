import { contentLanguage, contentPath, customTyp } from "../core/catalog.js";
import { isVisible } from "../core/profile.js";
import { hubLink, modulLink } from "../core/navigation.js";
import { fetchJson } from "../core/site.js";
import { initSidebar } from "../core/sidebar.js";
import { loadExplanations, initExplainer, openFromHash } from "../engine/explainer.js";
import * as regelkarten from "../engine/regelkarten.js";
import * as lernkarten from "../engine/lernkarten.js";
import * as uebungen from "../engine/uebungen.js";
import * as tipps from "../engine/tipps.js";
import { showUnavailable } from "./messages.js";

const ENGINES = { regelkarten, lernkarten, uebungen, tipps };

async function loadContent(modul, lang) {
  const entries = await Promise.all(modul.typen.map(async entry =>
    [entry.typ, await fetchJson(contentPath(modul, entry.typ, lang))]));
  return Object.fromEntries(entries);
}

function renderShell(session, modul, fach, withSidebar) {
  const { t, text } = session;
  document.title = text(fach.titel) + " – " + text(modul.titel);
  document.body.className = "page page--scroll" + (withSidebar ? " page--with-sidebar" : "");
  document.body.innerHTML =
    '<a class="back" href="' + hubLink(fach, session) + '">&#8592; ' + t("common.back") + "</a>" +
    '<header class="topbar"><h1 class="topbar__title">' + text(modul.seitentitel) + "</h1></header>" +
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

  const [content] = await Promise.all([
    loadContent(modul, contentLanguage(modul, session.lang)),
    loadExplanations(modul.explain)
  ]);
  const withSidebar = modul.typen.some(entry => entry.slot === "aside");
  const slots = renderShell(session, modul, catalog.findFach(modul.fach), withSidebar);
  if (withSidebar) initSidebar(document.getElementById("sidebar"), document.querySelector(".sidebar__toggle"));
  if (modul.explain.length > 0) initExplainer(t);

  for (const entry of modul.typen) {
    ENGINES[entry.typ].mount(slots[entry.slot] ?? null, content[entry.typ], { t, profile, modul, typ: entry, content });
  }
  openFromHash();
}
