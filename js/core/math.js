const KATEX_OPTIONS = {
  throwOnError: false,
  strict: "ignore",
  macros: {
    "\\div": "\\mathbin{:}",
    "\\hl": "\\textcolor{fbbf24}{#1}",
    "\\kgV": "\\operatorname{kgV}",
    "\\ggT": "\\operatorname{ggT}"
  }
};

export function tex(source, display) {
  return window.katex.renderToString(source, { ...KATEX_OPTIONS, displayMode: !!display });
}

export function big(source) {
  return tex("\\displaystyle " + source, false);
}

export function html(text, bigInline) {
  return String(text).replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, display, inline) => {
    if (display != null) return tex(display, true);
    return bigInline ? big(inline) : tex(inline, false);
  });
}
