// Engine „regelkarten": Karten der Hauptfläche, Klick öffnet die Rückseite im großen Fenster.
// Gerüst: html/vorlagen/regelkarten.html. Inhalte (Formeln, Merksätze mit <b>) kommen aus den Daten und
// gehen als HTML in die fertigen Teile; alles Feste (Rahmen, Überschriften, Zeichen) steht in den Vorlagen.
import { closeOnBackdrop, closeOnEscape } from "../core/dom.js";
import { bildEinsetzen } from "../core/bilder.js";
import { vorlage } from "../core/vorlagen.js";
import { HANDY } from "../core/handy.js";

export const VORLAGEN = ["regelkarten"];
export const HINWEIS = "regelkarten.hinweis";   // Themenseite: am PC neben dem Titel, auf dem Handy einmal über den Kapiteln

// Vorlage klonen und Daten-HTML hineinsetzen
function mitHtml(name, html) {
  const node = vorlage(name);
  node.innerHTML = html;
  return node;
}

// Kasten mit Überschrift; inhalt: Knoten, die darunter kommen
function kasten(titel, inhalt, fehler = false) {
  const node = vorlage("rk-kasten");
  if (fehler) node.classList.add("rule-detail__box--mistake");
  node.querySelector("h3").textContent = titel;
  node.append(...inhalt);
  return node;
}

// Falsch/Richtig-Zeilen und Hinweis (Mathe: als Listenpunkt, Sprachen: Zeilen direkt im Kasten).
// Alles schon fertiges HTML aus den Daten; notiz null = kein Hinweis.
function fehlerZeilen(t, falsch, richtig, notiz) {
  const node = vorlage("rk-fehler", t);
  const [zeileFalsch, zeileRichtig, hinweis] = node.children;
  zeileFalsch.insertAdjacentHTML("beforeend", falsch);
  zeileRichtig.insertAdjacentHTML("beforeend", richtig);
  if (notiz === null) hinweis.remove(); else hinweis.innerHTML = notiz;
  return node;
}

/* ============================================================
   FORMEL-MODUS (Mathe, KaTeX) — Default
============================================================ */
// Vorderseite: `card` ist eine Formel (KaTeX), `cardText` reiner Text (Zeilen mit \n) – nie Wörter in Formeln.
function mathCardFront(karte, rule, math) {
  const formel = vorlage("rk-karte-formel");
  if (rule.cardText !== undefined) {
    formel.classList.add("rule-card__formula--text");
    formel.innerHTML = rule.cardText.split("\n").join("<br>");
  } else {
    formel.innerHTML = math.big(rule.card);
  }
  karte.append(formel);
}

function beispiel(example, math) {
  if (typeof example === "string") example = { tex: example };
  const li = mitHtml("rk-beispiel", math.big(example.tex));
  if (example.note) {
    const notiz = mitHtml("rk-beispiel-notiz", math.html(example.note));
    if (example.ok === true) notiz.classList.add("math-lines__note--ok");
    if (example.ok === false) notiz.classList.add("math-lines__note--no");
    li.append(notiz);
  }
  return li;
}

// Kurze Rückseite (Physik, Chemie, Mathe Grundlagen): `merksatz` statt `formula`. Reihenfolge: Bild (`bild`, SVG,
// direkt eingesetzt und übersetzt) → Merksatz → Beispiele → typischer Fehler.
// Beispiele als Wörter ({ word, note? }, `mistake`) wie im Text-Modus, oder als Formeln (Strings / { tex, … },
// `mistakes`) wie im Formel-Modus; der Merksatz darf dann $…$ enthalten.
function shortDetail(rule, t, math) {
  const teile = [];
  if (rule.bild) {
    const bild = vorlage("rk-bild");
    bildEinsetzen(bild, rule.bild);
    teile.push(bild);
  }
  const formeln = rule.examples.some(example => typeof example === "string" || example.tex !== undefined);
  if (!formeln) return [...teile, ...textDetail(rule, t)];
  teile.push(mitHtml("rk-worte", math.html(rule.merksatz)), beispieleKasten(rule, t, math));
  if (rule.mistakes) teile.push(fehlerKasten(rule, t, math));
  return teile;
}

