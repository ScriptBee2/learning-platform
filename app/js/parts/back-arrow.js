// Wood signs at the top left: back sign with handwriting and house for the start page.
// Finished building block (DESIGN.md, Fertige Bausteine), drawing taken over unchanged.
// Both the same height (viewBox height 124), same outline, same edge at the bottom right. Colours: .sign-* in css/base.css.

const escapeXml = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function homeButtonSvg() {
  return `<svg viewBox="0 0 124 124" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path class="sign-edge" d="M 66 16 L 114 56 L 100 56 L 100 114 L 32 114 L 32 56 L 18 56 Z"/>
  <path class="sign-face" d="M 60 10 L 108 50 L 94 50 L 94 108 L 26 108 L 26 50 L 12 50 Z"/>
  <path class="sign-door" d="M 50 108 L 50 80 Q 50 76 54 76 L 66 76 Q 70 76 70 80 L 70 108"/>
  <path class="sign-grain" d="M 38 62 Q 60 59 82 62"/>
  <circle class="sign-nail" cx="60" cy="38" r="5"/>
</g></svg>`;
}

// label: text on the sign (e.g. „zurück“); the sign grows with the length of the text
function backArrowSvg(label) {
  const r = 44 + 48 + Math.max(3, [...label].length) * 21;   // right edge of the face
  const mid = (48 + r) / 2;                                    // text centre between nail and right edge
  const face = (dx, dy) =>
    `M ${10 + dx} ${60 + dy} L ${44 + dx} ${24 + dy} L ${r - 10 + dx} ${22 + dy} Q ${r + dx} ${22 + dy} ${r + dx} ${32 + dy} ` +
    `L ${r + dx} ${90 + dy} Q ${r + dx} ${100 + dy} ${r - 10 + dx} ${100 + dy} L ${44 + dx} ${98 + dy} Z`;
  return `<svg viewBox="0 0 ${r + 14} 124" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path class="sign-edge" d="${face(6, 6)}"/>
  <path class="sign-face" d="${face(0, 0)}"/>
  <circle class="sign-nail" cx="40" cy="61" r="5"/>
  <text class="sign-text" x="${mid}" y="74" text-anchor="middle">${escapeXml(label)}</text>
</g></svg>`;
}

// fills an a.back: target, name for screen readers and the sign with „zurück“ (t: translator of the page)
export function setBackSign(link, href, t) {
  link.href = href;
  link.setAttribute("aria-label", t("common.back"));
  link.innerHTML = backArrowSvg(t("common.back-sign"));
}
