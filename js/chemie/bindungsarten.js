import { runCustomPage } from "../page/custom.js";
import { createQuiz } from "../engine/quiz.js";
import { setAccent } from "../core/dom.js";

function startBindungsarten({ session, modul, content, texts }) {
  const CARDS = content.karten.cards;

  const cardOverlay = document.getElementById("cardOverlay");
  const bigcard = document.getElementById("bigcard");
  const cardTitle = document.getElementById("cardTitle");
  const cardBody = document.getElementById("cardBody");
  const cardClose = document.getElementById("cardClose");

  function openCard(i) {
    const c = CARDS[i];
    setAccent(bigcard, c.color);
    cardTitle.textContent = c.front;
    cardBody.innerHTML = c.body;
    cardOverlay.hidden = false;
    cardClose.focus();
  }
  function closeCard() { cardOverlay.hidden = true; }

  const cardsBox = document.getElementById("cards");
  CARDS.forEach(function (c, i) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "card-chip";
    setAccent(chip, c.color);
    chip.textContent = c.front;
    chip.addEventListener("click", function () { openCard(i); });
    cardsBox.appendChild(chip);
  });

  cardClose.addEventListener("click", closeCard);
  cardOverlay.addEventListener("click", function (e) { if (e.target === cardOverlay) closeCard(); });

  // Quiz: gemeinsame Engine wie in allen Modulen
  const quiz = createQuiz(content.quiz, {
    t: session.t, mascot: session.mascot, title: modul.titel ? session.text(modul.titel) : "", storeKey: modul.id
  });
  document.getElementById("quizBtn").addEventListener("click", quiz.open);

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!cardOverlay.hidden) closeCard();
  });

  session.mascot.showTips(content.tipps.tips);
  return {
    close() {
      closeCard();
      closeQuiz();
    }
  };
}

await runCustomPage("chemie-sek2-bindungsarten", startBindungsarten);
