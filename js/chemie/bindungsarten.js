import { runCustomPage } from "../page/custom.js";
import { showTips, showResult } from "../core/mascot.js";
import { shuffle } from "../core/random.js";
import { isVisible } from "../core/profile.js";
import { modulLink } from "../core/navigation.js";
import { escapeHtml } from "../core/dom.js";

function startBindungsarten({ session, content, texts }) {
  const CARDS = content.karten.cards;

  const cardOverlay = document.getElementById("cardOverlay");
  const bigcard = document.getElementById("bigcard");
  const cardTitle = document.getElementById("cardTitle");
  const cardBody = document.getElementById("cardBody");
  const cardAction = document.getElementById("cardAction");
  const cardCounter = document.getElementById("cardCounter");
  const cardClose = document.getElementById("cardClose");

  let cardIdx = 0, practice = false, revealed = false;

  function renderCard() {
    const c = CARDS[cardIdx];
    bigcard.style.setProperty("--accent", c.color);
    cardTitle.textContent = c.front;

    if (!practice || revealed) {
      cardBody.classList.remove("bigcard__body--covered");
      cardBody.innerHTML = c.body;
    } else {
      cardBody.classList.add("bigcard__body--covered");
      cardBody.innerHTML = '<span class="bigcard__cover">' + escapeHtml(texts("card.cover")) + "</span>";
    }

    if (practice) {
      cardCounter.hidden = false;
      cardCounter.textContent = texts("card.counter", { n: cardIdx + 1, total: CARDS.length });
      if (!revealed) {
        cardAction.hidden = true;
      } else {
        cardAction.hidden = false;
        cardAction.textContent = (cardIdx + 1 < CARDS.length) ? texts("next") : session.t("common.finish");
      }
    } else {
      cardCounter.hidden = true;
      cardAction.hidden = true;
    }
  }

  function openSingle(i) { cardIdx = i; practice = false; revealed = true; renderCard(); cardOverlay.hidden = false; cardClose.focus(); }
  function startPractice() { cardIdx = 0; practice = true; revealed = false; renderCard(); cardOverlay.hidden = false; cardClose.focus(); }
  function closeCard() { cardOverlay.hidden = true; }
  function cardActionClick() {
    if (!revealed) { revealed = true; renderCard(); }
    else if (cardIdx + 1 < CARDS.length) { cardIdx++; revealed = false; renderCard(); }
    else closeCard();
  }

  const cardsBox = document.getElementById("cards");
  CARDS.forEach(function (c, i) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "card-chip";
    chip.style.setProperty("--accent", c.color);
    chip.textContent = c.front;
    chip.addEventListener("click", function () { openSingle(i); });
    cardsBox.appendChild(chip);
  });

  document.getElementById("practiceBtn").addEventListener("click", startPractice);
  cardAction.addEventListener("click", function (e) { e.stopPropagation(); cardActionClick(); });
  bigcard.addEventListener("click", function (e) {
    if (!practice) return;
    if (e.target === cardClose || cardClose.contains(e.target)) return;
    cardActionClick();
  });
  cardClose.addEventListener("click", function (e) { e.stopPropagation(); closeCard(); });
  cardOverlay.addEventListener("click", function (e) { if (e.target === cardOverlay) closeCard(); });

  const KINDS = {
    ion:    { label: texts("kind.ion"),    color: "var(--blue)" },
    atom:   { label: texts("kind.atom"),   color: "var(--cyan)" },
    metall: { label: texts("kind.metall"), color: "var(--yellow)" }
  };
  const QUIZ_LEN = 10;
  let ALL_QUESTIONS = [];

  const quizOverlay = document.getElementById("quizOverlay");
  const quizCounter = document.getElementById("quizCounter");
  const quizStage = document.getElementById("quizStage");
  const quizPrompt = document.getElementById("quizPrompt");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNext = document.getElementById("quizNext");
  const quizResult = document.getElementById("quizResult");
  const quizScore = document.getElementById("quizScore");

  let quizSet = [], qIdx = 0, score = 0, answered = false;

  function renderCounter() {
    quizCounter.textContent = texts("quiz.counter", { n: qIdx + 1, total: quizSet.length, score });
  }

  function startQuiz() {
    quizSet = shuffle(ALL_QUESTIONS).slice(0, QUIZ_LEN);
    qIdx = 0; score = 0;
    quizResult.hidden = true;
    quizStage.hidden = false;
    quizOverlay.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    answered = false;
    const item = quizSet[qIdx];
    renderCounter();
    quizPrompt.textContent = item.q;
    quizFeedback.textContent = "";
    quizFeedback.className = "quiz__feedback";
    quizNext.hidden = true;

    quizOptions.innerHTML = "";
    Object.keys(KINDS).forEach(function (key) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz__opt";
      btn.style.setProperty("--accent", KINDS[key].color);
      btn.textContent = KINDS[key].label;
      btn.addEventListener("click", function () { answer(key, btn); });
      quizOptions.appendChild(btn);
    });
  }

  function answer(key, btn) {
    if (answered) return;
    answered = true;
    const item = quizSet[qIdx];
    const opts = quizOptions.querySelectorAll(".quiz__opt");
    opts.forEach(function (o) {
      o.classList.add("quiz__opt--locked");
      if (o.textContent === KINDS[item.a].label) o.classList.add("quiz__opt--correct");
    });
    if (key === item.a) {
      score++;
      quizFeedback.textContent = texts("quiz.correct", { note: item.note });
      quizFeedback.classList.add("quiz__feedback--ok");
    } else {
      btn.classList.add("quiz__opt--wrong");
      quizFeedback.textContent = texts("quiz.wrong", { label: KINDS[item.a].label, note: item.note });
      quizFeedback.classList.add("quiz__feedback--no");
    }
    renderCounter();
    quizNext.hidden = false;
    quizNext.textContent = (qIdx + 1 < quizSet.length) ? texts("next") : texts("quiz.result");
  }

  function nextQuestion() {
    if (qIdx + 1 < quizSet.length) { qIdx++; renderQuestion(); }
    else {
      quizStage.hidden = true;
      quizResult.hidden = false;
      quizScore.textContent = texts("quiz.score", { score, total: quizSet.length });
      showResult(document.getElementById("hamsterContainer"), score, quizSet.length, session.t);
    }
  }

  function closeQuiz() { quizOverlay.hidden = true; }

  ALL_QUESTIONS = content.quiz.questions;

  document.getElementById("quizBtn").addEventListener("click", startQuiz);
  document.getElementById("quizRestart").addEventListener("click", startQuiz);
  quizNext.addEventListener("click", nextQuestion);
  document.getElementById("quizClose").addEventListener("click", closeQuiz);
  quizOverlay.addEventListener("click", function (e) { if (e.target === quizOverlay) closeQuiz(); });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!cardOverlay.hidden) closeCard();
    else if (!quizOverlay.hidden) closeQuiz();
  });

  const periodensystem = session.catalog.findModul("chemie-sek2-periodensystem");
  if (isVisible(periodensystem, session.profile)) {
    document.getElementById("oktettLink").href = modulLink(periodensystem, session) + "#oktettregel";
  } else {
    document.getElementById("oktettPanel").hidden = true;
  }

  showTips(content.tipps.tips, session.profile.maskottchen, session.t);
  return {
    close() {
      closeCard();
      closeQuiz();
    }
  };
}

await runCustomPage("chemie-sek2-bindungsarten", startBindungsarten);
