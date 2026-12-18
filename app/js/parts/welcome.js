// Welcome page: every page without a profile (design/start-and-subject-pages.md, „Willkommensseite“).
// Shows what the platform offers; nothing on it is a link, no tip mascot. All four figures sit calmly on the sheet.
import { url } from "../core/paths.js";
import { loadTemplates, cloneTemplate, translateDom } from "../core/dom.js";
import { loadFigure } from "../core/mascot.js";

export async function showWelcome(session) {
  await loadTemplates(url("html/templates/welcome.html"));
  const page = cloneTemplate("welcome");
  translateDom(page, session.t);
  // images of the shared template resolve against the repository root, so they work from every page
  for (const img of page.querySelectorAll("img[data-src]")) img.src = url(img.dataset.src);

  document.title = session.t("start.document-title");
  document.body.className = "page page--hub page--welcome";
  document.body.append(page);

  for (const place of document.querySelectorAll(".sheet__figures [data-figure]")) {
    loadFigure(place.dataset.figure)
      .then(Figure => Figure.create(place, { clip: "idleCalm" }))
      .catch(error => console.warn(error));
  }
}
