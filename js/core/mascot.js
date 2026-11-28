import { siteUrl } from "./site.js";

const GREETED_KEY = "lernzentrum-begruesst";
const TALK_MS = 2600;
const CALM_LOOP = ["idleCalm", "idleLook"];
const FIGURES = {
  hamster: { script: "lib/hamster/hamster.js", stylesheet: "lib/hamster/hamster.css", global: "Hamster" },
  nacho: { script: "lib/nacho/nacho.js", stylesheet: "lib/nacho/nacho.css", global: "Nacho" }
};

export const MASCOT_TYPES = Object.keys(FIGURES);

const loading = {};

function loadFigure(typ) {
  const { script, stylesheet, global } = FIGURES[typ];
  loading[typ] ??= new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = siteUrl(stylesheet).href;
    document.head.appendChild(link);
    const element = document.createElement("script");
    element.src = siteUrl(script).href;
    element.onload = () => resolve(window[global]);
    element.onerror = () => reject(new Error(`Mascot not loaded: ${script}`));
    document.head.appendChild(element);
  });
  return loading[typ];
}

function narrator(figure, container) {
  const stage = document.createElement("div");
  container.appendChild(stage);
  const character = figure.create(stage, { clip: "idleCalm" });
  let calmTimer = null;

  const calm = () => {
    clearTimeout(calmTimer);
    character.setLoop(CALM_LOOP);
  };

  return {
    talk() {
      clearTimeout(calmTimer);
      character.setLoop("tipTalk");
      calmTimer = setTimeout(calm, TALK_MS);
    },
    calm,
    cheer: () => character.play("tipHop"),
    destroy() {
      clearTimeout(calmTimer);
      character.destroy();
      container.innerHTML = "";
    }
  };
}

export async function loadMascot(maskottchen, t) {
  const figure = await loadFigure(maskottchen.typ);
  const name = maskottchen.name;
  return {
    showTips(tips) {
      figure.tips({
        tips,
        greeting: t(`mascot.greeting.${maskottchen.typ}`, { name }),
        texts: {
          greetingTitle: name,
          tipTitle: t("mascot.tipTitle", { name }),
          open: t("mascot.open", { name }),
          more: t("mascot.more"),
          close: t("mascot.close")
        },
        storageKey: GREETED_KEY
      });
    },
    showResult(container, score, total) {
      figure.show(container, score, total, {
        labels: {
          sad: t("mascot.result.sad"),
          ok: t("mascot.result.ok"),
          great: t("mascot.result.great"),
          perfect: t("mascot.result.perfect")
        }
      });
    },
    createNarrator: container => narrator(figure, container)
  };
}
