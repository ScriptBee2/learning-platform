// Topic page (html/page.html?view=topic&module=<id>, design/topic-page.md): head with signs and title,
// chapters full of punch cards, the sidebar with flash cards, exercises, quiz, draw a function and games, the bottom bar on the phone
// and the tip mascot. Which building blocks a module has says the catalog (types); the page builds only those.
import { cloneTemplate, loadTemplates, translateDom, setAccent } from "../core/dom.js";
import { url, fetchJson } from "../core/paths.js";
import { resolveTexts } from "../core/i18n.js";
import { isVisible } from "../core/profile.js";
import { showUnavailable } from "../parts/unavailable.js";
import { subjectLink, startLink } from "../core/navigation.js";
import { loadMath } from "../core/math.js";
import { showTips } from "../core/mascot.js";
import { iconSvg } from "../core/icons.js";
import { PHONE } from "../core/phone.js";
import { setupSidebar } from "../core/sidebar.js";
import { setBackSign, homeButtonSvg } from "../parts/back-arrow.js";
import { buildBottombar } from "../parts/bottombar.js";
import * as ruleCards from "../engine/rule-cards.js";
import * as flashcards from "../engine/flashcards.js";
import * as exercises from "../engine/exercises.js";
import * as quiz from "../engine/quiz.js";
import * as games from "../engine/games.js";
import * as periodicTable from "../engine/periodic-table.js";
import * as mockTest from "../engine/mock-test.js";
import * as bond from "../engine/bond.js";
import * as drawFunction from "../engine/draw-function.js";
import { openExplanation, connectExplanations } from "../engine/explainer.js";

// shared frames (html/templates/); the topic shell itself sits inline in html/page.html
// type → its frame in html/templates/ (the content file is data/content/…/<type>.json)
const PARTS = {
  "rule-cards": { template: "rule-cards" },
  "periodic-table": { template: "periodic-table" },
  "mock-test": { template: "mock-test" },
  bond: { template: "periodic-table" },
  flashcards: { template: "flashcards" },
  exercises: { template: "exercises" },
  quiz: { template: "quiz" },
  "draw-function": { template: "draw-function" },
  games: { template: "games" },
  tips: { template: null },
};
// main parts: exactly one per module (the first of these types in the catalog); each exports MAIN (tab, hint, frame, notice)
// and mount(container, data, ctx) → an object (ctx.main; punch cards give { chapters }, a mock test may give { panel },
// its own field, first in the sidebar)
const MAINS = { "rule-cards": ruleCards, "periodic-table": periodicTable, "mock-test": mockTest };
// panels in the order of the learning path: flash cards, exercises, quiz, draw a function, bond, games
const PANELS = { flashcards, exercises, quiz, "draw-function": drawFunction, bond, games };
const PANEL_TYPES = Object.keys(PANELS);

function signs(page, session, subject) {
  const { t } = session;
  setBackSign(page.querySelector(".back"), subjectLink(subject, session), t);
  const home = page.querySelector(".home");
  home.href = startLink(session);
  home.setAttribute("aria-label", t("common.home"));
  home.innerHTML = homeButtonSvg();
}

function panel(block, t) {
  const section = cloneTemplate("panel").firstElementChild;
  section.dataset.block = block.PANEL.key;
  if (block.PANEL.accent) setAccent(section, block.PANEL.accent);
  const title = section.querySelector(".panel__title");
  title.innerHTML = iconSvg(block.PANEL.icon);
  title.append(t(block.PANEL.title));
  return section;
}

// the sidebar itself becomes the view (flash cards on the phone)
function sidebarView(key) {
  return () => {
    document.documentElement.dataset.view = key;
    window.scrollTo({ top: 0 });
    return () => delete document.documentElement.dataset.view;
  };
}

// --topic-head-h: height of the phone head, only for top and scroll-margin
function measureHead(head) {
  new ResizeObserver(() => {
    const height = PHONE.matches ? head.offsetHeight : 0;
    document.documentElement.style.setProperty("--topic-head-h", `${height}px`);
  }).observe(head);
}

