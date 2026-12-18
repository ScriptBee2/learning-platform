// Note for the result of a game: if the round went badly (less than half), what it was about is explained once
// more – key fact and 2–3 examples from the game file (kinds.<key>.keyFact / .examples). Templates in
// html/templates/games.html (game-notes, game-notes-tab, game-notes-page, game-notes-example, game-result).
// The note carries the colour of the game, not that of the word class.
// Several pages: one note with tabs (like a card index). All pages lie on top of each other, the note is as tall as
// the longest – nothing jumps when switching. Switching without script (radio buttons).
import { cloneTemplate, translateDom } from "../../js/core/dom.js";
import { MathTex, setMath } from "../../js/core/math.js";

let count = 0;

// kinds: { key: { label, hint?, keyFact, examples? } }; keys: which pages, in this order. Null if none has a key fact.
export function notesNode(kinds, keys, t) {
  const list = keys.filter(key => kinds[key]?.keyFact);
  if (!list.length) return null;
  const notes = cloneTemplate("game-notes");
  translateDom(notes, t);
  const name = "gameNotes" + (++count);
  const tabs = notes.querySelector(".game-notes__tabs");
  if (list.length < 2) tabs.remove();
  else {
    tabs.append(...list.map((key, i) => {
      const tab = cloneTemplate("game-notes-tab").firstElementChild;
      const input = tab.querySelector("input");
      input.name = name;
      input.checked = i === 0;
      tab.append(kinds[key].label);
      return tab;
    }));
  }
  notes.querySelector(".game-notes__pages").append(...list.map(key => page(kinds[key], t)));
  return notes;
}

function page(kind, t) {
  const node = cloneTemplate("game-notes-page").firstElementChild;
  const head = node.querySelector(".game-notes__kind");
  setMath(head, MathTex.html(kind.label), t);
  if (kind.hint) {
    const hint = document.createElement("span");
    setMath(hint, MathTex.html(kind.hint), t);
    head.append(" ", hint);
  }
  setMath(node.querySelector(".game-notes__fact"), MathTex.html(kind.keyFact), t);
  const examples = node.querySelector(".game-notes__examples");
  examples.append(...(kind.examples ?? []).map(example => {
    const item = cloneTemplate("game-notes-example").firstElementChild;
    return setMath(item, MathTex.html(example), t);
  }));
  if (!examples.children.length) examples.remove();
  return node;
}

// Puts the result together. With a note: head (mascot, result), note and buttons in a grid that fits without
// scrolling – on the PC the note to the right of head and buttons, on the phone below each other.
// Returns one node (DocumentFragment without a note).
export function resultNode(head, notes, buttons) {
  if (!notes) {
    const fragment = document.createDocumentFragment();
    fragment.append(head, buttons);
    return fragment;
  }
  const grid = cloneTemplate("game-result").firstElementChild;
  grid.querySelector(".game-result__head").append(head);
  grid.querySelector(".game-result__notes").append(notes);
  grid.querySelector(".game-result__buttons").append(buttons);
  return grid;
}
