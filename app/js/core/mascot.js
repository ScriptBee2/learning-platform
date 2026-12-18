// Mascots are finished building blocks, copied unchanged into app/lib/<type>/ (classic scripts, each provides
// a global object). design/mascot.md: same interface for all figures; the profile says which one and its name.
import { url, fetchJson } from "./paths.js";
import { resolveTexts } from "./i18n.js";
import { make } from "./dom.js";

// type → global object of the module and id in the text keys (the modules and i18n still use German ids)
const FIGURES = {
  hamster: { global: "Hamster", key: "hamster" },
  nacho: { global: "Nacho", key: "nacho" },
  fish: { global: "Fisch", key: "fish" },
  turtle: { global: "Schildkroete", key: "turtle" },
};
// the mascot types a profile can name (also read by tools/new-profile.js)
export const MASCOT_TYPES = Object.keys(FIGURES);
// the greeting comes once per session, whichever figure
const GREETED_KEY = "nubnub-greeted";
const loading = {};

export function loadFigure(type) {
  if (!Object.hasOwn(FIGURES, type)) return Promise.reject(new Error(`unknown mascot: ${type}`));
  loading[type] ??= new Promise((resolve, reject) => {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = url(`lib/${type}/${type}.css`);
    document.head.append(style);
    const script = document.createElement("script");
    script.src = url(`lib/${type}/${type}.js`);
    script.onload = () => {
      const figure = window[FIGURES[type].global];
      if (figure) resolve(figure);
      else reject(new Error(`mascot script without ${FIGURES[type].global}: ${type}`));
    };
    script.onerror = () => reject(new Error(`mascot not loaded: ${type}`));
    document.head.append(script);
  }).catch(error => {
    delete loading[type];
    throw error;
  });
  return loading[type];
}

// without a name in the profile the figure is called after its kind (mascot.name.<type>)
export const mascotName = (profile, t) => profile.mascot.name || t(`mascot.name.${FIGURES[profile.mascot.type].key}`);

// tip mascot: fixed at the bottom, last child of body (the module appends it)
export async function showTips(profile, tipsPath, t) {
  const { type } = profile.mascot;
  const name = mascotName(profile, t);
  const [Figure, content] = await Promise.all([loadFigure(type), fetchJson(tipsPath)]);
  const { tips } = resolveTexts(content, t);
  return Figure.tips({
    tips,
    greeting: t(`mascot.greeting.${FIGURES[type].key}`, { name }),
    storageKey: GREETED_KEY,
    texts: {
      tipTitle: t("mascot.tip-title", { name }),
      greetingTitle: t("mascot.tip-title", { name }),
      more: t("mascot.more"),
      close: t("mascot.close"),
      open: t("mascot.open", { name }),
    },
  });
}

const moodTexts = t => Object.fromEntries(["sad", "ok", "great", "perfect"].map(mood => [mood, t(`mascot.result.${mood}`)]));

// result of a quiz or exercise round: figure with mood and its text below (all in the module)
export async function showResult(profile, container, points, total, t) {
  const Figure = await loadFigure(profile.mascot.type);
  return Figure.show(container, points, total, { labels: moodTexts(t) });
}

// narrator: how long it talks at a step change before it is calm again (ms)
const TALK_MS = 2600;

// narrator without bubble (player, solution): talk at every step change, calm again after TALK_MS
export async function createNarrator(profile, container) {
  const Figure = await loadFigure(profile.mascot.type);
  const holder = make("div", "mascot-narrator");   // the figure in the narrator frame
  container.replaceChildren(holder);
  const figure = Figure.create(holder, { clip: "idleCalm" });
  let timer;
  return {
    talk() {
      clearTimeout(timer);
      figure.play("tipTalk");
      timer = setTimeout(() => figure.setLoop("idleCalm"), TALK_MS);
    },
    // a scene of the explanation asks for it (D.cheer, D.calm; design/mascot.md)
    cheer() {
      figure.play("tipHop");
    },
    calm() {
      clearTimeout(timer);
      figure.setLoop(["idleCalm", "idleLook"]);
    },
    destroy() {
      clearTimeout(timer);
      figure.destroy();
      holder.remove();
    },
  };
}

// pauses the tip mascot (phone, during a round)
export function pauseTips(tips, paused) {
  if (tips?.el) tips.el.hidden = paused;
}
