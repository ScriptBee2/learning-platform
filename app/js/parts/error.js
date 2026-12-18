// Error display (design/start-and-subject-pages.md, „Fehleranzeige“): a page that cannot load its data shows
// a plain message instead of its content. body[data-state="error"] is set by runPage. No link, no mascot.
// Without texts (t = null) only the state stays.
import { url } from "../core/paths.js";
import { loadTemplates, cloneTemplate, translateDom } from "../core/dom.js";

export async function showError(t) {
  if (!t) return;
  await loadTemplates(url("html/templates/error.html"));
  const message = cloneTemplate("error");
  translateDom(message, t);
  document.title = t("common.error.title");
  document.body.className = "page page--hub";
  document.body.replaceChildren(message);
}
