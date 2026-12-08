// Sortierband: Dinge fahren auf einem Förderband vorbei und werden in die richtige Kiste gezogen.
// Jede Runde ein Thema (z. B. Leiter / Isolator). Falsch oder verpasst: die richtige Kiste leuchtet auf,
// ein Zettel in der Halle erklärt kurz. Das Band wird mit jedem Teil schneller.
// Daten in der Spieldatei unter `sortierband: [{ name, kisten: [{ name, farbe, dinge: [{ name, icon, warum? }] }] }]`.
import { appendHtml, closeOnBackdrop, closeOnEscape } from "../../core/dom.js";
import { createTimers } from "../../core/timers.js";

const RUNDE = 10;            // Teile pro Runde
const START_TEMPO = 48;      // px pro Sekunde
const TEMPO_PLUS = 5;        // je Teil schneller
const BAND_MUSTER = 22;      // Breite eines Bandstreifens in px (für die Bandgeschwindigkeit)
const ZETTEL_MS = 3000;      // so lange bleibt der Hinweis stehen, mit eigener Erklärung länger
const ZETTEL_WARUM_MS = 5000;

const shuffle = list => list.map(value => [Math.random(), value]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);
const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function bandHtml(t, spiel) {
  return '<div class="overlay" id="spielSortier" hidden>' +
    '<div class="dialog spiel-dialog accent-' + spiel.accent + '" role="dialog" aria-modal="true" aria-labelledby="sortierTitel">' +
      '<button type="button" class="close" id="sortierClose" aria-label="' + t("common.close") + '" hidden>&times;</button>' +
      '<div class="spiel-hud">' +
        '<div class="spiel-hud__target" id="sortierTitel">' + spiel.titel + "</div>" +
        '<div class="spiel-hud__right" id="sortierHudRight" hidden>' +
          '<span class="spiel-hud__score">' + t("spiele.scoreLabel") + ' <b id="sortierScore">0</b></span>' +
          '<button type="button" class="btn btn--sm" id="sortierAbbr">' + t("spiele.cancel") + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="sb-hall" id="sortierHall" role="img" aria-label="' + t("spiele.sortier.hall") + '" hidden>' +
        '<div class="sb-lamp sb-lamp--a"></div><div class="sb-lamp sb-lamp--b"></div>' +
        '<div class="sb-floor"></div>' +
        '<div class="sb-leg sb-leg--a"></div><div class="sb-leg sb-leg--b"></div>' +
        '<div class="sb-frame"></div>' +
        '<div class="sb-belt" id="sortierBelt"></div>' +
        '<div class="sb-end"></div>' +
        '<div class="sb-chute" id="sortierChute"></div>' +
        '<div class="sb-bins" id="sortierBins"></div>' +
        '<div class="sb-note" id="sortierNote" hidden></div>' +
      "</div>" +
      '<div class="spiel-screen sb-screen" id="sortierOv" hidden></div>' +
    "</div>" +
  "</div>";
}

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const themen = data.sortierband;
  const overlay  = appendHtml(document.body, bandHtml(t, spiel));
  const $        = id => overlay.querySelector("#" + id);
  const hall     = $("sortierHall");
  const belt     = $("sortierBelt");
  const chute    = $("sortierChute");
  const bins     = $("sortierBins");
  const note     = $("sortierNote");
  const ov       = $("sortierOv");
  const scoreEl  = $("sortierScore");
  const hudRight = $("sortierHudRight");
  const btnClose = $("sortierClose");

  const timers = createTimers();
  let thema = 0, runde = null, narr = null, noteTimer = null;

  function stopAll() {
    timers.clear();
    runde = null;
    note.hidden = true;
    belt.classList.remove("is-running");
    hall.querySelectorAll(".sb-item, .sb-plus").forEach(node => node.remove());
    if (narr) { narr.destroy(); narr = null; }
  }

  function zeigeSchirm(html) {
    hall.hidden = true;
    ov.hidden = false;
    ov.innerHTML = html;
  }

  const kistenText = index => t("spiele.sortier.boxes", { kisten: themen[index].kisten.map(kiste => kiste.name).join(" · ") });

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    zeigeSchirm(
      '<div class="spiel-mascot" id="sbStartMascot"></div>' +
      "<h2>" + spiel.titel + "</h2>" +
      "<p>" + t("spiele.sortier.startHint") + "</p>" +
      '<div class="sb-topics" id="sbTopics">' +
        themen.map((th, k) => '<button type="button" class="spiel-race-opt' + (k === thema ? " is-on" : "") + '" data-k="' + k + '">' + esc(th.name) + "</button>").join("") +
      "</div>" +
      '<p class="sb-topics__boxes" id="sbBoxes">' + esc(kistenText(thema)) + "</p>" +
      '<button type="button" class="btn btn--primary" id="sbStartBtn">' + t("spiele.startCta") + "</button>");
    narr = mascot.createNarrator(ov.querySelector("#sbStartMascot"));
    ov.querySelectorAll("#sbTopics button").forEach(button => button.addEventListener("click", () => {
      thema = Number(button.dataset.k);
      ov.querySelectorAll("#sbTopics button").forEach(other => other.classList.toggle("is-on", other === button));
      ov.querySelector("#sbBoxes").textContent = kistenText(thema);
    }));
    ov.querySelector("#sbStartBtn").addEventListener("click", start);
  }

  function start() {
    stopAll();
    const th = themen[thema];
    ov.hidden = true;
    hall.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    scoreEl.textContent = "0";
    bins.innerHTML = th.kisten.map(kiste =>
      '<div class="sb-bin" data-kiste="' + esc(kiste.name) + '" style="--sign:' + esc(kiste.farbe) + '"><div class="sb-sign">' + esc(kiste.name) + "</div></div>").join("");
    const teile = shuffle(th.kisten.flatMap(kiste => kiste.dinge.map(ding => ({ ...ding, kiste: kiste.name })))).slice(0, RUNDE);
    const r = runde = { teile, aufBand: [], raus: 0, fertig: 0, punkte: 0, fehler: [], tempo: START_TEMPO, naechstesBei: 0.4, zeit: 0 };
    belt.classList.add("is-running");
    chute.classList.remove("is-empty");
    let zuletzt = performance.now();
    const bild = jetzt => {
      if (runde !== r) return;
      const dt = Math.min(0.05, (jetzt - zuletzt) / 1000);
      zuletzt = jetzt;
      r.zeit += dt;
      belt.style.setProperty("--belt-s", (BAND_MUSTER / r.tempo) + "s");
      const platz = r.aufBand.every(teil => teil.weg || teil.x > 200);
      if (r.raus < r.teile.length && r.zeit >= r.naechstesBei && platz) einwerfen(r);
      const ende = hall.clientWidth - 70;
      for (const teil of r.aufBand) {
        if (teil.weg || teil.zieht) continue;
        teil.x += r.tempo * dt;
        teil.node.style.left = teil.x + "px";
        if (teil.x > ende) einsortieren(teil, null);
      }
      if (r.raus >= r.teile.length) chute.classList.add("is-empty");
      if (r.fertig >= r.teile.length) { timers.later(() => runde === r && auswertung(r), 700); return; }
      timers.frame(bild);
    };
    timers.frame(bild);
  }

  function einwerfen(r) {
    const ding = r.teile[r.raus++];
    const node = document.createElement("div");
    node.className = "sb-item";
    node.innerHTML = '<span class="sb-item__icon" aria-hidden="true">' + ding.icon + '</span><span class="sb-item__name">' + esc(ding.name) + "</span>";
    hall.appendChild(node);
    const teil = { ...ding, node, x: 6, weg: false, zieht: false };
    node.style.left = teil.x + "px";
    ziehbar(teil, r);
    r.aufBand.push(teil);
    r.naechstesBei = r.zeit + Math.max(1.6, 3 - r.raus * 0.13);
    r.tempo = START_TEMPO + r.raus * TEMPO_PLUS;
  }

  const kisteBei = (x, y) => [...bins.children].find(bin => {
    const rect = bin.getBoundingClientRect();
    return x > rect.left - 12 && x < rect.right + 12 && y > rect.top - 40 && y < rect.bottom + 10;
  });

  function ziehbar(teil, r) {
    teil.node.addEventListener("pointerdown", event => {
      if (teil.weg || runde !== r) return;
      event.preventDefault();
      teil.zieht = true;
      teil.node.classList.add("is-dragging");
      try { teil.node.setPointerCapture(event.pointerId); } catch { /* synthetische Ereignisse haben keinen echten Zeiger */ }
      const halle = hall.getBoundingClientRect(), rect = teil.node.getBoundingClientRect();
      const dx = event.clientX - rect.left, dy = event.clientY - rect.top;
      const bewegen = ev => {
        teil.node.style.left = (ev.clientX - halle.left - dx) + "px";
        teil.node.style.top = (ev.clientY - halle.top - dy) + "px";
        const ziel = kisteBei(ev.clientX, ev.clientY);
        [...bins.children].forEach(bin => bin.classList.toggle("is-hover", bin === ziel));
      };
      const loslassen = ev => {
        teil.node.removeEventListener("pointermove", bewegen);
        teil.node.removeEventListener("pointerup", loslassen);
        [...bins.children].forEach(bin => bin.classList.remove("is-hover"));
        teil.zieht = false;
        teil.node.classList.remove("is-dragging");
        const ziel = kisteBei(ev.clientX, ev.clientY);
        if (ziel && runde === r) { einsortieren(teil, ziel); return; }
        // zurück aufs Band, nicht hinter die alte Stelle
        teil.x = Math.max(teil.x, parseFloat(teil.node.style.left) || teil.x);
        teil.node.style.top = "";
        teil.node.style.left = teil.x + "px";
      };
      teil.node.addEventListener("pointermove", bewegen);
      teil.node.addEventListener("pointerup", loslassen);
    });
  }

  function blinken(bin, klasse, ms) {
    bin.classList.remove(klasse);
    void bin.offsetWidth;
    bin.classList.add(klasse);
    timers.later(() => bin.classList.remove(klasse), ms);
  }

  function einsortieren(teil, bin) {
    const r = runde;
    if (!r || teil.weg) return;
    teil.weg = true;
    r.fertig++;
    const richtig = [...bins.children].find(kiste => kiste.dataset.kiste === teil.kiste);
    if (bin === richtig) {
      r.punkte++;
      scoreEl.textContent = r.punkte;
      scoreEl.classList.remove("sb-pop");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("sb-pop");
      blinken(bin, "is-ok", 450);
      const halle = hall.getBoundingClientRect(), rect = bin.getBoundingClientRect();
      const mitte = rect.left - halle.left + rect.width / 2;
      teil.node.style.left = (mitte - teil.node.offsetWidth / 2) + "px";
      teil.node.style.top = (rect.top - halle.top - 40) + "px";
      teil.node.classList.add("is-in");
      timers.later(() => teil.node.remove(), 350);
      const plus = document.createElement("div");
      plus.className = "sb-plus";
      plus.textContent = "+1";
      plus.style.left = (mitte - 12) + "px";
      plus.style.top = (rect.top - halle.top - 30) + "px";
      hall.appendChild(plus);
      timers.later(() => plus.remove(), 900);
      return;
    }
    r.fehler.push(teil);
    if (bin) blinken(bin, "is-no", 450);
    blinken(richtig, "is-hint", 1400);
    teil.node.classList.add("is-falling");
    timers.later(() => teil.node.remove(), 750);
    note.innerHTML = "<b>" + t(bin ? "spiele.sortier.wrong" : "spiele.sortier.missed") + "</b> " +
      (teil.warum ? esc(teil.warum) : teil.icon + " " + esc(t("spiele.sortier.belongs", { ding: teil.name, kiste: teil.kiste })));
    note.hidden = false;
    note.classList.remove("is-shown");
    void note.offsetWidth;
    note.classList.add("is-shown");
    timers.cancel(noteTimer);
    noteTimer = timers.later(() => { note.hidden = true; }, teil.warum ? ZETTEL_WARUM_MS : ZETTEL_MS);
  }

  const nochmalHtml = andereThemen =>
    '<div class="btn-row">' +
      '<button type="button" class="btn btn--primary" id="sbAgain">' + t("spiele.again") + "</button>" +
      (andereThemen ? '<button type="button" class="btn" id="sbOther">' + t("spiele.sortier.otherTopic") + "</button>" : "") +
      '<button type="button" class="btn" id="sbStop">' + t("spiele.stop") + "</button>" +
    "</div>";

  function bindNochmal() {
    ov.querySelector("#sbAgain").addEventListener("click", start);
    ov.querySelector("#sbOther")?.addEventListener("click", zeigeStart);
    ov.querySelector("#sbStop").addEventListener("click", close);
  }

  function auswertung(r) {
    stopAll();
    hudRight.hidden = true;
    const gesamt = r.teile.length;
    const chips = r.fehler.length
      ? '<p class="spiel-chips__title">' + t("spiele.sortier.tricky") + '</p><div class="spiel-chips">' +
        r.fehler.map(teil => '<span class="spiel-chip">' + teil.icon + " " + esc(teil.name) + " <b>· " + esc(teil.kiste) + "</b></span>").join("") + "</div>"
      : "";
    zeigeSchirm(
      '<div class="spiel-mascot" id="sbEndMascot"></div>' +
      "<h2>" + (r.punkte === gesamt ? t("spiele.sortier.perfectTitle") : t("spiele.sortier.resultTitle", { n: r.punkte, total: gesamt })) + "</h2>" +
      "<p>" + esc(t("spiele.sortier.topicLine", { thema: themen[thema].name })) + "</p>" +
      chips + nochmalHtml(themen.length > 1));
    mascot.showResult(ov.querySelector("#sbEndMascot"), r.punkte, gesamt);
    bindNochmal();
  }

  // vorzeitig abbrechen: trauriges Maskottchen, Nochmal / Aufhören (wie bei den anderen Spielen)
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    zeigeSchirm('<div class="spiel-mascot spiel-mascot--bare" id="sbAbbrMascot"></div>' + nochmalHtml(false));
    mascot.showResult(ov.querySelector("#sbAbbrMascot"), 0, 1);
    bindNochmal();
  }

  function open() {
    overlay.hidden = false;
    zeigeStart();
  }

  function close() {
    stopAll();
    overlay.hidden = true;
  }

  $("sortierAbbr").addEventListener("click", abbrechen);
  btnClose.addEventListener("click", close);
  closeOnBackdrop(overlay, close);
  closeOnEscape(overlay, close);

  return { open, close };
}
