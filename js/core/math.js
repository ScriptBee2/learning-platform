const BASE_MACROS = {
  "\\hl": "\\textcolor{fbbf24}{#1}",
  "\\kgV": "\\operatorname{lcm}",
  "\\ggT": "\\operatorname{hcf}"
};
const LANGUAGE_MACROS = {
  de: {
    "\\div": "\\mathbin{:}",
    "\\kgV": "\\operatorname{kgV}",
    "\\ggT": "\\operatorname{ggT}"
  }
};

let macros = BASE_MACROS;

export function useMathLanguage(lang) {
  macros = { ...BASE_MACROS, ...LANGUAGE_MACROS[lang] };
}

export function tex(source, display) {
  return window.katex.renderToString(source, { throwOnError: false, strict: "ignore", macros: { ...macros }, displayMode: !!display });
}

export function big(source) {
  return tex("\\displaystyle " + source, false);
}

export function html(text) {
  return String(text).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, display, inline) =>
    display != null ? tex(display, true) : tex(inline, false));
}
