/* Hush — pickup order flow + printed receipt.
   No payment, no card fields: pickup from the branch only.
   Prices follow SHOW_PRICES in app.js — while it is false the receipt lists the
   items and leaves the total line out entirely; flip it and the line comes back. */

/* the bag shows money; the printed slip keeps the look it shipped with (no prices) */
const RECEIPT_PRICES = false;

const ORDER = { items: [], showPrices: true, branch: "66 Fouad Street" };

const money = (n) => `${n} EGP`;
const total = () => ORDER.items.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
const count = () => ORDER.items.reduce((s, i) => s + i.qty, 0);

const css = document.createElement("style");
css.textContent = `
.bag-btn{position:fixed;right:18px;bottom:18px;z-index:60;display:inline-flex;align-items:center;gap:8px;
  min-height:46px;padding:0 16px;border-radius:999px;border:1px solid var(--rk-line-2);
  background:var(--rk-btn-bg);color:var(--rk-btn-ink);font:500 13px/1 var(--rk-sans);cursor:pointer;
  box-shadow:var(--rk-shadow-soft);transition:transform .15s ease}
.bag-btn[hidden]{display:none}
.bag-btn:hover{transform:translateY(-1px)}
.bag-btn__n{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;
  background:var(--rk-cream);color:var(--rk-green);font-size:11px}
.bag{position:fixed;inset:0;z-index:80;display:grid;justify-items:end;background:var(--rk-scrim-2);
  opacity:0;pointer-events:none;transition:opacity .22s ease}
.bag[data-open="true"]{opacity:1;pointer-events:auto}
.bag__panel{width:min(420px,100%);height:100%;background:var(--rk-bg-3);border-left:1px solid var(--rk-line-2);
  padding:22px 22px 26px;display:flex;flex-direction:column;gap:14px;transform:translateX(12px);
  transition:transform .26s cubic-bezier(.2,.8,.2,1);overflow:auto}
.bag[data-open="true"] .bag__panel{transform:none}
.bag__head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.bag__title{margin:0;font-family:var(--rk-serif);font-size:26px;font-weight:400;color:var(--rk-cream)}
.bag__x{width:40px;height:40px;border-radius:10px;border:1px solid var(--rk-line-2);background:transparent;
  color:var(--rk-cream);font-size:18px;cursor:pointer}
.bag__list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.bag__row{display:grid;grid-template-columns:auto 1fr auto auto;gap:10px;align-items:center;
  padding-bottom:10px;border-bottom:1px solid var(--rk-line-2);color:var(--rk-cream);font-size:14px}
.bag__thumb{width:44px;height:44px;border-radius:8px;object-fit:cover;background:var(--rk-green-3)}
.bag__nm{display:block;line-height:1.3}
.bag__label{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--rk-dim);margin-top:2px}
.bag__sub{display:flex;justify-content:space-between;align-items:baseline;color:var(--rk-dim);
  font:400 13px/1 var(--rk-sans);padding-top:10px;border-top:1px solid var(--rk-line-2)}
.bag__sub b{font-family:var(--rk-mono);font-weight:400;font-size:14px;color:var(--rk-cream)}
.bag__qty{display:inline-flex;align-items:center;gap:6px}
.bag__qty button{width:28px;height:28px;border-radius:8px;border:1px solid var(--rk-line-2);background:transparent;
  color:var(--rk-cream);cursor:pointer;font-size:14px;line-height:1}
.bag__empty{color:var(--rk-dim);font-size:14px}
.bag__foot{margin-top:auto;display:grid;gap:12px}
.bag__total{display:flex;justify-content:space-between;align-items:baseline;color:var(--rk-cream);
  font:500 15px/1 var(--rk-sans);padding-top:12px;border-top:1px solid var(--rk-line-2)}
.bag__total b{font-family:var(--rk-mono);font-weight:500;font-size:17px}
.bag__go{min-height:50px;border-radius:12px;border:0;background:var(--rk-btn-bg);color:var(--rk-btn-ink);
  font:500 15px/1 var(--rk-sans);cursor:pointer}
.bag__go[disabled]{opacity:.45;cursor:not-allowed}
.bag__note{font-size:12px;color:var(--rk-dim);margin:0}
.add-btn{min-width:34px;height:34px;border-radius:999px;border:1px solid var(--rk-line-2);background:transparent;
  color:var(--rk-cream);cursor:pointer;font-size:15px;line-height:1;margin-inline-start:8px;
  transition:background-color .15s ease,color .15s ease}
.add-btn:hover{background:var(--rk-cream);color:var(--rk-ink-on-cream)}

`;
document.head.appendChild(css);

