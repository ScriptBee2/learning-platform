const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => HTML_ESCAPES[char]);
}

export function appendHtml(parent, html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  const element = template.content.firstElementChild;
  parent.appendChild(element);
  return element;
}

export function closeOnBackdrop(overlay, close) {
  overlay.addEventListener("click", event => {
    if (event.target === overlay) close();
  });
}

export function closeOnEscape(overlay, close) {
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) close();
  });
}

export function translateDom(root, t) {
  for (const node of root.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of root.querySelectorAll("[data-t-html]")) node.innerHTML = t(node.dataset.tHtml);
  for (const node of root.querySelectorAll("[data-t-attr]")) {
    for (const pair of node.dataset.tAttr.split(";")) {
      const [attribute, key] = pair.split(":");
      node.setAttribute(attribute, t(key));
    }
  }
}
