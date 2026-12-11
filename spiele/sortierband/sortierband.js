// Sortierband: Dinge fahren auf einem Förderband vorbei und werden in die richtige Kiste gezogen.
// Jede Runde ein Thema (z. B. Leiter / Isolator). Falsch oder verpasst: die richtige Kiste leuchtet auf,
// ein Zettel in der Halle erklärt kurz. Das Band wird mit jedem Teil schneller.
// Daten in der Spieldatei unter `sortierband: [{ name, kisten: [{ name, farbe, dinge: [{ name, icon, warum? }] }] }]`.
// Spiel-Paket: Gerüst in sortierband.html, Aussehen in sortierband.css, hier nur das Verhalten.
import { closeOnBackdrop, closeOnEscape } from "../../js/core/dom.js";
import { createTimers } from "../../js/core/timers.js";
import { ladePaket, vorlage, neuAnimieren } from "../../js/engine/spiele/paket.js";
import { merkzettelHtml, ergebnisKnoten } from "../../js/engine/spiele/merkzettel.js";

const RUNDE = 10;            // Teile pro Runde
// Tempo und Abstand in Bandlängen: auf einem schmalen Band (Handy) dauert die Fahrt genauso lang wie am PC.
// Bezug: das Band am PC ist 630 px lang (dort 48 px/s, je Teil 5 px/s schneller, 200 px Abstand).
const START_TEMPO = 48 / 630;  // Bandlängen pro Sekunde
const TEMPO_PLUS = 5 / 630;    // je Teil schneller
const ABSTAND = 200 / 630;     // nächstes Teil erst, wenn das letzte so weit gefahren ist …
const ABSTAND_LUFT = 16;       // … mindestens aber eine Teilbreite plus diese Lücke (px)
const BAND_MUSTER = 22;      // Breite eines Bandstreifens in px (für die Bandgeschwindigkeit)
const ZETTEL_MS = 3000;      // so lange bleibt der Hinweis stehen, mit eigener Erklärung länger
const ZETTEL_WARUM_MS = 5000;

