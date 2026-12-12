// Misst Texte in der Seitenschrift („Lern Sans“, css/base.css) im Browser: Tintenkasten relativ zum Ankerpunkt
// (text-anchor middle, Grundlinie). Aufruf durch tools/bilder/chemie.py:
//   node tools/bilder/schrift.mjs '[["Mg", 28, 700], …]'  →  JSON { "Mg|28|700": { l, r, a, d, w }, … } auf stdout
// l/r: Tinte links/rechts vom Anker, a/d: über/unter der Grundlinie, w: Vorschubbreite (alles in px = viewBox-Einheiten).
import { launchBrowser } from "../../tests/harness/browser.js";
import { startStaticServer } from "../../tests/harness/static-server.js";

const wuensche = JSON.parse(process.argv[2]);
const seite = '<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/css/base.css"></head><body></body></html>';
const server = await startStaticServer({ files: { "/messen.html": seite } });
const browser = await launchBrowser();
try {
  await browser.page.goto(server.url("messen.html"));
  const ergebnis = await browser.page.evaluate(`(async () => {
    const wuensche = ${JSON.stringify(wuensche)};
    const fonts = [...new Set(wuensche.map(([, size, weight]) => weight + " " + size + 'px "Lern Sans"'))];
    await Promise.all(fonts.map(font => document.fonts.load(font)));
    if (!fonts.every(font => document.fonts.check(font))) throw new Error("Lern Sans nicht geladen");
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const out = {};
    for (const [text, size, weight] of wuensche) {
      ctx.font = weight + " " + size + 'px "Lern Sans"';
      const m = ctx.measureText(text);
      out[text + "|" + size + "|" + weight] = { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, w: m.width };
    }
    return JSON.stringify(out);
  })()`);
  process.stdout.write(ergebnis + "\n");
} finally {
  await browser.close();
  await server.close();
}
