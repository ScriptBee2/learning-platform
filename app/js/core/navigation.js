// Links between the pages of the app (DESIGN.md, Seitentypen). Every link carries the profile id and an
// explicitly chosen language, both from the checked session. Paths resolve against the app root.
import { ROOT } from "./paths.js";

function pageLink(path, params, session) {
  const query = new URLSearchParams(params);
  if (session.profile) query.set("id", session.profile.id);
  if (session.chosenLang) query.set("lang", session.chosenLang);
  const target = new URL(path, ROOT);
  target.search = query.toString();
  return target.href;
}

export const startLink = session => pageLink("index.html", {}, session);

export const subjectLink = (subject, session) =>
  pageLink("html/page.html", { view: "subject", subject: subject.id }, session);

export const topicLink = (entry, session) =>
  pageLink("html/page.html", { view: "topic", module: entry.id }, session);
