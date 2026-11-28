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
