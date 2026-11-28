const GREETED_KEY = "lernzentrum-begruesst";

export function showTips(tips, maskottchen, t) {
  const name = maskottchen.name;
  window.Hamster.tips({
    tips,
    greeting: t("mascot.greeting", { name }),
    texts: {
      greetingTitle: name,
      tipTitle: t("mascot.tipTitle", { name }),
      open: t("mascot.open", { name }),
      more: t("mascot.more"),
      close: t("mascot.close")
    },
    storageKey: GREETED_KEY
  });
}

const TALK_MS = 2600;
const CALM_LOOP = ["idleCalm", "idleLook"];

export function createNarrator(container, { talking }) {
  const stage = document.createElement("div");
  container.appendChild(stage);
  const hamster = window.Hamster.create(stage, { clip: talking ? "tipTalk" : "idleCalm" });
  let calmTimer = null;

  const calm = () => {
    clearTimeout(calmTimer);
    hamster.setLoop(CALM_LOOP);
  };
  const talk = () => {
    clearTimeout(calmTimer);
    hamster.setLoop("tipTalk");
    calmTimer = setTimeout(calm, TALK_MS);
  };
  if (talking) calmTimer = setTimeout(calm, TALK_MS);

  return {
    talk,
    calm,
    cheer: () => hamster.play("tipHop"),
    destroy() {
      clearTimeout(calmTimer);
      hamster.destroy();
      container.innerHTML = "";
    }
  };
}

export function showResult(container, score, total, t) {
  window.Hamster.show(container, score, total, {
    labels: {
      sad: t("mascot.result.sad"),
      ok: t("mascot.result.ok"),
      great: t("mascot.result.great"),
      perfect: t("mascot.result.perfect")
    }
  });
}
