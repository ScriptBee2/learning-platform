// Cards of the start and subject pages (design/start-and-subject-pages.md): post-it stacks (start page)
// and index cards (subject page). Both lie tilted in the same TILT order.
import { cloneTemplate, inlineSvg } from "../core/dom.js";
import { subjectLink, topicLink } from "../core/navigation.js";
import { resolveTexts } from "../core/i18n.js";
import { isTeacher } from "../core/profile.js";

// tilt in turn (degrees)
const TILT = [-1.5, 0.8, -0.5, 1.2, -1, 0.6];
const tilt = index => `${TILT[index % TILT.length]}deg`;

export const accentClass = accent => `accent-${accent}`;

// the icon comes when it is loaded; the card is shown at once (inlineSvg reports its own failures)
function setIcon(holder, path) {
  inlineSvg(path).then(svg => { if (svg) holder.append(svg); });
}

// start page: one stack per subject
export function postitStack(subject, index, session) {
  const stack = cloneTemplate("postit").firstElementChild;
  stack.classList.add(accentClass(subject.accent));
  stack.style.setProperty("--tilt", tilt(index));
  stack.querySelector(".choice").href = subjectLink(subject, session);
  stack.querySelector(".choice__title").textContent = resolveTexts(subject.title, session.t);
  setIcon(stack.querySelector(".choice__icon"), subject.icon);
  return stack;
}

// subject page: one index card per module, in the colour of the subject; for the teacher only: badges with the
// class level (level.<level>) and, for drafts, "draft"
export function indexCard(entry, subject, index, session) {
  const card = cloneTemplate("index-card").firstElementChild;
  card.classList.add(accentClass(subject.accent));
  card.style.setProperty("--tilt", tilt(index));
  card.href = topicLink(entry, session);
  card.querySelector(".choice__title").textContent = resolveTexts(entry.title, session.t);
  card.querySelector(".choice__text").textContent = resolveTexts(entry.text, session.t);
  const badges = card.querySelector(".choice__badges");
  if (isTeacher(session.profile)) {
    badges.querySelector(".badge--level").textContent = session.t(`level.${entry.level}`);
    const draft = badges.querySelector(".badge--draft");
    if (entry.draft) draft.textContent = session.t("card.draft");
    else draft.remove();
  } else badges.remove();
  setIcon(card.querySelector(".choice__icon"), entry.icon);
  return card;
}
