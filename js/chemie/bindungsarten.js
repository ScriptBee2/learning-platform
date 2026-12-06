import { runCustomPage } from "../page/custom.js";
import { createQuiz } from "../engine/quiz.js";
import { createLernkarten } from "../engine/lernkarten.js";

function startBindungsarten({ session, modul, content, texts }) {
  // Lernkarten: gemeinsame Engine (Karteikasten + Dialog); die Rückseiten stehen fertig in karten.<lang>.json
  const cards = createLernkarten(document.getElementById("cards"),
    content.karten.cards.map(c => ({ front: c.front, color: c.color, body: c.body })), { t: session.t, size: "sm" });

  // Quiz: gemeinsame Engine wie in allen Modulen
  const quiz = createQuiz(content.quiz, {
    t: session.t, mascot: session.mascot, title: modul.titel ? session.text(modul.titel) : "", storeKey: modul.id
  });
  document.getElementById("quizBtn").addEventListener("click", quiz.open);

  session.mascot.showTips(content.tipps.tips);
  return {
    close() {
      cards.close();
      quiz.close();
    }
  };
}

await runCustomPage("chemie-sek2-bindungsarten", startBindungsarten);
