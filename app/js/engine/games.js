// Engine „games“ (design/games.md): panel in the sidebar, choice of games and the games themselves.
// A game is a package in lib/games/<id>/ (HTML templates, CSS, JS) with create(game, data, ctx) → { dialog, open, close }:
//   dialog       promise on the game's dialog (the phone head of the game goes in here)
//   open()       shows the start screen in an overlay
//   close()      stops everything and closes the overlay
//   ctx.afterClose()  the game calls it after its overlay has gone
// A package is loaded only when its game is chosen the first time. If it cannot be loaded or created, the game
// stays closed, its post-it shows „Bald“ and a warning goes to the console.
// Phone: the choice is a view of the bottom bar. A chosen game takes over the view; when it closes by itself
// (Alle Spiele, Aufhören, Escape), the choice comes back. Closing the view (other tab) closes both.
// Games from the data that do not exist here (or with "soon": true) show as „Bald“.
import { cloneTemplate, translateDom, setAccent } from "../core/dom.js";
import { openOverlay } from "../core/dialog.js";
import { resolveTexts } from "../core/i18n.js";
import { iconSvg } from "../core/icons.js";
import { PHONE } from "../core/phone.js";
import { pauseTips } from "../core/mascot.js";
import { panelStart } from "../core/learning-round.js";

// id → loads the game's module (only when it is chosen)
export const GAMES = {
  "word-catch": () => import("../../lib/games/word-catch/word-catch.js"),
  "word-race": () => import("../../lib/games/word-race/word-race.js"),
  "research-lab": () => import("../../lib/games/research-lab/research-lab.js"),
  conveyor: () => import("../../lib/games/conveyor/conveyor.js"),
};
export const PANEL = { key: "games", title: "games.panel-title", icon: "dice", accent: "green" };

// games.json → games with id, title and icon; the content of the games (kinds, experiments, conveyor) as it is,
// lists that are missing become empty
function adapt(raw, t) {
  const data = resolveTexts(raw, t);
  const games = (data.games ?? []).filter(game => {
    const complete = game && game.id && game.title;
    if (!complete) console.warn("games: entry without id or title left out:", game);
    return complete;
  });
  return { ...data, games, kinds: data.kinds ?? {}, experiments: data.experiments ?? [], conveyor: data.conveyor ?? [] };
}

function postit(game, playable, t) {
  const node = cloneTemplate(playable ? "game-postit" : "game-postit-soon").firstElementChild;
  translateDom(node, t);
  setAccent(node, game.accent);
  node.querySelector(".game-postit__icon").textContent = game.icon ?? "";
  node.querySelector(".game-postit__title").textContent = game.title;
  if (playable) node.dataset.game = game.id;
  return node;
}

export function mount(slot, raw, ctx) {
  const { t } = ctx;
  const data = adapt(raw, t);
  const broken = new Set();   // ids whose package could not be loaded or created: „Bald“ from now on
  const isPlayable = game => !game.soon && Object.hasOwn(GAMES, game.id) && !broken.has(game.id);

  let choice = null;     // overlay entry of the choice while it is open
  let current = null;    // id of the game that is open
  let done = null;       // the bottom bar's done(): the view has closed by itself
  let closing = false;   // the engine closes everything itself: a game closing does not bring the choice back

  const games = new Map();   // id → promise on the created game (from the first time it is chosen)
  function load(game) {
    if (!games.has(game.id)) {
      games.set(game.id, (async () => {
        const module = await GAMES[game.id]();
        const instance = module.create(game, data, { ...ctx, afterClose: () => afterGame(game.id) });
        const dialog = await instance.dialog;
        const head = cloneTemplate("game-head").firstElementChild;
        translateDom(head, t);
        const name = head.querySelector(".game-head__name");
        name.innerHTML = iconSvg("dice");
        name.append(game.title);
        dialog.prepend(head);
        return instance;
      })());
    }
    return games.get(game.id);
  }

  panelStart(slot, t("games.open"), PANEL.key, ctx);

  function openChoice() {
    const dialog = cloneTemplate("game-choose").firstElementChild;
    translateDom(dialog, t);
    const title = dialog.querySelector("#gameChooseTitle");
    title.innerHTML = iconSvg("dice");
    title.append(t("games.choose-title"));
    dialog.querySelector(".game-grid").append(...data.games.map(game => postit(game, isPlayable(game), t)));
    const close = dialog.querySelector(".close");
    const entry = openOverlay(dialog, {
      view: "phone",
      focus: close,
      onClose() {
        if (choice === entry) choice = null;
        // closed by ×, Escape or a click beside (not by choosing a game): the view is over
        if (!entry.chosen && !closing) finish();
      },
    });
    close.addEventListener("click", entry.close);
    for (const button of dialog.querySelectorAll(".game-postit[data-game]")) {
      const game = data.games.find(item => item.id === button.dataset.game);
      button.addEventListener("click", async () => {
        let instance;
        try {
          instance = await load(game);
        } catch (error) {
          // the game stays closed and shows as „Bald“
          console.warn(`game ${game.id} not loaded:`, error);
          games.delete(game.id);
          broken.add(game.id);
          button.replaceWith(postit(game, false, t));
          return;
        }
        if (entry.closed) return;   // the choice was closed while the game loaded
        entry.chosen = true;
        entry.close();
        current = game.id;
        pauseTips(ctx.tips, PHONE.matches);   // phone: the tip mascot pauses while a game is open
        Promise.resolve(instance.open()).catch(error => console.warn(`game ${game.id} not opened:`, error));
      });
    }
    choice = entry;
  }

  // a game has closed by itself: on the phone the choice comes back, on the PC the view is over
  function afterGame(id) {
    if (current !== id) return;
    current = null;
    pauseTips(ctx.tips, false);
    if (closing) return;
    if (PHONE.matches) openChoice();
    else finish();
  }

  function finish() {
    const callback = done;
    done = null;
    callback?.();
  }

  function closeAll() {
    closing = true;
    choice?.close();
    if (current) games.get(current)?.then(instance => instance.close());
    current = null;
    pauseTips(ctx.tips, false);
    closing = false;
  }

  return {
    // open(done): the view of the bottom bar (phone) or the start button (PC); returns its closer
    open(onDone) {
      closeAll();
      done = onDone;
      openChoice();
      return () => {
        done = null;
        closeAll();
      };
    },
    close: closeAll,
  };
}
