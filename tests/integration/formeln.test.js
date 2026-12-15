// Abgeschnittene Formeln: Kästen mit overflow (Rollbalken bei breiten Termen) schneiden alles ab, was über ihren
// Rand ragt – Hochzahlen oben, Brüche unten, schräge Buchstaben an der Seite. Der Test rendert jede Formel der
// Lernkarten, Lochkarten und Übungen (Aufgabe, Ergebnis, Lösungsschritte) am PC und auf dem Handy und vergleicht
// je Kasten zwei Bilder: so wie er ist und mit overflow: visible. Unterscheiden sie sich, fehlt etwas.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { startStaticServer, REPO_ROOT } from "../harness/static-server.js";
import { launchBrowser } from "../harness/browser.js";

const TEACHER = "aaaaaa";   // sieht alle Module
const THEMA_READY = "document.querySelector('.card-box__card, .rule-card')";
const ANSICHTEN = [["PC"], ["Handy", 390, 844]];

let server, browser, page, catalog;

before(async () => {
  catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, "data/catalog.json"), "utf8"));
  server = await startStaticServer({ overrides: { "/profiles/": path.join(REPO_ROOT, "tests/fixtures/profiles") } });
  browser = await launchBrowser();
  page = browser.page;
});

after(async () => {
  try {
    await browser.close();
  } finally {
    await server.close();
  }
});

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Ruhe für den Bildvergleich: keine Animationen, und alles außer den Dialogen ausgeblendet (die Figur unten
// links tippt sonst ihre Sprechblase in die Aufnahmen)
const RUHE = "*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; } " +
  "body > :not(.overlay) { visibility: hidden !important; }";

// Kästen mit Formel, die abschneiden können und deren Formel über den Rand ragt (grob, nach den Rahmen der Zeichen).
// Ausgenommen: Dialoge und Bereiche, die selbst senkrecht rollen – dort ist Überstand gewollt.
// Die Kandidaten bekommen data-schnitt=<nr>; nur sie werden danach im Bild verglichen.
const KANDIDATEN = `(() => {
  document.querySelectorAll('[data-schnitt]').forEach(e => delete e.dataset.schnitt);
  const out = [];
  // Nur in offenen Dialogen suchen, und nur Vorfahren von Formeln
  const kaesten = new Set();
  for (const k of document.querySelectorAll('.overlay:not([hidden]) .katex')) for (let e = k.parentElement; e && !e.matches('.overlay'); e = e.parentElement) kaesten.add(e);
  for (const e of kaesten) {
    const cs = getComputedStyle(e);
    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
    if (!e.checkVisibility({ visibilityProperty: true }) || e.matches('.dialog, .overlay')) continue;
    if (/auto|scroll/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2) continue;
    const b = e.getBoundingClientRect();
    if (!b.width || !b.height) continue;
    let ueber = 0;
    for (const g of e.querySelectorAll('.katex-html span')) {
      if (g.children.length || !g.textContent.trim()) continue;
      const r = g.getBoundingClientRect();
      if (r.height) ueber = Math.max(ueber, b.top - r.top, r.bottom - b.bottom, b.left - r.left);
    }
    if (ueber > 0.2) { e.dataset.schnitt = out.length; out.push('[' + (e.className || e.tagName) + '] ' + e.textContent.trim().slice(0, 80)); }
  }
  return out;
})()`;

// PNG (8 Bit, RGB oder RGBA, wie Chrome sie liefert) in Bildpunkte zerlegen
function pngPunkte(base64) {
  const buf = Buffer.from(base64, "base64");
  let pos = 8, breite, hoehe, kanaele;
  const daten = [];
  while (pos < buf.length) {
    const laenge = buf.readUInt32BE(pos), typ = buf.toString("ascii", pos + 4, pos + 8), inhalt = buf.subarray(pos + 8, pos + 8 + laenge);
    if (typ === "IHDR") { breite = inhalt.readUInt32BE(0); hoehe = inhalt.readUInt32BE(4); kanaele = { 2: 3, 6: 4 }[inhalt[9]]; }
    if (typ === "IDAT") daten.push(inhalt);
    pos += 12 + laenge;
  }
  const roh = zlib.inflateSync(Buffer.concat(daten)), zeile = breite * kanaele, out = Buffer.alloc(zeile * hoehe);
  for (let y = 0; y < hoehe; y++) {
    const filter = roh[y * (zeile + 1)];
    for (let x = 0; x < zeile; x++) {
      const r = roh[y * (zeile + 1) + 1 + x], a = x >= kanaele ? out[y * zeile + x - kanaele] : 0, b = y ? out[(y - 1) * zeile + x] : 0;
      const c = x >= kanaele && y ? out[(y - 1) * zeile + x - kanaele] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      out[y * zeile + x] = (r + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]) & 255;
    }
  }
  return { breite, hoehe, kanaele, out };
}

