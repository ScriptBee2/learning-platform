import { startLink } from "../core/navigation.js";
import { siteUrl } from "../core/site.js";
import { loadFigure, MASCOT_TYPES } from "../core/mascot.js";
import { ladeVorlagen, vorlage, refs } from "../core/vorlagen.js";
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

/* Seite ohne (gültige) ID: kurz zeigen, was NUBNUB ist (Gerüst: html/vorlagen/willkommen.html, Styles: css/seiten.css).
   Nichts davon ist ein Link. Die Figuren stehen ruhig auf der Blattkante – hüpfend würden sie über den Text springen. */
export async function showWelcome(session) {
  const { t } = session;
  await ladeVorlagen(["willkommen"]);
  document.title = t("start.documentTitle");
  if (!document.querySelector('link[href$="css/seiten.css"]')) {   // das Periodensystem bindet seiten.css sonst nicht ein
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: siteUrl("css/seiten.css").href }));
  }
  const seite = vorlage("willkommen", t);
  const { logo, figuren } = refs(seite);
  logo.src = siteUrl("assets/logo/nubnub.svg").href;
  document.body.className = "page page--hub page--welcome";
  document.body.replaceChildren(seite);
  document.body.hidden = false;
  for (const typ of MASCOT_TYPES) {
    const platz = figuren.appendChild(document.createElement("div"));
    loadFigure(typ).then(figure => {
      const buehne = platz.appendChild(document.createElement("div"));
      buehne.className = typ + "-stage";
      figure.create(buehne, { clip: "idleCalm" });
    }).catch(() => {});
  }
}

export function showUnavailable(session) {
  showMessage(session, session.t("unavailable.text"), startLink(session));
}
