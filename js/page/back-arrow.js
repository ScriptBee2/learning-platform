export function homeButtonSvg() {
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <g class="wood" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 63 17 L 107 53 L 94 53 L 94 103 L 76 103 L 76 76 L 52 76 L 52 103 L 34 103 L 34 53 L 21 53 Z"
          class="wood-edge" stroke-width="3.5"/>
    <path d="M 58 13 L 102 49 L 89 49 L 89 99 L 71 99 L 71 72 L 47 72 L 47 99 L 29 99 L 29 49 L 16 49 Z"
          class="wood-face" stroke-width="3.5"/>
    <line x1="16" y1="49" x2="21" y2="53" stroke-width="3"/>
    <line x1="102" y1="49" x2="107" y2="53" stroke-width="3"/>
    <line x1="29" y1="99" x2="34" y2="103" stroke-width="3"/>
    <line x1="71" y1="99" x2="76" y2="103" stroke-width="3"/>
    <line x1="89" y1="99" x2="94" y2="103" stroke-width="3"/>
    <path d="M 38 30 L 42 36" fill="none" stroke-width="2.2"/>
    <path d="M 89 72 L 83 75" fill="none" stroke-width="2.2"/>
    <path d="M 29 82 L 35 80" fill="none" stroke-width="2.2"/>
    <path d="M 42 46 Q 58 43 74 46" fill="none" class="wood-line" stroke-width="1.8"/>
    <path d="M 37 61 Q 58 58 81 61" fill="none" class="wood-line" stroke-width="1.8"/>
    <path d="M 35 88 Q 40 86 43 88" fill="none" class="wood-line" stroke-width="1.8"/>
    <path d="M 76 89 Q 81 87 85 89" fill="none" class="wood-line" stroke-width="1.8"/>
    <circle cx="58" cy="31" r="3.5" class="wood-nail" stroke-width="1.8"/>
    <line x1="56" y1="33" x2="60" y2="29" stroke-width="1.5"/>
    <circle cx="38" cy="69" r="3" class="wood-nail" stroke-width="1.8"/>
    <line x1="36.5" y1="67.5" x2="39.5" y2="70.5" stroke-width="1.4"/>
    <circle cx="80" cy="69" r="3" class="wood-nail" stroke-width="1.8"/>
    <line x1="78.5" y1="70.5" x2="81.5" y2="67.5" stroke-width="1.4"/>
  </g>
</svg>`;
}

export function backArrowSvg() {
  return `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="holz" x="0" y="0" width="300" height="160" patternUnits="userSpaceOnUse">
      <rect width="300" height="160" class="wood-face"/>
      <rect y="7"   height="2.5" width="300" class="wood-grain" opacity="0.6"/>
      <rect y="14"  height="1"   width="300" class="wood-grain-light" opacity="0.55"/>
      <rect y="22"  height="3.5" width="300" class="wood-grain" opacity="0.65"/>
      <rect y="32"  height="1.5" width="300" class="wood-grain" opacity="0.5"/>
      <rect y="42"  height="4.5" width="300" class="wood-grain" opacity="0.6"/>
      <rect y="52"  height="1"   width="300" class="wood-grain-light" opacity="0.5"/>
      <rect y="60"  height="3"   width="300" class="wood-grain" opacity="0.65"/>
      <rect y="70"  height="1.5" width="300" class="wood-grain-light" opacity="0.45"/>
      <rect y="78"  height="4"   width="300" class="wood-grain" opacity="0.6"/>
      <rect y="88"  height="1"   width="300" class="wood-grain-light" opacity="0.5"/>
      <rect y="96"  height="3"   width="300" class="wood-grain" opacity="0.6"/>
      <rect y="106" height="2"   width="300" class="wood-grain-light" opacity="0.5"/>
      <rect y="114" height="4"   width="300" class="wood-grain" opacity="0.55"/>
      <rect y="124" height="1.5" width="300" class="wood-grain" opacity="0.6"/>
      <rect y="134" height="3.5" width="300" class="wood-grain" opacity="0.55"/>
      <rect y="144" height="2"   width="300" class="wood-grain-light" opacity="0.5"/>
    </pattern>
  </defs>
  <g class="wood" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M 32 71 L 88 17 L 94 22 L 94 42 L 267 40 L 263 50 L 250 56 L 268 63 L 256 72 L 267 81 L 266 104 L 94 108 L 94 128 L 88 132 L 32 77 Z"
          class="wood-edge" stroke-width="4"/>
    <path d="M 32 71 L 88 17 L 88 38 L 263 35 L 259 45 L 246 52 L 264 59 L 251 68 L 264 77 L 263 99 L 88 103 L 88 126 Z"
          fill="url(#holz)" stroke-width="4"/>
    <circle cx="175" cy="48" r="4.5" stroke-width="2.5"/>
    <line x1="172" y1="51" x2="178" y2="45" stroke-width="2"/>
    <circle cx="175" cy="91" r="4.5" stroke-width="2.5"/>
    <line x1="172" y1="94" x2="178" y2="88" stroke-width="2"/>
    <path d="M 55 50 L 65 56" stroke-width="2.2"/>
    <path d="M 68 105 L 76 97" stroke-width="2.2"/>
    <path d="M 109 37 L 114 43 L 123 41" stroke-width="2.2"/>
    <path d="M 208 36 L 204 41" stroke-width="1.8"/>
  </g>
</svg>`;
}
