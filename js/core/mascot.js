import { siteUrl } from "./site.js";

const GREETED_KEY = "lernzentrum-begruesst";
const TALK_MS = 2600;
const CALM_LOOP = ["idleCalm", "idleLook"];
const FIGURES = {
  hamster: { script: "lib/hamster/hamster.js", stylesheet: "lib/hamster/hamster.css", global: "Hamster" },
  nacho: { script: "lib/nacho/nacho.js", stylesheet: "lib/nacho/nacho.css", global: "Nacho" },
  fisch: { script: "lib/fisch/fisch.js", stylesheet: "lib/fisch/fisch.css", global: "Fisch" }
};

export const MASCOT_TYPES = Object.keys(FIGURES);

const loading = {};

function loadInto(element, path) {
  return new Promise((resolve, reject) => {
    element.onload = resolve;
    element.onerror = () => reject(new Error(`Mascot not loaded: ${path}`));
    document.head.appendChild(element);
  });
}

export function loadFigure(typ) {
  if (!(typ in FIGURES)) return Promise.reject(new Error(`Unknown mascot: ${typ}`));
  const { script, stylesheet, global } = FIGURES[typ];
  loading[typ] ??= (async () => {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: siteUrl(stylesheet).href });
    const code = Object.assign(document.createElement("script"), { src: siteUrl(script).href });
    await Promise.all([loadInto(link, stylesheet), loadInto(code, script)]);
    return window[global];
  })();
  return loading[typ];
}

function narrator(figure, container) {
  const stage = document.createElement("div");
  stage.className = "mascot-narrator";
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

export function createMascot(figure, maskottchen, t) {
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
