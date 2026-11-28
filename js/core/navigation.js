import { siteUrl } from "./site.js";
import { customTyp } from "./catalog.js";

function link(path, params, session) {
  const url = siteUrl(path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  if (session.profileId) url.searchParams.set("id", session.profileId);
  if (session.langParam) url.searchParams.set("lang", session.langParam);
  return url.href;
}

export function startLink(session) {
  return link("index.html", {}, session);
}

export function hubLink(fach, session) {
  return link("html/page.html", { view: "hub", fach: fach.id }, session);
}

export function modulLink(modul, session) {
  const custom = customTyp(modul);
  if (custom) return link(custom.href, {}, session);
  return link("html/page.html", { view: "thema", modul: modul.id }, session);
}
