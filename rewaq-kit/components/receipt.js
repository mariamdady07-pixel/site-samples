/* rewaq-kit / receipt
   import { createReceipt } from "../rewaq-kit/components/receipt.js";
   const receipt = createReceipt({ branch: "66 Fouad Street" });
   receipt.open({ items: [{ name: "Latte", qty: 2, price: 97 }], showPrices: true });
   مفيش مكتبات. الباركود CSS bars. الحواف المقطوعة clip-path. */
const cssHref = new URL("./receipt.css", import.meta.url).href;

function ensureCss() {
  if (document.querySelector('link[data-rk="receipt"]')) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = cssHref;
  l.dataset.rk = "receipt";
  document.head.appendChild(l);
}

const orderNumber = () => String(Math.floor(1000 + Math.random() * 9000));

function barcodeBars() {
  let html = "";
  for (let i = 0; i < 44; i++) {
    const w = [1, 1, 2, 3][Math.floor(Math.random() * 4)];
    html += `<i style="width:${w}px;opacity:${Math.random() > 0.14 ? 1 : 0}"></i>`;
  }
  return html;
}

function zigzagClip(teeth = 22, depth = 9) {
  const pts = ["0% 0%", "100% 0%"];
  for (let i = teeth; i >= 0; i--) {
    const x = (i / teeth) * 100;
    pts.push(`${x.toFixed(2)}% ${i % 2 ? `calc(100% - ${depth}px)` : "100%"}`);
  }
  return `polygon(${pts.join(",")})`;
}

export function createReceipt({ variant = "receipt", brand = "", branch = "", thanks = "Thank you", currency = "", minutes = 15 } = {}) {
  ensureCss();
  const el = document.createElement("div");
  el.className = "rk-receipt";
  el.dataset.open = "false";
  el.dataset.variant = variant;   /* receipt | ticket | tag */
  /* debug hook: ?nofx disables transitions so a screenshot shows the settled layout */
  if (new URLSearchParams(location.search).get("nofx")) el.classList.add("rk-nofx");
  document.body.appendChild(el);

  const close = () => { el.dataset.open = "false"; };

  function open({ items = [], showPrices = false } = {}) {
    const when = new Date(Date.now() + minutes * 60000);
    const hh = String(when.getHours()).padStart(2, "0");
    const mm = String(when.getMinutes()).padStart(2, "0");
    const num = orderNumber();
    const money = (n) => (currency ? `${n} ${currency}` : String(n));
    const total = items.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
    const rows = items.map((i) => `<li><span>${i.qty} &times; ${i.name}</span>
      <span>${showPrices ? money((i.price || 0) * i.qty) : ""}</span></li>`).join("");

    el.innerHTML = `
      <div class="rk-receipt__slot" aria-hidden="true"></div>
      <div class="rk-receipt__wrap">
        <button class="rk-receipt__x" type="button" aria-label="Close receipt">&times;</button>
        <div class="rk-receipt__paper" role="dialog" aria-modal="true" aria-label="Pickup receipt">
          ${brand ? `<p class="rk-receipt__brand">${brand}</p>` : ""}
          ${branch ? `<p class="rk-receipt__sub">${branch}</p>` : ""}
          <hr class="rk-receipt__rule">
          <div class="rk-receipt__meta"><span>Order</span><span>#${num}</span></div>
          <div class="rk-receipt__meta"><span>Pickup</span><span>${hh}:${mm}</span></div>
          <div class="rk-receipt__meta"><span>Type</span><span>Pickup</span></div>
          <hr class="rk-receipt__rule">
          <ul class="rk-receipt__items">${rows}</ul>
          <hr class="rk-receipt__rule">
          ${showPrices ? `<div class="rk-receipt__tot"><span>Total</span><span>${money(total)}</span></div>` : ""}
          <p class="rk-receipt__thanks">${thanks}</p>
          <div class="rk-receipt__bar" aria-hidden="true">${barcodeBars()}</div>
          <p class="rk-receipt__code">${num} &middot; ${minutes} MIN</p>
        </div>
      </div>`;

    el.dataset.open = "true";
    const paper = el.querySelector(".rk-receipt__paper");
    if (paper && variant === "receipt") {
      /* the torn bottom edge is the receipt's signature — keep it on phones too,
         where the paper is full-bleed and ends at the viewport edge */
      paper.style.clipPath = zigzagClip(window.matchMedia("(max-width:560px)").matches ? 26 : 22);
    }
    el.querySelector(".rk-receipt__x").addEventListener("click", close);
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); }, { once: true });
  }

  return { el, open, close };
}
