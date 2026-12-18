// Measures texts in the page font („Lern Sans“, css/base.css) in the browser: ink box relative to the anchor
// (text-anchor middle, baseline). Called by tools/images/draw.py:
//   node tools/images/font.mjs '[["Mg", 28, 700], …]'  →  JSON { "Mg|28|700": { l, r, a, d, w }, … } on stdout
// l/r: ink left/right of the anchor, a/d: above/below the baseline, w: advance width (all in px = viewBox units).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "../../tests/harness/browser.js";
import { REPO_ROOT, startStaticServer } from "../../tests/harness/static-server.js";

// the app's css/ as the server sees it (the server serves the repository)
const APP = path.relative(REPO_ROOT, fileURLToPath(new URL("../../", import.meta.url))).split(path.sep).join("/");
const BASE_CSS = "/" + (APP ? APP + "/" : "") + "css/base.css";

const wanted = JSON.parse(process.argv[2]);
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${BASE_CSS}"></head><body></body></html>`;
const server = await startStaticServer({ files: { "/measure.html": html } });
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  await page.goto(server.url("measure.html"));
  const result = await page.evaluate(`(async () => {
    const wanted = ${JSON.stringify(wanted)};
    const fonts = [...new Set(wanted.map(([, size, weight]) => weight + " " + size + 'px "Lern Sans"'))];
    await Promise.all(fonts.map(font => document.fonts.load(font)));
    if (!fonts.every(font => document.fonts.check(font))) throw new Error("Lern Sans not loaded");
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const out = {};
    for (const [text, size, weight] of wanted) {
      ctx.font = weight + " " + size + 'px "Lern Sans"';
      const m = ctx.measureText(text);
      out[text + "|" + size + "|" + weight] = { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, w: m.width };
    }
    return JSON.stringify(out);
  })()`);
  process.stdout.write(result + "\n");
} finally {
  await browser.close();
  await server.close();
}
