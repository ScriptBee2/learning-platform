// Formulas with KaTeX (DESIGN.md, Formeln). app/lib/katex/ is an unchanged copy of the third-party library; it is loaded
// once as a classic script. The macros set the writing per language (texts from i18n).
import { url } from "./paths.js";
import { translateDom } from "./dom.js";

let loading;
let katex;
let macros = {};
const ST_CLASSES = ["red", "purple", "blue", "green", "yellow", "orange"].map(word => `st-${word}`);

export function loadMath(t) {
  loading ??= new Promise((resolve, reject) => {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = url("lib/katex/katex.min.css");
    document.head.prepend(style);   // KaTeX before the page's own stylesheets (design/new-topic.md)
    const script = document.createElement("script");
    script.src = url("lib/katex/katex.min.js");
    script.onload = () => (window.katex ? resolve(window.katex) : reject(new Error("katex missing")));
    script.onerror = () => reject(new Error("katex not loaded"));
    document.head.append(script);
  }).catch(error => {
    loading = null;
    throw error;
  });
  return loading.then(lib => {
    katex = lib;
    // a macro that would name itself (English \div) is left out, KaTeX's own command stays
    const own = (name, value) => (value === name ? {} : { [name]: value });
    macros = {
      ...own("\\div", t("math.formula.divided")),
      ...own("\\komma", t("math.formula.comma")),
      "\\kgV": `\\operatorname{${t("math.formula.lcm")}}`,
      "\\ggT": `\\operatorname{${t("math.formula.gcd")}}`,
      // \st{blue}{…}: a coloured part of a formula outside the player stage (punch cards, design/cards.md); the
      // stage turns \st into fixed colours itself (stageColors in js/explain/katex-lines.js)
      "\\st": "\\htmlClass{st-#1}{#2}",
    };
  });
}

function render(src, displayMode) {
  return katex.renderToString(src, {
    displayMode,
    throwOnError: false,
    // words in formulas: \htmlData{i18n=<key>}{}; coloured parts: \st{word}{…} (only the colour words of the stage)
    trust: context => context.command === "\\htmlData" ||
      (context.command === "\\htmlClass" && ST_CLASSES.includes(context.class)),
    strict: false,
    macros: { ...macros },
  });
}

// '$…$' inside a text; the text itself is trusted HTML from i18n. A punctuation mark right after the formula
// is glued to it, so it never starts a new line on its own.
const inText = (text, big) =>
  String(text).replace(/\$([^$]+)\$([.,;:!?]*)/g, (match, src, mark) => {
    const formula = render(big ? `\\displaystyle ${src}` : src, false);
    return mark ? `<span class="math-glue">${formula}${mark}</span>` : formula;
  });

export const MathTex = {
  tex: (src, display = false) => render(src, display),
  big: src => render(`\\displaystyle ${src}`, false),
  html: (text, big = false) => inText(text, big),
};

// puts formula HTML into an element and fills the words in formulas from i18n
export function setMath(el, html, t) {
  el.innerHTML = html;
  translateDom(el, t);
  return el;
}