// Deutlich andere Bildpunkte im Rechteck r (in Bildpunkten); Kantenglättung zählt nicht.
// Ab 3 Punkten ist sichtbar etwas abgeschnitten.
function verschieden(p, q, r = { x: 0, y: 0, w: p.breite, h: p.hoehe }) {
  let anzahl = 0;
  for (let y = Math.max(0, r.y); y < Math.min(p.hoehe, r.y + r.h); y++) {
    for (let x = Math.max(0, r.x); x < Math.min(p.breite, r.x + r.w); x++) {
      const i = (y * p.breite + x) * p.kanaele;
      if (Math.max(Math.abs(p.out[i] - q.out[i]), Math.abs(p.out[i + 1] - q.out[i + 1]), Math.abs(p.out[i + 2] - q.out[i + 2])) > 60 && ++anzahl >= 3) return true;
    }
  }
  return false;
}

// Alle Kandidaten auf einmal: der sichtbare Bildschirm so wie er ist, dann mit overflow: visible an allen Kandidaten.
// Danach je Kandidat sein Umfeld vergleichen. Liegt ein Kandidat nicht ganz im Bild, wird er hineingerollt und
// in einer eigenen Runde geprüft. Bewegt sich etwas (zwei gleiche Aufnahmen weichen ab), wird neu aufgenommen.
async function abgeschnitten() {
  const kandidaten = await page.evaluate(KANDIDATEN);
  const funde = [];
  let offen = kandidaten.map((_, i) => i);
  for (let runde = 0; offen.length && runde < 20; runde++) {
    const lage = await page.evaluate(`(() => {
      const nummern = ${JSON.stringify(offen)};
      const imBild = b => b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth;
      let rects = nummern.map(n => document.querySelector('[data-schnitt="' + n + '"]').getBoundingClientRect());
      if (!imBild(rects[0])) {
        document.querySelector('[data-schnitt="' + nummern[0] + '"]').scrollIntoView({ block: 'center' });
        rects = nummern.map(n => document.querySelector('[data-schnitt="' + n + '"]').getBoundingClientRect());
      }
      return { breite: innerWidth, hoehe: innerHeight, sx: scrollX, sy: scrollY,
        rects: rects.map((b, k) => ({ n: nummern[k], drin: imBild(b), x: b.x, y: b.y, w: b.width, h: b.height })) };
    })()`);
    const drin = lage.rects.filter(r => r.drin);
    const setze = wert => page.evaluate(`${JSON.stringify(drin.map(r => r.n))}.forEach(n => document.querySelector('[data-schnitt="' + n + '"]').style.overflow = '${wert}')`);
    // Aufnahme nur über dem Bereich der Kandidaten (mit Rand), nicht über den ganzen Bildschirm
    const x0 = Math.max(0, Math.min(...drin.map(r => r.x)) - 8), y0 = Math.max(0, Math.min(...drin.map(r => r.y)) - 20);
    const x1 = Math.min(lage.breite, Math.max(...drin.map(r => r.x + r.w)) + 8), y1 = Math.min(lage.hoehe, Math.max(...drin.map(r => r.y + r.h)) + 20);
    const clip = { x: lage.sx + x0, y: lage.sy + y0, width: x1 - x0, height: y1 - y0 };
    let vorher, ohne, stabil = !drin.length;
    for (let versuch = 0; versuch < 4 && !stabil; versuch++) {
      if (versuch) await sleep(300);
      vorher = await page.screenshot(clip);
      await setze("visible");
      ohne = await page.screenshot(clip);
      await setze("");
      if (vorher === ohne) { stabil = true; break; }   // nichts verändert: nichts abgeschnitten
      const nochmal = await page.screenshot(clip);
      stabil = vorher === nochmal || !verschieden(pngPunkte(vorher), pngPunkte(nochmal));
    }
    if (drin.length && stabil && vorher !== ohne) {
      const [p, q] = [pngPunkte(vorher), pngPunkte(ohne)];
      const f = p.breite / clip.width;   // Bildpunkte je CSS-Pixel
      for (const r of drin) {
        const umfeld = { x: Math.floor((r.x - 8 - x0) * f), y: Math.floor((r.y - 20 - y0) * f), w: Math.ceil((r.w + 16) * f), h: Math.ceil((r.h + 40) * f) };
        if (verschieden(p, q, umfeld)) funde.push(kandidaten[r.n]);
      }
    }
    offen = lage.rects.filter(r => !r.drin).map(r => r.n);
  }
  return funde;
}

const inhalt = (modul, name) => path.join(REPO_ROOT, `data/content/${modul.fach}/${modul.stufe}/${modul.thema}/${name}.json`);

async function ansicht(breite, hoehe) {
  await page.viewport(breite, hoehe);
}

async function themaSeite(modul) {
  await page.goto(server.url(`html/page.html?view=thema&modul=${modul.id}&id=${TEACHER}&lang=de`));
  await page.waitFor(THEMA_READY);
  await page.evaluate("document.fonts.ready.then(() => true)");
  await page.evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>' + ${JSON.stringify(RUHE)} + '</style>')`);
}

// Karten nacheinander öffnen, prüfen, schließen
async function kartenPruefen(auswahl, schliessen, name, funde) {
  const anzahl = await page.evaluate(`document.querySelectorAll('${auswahl}').length`);
  for (let i = 0; i < anzahl; i++) {
    await page.evaluate(`document.querySelectorAll('${auswahl}')[${i}].click()`);
    for (const fund of await abgeschnitten()) funde.push(`${name} ${i + 1}: ${fund}`);
    await page.click(schliessen);
  }
}

