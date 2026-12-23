// html/page.html: one shell for subject pages and topic pages (DESIGN.md, Seitentypen).
// ?view=subject&subject=<id>: one index card per module of the subject the profile sees (no mascot).
// ?view=topic&module=<id>: the topic page (js/pages/topic.js). An unknown view, subject or module, or one the profile
// does not see: the message „not unlocked“ (js/parts/unavailable.js).
import { runPage } from "../core/session.js";
import { visibleModules, isVisible } from "../core/profile.js";
import { cloneTemplate } from "../core/dom.js";
import { startLink } from "../core/navigation.js";
import { resolveTexts } from "../core/i18n.js";
import { indexCard } from "../parts/cards.js";
import { setBackSign } from "../parts/back-arrow.js";
import { showWelcome } from "../parts/welcome.js";
import { showError } from "../parts/error.js";
import { showUnavailable } from "../parts/unavailable.js";
import { showTopic } from "./topic.js";
import { phoneLocked, openPhoneHint } from "../parts/mock-test-phone.js";

async function showSubject(session, subjectId = session.params.get("subject")) {
  const { catalog, profile, t } = session;
  const subject = catalog.subjects.find(entry => entry.id === subjectId);
  const modules = (subject ? visibleModules(catalog, profile, subject.id) : []);
  if (!subject || modules.length === 0) return showUnavailable(session);

  const title = resolveTexts(subject.title, t);
  document.title = title;
  document.body.className = "page page--hub page--subject";

  const page = cloneTemplate("subject");
  setBackSign(page.querySelector(".back"), startLink(session), t);
  page.querySelector(".hero__title").textContent = title;

  const cards = modules.map((entry, index) => {
    const card = indexCard(entry, subject, index, session);
    // a mock test does not open on the phone: the mascot's hint instead (design/mock-test.md)
    card.addEventListener("click", event => {
      if (!phoneLocked(entry)) return;
      event.preventDefault();
      openPhoneHint(session).catch(error => console.error(error));
    });
    return card;
  });
  page.querySelector(".choices").append(...cards);
  document.body.append(page);
}

const VIEWS = { subject: showSubject, topic: showTopic };

// the topic page of a mock test opened directly on the phone: its subject page with the hint open
async function showLockedTopic(session) {
  const { catalog, profile, params } = session;
  const entry = catalog.modules.find(module => module.id === params.get("module"));
  if (!entry || !isVisible(entry, profile) || !phoneLocked(entry)) return false;
  await showSubject(session, entry.subject);
  await openPhoneHint(session);
  return true;
}

async function showPage(session) {
  const view = session.params.get("view");
  if (!Object.hasOwn(VIEWS, view)) return showUnavailable(session);
  if (view === "topic" && await showLockedTopic(session)) return;
  await VIEWS[view](session);
}

runPage({ showPage, showWelcome, showError });
