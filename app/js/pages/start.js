// Start page (index.html): with a profile one post-it stack per subject in which the profile sees
// at least one module, plus the tip mascot; without one the welcome page.
import { runPage } from "../core/session.js";
import { visibleSubjects } from "../core/profile.js";
import { cloneTemplate, translateDom } from "../core/dom.js";
import { showTips } from "../core/mascot.js";
import { postitStack } from "../parts/cards.js";
import { showWelcome } from "../parts/welcome.js";
import { showError } from "../parts/error.js";

async function showStart(session) {
  document.title = session.t("start.document-title");
  document.body.className = "page page--hub page--start";
  const page = cloneTemplate("start");
  translateDom(page, session.t);

  const subjects = visibleSubjects(session.catalog, session.profile);
  const stacks = subjects.map((subject, index) => postitStack(subject, index, session));
  page.querySelector(".choices").append(...stacks);
  document.body.append(page);

  showTips(session.profile, "data/content/start/tips.json", session.t).catch(error => console.warn(error));
}

runPage({ showPage: showStart, showWelcome, showError });
