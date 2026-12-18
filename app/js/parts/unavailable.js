// Not unlocked (design/topic-page.md, „Ergänzungen: Text auf der Vorderseite, Entwurf, fehlende Inhalte“): a subject, topic or view the profile cannot open shows
// a message with the wooden sign to the start page instead of the error display (that one is for loading errors).
import { url } from "../core/paths.js";
import { loadTemplates, cloneTemplate, translateDom } from "../core/dom.js";
import { startLink } from "../core/navigation.js";
import { setBackSign } from "./back-arrow.js";

export async function showUnavailable(session) {
  const { t } = session;
  await loadTemplates(url("html/templates/unavailable.html"));
  const page = cloneTemplate("unavailable");
  translateDom(page, t);
  setBackSign(page.querySelector(".back"), startLink(session), t);
  document.title = t("start.document-title");
  document.body.className = "page page--hub";
  document.body.dataset.state = "unavailable";
  document.body.replaceChildren(page);
}
