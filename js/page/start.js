import "../core/device.js";
import { startSession } from "../core/session.js";
import { isVisible } from "../core/profile.js";
import { hubLink } from "../core/navigation.js";
import { siteUrl } from "../core/site.js";
import { loadResolved } from "../core/i18n.js";
import { choiceCardHtml } from "./cards.js";
import { showWelcome } from "./messages.js";
import { runPage } from "./startup.js";

function renderStart(session) {
  const { catalog, profile, t, text } = session;
  const visibleFaecher = catalog.faecher.filter(fach =>
    catalog.moduleOfFach(fach.id).some(modul => isVisible(modul, profile)));

  document.title = t("start.documentTitle");
  document.body.className = "page page--hub page--start";
  document.body.innerHTML =
    '<header class="hero"><h1 class="hero__title"><img class="hero__logo" src="' + siteUrl("assets/logo/nubnub.svg").href + '" alt="">' +
      '<span class="sr-only">' + t("start.title") + "</span></h1></header>" +
    '<main class="choices">' +
      visibleFaecher.map((fach, index) => choiceCardHtml({
        index,
        href: hubLink(fach, session),
        accent: fach.accent,
        icon: fach.icon,
        title: text(fach.titel)
      }, t)).join("") +
    "</main>";
}

async function showStartTips(session) {
  const { catalog, lang, mascot } = session;
  const tipsLang = catalog.start.sprachen.includes(lang) ? lang : catalog.standardSprache;
  const { tips } = await loadResolved("data/content/start/tipps.json", tipsLang);
  mascot.showTips(tips);
}

await runPage(async () => {
  const session = await startSession(location.search);
  if (session.profile) {
    renderStart(session);
    await showStartTips(session);
  } else {
    await showWelcome(session);
  }
});
