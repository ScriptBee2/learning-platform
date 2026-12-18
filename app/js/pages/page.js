// html/page.html: one shell for subject pages and topic pages (DESIGN.md, Seitentypen).
// ?view=subject&subject=<id>: one index card per module of the subject the profile sees (no mascot).
// ?view=topic&module=<id>: the topic page (js/pages/topic.js). An unknown view, subject or module, or one the profile
// does not see: the message „not unlocked“ (js/parts/unavailable.js).
import { runPage } from "../core/session.js";
import { visibleModules } from "../core/profile.js";
import { cloneTemplate } from "../core/dom.js";
import { startLink } from "../core/navigation.js";
import { resolveTexts } from "../core/i18n.js";
import { indexCard } from "../parts/cards.js";
import { setBackSign } from "../parts/back-arrow.js";
import { showWelcome } from "../parts/welcome.js";
import { showError } from "../parts/error.js";
import { showUnavailable } from "../parts/unavailable.js";
import { showTopic } from "./topic.js";

async function showSubject(session) {
  const { catalog, profile, params, t } = session;
  const subject = catalog.subjects.find(entry => entry.id === params.get("subject"));
  const modules = (subject ? visibleModules(catalog, profile, subject.id) : []);
  if (!subject || modules.length === 0) return showUnavailable(session);

  const title = resolveTexts(subject.title, t);
  document.title = title;
  document.body.className = "page page--hub page--subject";

  const page = cloneTemplate("subject");
  setBackSign(page.querySelector(".back"), startLink(session), t);
  page.querySelector(".hero__title").textContent = title;

  const cards = modules.map((entry, index) => indexCard(entry, subject, index, session));
  page.querySelector(".choices").append(...cards);
  document.body.append(page);
}

const VIEWS = { subject: showSubject, topic: showTopic };

async function showPage(session) {
  const view = session.params.get("view");
  if (!Object.hasOwn(VIEWS, view)) return showUnavailable(session);
  await VIEWS[view](session);
}

runPage({ showPage, showWelcome, showError });