function beispieleKasten(rule, t, math) {
  const beispiele = vorlage("rk-beispiele");
  beispiele.append(...rule.examples.map(example => beispiel(example, math)));
  return kasten(t(rule.examples.length > 1 ? "regelkarten.examples" : "regelkarten.example"), [beispiele]);
}

function fehlerKasten(rule, t, math) {
  const liste = vorlage("rk-fehler-liste");
  liste.append(...rule.mistakes.map(mistake =>
    fehlerZeilen(t, math.big(mistake.wrong), math.big(mistake.right), mistake.note ? math.html(mistake.note) : null)));
  return kasten(t(rule.mistakes.length > 1 ? "regelkarten.mistakes" : "regelkarten.mistake"), [liste], true);
}

function mathDetail(rule, t, math) {
  if (!rule.formula && rule.merksatz) return shortDetail(rule, t, math);
  const teile = [];
  const block = vorlage("rk-formel");
  block.insertAdjacentHTML("afterbegin", math.tex(rule.formula, true));
  const bedingung = block.querySelector(".rule-detail__condition");
  if (rule.condition) bedingung.innerHTML = math.html(rule.condition); else bedingung.remove();
  teile.push(block);
  if (rule.inWords) teile.push(mitHtml("rk-worte", math.html(rule.inWords)));
  if (rule.steps) {
    const liste = vorlage("rk-schritte");
    liste.append(...rule.steps.map(step => {
      const li = vorlage("rk-schritt");
      li.firstElementChild.innerHTML = math.html(step);
      return li;
    }));
    teile.push(liste);
  }
  const warum = [mitHtml("rk-text", math.html(rule.why))];
  if (rule.derivation) warum.push(mitHtml("rk-herleitung", math.tex(rule.derivation, true)));
  teile.push(kasten(rule.whyLabel || t("regelkarten.why"), warum));
  teile.push(beispieleKasten(rule, t, math));
  if (rule.mistakes) teile.push(fehlerKasten(rule, t, math));
  return teile;
}

/* ============================================================
   TEXT-MODUS (Sprachen, kein KaTeX) — section.text = true
============================================================ */
function textCardFront(karte, rule) {
  if (rule.art !== "satz") karte.append(mitHtml("rk-karte-wort", rule.word));
  karte.append(mitHtml("rk-karte-regel", rule.rule));
}

function satz(words) {
  const node = vorlage("rk-satz");
  words.forEach((word, i) => {
    if (i) node.append(" ");
    const chip = mitHtml("rk-chip", word.w);
    chip.classList.add("accent-" + word.color);
    node.append(chip);
  });
  node.append(".");
  return node;
}

function legende(legend) {
  const node = vorlage("rk-legende");
  node.append(...legend.map(l => {
    const eintrag = vorlage("rk-legende-eintrag");
    eintrag.classList.add("accent-" + l.color);
    eintrag.insertAdjacentHTML("beforeend", l.label);
    return eintrag;
  }));
  return node;
}

function textDetail(rule, t) {
  if (rule.art === "satz") return [satz(rule.words), kasten(t("regelkarten.colors"), [legende(rule.legend)])];
  const liste = vorlage("rk-text-beispiele");
  liste.append(...rule.examples.map(e => {
    const li = mitHtml("rk-beispiel", e.word);
    if (e.note) li.append(" ", mitHtml("rk-text-beispiel-notiz", "— " + e.note));
    return li;
  }));
  const teile = [
    mitHtml("rk-worte", rule.merksatz),
    kasten(t(rule.examples.length > 1 ? "regelkarten.examples" : "regelkarten.example"), [liste])
  ];
  if (rule.mistake) {
    const { wrong, right, note } = rule.mistake;
    const zeilen = fehlerZeilen(t, " " + wrong, " " + right, note ?? "");
    teile.push(kasten(t("regelkarten.mistake"), [...zeilen.children], true));
  }
  return teile;
}