for (const [ansichtName, breite, hoehe] of ANSICHTEN) {
  test(`no formula on flashcards or rule cards is clipped (${ansichtName})`, { timeout: 600000 }, async () => {
    await ansicht(breite, hoehe);
    const funde = [];
    for (const modul of catalog.module) {
      const vorhanden = await Promise.all(["regelkarten", "lernkarten"].map(name => fs.access(inhalt(modul, name)).then(() => true, () => false)));
      if (!vorhanden.includes(true)) continue;   // Modul ohne Karten (eigene Seite oder noch leer)
      await themaSeite(modul);
      const vorher = funde.length;
      await kartenPruefen(".card-box__card", "#cardClose", "Lernkarte", funde);
      await kartenPruefen(".rule-card", "#rkClose", "Lochkarte", funde);
      for (let i = vorher; i < funde.length; i++) funde[i] = modul.id + " · " + funde[i];
    }
    await ansicht();
    assert.deepEqual(funde, [], "abgeschnittene Formeln:\n" + funde.join("\n"));
  });

  test(`no formula in exercises is clipped, in task, result and every solution step (${ansichtName})`, { timeout: 600000 }, async () => {
    await ansicht(breite, hoehe);
    const funde = [];
    for (const modul of catalog.module) {
      const tasks = await fs.readFile(inhalt(modul, "uebungen"), "utf8").then(text => JSON.parse(text).tasks, () => null);
      if (!tasks?.some(task => JSON.stringify(task).includes("\\") || /[\^_]/.test(JSON.stringify(task)))) continue;
      await themaSeite(modul);
      // Übung echt öffnen (Aufgabe und Lösung), dann jede Aufgabe des Moduls in dieselben Kästen setzen.
      // Formeln und Schritte zeichnen dieselben Funktionen wie die Übung (createMath, schritt), mit den deutschen Texten.
      await page.click("#uebBtn");
      await page.click("#uebIntro .level-card");
      await page.waitFor("!document.querySelector('#uebStage').hidden");
      await page.evaluate(`(async () => {
        const { createMath } = await import('/js/core/math.js');
        const { createTranslator, resolveTexts } = await import('/js/core/i18n.js');
        const t = createTranslator(await (await fetch('/i18n/de.json')).json());
        window.__math = createMath(t);
        window.__ueb = await import('/js/engine/uebungen.js');
        window.__tasks = resolveTexts(${JSON.stringify(tasks)}, t);
        return true;
      })()`);
      for (let i = 0; i < tasks.length; i++) {
        // Aufgabe mit Ergebnis
        await page.evaluate(`(() => {
          const m = window.__math, task = window.__tasks[${i}];
          document.querySelector('#uebBox').classList.remove('is-loesung');
          document.querySelector('#uebSolutionStage').hidden = true;
          document.querySelector('#uebPrompt').innerHTML = m.big(task.q);
          const ergebnis = document.querySelector('#uebResultBody');
          ergebnis.innerHTML = task.ergebnis ? m.big(task.ergebnis) : '';
          ergebnis.hidden = !task.ergebnis;
        })()`);
        for (const fund of await abgeschnitten()) funde.push(`${modul.id} · Aufgabe ${i + 1}: ${fund}`);
        // Lösung: alle Schritte, wie die Übung sie zeichnet (Regel, Text, Formel)
        const schritte = await page.evaluate(`window.__tasks[${i}].solution.length`);
        for (let s = 0; s < schritte; s++) {
          await page.evaluate(`(() => {
            const m = window.__math, task = window.__tasks[${i}], step = task.solution[${s}];
            document.querySelector('#uebBox').classList.add('is-loesung');
            document.querySelector('#uebSolutionStage').hidden = false;
            document.querySelector('#uebStepPrompt').innerHTML = m.big(task.q);
            const knoten = window.__ueb.schritt(step, m, window.__ueb.vorigeFormel(task.solution, ${s}));
            knoten.classList.add('on');
            const inhalt = document.querySelector('#uebStepContent');
            inhalt.replaceChildren(knoten);
          })()`);
          for (const fund of await abgeschnitten()) funde.push(`${modul.id} · Aufgabe ${i + 1}, Schritt ${s + 1}: ${fund}`);
          // Kein Scrollbalken im Lösungsweg: nichts darin darf breiter sein als sein Platz
          const breit = await page.evaluate(`[...document.querySelectorAll('#uebStepContent *, #uebStepPrompt')].filter(e => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)).map(e => e.className).join(', ')`);
          if (breit) funde.push(`${modul.id} · Aufgabe ${i + 1}, Schritt ${s + 1}: Scrollbalken in ${breit}`);
        }
      }
      await page.pressKey("Escape");
      await page.pressKey("Escape");
    }
    await ansicht();
    assert.deepEqual(funde, [], "abgeschnittene Formeln:\n" + funde.join("\n"));
  });
}