export async function showTopic(session) {
  const { catalog, profile, params, t } = session;
  const entry = catalog.modules.find(module => module.id === params.get("module"));
  if (!entry || !isVisible(entry, profile)) return showUnavailable(session);
  const subject = catalog.subjects.find(item => item.id === entry.subject);
  if (!subject) throw new Error(`module without subject: ${entry.id}`);
  const has = type => entry.types.some(part => part.type === type) && Object.hasOwn(PARTS, type);
  const folder = `data/content/${entry.subject}/${entry.level}/${entry.topic}/`;
  const contentPath = type => `${folder}${type}.json`;
  const template = name => loadTemplates(url(`html/templates/${name}.html`));

  const mainType = entry.types.map(part => part.type).find(type => Object.hasOwn(MAINS, type));
  if (!mainType) throw new Error(`module ${entry.id}: no main part`);
  const main = MAINS[mainType];

  const title = resolveTexts(entry.pageTitle, t);
  document.title = title;
  // page frame of the main part: page--scroll or page--fit (DESIGN.md, Seitenrahmen)
  document.body.className = `page page--${main.MAIN.frame} page--topic page--with-sidebar`;

  // panels: started first, each on its own; what cannot be loaded is left out and reported
  const panelLoads = Promise.allSettled(PANEL_TYPES.map(type => (has(type)
    ? Promise.all([fetchJson(contentPath(type)), template(PARTS[type].template)]).then(([data]) => data)
    : null)));
  // required: the shared frames, KaTeX and the main part; without them the page cannot stand
  const [mainData] = await Promise.all([
    Promise.all([fetchJson(contentPath(mainType)), template(PARTS[mainType].template)]).then(([data]) => data),
    template("core"),
    template("explainer"),
    loadMath(t),
  ]);
  const panelData = (await panelLoads).map((result, i) => {
    if (result.status === "fulfilled") return result.value;
    console.warn(`panel ${PANEL_TYPES[i]} left out:`, result.reason);
    return null;
  });

  const page = cloneTemplate("topic");
  translateDom(page, t);
  signs(page, session, subject);
  page.querySelector(".topbar__title").textContent = title;
  // the hint next to the title (PC) and on top of the content (phone); a main part without MAIN.hint has none,
  // one that shows its own on the phone says MAIN.notice: false
  const hint = page.querySelector(".topbar__hint");
  const notice = page.querySelector(".pages-notice");
  if (main.MAIN.hint) hint.textContent = t(main.MAIN.hint);
  else hint.remove();
  if (main.MAIN.notice === false || !main.MAIN.hint) notice.remove();
  else notice.textContent = t(main.MAIN.hint);

  const accent = subject.accent;
  const explaining = new Set();   // ids of explanations that load or are open
  const ctx = {
    t,
    profile,
    session,
    accent,
    moduleTitle: resolveTexts(entry.title, t),
    chapters: [],
    main: null,
    tips: null,
    chapterAccent: id => ctx.chapters.find(chapter => chapter.id === id)?.accent ?? accent,
    openExplanation: async (id, options = {}) => {
      // one lock for button, [data-explain] and #hash: an explanation that loads or is open is not opened again
      if (explaining.has(id)) return null;
      explaining.add(id);
      try {
        return await openExplanation(id, ctx, { ...options, onClose: () => explaining.delete(id) });
      } catch (error) {
        explaining.delete(id);
        console.warn(`explanation ${id} not opened:`, error);
        return null;
      }
    },
    openView: view => bar.open(view),   // the one way to open a view (tab and start button), set below
  };
  let bar = null;

  // the main part: punch cards give their chapters, the periodic table its table (ctx.main, for the bond panel)
  const container = page.querySelector(".container");
  ctx.main = await main.mount(container, mainData, ctx);
  ctx.chapters = ctx.main.chapters ?? [];

  // every panel the same way: mount(slot, data, ctx) builds its content; an engine that opens a window returns
  // { open(done) }, the others show the sidebar itself as the view. A panel that fails to build is left out.
  const sidebarContent = page.querySelector(".sidebar__content");
  if (ctx.main.panel) sidebarContent.append(ctx.main.panel);
  const tabs = [{ view: "knowledge", label: t(main.MAIN.tab.label), icon: main.MAIN.tab.icon, accent }];
  PANEL_TYPES.forEach((type, i) => {
    const block = PANELS[type];
    if (!panelData[i]) return;
    const section = panel(block, t);
    let view;
    try {
      view = block.mount(section, panelData[i], ctx);
    } catch (error) {
      console.warn(`panel ${type} left out:`, error);
      return;
    }
    sidebarContent.append(section);
    tabs.push({
      view: block.PANEL.key,
      label: t(block.PANEL.bottombarLabel ?? block.PANEL.title),
      icon: block.PANEL.icon,
      accent: block.PANEL.bottombarAccent ?? block.PANEL.accent,
      open: view?.open ?? sidebarView(block.PANEL.key),
    });
  });

  // without anything in it the sidebar goes, and so does a bottom bar with only the first tab (design/topic-page.md)
  if (!sidebarContent.children.length) {
    page.querySelector(".sidebar").remove();
    document.body.classList.remove("page--with-sidebar");
  }
  if (tabs.length < 2) page.querySelector(".bottombar").remove();
  document.body.append(page);
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) setupSidebar(sidebar);
  const bottombar = document.querySelector(".bottombar");
  bar = bottombar ? buildBottombar(bottombar, tabs) : { open: () => {} };
  measureHead(document.querySelector(".topic-head"));
  connectExplanations(document.body, entry.explain, id => ctx.openExplanation(id));

  // tip mascot: last child of the body (the module appends it)
  if (has("tips")) {
    showTips(profile, contentPath("tips"), t)
      .then(tips => (ctx.tips = tips))
      .catch(error => console.warn(error));
  }
}
