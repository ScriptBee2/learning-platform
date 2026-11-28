const SHARED_MACROS = {
  "\\hl": "\\textcolor{fbbf24}{#1}"
};
export const LANGUAGE_MACROS = {
  de: {
    "\\div": "\\mathbin{:}",
    "\\kgV": "\\operatorname{kgV}",
    "\\ggT": "\\operatorname{ggT}"
  },
  en: {
    "\\kgV": "\\operatorname{LCM}",
    "\\ggT": "\\operatorname{HCF}"
  }
};

export function createMath(lang) {
  const macros = { ...SHARED_MACROS, ...LANGUAGE_MACROS[lang] };
  const tex = (source, display) =>
    window.katex.renderToString(source, { throwOnError: false, strict: "ignore", macros: { ...macros }, displayMode: !!display });
  const big = source => tex("\\displaystyle " + source, false);
  const html = text => String(text).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, display, inline) =>
    display != null ? tex(display, true) : tex(inline, false));
  return { tex, big, html };
}