const bagBtn = document.createElement("button");
bagBtn.className = "bag-btn";
bagBtn.type = "button";
bagBtn.hidden = true;
bagBtn.innerHTML = `Bag <span class="bag-btn__n">0</span>`;
document.body.appendChild(bagBtn);

const bag = document.createElement("div");
bag.className = "bag";
bag.dataset.open = "false";
bag.innerHTML = `
  <div class="bag__panel" role="dialog" aria-modal="true" aria-labelledby="bagTitle">
    <div class="bag__head">
      <h2 class="bag__title" id="bagTitle">Your bag</h2>
      <button class="bag__x" type="button" aria-label="Close bag">&times;</button>
    </div>
    <ul class="bag__list"></ul>
    <div class="bag__foot">
      <div class="bag__sub"><span>Items</span><b class="bag__items">&mdash;</b></div>
      <div class="bag__total"><span>Total</span><b class="bag__sum">&mdash;</b></div>
      <p class="bag__note">Pickup from ${ORDER.branch}. No delivery, no payment online.</p>
      <button class="bag__go" type="button" disabled>Order for pickup</button>
    </div>
  </div>`;
document.body.appendChild(bag);

const bagList = bag.querySelector(".bag__list");
const bagSum = bag.querySelector(".bag__sum");
const bagItems = bag.querySelector(".bag__items");
const bagGo = bag.querySelector(".bag__go");
const bagCount = bagBtn.querySelector(".bag-btn__n");

function renderBag() {
  bagList.innerHTML = "";
  if (!ORDER.items.length) {
    const li = document.createElement("li");
    li.className = "bag__empty";
    li.textContent = "Nothing yet. Add something from the menu.";
    bagList.appendChild(li);
  }
  ORDER.items.forEach((it, i) => {
    const li = document.createElement("li");
    li.className = "bag__row";
    li.innerHTML = `${it.img ? `<img class="bag__thumb" src="${it.img}" alt="" />` : ""}
      <span class="bag__nm">${it.name}${it.label ? `<span class="bag__label">${it.label}</span>` : ""}</span>
      <span class="bag__qty">
        <button type="button" data-i="${i}" data-d="-1" aria-label="One less">&minus;</button>
        <span>${it.qty}</span>
        <button type="button" data-i="${i}" data-d="1" aria-label="One more">+</button>
      </span>
      <span>${ORDER.showPrices ? money((it.price || 0) * it.qty) : ""}</span>`;
    bagList.appendChild(li);
  });
  const n = count();
  bagBtn.hidden = n === 0;
  bagCount.textContent = String(n);
  bagSum.textContent = ORDER.showPrices ? money(total()) : "\u2014";
  bagItems.textContent = ORDER.showPrices ? money(total()) : "\u2014";
  bagGo.disabled = n === 0;
}
bagList.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  const it = ORDER.items[+b.dataset.i];
  it.qty += +b.dataset.d;
  if (it.qty <= 0) ORDER.items = ORDER.items.filter((x) => x !== it);
  renderBag();
});
bagBtn.addEventListener("click", () => { bag.dataset.open = "true"; });
bag.querySelector(".bag__x").addEventListener("click", () => { bag.dataset.open = "false"; });
bag.addEventListener("click", (e) => { if (e.target === bag) bag.dataset.open = "false"; });

/* the receipt itself comes from the shared library (rewaq-kit), not a local copy */
const { createReceipt } = await import("../../rewaq-kit/components/receipt.js");
const receipt = createReceipt({
  variant: "receipt",
  brand: "Hush",
  branch: ORDER.branch,
  thanks: "Thank you \u2014 Hush",
  currency: "EGP",
  minutes: 15
});

bagGo.addEventListener("click", () => {
  if (!ORDER.items.length) return;
  bag.dataset.open = "false";
  receipt.open({ items: ORDER.items, showPrices: RECEIPT_PRICES });
});

window.HUSH_ORDER = {
  add(name, price, section, img, label) {
    const key = `${name}|${label || ""}`;
    const found = ORDER.items.find((i) => `${i.name}|${i.label || ""}` === key && i.section === section);
    if (found) found.qty += 1;
    else ORDER.items.push({ name, price, section, img: img || "", label: label || "", qty: 1 });
    renderBag();
  },
  setPrices(on) { ORDER.showPrices = !!on; renderBag(); },
  state: ORDER
};

if (new URLSearchParams(location.search).get("receipt")) {
  window.HUSH_ORDER.add("Hot chocolate, large", 145, "hot");
  window.HUSH_ORDER.add("Croffle \u2014 pistachio", 135, "croffle");
  window.HUSH_ORDER.add("Spanish latte", 109, "hot");
  setTimeout(() => bagGo.click(), 400);
}
renderBag();
