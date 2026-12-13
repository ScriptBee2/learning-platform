// Formeln mit KaTeX. Formeln sind sprachneutral; was je Sprache anders ist, steht in i18n/<sprache>.json:
// - Kürzel der Schreibweise: \kgV, \ggT (Name), \komma (Dezimalzeichen), \div (auf Deutsch ein Doppelpunkt)
// - Wörter in Formeln: \htmlData{i18n=<schlüssel>}{} – das Wort wird vor dem Zeichnen eingesetzt, das Element
//   behält data-i18n="<schlüssel>".
const SHARED_MACROS = {
  "\\hl": "\\textcolor{fbbf24}{#1}"
};

export function formelMakros(t) {
  const roh = t.roh ?? t;   // „{,}“ ist kein Platzhalter
  const macros = {
    ...SHARED_MACROS,
    "\\kgV": "\\operatorname{" + roh("mathe.formel.kgv") + "}",
    "\\ggT": "\\operatorname{" + roh("mathe.formel.ggt") + "}",
    "\\komma": roh("mathe.formel.komma")
  };
  const geteilt = roh("mathe.formel.geteilt");
  if (geteilt !== "\\div") macros["\\div"] = geteilt;   // \div → \div wäre eine Endlosschleife
  return macros;
}

// Sonderzeichen eines Worts für \text{…}
const TEX_ZEICHEN = { "\\": "\\textbackslash{}", "{": "\\{", "}": "\\}", $: "\\$", "&": "\\&", "#": "\\#", "^": "\\^{}", _: "\\_", "%": "\\%", "~": "\\textasciitilde{}" };
const texText = text => String(text).replace(/[\\{}$&#^_%~]/g, zeichen => TEX_ZEICHEN[zeichen]);

export function woerterEinsetzen(source, t) {
  return source.replace(/\\htmlData\{i18n=([^}]+)\}\{\}/g, (_, key) => "\\htmlData{i18n=" + key + "}{\\text{" + texText((t.roh ?? t)(key)) + "}}");
}

// Nur \htmlData ist erlaubt (für data-i18n), keine Links oder fremdes HTML
const trust = context => context.command === "\\htmlData";

export function createMath(t) {
  const macros = formelMakros(t);
  const tex = (source, display) =>
    window.katex.renderToString(woerterEinsetzen(source, t), { throwOnError: false, strict: "ignore", trust, macros: { ...macros }, displayMode: !!display });
  const big = source => tex("\\displaystyle " + source, false);
  const html = text => String(text).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, display, inline) =>
    display != null ? tex(display, true) : tex(inline, false));
  return { tex, big, html };
}
