// Speaker: the profile's figure with a speech bubble inside a game (design/mascot.md: figures in a game belong to the
// game). It sits in the given container (e.g. .game-mascot-corner) and says what the game tells it.
// createSpeaker(profile, container, t) → { say(text, title), hide(), destroy() }
import { loadFigure, mascotName } from "../../js/core/mascot.js";

export async function createSpeaker(profile, container, t) {
  const Figure = await loadFigure(profile.mascot.type);
  const name = mascotName(profile, t);
  const tip = Figure.tips({
    container, tips: [], remember: false, delay: 0,
    texts: { greetingTitle: name, tipTitle: name, open: t("mascot.open", { name }), more: t("mascot.more"), close: t("mascot.close") },
  });
  let retry = null;
  return {
    say(text, title) {
      clearTimeout(retry);
      tip.tell(text, title);
    },
    // closing works only once the bubble is fully open; while it opens, try again shortly after
    hide() {
      clearTimeout(retry);
      tip.close();
      retry = setTimeout(() => tip.close(), 700);
    },
    destroy() {
      clearTimeout(retry);
      tip.destroy();
    },
  };
}
