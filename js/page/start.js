import { startSession } from "../core/session.js";
import { isVisible } from "../core/profile.js";
import { hubLink } from "../core/navigation.js";
import { fetchJson } from "../core/site.js";
import { showTips } from "../core/mascot.js";
import { choiceCardHtml } from "./cards.js";
import { showWelcome } from "./messages.js";
import { runPage } from "./startup.js";

function renderStart(session) {
  const { catalog, profile, t, text } = session;
  const visibleFaecher = catalog.faecher.filter(fach =>
    catalog.moduleOfFach(fach.id).some(modul => isVisible(modul, profile)));

  document.title = t("start.documentTitle");
  document.body.innerHTML =
    '<header class="hero"><h1 class="hero__title">' + t("start.title") + '</h1><p class="hero__subtitle">' + t("start.subtitle") + "</p></header>" +
    '<main class="choices">' +
      visibleFaecher.map(fach => choiceCardHtml({
        href: hubLink(fach, session),
        accent: fach.accent,
        icon: fach.icon,
        title: text(fach.titel),
        text: text(fach.text)
      }, t)).join("") +
    "</main>" +
    '<footer class="page-foot"><p>' + t("start.footer") + "</p></footer>";
}

async function showStartTips(session) {
  const { catalog, lang, profile, t } = session;
  const tipsLang = catalog.start.sprachen.includes(lang) ? lang : catalog.standardSprache;
  const { tips } = await fetchJson(`data/content/start/tipps.${tipsLang}.json`);
  showTips(tips, profile.maskottchen, t);
}

await runPage(async () => {
  const session = await startSession(location.search);
  if (session.profile) {
    renderStart(session);
    await showStartTips(session);
  } else {
    showWelcome(session);
  }
});
