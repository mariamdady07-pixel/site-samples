/* rewaq-kit / paper-panel
   import { createPaperPanel } from "./paper-panel.js";
   const panel = createPaperPanel({ title: "Menu" });
   panel.open(`<h3>Section</h3><ul><li>Item</li></ul>`); */
const cssHref = new URL("./paper-panel.css", import.meta.url).href;

function ensureCss() {
  if (document.querySelector('link[data-rk="paper-panel"]')) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = cssHref;
  l.dataset.rk = "paper-panel";
  document.head.appendChild(l);
}

export function createPaperPanel({ title = "" } = {}) {
  ensureCss();
  const el = document.createElement("div");
  el.className = "rk-panel";
  el.dataset.open = "false";
  document.body.appendChild(el);

  const close = () => { el.dataset.open = "false"; };

  function open(html) {
    el.innerHTML = `
      <div class="rk-panel__holder" role="dialog" aria-modal="true" aria-label="${title || "Panel"}">
        <div class="rk-panel__tab">
          <h2 class="rk-panel__title">${title}</h2>
          <button class="rk-panel__x" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="rk-panel__sheet">${html}</div>
      </div>`;
    el.dataset.open = "true";
    el.querySelector(".rk-panel__x").addEventListener("click", close);
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); }, { once: true });
  }

  return { el, open, close };
}