const shuffle = list => list.map(value => [Math.random(), value]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

export function create(spiel, data, ctx) {
  const { t, mascot } = ctx;
  const themen = data.sortierband;
  const timers = createTimers();
  let thema = 0, runde = null, narr = null, noteTimer = null;
  let teile = null, overlay, hall, belt, chute, bins, note, ov, scoreEl, hudRight, btnClose;

  const bereit = ladePaket(new URL("./", import.meta.url), "sortierband").then(vorlagen => {
    teile = name => vorlage(vorlagen, name, t);
    overlay = teile("fenster").firstElementChild;
    document.body.appendChild(overlay);
    const $ = id => overlay.querySelector("#" + id);
    hall = $("sortierHall");
    belt = $("sortierBelt");
    chute = $("sortierChute");
    bins = $("sortierBins");
    note = $("sortierNote");
    ov = $("sortierOv");
    scoreEl = $("sortierScore");
    hudRight = $("sortierHudRight");
    btnClose = $("sortierClose");
    overlay.querySelector(".dialog").classList.add("accent-" + spiel.accent);
    $("sortierTitel").textContent = spiel.titel;

    // Alle Knöpfe über data-action, ein Zuhörer für das ganze Fenster (Schirme werden neu gefüllt, Zuhörer bleiben)
    const aktionen = { close, cancel: abbrechen, start, again: zeigeStart, stop: close, thema: waehleThema };
    overlay.addEventListener("click", event => {
      const knopf = event.target.closest("[data-action]");
      if (knopf) aktionen[knopf.dataset.action](knopf);
    });
    closeOnBackdrop(overlay, close);
    closeOnEscape(overlay, close);
  });

  function stopAll() {
    timers.clear();
    runde = null;
    note.hidden = true;
    belt.classList.remove("is-running");
    hall.querySelectorAll(".sb-item, .sb-plus").forEach(node => node.remove());
    if (narr) { narr.destroy(); narr = null; }
  }

  function zeigeSchirm(...inhalt) {
    hall.hidden = true;
    ov.hidden = false;
    ov.replaceChildren(...inhalt);
  }

  const kistenText = index => t("spiele.sortier.boxes", { kisten: themen[index].kisten.map(kiste => kiste.name).join(" · ") });

  function zeigeStart() {
    stopAll();
    hudRight.hidden = true;
    btnClose.hidden = false;
    const schirm = teile("start");
    schirm.querySelector('[data-ref="titel"]').textContent = spiel.titel;
    schirm.querySelector("#sbTopics").append(...themen.map((th, k) => {
      const knopf = teile("thema").firstElementChild;
      knopf.textContent = th.name;
      knopf.dataset.k = k;
      knopf.classList.toggle("is-on", k === thema);
      return knopf;
    }));
    schirm.querySelector("#sbBoxes").textContent = kistenText(thema);
    zeigeSchirm(schirm);
    narr = mascot.createNarrator(ov.querySelector("#sbStartMascot"));
  }

  function waehleThema(knopf) {
    thema = Number(knopf.dataset.k);
    ov.querySelectorAll("#sbTopics button").forEach(other => other.classList.toggle("is-on", other === knopf));
    ov.querySelector("#sbBoxes").textContent = kistenText(thema);
  }

  function start() {
    stopAll();
    const th = themen[thema];
    ov.hidden = true;
    hall.hidden = false;
    hudRight.hidden = false;
    btnClose.hidden = true;
    scoreEl.textContent = "0";
    bins.replaceChildren(...th.kisten.map(kiste => {
      const bin = teile("kiste").firstElementChild;
      bin.dataset.kiste = kiste.name;
      bin.style.setProperty("--sign", kiste.farbe);
      bin.firstElementChild.textContent = kiste.name;
      return bin;
    }));
    const liste = shuffle(th.kisten.flatMap(kiste => kiste.dinge.map(ding => ({ ...ding, kiste: kiste.name })))).slice(0, RUNDE);
    const r = runde = { teile: liste, aufBand: [], raus: 0, fertig: 0, punkte: 0, fehler: [], tempo: START_TEMPO, teilBreite: 0, naechstesBei: 0.4, zeit: 0 };
    belt.classList.add("is-running");
    chute.classList.remove("is-empty");
    let zuletzt = performance.now();
    const bild = jetzt => {
      if (runde !== r) return;
      const dt = Math.min(0.05, (jetzt - zuletzt) / 1000);
      zuletzt = jetzt;
      r.zeit += dt;
      // Maße aus dem Layout (CSS legt Band und Teile fest), erst lesen, dann schreiben
      const bandLaenge = belt.offsetWidth, bandEnde = belt.offsetLeft + bandLaenge;
      const tempo = r.tempo * bandLaenge;   // px pro Sekunde
      belt.style.setProperty("--belt-s", (BAND_MUSTER / tempo) + "s");
      const abstand = Math.max(ABSTAND * bandLaenge, r.teilBreite + ABSTAND_LUFT);
      const platz = r.aufBand.every(teil => teil.weg || teil.x > abstand);
      if (r.raus < r.teile.length && r.zeit >= r.naechstesBei && platz) einwerfen(r);
      for (const teil of r.aufBand) {
        if (teil.weg || teil.zieht) continue;
        teil.x += tempo * dt;
        teil.node.style.left = teil.x + "px";
        // fällt herunter, sobald es zu zwei Dritteln über das Bandende ragt
        if (teil.x + r.teilBreite / 3 > bandEnde) einsortieren(teil, null);
      }
      if (r.raus >= r.teile.length) chute.classList.add("is-empty");
      if (r.fertig >= r.teile.length) { timers.later(() => runde === r && auswertung(r), 700); return; }
      timers.frame(bild);
    };
    timers.frame(bild);
  }

  function einwerfen(r) {
    const ding = r.teile[r.raus++];
    const node = teile("teil").firstElementChild;
    node.querySelector(".sb-item__icon").textContent = ding.icon;
    node.querySelector(".sb-item__name").textContent = ding.name;
    hall.appendChild(node);
    r.teilBreite ||= node.offsetWidth;   // alle Teile sind gleich breit (CSS), einmal je Runde messen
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
    neuAnimieren(bin, klasse);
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
      neuAnimieren(scoreEl, "sb-pop");
      blinken(bin, "is-ok", 450);
      const halle = hall.getBoundingClientRect(), rect = bin.getBoundingClientRect();
      const mitte = rect.left - halle.left + rect.width / 2;
      const oben = rect.top - halle.top;   // Teil und „+1“ setzen über der Kistenmitte an, den Versatz regelt das CSS
      teil.node.style.left = mitte + "px";
      teil.node.style.top = oben + "px";
      teil.node.classList.add("is-in");
      timers.later(() => teil.node.remove(), 350);
      const plus = teile("plus").firstElementChild;
      plus.style.left = mitte + "px";
      plus.style.top = oben + "px";
      hall.appendChild(plus);
      timers.later(() => plus.remove(), 900);
      return;
    }
    r.fehler.push(teil);
    if (bin) blinken(bin, "is-no", 450);
    blinken(richtig, "is-hint", 1400);
    teil.node.classList.add("is-falling");
    timers.later(() => teil.node.remove(), 750);
    note.querySelector('[data-ref="was"]').textContent = t(bin ? "spiele.sortier.wrong" : "spiele.sortier.missed");
    note.querySelector('[data-ref="warum"]').textContent =
      teil.warum || teil.icon + " " + t("spiele.sortier.belongs", { ding: teil.name, kiste: teil.kiste });
    note.hidden = false;
    neuAnimieren(note, "is-shown");
    timers.cancel(noteTimer);
    noteTimer = timers.later(() => { note.hidden = true; }, teil.warum ? ZETTEL_WARUM_MS : ZETTEL_MS);
  }

  function auswertung(r) {
    stopAll();
    hudRight.hidden = true;
    const gesamt = r.teile.length;
    // weniger als die Hälfte richtig: das Thema noch einmal erklären (Merksatz und je Kiste ein Beispiel); sonst keine Liste
    const th = themen[thema];
    const merkHtml = r.punkte * 2 < gesamt
      ? merkzettelHtml({ thema: { label: th.name, merksatz: th.merksatz, beispiele: th.beispiele } }, ["thema"], t)
      : "";
    const kopf = teile("ergebnis");
    kopf.querySelector('[data-ref="titel"]').textContent = r.punkte === gesamt
      ? t("spiele.sortier.perfectTitle")
      : t("spiele.sortier.resultTitle", { n: r.punkte, total: gesamt });
    kopf.querySelector('[data-ref="thema"]').textContent = t("spiele.sortier.topicLine", { thema: th.name });
    zeigeSchirm(ergebnisKnoten(kopf, merkHtml, teile("knoepfe")));
    mascot.showResult(ov.querySelector("#sbEndMascot"), r.punkte, gesamt);
  }

  // vorzeitig abbrechen: trauriges Maskottchen, Nochmal / Aufhören (wie bei den anderen Spielen)
  function abbrechen() {
    stopAll();
    hudRight.hidden = true;
    zeigeSchirm(teile("abbruch"), teile("knoepfe"));
    mascot.showResult(ov.querySelector("#sbAbbrMascot"), 0, 1);
  }

  function open() {
    return bereit.then(() => {
      overlay.hidden = false;
      zeigeStart();
    });
  }

  function close() {
    if (!overlay) return;
    stopAll();
    overlay.hidden = true;
    ctx.nachSchliessen?.();
  }

  return { open, close, fenster: bereit.then(() => overlay) };
}
