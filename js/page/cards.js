import "../core/svg-icon.js";
import { escapeHtml } from "../core/dom.js";
import { siteUrl } from "../core/site.js";

export function choiceCardHtml({ href, accent, icon, title, text, draft }, t) {
  const badge = draft
    ? '<span class="badge">' + t("card.draft") + "</span>"
    : '<span class="badge badge--ready">' + t("card.ready") + "</span>";
  return '<a class="choice accent-' + accent + '" href="' + escapeHtml(href) + '">' +
    '<div class="choice__icon" aria-hidden="true"><svg-icon src="' + siteUrl(icon).href + '"></svg-icon></div>' +
    '<h2 class="choice__title">' + escapeHtml(title) + "</h2>" +
    '<p class="choice__text">' + escapeHtml(text) + "</p>" +
    badge +
  "</a>";
}
