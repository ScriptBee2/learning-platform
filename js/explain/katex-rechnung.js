// Rechnungen auf der Bühne mit KaTeX (HTML im foreignObject), gemeinsam für Rechenreihenfolge und Brüche.
// Eine Zeile ist eine Liste von Stücken:
//   "3 + "              Text (· : − ² werden zu TeX)
//   ["m", "4 · 2"]      farbiges Stück, Farbe der Stufe
//   { z, n }            Bruch: Zähler und Nenner, jeweils Text oder Liste von Stücken
// Ein führendes "= " oder ein Stück "=" ist das Gleichheitszeichen: alle stehen untereinander in einer Spalte,
// links davon rechtsbündig, rechts davon linksbündig. Eine Zeile ohne "=" beginnt, wo die Terme beginnen.
// grau: alles Ungefärbte der Zeile grau (Brüche: was gerade nicht interessiert).

// Farben wie --st-* und --text im CSS. KaTeX braucht feste Farbwerte, damit die Abstände um + und · stimmen.
const FARBE = { k: "#dc2626", p: "#9333ea", m: "#2563eb", s: "#03bc03", y: "#ca8a04", d: "#2c3440" };
const DUNKEL = "#2c3440", GRAU = "#56637a8c";

const tex = text => String(text)
  .replace(/·/g, "\\cdot ").replace(/−/g, "-").replace(/:/g, "\\mathbin{:}").replace(/²/g, "^2").replace(/→/g, "\\;\\rightarrow\\;");

const farbig = teile => typeof teile !== "string" && teile.some(t => typeof t !== "string");

// Stücke → TeX. grund: Farbe für ungefärbte Teile (null = Standard).
// Steht ein Bruch in der Zeile, werden Klammern so hoch wie die Brüche (\Bigl( \Bigr)).
const hatBruch = teile => typeof teile !== "string" && teile.some(t => t && t.z != null);
const klammern = (text, gross) => gross ? text.replace(/\(/g, "\\Bigl(").replace(/\)/g, "\\Bigr)") : text;
function texStuecke(teile, grund, gross = hatBruch(teile)) {
  const roh = t => grund ? "\\textcolor{" + grund + "}{" + klammern(tex(t), gross) + "}" : klammern(tex(t), gross);
  return (typeof teile === "string" ? [teile] : teile).map(stueck => {
    if (typeof stueck === "string") return roh(stueck);
    if (stueck && stueck.z != null) {
      const bruch = "\\dfrac{" + texStuecke(stueck.z, grund, false) + "}{" + texStuecke(stueck.n, grund, false) + "}";
      // Bruchstrich dunkel, sobald Zähler oder Nenner farbig ist; sonst wie der Rest
      return grund && (farbig(stueck.z) || farbig(stueck.n)) ? "\\textcolor{" + DUNKEL + "}{" + bruch + "}" : bruch;
    }
    return "\\textcolor{" + FARBE[stueck[0]] + "}{" + klammern(tex(stueck[1]), gross) + "}";
  }).join("");
}

const katex = quelle => window.katex.renderToString(quelle, { throwOnError: false, strict: "ignore" });

// Zeilen untereinander, eine nach der anderen, mittig auf der Bühne (breite × hoehe in Einheiten der viewBox).
// grauAb(i): ob Zeile i grau wird.
export async function katexRechnung(D, { breite, hoehe }, zeilen, { lang = false, grauAb = () => false } = {}) {
  const fo = D.el("foreignObject", { x: 0, y: 0, width: breite, height: hoehe });
  const rahmen = document.createElement("div");
  rahmen.className = "expl-rechnung" + (lang ? " expl-rechnung--lang" : "");
  const raster = document.createElement("div");
  raster.className = "expl-rechnung__raster";
  rahmen.append(raster);
  fo.append(rahmen);
  const knoten = zeilen.map((stuecke, i) => {
    const teile = stuecke.slice();
    if (typeof teile[0] === "string" && teile[0].startsWith("= ")) teile.splice(0, 1, "=", teile[0].slice(2));
    const grund = grauAb(i) ? GRAU : null;
    const gleich = teile.indexOf("=");
    const links = gleich < 0 ? [] : teile.slice(0, gleich);
    const rechts = (gleich < 0 ? teile : teile.slice(gleich + 1)).filter(t => t !== "");
    const zellen = [
      ["expl-rechnung__links", links.length ? katex(texStuecke(links, grund)) : ""],
      ["expl-rechnung__gleich", gleich < 0 ? "" : katex("=")],
      ["expl-rechnung__term", katex(texStuecke(rechts, grund))]
    ].map(([klasse, html]) => {
      const zelle = Object.assign(document.createElement("span"), { className: klasse, innerHTML: html });
      zelle.style.opacity = 0;
      raster.append(zelle);
      return zelle;
    });
    return zellen;
  });
  for (const zellen of knoten) {
    await D.tween(420, t => zellen.forEach(z => { z.style.opacity = t; }));
    await D.wait(450);
  }
}
