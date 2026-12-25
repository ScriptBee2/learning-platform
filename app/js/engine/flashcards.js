// Flash cards (design/cards.md): the card box in the sidebar panel, the back in the card dialog.
// Each card takes the colour of its chapter.
import { cloneTemplate, setAccent, make, inlineSvg, translateDom } from "../core/dom.js";
import { resolveTexts } from "../core/i18n.js";
import { MathTex, setMath } from "../core/math.js";
import { openBigcard } from "../parts/bigcard.js";
import { explainButton, explainRows } from "./explainer.js";

export const PANEL = { title: "flashcards.title", icon: "cards", accent: null, key: "flashcards", bottombarAccent: "yellow" };

// flashcards.json → the objects of the flash cards
function adapt(raw, t) {
  const data = resolveTexts(raw, t);
  return (data.cards ?? []).map(card => ({
    front: card.front,
    section: card.section,
    keyFact: card.keyFact,
    picture: card.picture ?? null,
    words: card.words ?? null,
    soon: card.explainSoon === true,
    intro: card.intro,
    items: card.items ?? [],
    itemsInRow: card.itemsInRow === true,
    points: card.points ?? [],
    pictures: card.pictures ?? [],
    explain: card.explainBtn ?? null,
    explains: (card.explains ?? []).map(row => ({ id: row.explainBtn, label: row.label })),
  }));
}

// pictures of the flash card (design/cards.md, „Ergänzungen: Wort-Beispiele, Stichpunkte, Bilder der Lernkarte, Legende“): one item per picture, caption below
function pictures(list, t) {
  const row = make("div", "card-example card-example--images");
  for (const picture of list) {
    const item = make("div", picture.pcOnly ? "card-example__item card-example__item--pc-only" : "card-example__item");
    row.append(item);
    inlineSvg(picture.src).then(svg => {
      if (!svg) return item.remove();
      translateDom(svg, t);
      item.prepend(svg);
    });
    if (picture.caption) {
      const cap = make("span", picture.captionPcOnly ? "card-example__cap card-example__cap--pc-only" : "card-example__cap");
      item.append(setMath(cap, MathTex.html(picture.caption), t));
    }
  }
  return row;
}

// front with a picture (design/cards.md, „Lernkarte mit Bild“): picture → sentence with a line → button.
// explainSoon: the explanation is not written yet, the button stands there locked
function fillFront(body, card, t, open) {
  body.classList.add("card-front");
  const image = make("div", "card-front__image");
  inlineSvg(card.picture).then(svg => {
    if (!svg) return image.remove();
    translateDom(svg, t);
    image.append(svg);
  });
  body.append(image, setMath(make("p", "card-front__words"), MathTex.html(card.words), t));
  if (card.explain) body.append(explainButton(card.explain, t, open));
  else if (card.soon) {
    const button = explainButton("", t, () => {});
    button.disabled = true;
    body.append(button);
  }
}

function openCard(card, accent, ctx) {
  const { t } = ctx;
  const reopen = () => openCard(card, accent, ctx);
  const entry = openBigcard({
    title: card.front,
    accent,
    bodyClass: "prose",
    t,
    fill(body) {
      // the player opens instead of the card; its „Zurück“ in the first step leads back to the card.
      // The card closes only once the explanation is loaded; if loading fails, it stays (warning from ctx)
      const open = id => ctx.openExplanation(id, { onBack: reopen, accent, beforeOpen: () => entry.close() });
      if (card.words) return fillFront(body, card, t, open);
      if (card.keyFact) body.append(setMath(make("p", "key-fact"), MathTex.html(card.keyFact), t));
      if (card.intro) body.append(setMath(make("p"), MathTex.html(card.intro), t));
      if (card.items.length) {
        const list = make("ul", card.itemsInRow ? "formula-list formula-list--row" : "formula-list");
        for (const item of card.items) {
          const li = make("li");
          li.append(make("span", "formula-list__label", item.label));
          const math = make("span", "formula-list__math");
          setMath(math, item.tex ? MathTex.big(item.tex) : MathTex.html(item.text ?? ""), t);
          li.append(math);
          list.append(li);
        }
        body.append(list);
      }
      // points: „<strong>term</strong>: text“ (design/cards.md, „Ergänzungen: Wort-Beispiele, Stichpunkte, Bilder der Lernkarte, Legende“)
      if (card.points.length) {
        const list = make("ul", "card-list");
        for (const point of card.points) {
          const li = make("li");
          li.append(make("strong", null, point.term));
          li.insertAdjacentHTML("beforeend", MathTex.html(`: ${point.text}`));
          translateDom(li, t);
          list.append(li);
        }
        body.append(list);
      }
      if (card.pictures.length) body.append(pictures(card.pictures, t));
      if (card.explain) body.append(explainButton(card.explain, t, open));
      else if (card.explains.length) body.append(explainRows(card.explains, t, open));
    },
  });
}

function fillCardBox(holder, cards, ctx) {
  const box = cloneTemplate("card-box").firstElementChild;
  const stack = box.querySelector(".card-box__cards");
  stack.style.setProperty("--n", String(cards.length));   // number of cards, value computed at run time
  for (const card of cards) {
    const accent = ctx.chapterAccent(card.section);
    const button = cloneTemplate("card-box-card").firstElementChild;
    setAccent(button, accent);
    button.querySelector(".card-box__tab").textContent = card.front;
    button.querySelector(".card-box__peek").textContent = ctx.t("flashcards.open");
    button.addEventListener("click", () => openCard(card, accent, ctx));
    stack.append(button);
  }
  box.querySelector(".card-box__label span").textContent =
    cards.length === 1 ? ctx.t("flashcards.count-one") : ctx.t("flashcards.count", { n: cards.length });
  holder.append(box);
}

export function mount(slot, raw, ctx) {
  fillCardBox(slot, adapt(raw, ctx.t), ctx);
}