/* ============================================================
   Gemeinsam
============================================================ */
function abschnitt(section, sectionIndex, isText, math, t) {
  const node = vorlage("rk-abschnitt");
  node.classList.add("accent-" + section.accent);
  node.id = section.id;
  node.querySelector(".rule-section__title").innerHTML = section.title;
  const n = section.rules.length;
  node.querySelector(".rule-section__anzahl").textContent = t(n === 1 ? "regelkarten.anzahl.eins" : "regelkarten.anzahl", { n });
  node.querySelector(".rule-grid").append(...section.rules.map((rule, ruleIndex) => {
    const karte = vorlage("rk-karte");
    karte.dataset.section = sectionIndex;
    karte.dataset.rule = ruleIndex;
    karte.firstElementChild.innerHTML = rule.label;
    if (isText) textCardFront(karte, rule); else mathCardFront(karte, rule, math);
    return karte;
  }));
  return node;
}

// Handy: jedes Kapitel ist ein Streifen, Antippen klappt seine Karten auf (zu Beginn alle zu: die Kapitel sind die Übersicht).
// Am PC sind alle Kapitel offen; die Klasse is-zu wirkt nur im Handy-CSS, Knopf-Rolle und aria nur auf dem Handy.
function kapitelAufklappbar(slot) {
  const sections = [...slot.querySelectorAll(".rule-section")];
  sections.forEach(section => section.classList.add("is-zu"));
  const knopfRolle = () => sections.forEach(section => {
    const head = section.querySelector(".rule-section__head");
    if (HANDY.matches) {
      head.setAttribute("role", "button");
      head.tabIndex = 0;
      head.setAttribute("aria-expanded", String(!section.classList.contains("is-zu")));
    } else {
      head.removeAttribute("role");
      head.removeAttribute("tabindex");
      head.removeAttribute("aria-expanded");
    }
  });
  knopfRolle();
  HANDY.addEventListener("change", knopfRolle);
  const umschalten = head => {
    if (!HANDY.matches) return;
    const section = head.closest(".rule-section");
    const offen = !section.classList.toggle("is-zu");
    head.setAttribute("aria-expanded", String(offen));
    if (offen) section.scrollIntoView({ block: "start", behavior: "smooth" });   // Abstand zum Kopf: scroll-margin-top im CSS
  };
  slot.addEventListener("click", event => {
    const head = event.target.closest(".rule-section__head");
    if (head) umschalten(head);
  });
  slot.addEventListener("keydown", event => {
    const head = event.target.closest?.(".rule-section__head");
    if (head && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); umschalten(head); }
  });
}

export function mount(slot, data, ctx) {
  const { t, math } = ctx;
  const isText = data.sections.some(section => section.text);

  const hinweis = document.createElement("p");
  hinweis.className = "seiten-hinweis rk-hinweis";
  hinweis.textContent = t(HINWEIS);
  slot.append(hinweis, ...data.sections.map((section, i) => abschnitt(section, i, isText, math, t)));
  kapitelAufklappbar(slot);

  const overlay = vorlage("rk-fenster", t);
  document.body.append(overlay);
  const card = overlay.querySelector("#rkCard");
  const title = overlay.querySelector("#rkTitle");
  const body = overlay.querySelector("#rkBody");
  const closeButton = overlay.querySelector("#rkClose");

  function open(sectionIndex, ruleIndex) {
    const section = data.sections[sectionIndex];
    const rule = section.rules[ruleIndex];
    card.className = "dialog dialog--lg bigcard accent-" + section.accent;
    title.textContent = rule.title || rule.label;
    body.replaceChildren(...(isText ? textDetail(rule, t) : mathDetail(rule, t, math)));
    body.scrollTop = 0;
    overlay.hidden = false;
    closeButton.focus();
  }
  function close() {
    overlay.hidden = true;
  }

  slot.addEventListener("click", event => {
    const ruleCard = event.target.closest(".rule-card");
    if (ruleCard) open(Number(ruleCard.dataset.section), Number(ruleCard.dataset.rule));
  });
  closeButton.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);
  return { close };
}
