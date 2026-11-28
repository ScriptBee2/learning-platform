class SvgIcon extends HTMLElement {
  async connectedCallback() {
    const src = this.getAttribute("src");
    if (!src) return;
    const response = await fetch(src);
    if (!response.ok) throw new Error(`SVG not found: ${src}`);
    this.innerHTML = await response.text();
  }
}

if (!customElements.get("svg-icon")) customElements.define("svg-icon", SvgIcon);
