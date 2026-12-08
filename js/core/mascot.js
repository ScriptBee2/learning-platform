import { siteUrl } from "./site.js";

const GREETED_KEY = "lernzentrum-begruesst";
const TALK_MS = 2600;
const CALM_LOOP = ["idleCalm", "idleLook"];
const FIGURES = {
  hamster: { script: "lib/hamster/hamster.js", stylesheet: "lib/hamster/hamster.css", global: "Hamster" },
  nacho: { script: "lib/nacho/nacho.js", stylesheet: "lib/nacho/nacho.css", global: "Nacho" },
  fisch: { script: "lib/fisch/fisch.js", stylesheet: "lib/fisch/fisch.css", global: "Fisch" },
  schildkroete: { script: "lib/schildkroete/schildkroete.js", stylesheet: "lib/schildkroete/schildkroete.css", global: "Schildkroete" }
};
// Spielclips für Figuren, die (noch) keine eigenen haben: vorhandene Clips, damit jedes Profil spielen kann
const GAME_FALLBACK = { stand: "idleCalm", walk: "idleCalm", run: "idleCalm", swim: "idleCalm", air: "idleCalm", jump: "tipHop", land: "tipHop", trip: "tipHop", cheer: "tipHop" };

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

// Läufer für Spiele: das Spiel bewegt den Container, die Figur liefert nur die Pose (auf der Stelle).
function runner(figure, container, { facing = "right", shadow = true } = {}) {
  const stage = document.createElement("div");
  stage.className = "mascot-runner";
  container.appendChild(stage);
  const own = figure.gameClips ?? [];
  const clipFor = name => own.includes(name) ? name : GAME_FALLBACK[name];
  const character = figure.create(stage, { clip: clipFor("stand"), facing, shadow, view: "side" });
  if (!shadow) stage.querySelector('[data-p="shadow"]')?.style.setProperty("display", "none");
  // Die Figur kennt nur einen Abschluss-Callback: ein neuer Clip beendet das Warten auf den alten (mit false)
  let pending = null;
  const settle = done => {
    const resolve = pending;
    pending = null;
    resolve?.(done);
  };
  const loop = name => {
    settle(false);
    character.setLoop(clipFor(name));
  };
  // Einmal-Clips kehren danach von selbst zur laufenden Schleife zurück; ms streckt den Clip auf die Spieldauer
  const once = (name, ms) => new Promise(resolve => {
    settle(false);
    pending = resolve;
    character.play(clipFor(name), () => { if (pending === resolve) settle(true); }, ms);
  });

  return {
    stand: () => loop("stand"),
    walk: () => loop("walk"),
    run: () => loop("run"),
    swim: () => loop("swim"),
    air: () => loop("air"),
    jump: ms => once("jump", ms),
    land: ms => once("land", ms),
    trip: ms => once("trip", ms),
    cheer: () => once("cheer"),
    face: direction => character.setFacing?.(direction),
    destroy() {
      settle(false);
      character.destroy();
      container.innerHTML = "";
    }
  };
}

// Sprecher für Spiele: die Tipp-Figur mit Sprechblase, eingebettet in einen Container statt unten links auf der Seite.
// Die Figur lugt hervor, say() lässt sie hochhüpfen und den Text tippen, hide() duckt sie wieder weg.
function speaker(figure, container, name, t) {
  const tip = figure.tips({
    container, tips: [], remember: false, delay: 0,
    texts: { greetingTitle: name, tipTitle: name, open: t("mascot.open", { name }), more: t("mascot.more"), close: t("mascot.close") }
  });
  let retry = null;
  return {
    say: (text, title) => { clearTimeout(retry); tip.tell(text, title); },
    // Schließen geht erst, wenn die Blase ganz offen ist; während sie aufgeht, kurz danach nochmal
    hide() { clearTimeout(retry); tip.close(); retry = setTimeout(() => tip.close(), 700); },
    destroy() { clearTimeout(retry); tip.destroy(); }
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
    createNarrator: container => narrator(figure, container),
    createRunner: (container, options) => runner(figure, container, options),
    createSpeaker: container => speaker(figure, container, name, t)
  };
}
