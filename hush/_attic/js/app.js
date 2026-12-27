/* Hush Café — hero scene + menu */

const THEME = new URLSearchParams(location.search).get("theme");
if (THEME === "cream" || THEME === "green") document.documentElement.dataset.theme = THEME;

/* ---------------------------------------------------------------------------
   PRICES LIVE HERE, AND NOWHERE ELSE.
   Every price on the site (menu list, bag, receipt total) is read from this one
   object. When the cafe confirms its current menu, edit the numbers below and
   flip SHOW_PRICES to true - nothing else needs touching.
   --------------------------------------------------------------------------- */
const MENU = {
  hot: {
    label: "Hot coffee",
    img: { src: "assets/cup.webp", alt: "A Hush hot chocolate in a green pinstriped cup" },
    groups: [
      { label: "Coffee", items: [
        ["Espresso", 63], ["Macchiato", 69], ["Corto Classic", 90], ["Cappuccino", 92],
        ["Café Latte", 97], ["Flat White", 103], ["Caramel Macchiato", 120],
        ["Spanish Latte", 109], ["Mocha “White-Dark”", 109], ["Americano", 92]
      ]},
      { label: "Turkish", items: [
        ["Turkish coffee, small", 55], ["Turkish coffee, double", 65], ["French coffee", 70], ["Nutella coffee", 86]
      ]},
      { label: "Winter lattes", items: [
        ["Caramel cinnamon latte", 135], ["Vanilla cinnamon latte", 135],
        ["Cinnamon roll latte", 135], ["Irish latte", 125]
      ]}
    ]
  },
  iced: {
    label: "Iced",
    img: { src: "assets/iced.webp", alt: "A Hush iced drink in a clear cup" },
    groups: [
      { label: "Iced coffee", items: [
        ["Café Latte", 97], ["Flat White", 103], ["Caramel Macchiato", 120],
        ["Spanish Latte", 109], ["Mocha “White-Dark”", 109], ["Americano", 92]
      ]},
      { label: "Frappé", items: [
        ["Coffee", 109], ["Caramel", 115], ["Mocha white", 115], ["Mocha dark", 115],
        ["Salted caramel", 130], ["Cookie", 130]
      ]},
      { label: "Matcha", items: [
        ["Matcha latte", 109], ["Matcha Spanish latte", 137], ["White chocolate matcha", 137],
        ["Frappé matcha", 145], ["Iced matcha mango", 137], ["Iced matcha strawberry", 137]
      ]}
    ]
  },
  notcoffee: {
    label: "Not coffee",
    img: { src: "assets/cup.webp", alt: "A Hush cup" },
    groups: [
      { label: "Hot chocolate", items: [
        ["Hot chocolate", [105, 120]], ["Oreo", [115, 135]], ["Popcorn", [125, 145]],
        ["Cookies", [125, 145]], ["Marshmallow", [120, 140]], ["Pistachio cream", [125, 145]]
      ]},
      { label: "Tea", items: [
        ["Black tea", 55], ["Passion fruit tea", [70, 120]], ["Peach tea", [70, 120]], ["Mango tea", [70, 120]]
      ]}
    ]
  },
  cold: {
    label: "Cold",
    img: { src: "assets/frappe.webp", alt: "A Hush frappé topped with cream" },
    groups: [
      { label: "Smoothies", items: [
        ["Mango passion", 125], ["Mango kiwi", 125], ["Kiwi passion fruit", 125], ["Blueberry", 125],
        ["Passion fruit", 115], ["Mango peach", 115], ["Lemon mint", 115]
      ]},
      { label: "Milkshakes", items: [
        ["Vanilla · chocolate · caramel", 115], ["Blueberry · strawberry · kiwi", 125], ["Nutella · cookies", 135]
      ]},
      { label: "Mojito", items: [
        ["Blueberry", 109], ["Passion fruit", 109], ["Kiwi", 109], ["Peach", 109], ["Strawberry", 109], ["Red Bull", 95]
      ]},
      { label: "Juice", items: [["Mango", 97], ["Strawberry", 92], ["Orange", 92]]}
    ]
  },
  croffle: {
    label: "Croffle & bakery",
    img: { src: "assets/croffle.webp", alt: "Hush croffle pieces in a bowl" },
    groups: [
      { label: "Croffle", items: [
        ["Ferrero Rocher", 143], ["Nutella", 149], ["Pistachio", 160], ["White chocolate", 143],
        ["Kinder", 149], ["Smoked turkey", 149], ["Feta & thyme", 137], ["Mixed cheese", 149], ["Salami", 149]
      ]},
      { label: "Croissant", items: [
        ["Plain", 75], ["Smoked turkey", 149], ["Salami", 149], ["Feta cheese", 137], ["Mixed cheese", 149]
      ]},
      { label: "Sandwich", items: [["Moroccan chicken", 171], ["Smoked chicken", 166]]}
    ]
  },
  dessert: {
    label: "Dessert",
    img: { src: "assets/croissant.webp", alt: "Hush croissants" },
    groups: [
      { label: "Cakes & bakes", items: [
        ["Carrot cake", 112], ["Honey cake classic", 97], ["Tiramisu cake", 109], ["Trafel cake", 109],
        ["Matelda cake", 114], ["Éclair Nutella-Kinder", 80], ["Éclair pistachio", 86],
        ["Chocolate chunk cookies", 69], ["English cake", 54], ["Brownies", 103],
        ["San Sebastian, topping", 143], ["San Sebastian, pistachio", 160]
      ]}
    ]
  },
  extras: {
    label: "Extras",
    img: null,
    groups: [
      { label: "Add to any drink", items: [
        ["Flavour", 25], ["Extra espresso", 25], ["Milk", 25], ["Whipped cream", 35],
        ["Sauce — chocolate or caramel", 25], ["Topping — Kinder, pistachio, Nutella", 40],
        ["Almond or coconut milk", 50]
      ]}
    ]
  }
};

/* The single switch: false = demo (no numbers anywhere), true = real prices. */
const SHOW_PRICES = false;

/* keep the order bag + receipt on the same switch as the menu */
if (window.HUSH_ORDER) window.HUSH_ORDER.setPrices(SHOW_PRICES);

/* ---------------- menu rendering ---------------- */

const panels = document.getElementById("panels");
const tabs = [...document.querySelectorAll(".tab")];
const menuImg = document.getElementById("menuImg");
const menuFig = document.getElementById("menuFig");
let built = {};

function buildPanel(key) {
  const data = MENU[key];
  const el = document.createElement("div");
  el.className = "panel";
  el.id = "panel-" + key;
  el.setAttribute("role", "tabpanel");
  el.setAttribute("aria-labelledby", "tab-" + key);
  el.tabIndex = 0;

  data.groups.forEach((g) => {
    const box = document.createElement("div");
    box.className = "mgroup";
    const h = document.createElement("p");
    h.className = "mgroup__label";
    h.textContent = g.label;
    box.appendChild(h);
    const ul = document.createElement("ul");
    ul.className = "mlist";
    g.items.forEach(([name, price]) => {
      const li = document.createElement("li");
      li.className = "mitem";
      const n = document.createElement("span");
      n.className = "mitem__name";
      n.textContent = name;
      li.appendChild(n);
      if (SHOW_PRICES) {
        const dots = document.createElement("span");
        dots.className = "mitem__dots";
        li.appendChild(dots);
        const p = document.createElement("span");
        p.className = "mitem__price";
        p.textContent = Array.isArray(price) ? `${price[0]} / ${price[1]}` : String(price);
        li.appendChild(p);
      } else if (Array.isArray(price)) {
        const note = document.createElement("span");
        note.className = "mitem__ar";
        note.textContent = "S / L";
        li.appendChild(note);
      }
      const add = document.createElement("button");
      add.type = "button";
      add.className = "add-btn";
      add.textContent = "+";
      add.setAttribute("aria-label", `Add ${name} to the bag`);
      add.addEventListener("click", () => {
        if (window.HUSH_ORDER) window.HUSH_ORDER.add(name, Array.isArray(price) ? price[1] : price, key);
      });
      li.appendChild(add);

      ul.appendChild(li);
    });
    box.appendChild(ul);
    el.appendChild(box);
  });
  return el;
}

function setTab(key, focus) {
  tabs.forEach((t) => {
    const on = t.dataset.key === key;
    t.setAttribute("aria-selected", on ? "true" : "false");
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  if (!built[key]) {
    built[key] = buildPanel(key);
    panels.appendChild(built[key]);
  }
  Object.entries(built).forEach(([k, el]) => { el.hidden = k !== key; });

  const img = MENU[key].img;
  if (img && window.innerWidth >= 768) {
    menuFig.style.display = "";
    menuImg.classList.remove("is-ready");
    menuImg.src = img.src;
    menuImg.alt = img.alt;
    if (menuImg.complete) menuImg.classList.add("is-ready");
    else menuImg.onload = () => menuImg.classList.add("is-ready");
  } else {
    menuFig.style.display = "none";
  }
}

tabs.forEach((t, i) => {
  t.dataset.key = t.id.replace("tab-", "");
  t.addEventListener("click", () => setTab(t.dataset.key));
  t.addEventListener("keydown", (e) => {
    let next = null;
    if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
    if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === "Home") next = tabs[0];
    if (e.key === "End") next = tabs[tabs.length - 1];
    if (next) { e.preventDefault(); setTab(next.dataset.key, true); }
  });
});
setTab("hot");

/* ---------------- mobile nav ---------------- */

const navToggle = document.getElementById("navToggle");
const navPanel = document.getElementById("navPanel");
if (navToggle && navPanel) {
  const setNav = (open) => {
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navPanel.hidden = !open;
  };
  navToggle.addEventListener("click", () => setNav(navPanel.hidden));
  navPanel.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
  document.addEventListener("click", (e) => {
    if (!navPanel.hidden && !navPanel.contains(e.target) && e.target !== navToggle) setNav(false);
  });
}

/* ---------------- smooth scroll ---------------- */

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce) document.documentElement.classList.add("no-motion");
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ duration: 1.05, smoothWheel: true, smoothTouch: false });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -60 }); }
      }
    });
  });
}

/* ---------------- hero scene ---------------- */

if (new URLSearchParams(location.search).has("still")) {
  document.documentElement.classList.add("still");
}

const stage = document.getElementById("stage");
const canvas = document.getElementById("scene");
const labelsEl = document.getElementById("labels");

/* ---- exploded view: a thin-line diagram -----------------------------------
   Six items. Each one is a hairline that runs from the drink out to a small
   caps label, and a dot that sits on the actual place on the cup. No models.
   Anchors are fractions of the cup's box, so they hold at any size. */
const ITEMS = [
  /* name, sub-label, height of the feature on the cup (0 = top, 1 = base),
     which side its label sits on (desktop), and where its dot sits (mobile) */
  ["Chocolate", "the sauce", 0.05, "R", 0.34],
  ["Marshmallow", "two, on top", 0.09, "R", 0.54],
  ["Cocoa", "the powder", 0.12, "R", 0.74],
  ["Sugar", "a spoon", 0.10, "L", 0.34],
  ["Milk", "steamed", 0.44, "L", 0.54],
  ["Coffee", "the base", 0.89, "L", 0.74],
];
const nodes = ITEMS.map(([name, sub], i) => {
  const el = document.createElement("div");
  el.className = "node";
  el.style.setProperty("--i", String(i));
  el.innerHTML = '<span class="node__dot"></span><span class="node__ln"></span>' +
    '<span class="node__txt">' + name + '<em>' + sub + '</em></span>';
  labelsEl.appendChild(el);
  return el;
});

/* Dots sit on the cup's own edge, on the side the label is on, and the labels
   stack in the order of their dots so the lines never cross. */
function layoutNodes(st, box) {
  const W = st.width || 1, H = st.height || 1;
  const mobile = W < 620;
  const n = nodes.length;
  /* the cup tapers, so its edge is inset a little lower down */
  const inset = (y) => Math.max(0, (y - 0.14) * 0.17);
  const sides = {};
  const gap = mobile ? 8 : 13;

  nodes.forEach((el, i) => {
    const [, , ay, side, mx] = ITEMS[i];
    let dx, dy, lx, ly, tt, sideKey;
    if (mobile) {
      /* three across the top and three across the bottom, each dot on the
         nearest edge of the cup so no line ever crosses the body */
      sideKey = i < n / 2 ? "T" : "B";
      const k = i % 3;
      lx = [0.17, 0.5, 0.83][k] * W;
      dx = Math.min(box.x + box.w - 3, Math.max(box.x + 3, lx));
      dy = (sideKey === "T" ? box.y : box.y + box.h) + (sideKey === "T" ? 2 : -2);
      ly = sideKey === "T" ? box.y - 30 : box.y + box.h + 30;
      tt = "translate(-50%,-50%)";
    } else {
      sideKey = side;
      dx = sideKey === "R" ? box.x + box.w * (1 - inset(ay)) : box.x + box.w * inset(ay);
      dy = box.y + ay * box.h;
      lx = sideKey === "R" ? 0.655 * W : 0.345 * W;
      ly = dy;
      tt = sideKey === "R" ? "translate(0,-50%)" : "translate(-100%,-50%)";
    }
    (sides[sideKey] = sides[sideKey] || []).push({ i, el, dx, dy, lx, ly, tt, ay });
  });

  /* stack the labels of each side top to bottom, keeping them clear of each other */
  Object.keys(sides).forEach((key) => {
    const list = sides[key].sort((p, q) => p.dy - q.dy);
    const minGap = mobile ? 0 : 34;
    list.forEach((it, k) => {
      let ly = it.ly;
      if (!mobile && k > 0) ly = Math.max(ly, list[k - 1].ly + minGap);
      const ex = key === "R" ? it.lx - gap : key === "L" ? it.lx + gap : it.lx;
      const ey = mobile ? (key === "T" ? it.ly + 9 : it.ly - 9) : ly;
      const len = Math.hypot(ex - it.dx, ey - it.dy);
      const rot = Math.atan2(ey - it.dy, ex - it.dx) * 180 / Math.PI;
      const el = it.el;
      el.style.setProperty("--dx", it.dx.toFixed(1) + "px");
      el.style.setProperty("--dy", it.dy.toFixed(1) + "px");
      el.style.setProperty("--lx", it.lx.toFixed(1) + "px");
      el.style.setProperty("--ly", ly.toFixed(1) + "px");
      el.style.setProperty("--tt", it.tt);
      el.style.setProperty("--len", len.toFixed(1) + "px");
      el.style.setProperty("--rot", rot.toFixed(2) + "deg");
      /* everything leaves the middle of the cup, so store the way back in */
      const ox = box.x + box.w / 2, oy = box.y + box.h * 0.42;
      el.style.setProperty("--ex", (ox - it.dx).toFixed(1) + "px");
      el.style.setProperty("--ey", (oy - it.dy).toFixed(1) + "px");
      el.style.setProperty("--tx", ((it.dx - it.lx) / (len || 1) * 10).toFixed(1) + "px");
      el.style.setProperty("--ty", ((it.dy - ly) / (len || 1) * 10).toFixed(1) + "px");
      it.ly = ly;
    });
  });

}

const hit = document.getElementById("hit");
const explodeBtn = document.getElementById("explodeBtn");
const explodeLabel = document.getElementById("explodeLabel");

const hasWebGL = (() => {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
})();

async function startScene() {
  if (!hasWebGL) return;
  let THREE;
  try {
    THREE = await import("../vendor/three.module.min.js");
  } catch (e) { return; }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 7);

  const rig = new THREE.Group();
  scene.add(rig);

  const loader = new THREE.TextureLoader();
  const load = (url) => new Promise((res) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));

  /* soft radial textures — colours come from tokens.css, never typed here */
  const TOK = getComputedStyle(document.documentElement);
  const tok = (n) => TOK.getPropertyValue(n).trim();
  function discTex() {
    const s = 512;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, tok("--rk-warm-1"));
    grd.addColorStop(0.45, tok("--rk-warm-2"));
    grd.addColorStop(1, tok("--rk-warm-3"));
    g.fillStyle = grd;
    g.beginPath();
    g.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
    g.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* a clean two-stop glow for the ingredient halos (radialTex has shadow stops) */
  function haloTex() {
    const s = 256, c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, tok("--rk-halo-warm-1"));
    grd.addColorStop(0.55, tok("--rk-halo-warm-2"));
    grd.addColorStop(1, tok("--rk-halo-warm-3"));
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function radialTex(inner, outer) {
    const s = 256;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, inner);
    grd.addColorStop(0.42, outer);
    grd.addColorStop(0.78, tok("--rk-shade-16"));
    grd.addColorStop(1, tok("--rk-shade-0"));
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const cupTex = await load("assets/cup.webp");

  /* the cup is built by the shared hero module from rewaq-kit — one copy, no local fork */
  const cupAspect = cupTex ? cupTex.image.width / cupTex.image.height : 0.565;
  const PH = await import("../../rewaq-kit/product-hero.js");

  let hero = null;
  let circle, shadow, cup, rim = null;

  hero = PH.createProductHero({ THREE, rig, texture: cupTex, aspect: cupAspect, glowTexture: discTex() });
  circle = hero.glow; shadow = hero.shadow; cup = hero.group; rim = hero.rim;

  /* lights for the cup and its glow */
  scene.add(new THREE.AmbientLight(0xfff4e2, 1.15));
  const key = new THREE.DirectionalLight(0xffe6c4, 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rimLight = new THREE.DirectionalLight(0x9fc4a8, 0.9);
  rimLight.position.set(4, -2, 2);
  scene.add(rimLight);

  /* layout */
  let layout = { vw: 3, vh: 3, mobile: false };
  function relayout() {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const vw = vh * aspect;
    const mobile = vw < 2.9;
    layout = { vw, vh, mobile };

    const cupW = mobile ? Math.min(vw * 0.52, 1.05) : 1.3;
    const cx = mobile ? 0 : vw * 0.175;
    const cy = mobile ? vh * 0.02 : -0.5;
    if (hero) {
      hero.layout({
        width: cupW, x: cx, y: cy,
        glowScale: mobile ? cupW * 1.45 : 1.55,
        shadowW: cupW * 1.9, shadowH: cupW * 0.4
      });
    } else {
      cup.scale.set(cupW, cupW, 1);
      cup.position.set(cx, cy, cup.position.z);
      cup.userData.baseX = cx;
      cup.userData.baseY = cy;
      cup.userData.w = cupW;
      circle.scale.setScalar(mobile ? cupW * 1.45 : 1.55);
      circle.position.set(cx, cy - (cupW / cupAspect) * 0.16, -0.5);
      shadow.scale.set(cupW * 1.9, cupW * 0.4, 1);
      shadow.position.set(cx, cy - (cupW / cupAspect) * 0.47, -0.05);
      shadow.userData.bx = shadow.position.x;
      shadow.userData.bw = cupW * 1.9;
    }
    const cupH = cupW / cupAspect;
    /* two boxes: the cup rests off to the side, then flies up, tips and turns
       to face front while the diagram is out. The click target follows the
       resting cup, the diagram follows the one in the air. */
    const rect = stage.getBoundingClientRect();
    const cw = (cupW / vw) * rect.width;
    const chh = (cupW / cupAspect / vh) * rect.height;
    const cyy = (0.5 - cy / vh) * rect.height;
    const ccx = (0.5 + cx / vw) * rect.width;
    hit.style.left = ccx - cw * 0.54 + "px";
    hit.style.top = cyy - chh * 0.53 + "px";
    hit.style.width = cw * 1.08 + "px";
    hit.style.height = chh * 1.06 + "px";

    const openK = 1 - (mobile ? 0.34 : 0.16);
    const liftPx = mobile ? 44 : 60;
    /* the photo has transparent padding, so the visible cup is a little
       smaller than the plane and sits a touch left and below its centre */
    const bw = cw * openK * 0.98;
    const bh = chh * openK * 0.85;
    const box = {
      x: rect.width / 2 - bw / 2 + cw * 0.025,
      y: cyy - liftPx - bh / 2 + chh * 0.27,
      w: bw,
      h: bh,
    };
    stage.dataset.lift = String((liftPx / rect.height) * vh);
    stage.dataset.cy = String(cy);

    /* the splash wraps the resting cup: sized off the cup, sitting a little
       below its middle where the arms sweep. The smoke rises off the drink. */
    const splash = document.getElementById("splash");
    const smoke = document.getElementById("smoke");
    const pxPerWorld = rect.height / vh;
    stage.dataset.pxw = String(pxPerWorld);
    /* the splash wraps the cup. The plate has an empty ring where its own cup
       sat: 0.61/0.49 of the canvas, about a quarter of its height tall. Scale
       the plate so that ring matches the photo's cup, and centre it there. */
    const CW = 0.972, CTOP = 0.177, CH = 0.813;   /* the cup inside its photo */
    const cupWpx = cw * CW;
    const cupHpx = chh * CH;
    const cupTopPx = cyy + chh * (CTOP - 0.5);
    const cupMidPx = cyy + chh * (CTOP + CH / 2 - 0.5);
    if (splash) {
      const sh = cupHpx * (mobile ? 1.95 : 2.15);
      const sw = sh * (1261 / 1957);
      splash.style.width = sw + "px";
      splash.style.height = sh + "px";
      splash.style.left = ccx - sw * 0.585 + "px";
      splash.style.top = cupMidPx - sh * 0.46 + "px";
    }
    if (smoke) {
      /* the wisp rises off the drink; the veil sits behind it, wider */
      const mh = cupHpx * (mobile ? 0.8 : 0.88);
      const mw = mh * (960 / 1039);
      smoke.style.width = mw + "px";
      smoke.style.height = mh + "px";
      smoke.style.left = ccx - mw * 0.5 + "px";
      smoke.style.top = cupTopPx - mh * 0.93 + "px";
      if (smoke2) {
        const vh2 = cupHpx * (mobile ? 0.7 : 0.8);
        const vw2 = vh2 * (1662 / 1209);
        smoke2.style.width = vw2 + "px";
        smoke2.style.height = vh2 + "px";
        smoke2.style.left = ccx - vw2 * 0.52 + "px";
        smoke2.style.top = cupTopPx - vh2 * 0.95 + "px";
      }
    }

    /* the diagram sits in the empty half of the stage */
    layoutNodes(rect, box);
  }

  /* sizing */
  function resize() {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, layout.mobile ? 2 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    relayout();
  }
  window.addEventListener("resize", () => { resize(); }, { passive: true });

  /* state */
  let open = 0;         // 0..1
  let target = 0;
  let pointer = { x: 0, y: 0 };
  let smooth = { x: 0, y: 0 };
  const TILT = new URLSearchParams(location.search).get("tilt");
  if (TILT) {
    const [tx, ty] = TILT.split(",").map(Number);
    pointer = { x: tx || 0, y: ty || 0 };
    smooth = { x: tx || 0, y: ty || 0 };
  }
  let orbitAngle = 0;
  let turnStart = performance.now() / 1000;
  let dragYaw = 0, dragFrom = 0, dragMoved = 0, dragging = false;
  let t0 = performance.now();
  let running = true;

  function setOpen(v) {
    target = v;
    document.documentElement.classList.toggle("is-exploded", !!v);
    explodeBtn.setAttribute("aria-pressed", v ? "true" : "false");
    explodeLabel.textContent = v ? "Put it back together" : "Tap the cup — see what's in it";
  }
  const toggle = () => setOpen(target > 0.5 ? 0 : 1);
  /* drag the cup to turn it */
  hit.addEventListener("pointerdown", (e) => {
    dragging = true; dragFrom = e.clientX; dragMoved = 0;
    try { hit.setPointerCapture(e.pointerId); } catch (err) {}
  });
  hit.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragFrom;
    dragFrom = e.clientX;
    dragMoved += Math.abs(dx);
    dragYaw = Math.max(-0.7, Math.min(0.7, dragYaw + dx * 0.008));
  });
  const endDrag = () => { dragging = false; };
  hit.addEventListener("pointerup", endDrag);
  hit.addEventListener("pointercancel", endDrag);
  hit.addEventListener("click", () => {
    if (dragMoved > 8) { dragMoved = 0; return; }
    toggle();
  });
  explodeBtn.addEventListener("click", toggle);

  if (!reduce) {
    window.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
  }

  const splashEl = document.getElementById("splash");
  const smokeEl = document.getElementById("smoke");
  const smoke2El = document.getElementById("smoke2");
  const heroEl = document.getElementById("hero");

  /* pause when the hero leaves the viewport */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting;
      if (running) { t0 = performance.now(); requestAnimationFrame(tick); }
    }, { threshold: 0.01 }).observe(stage);
  }
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });

  const ease = (x) => 1 - Math.pow(1 - x, 4);

  let frozen = false;
  function tick(now) {
    if (!running) return;
    if (frozen) { renderer.render(scene, camera); requestAnimationFrame(tick); return; }
    const dt = Math.min((now - t0) / 1000, 0.05);
    t0 = now;
    const time = now / 1000;

    open += (target - open) * Math.min(1, dt * 9);

    /* pointer + scroll parallax */
    smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 3.2);
    smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 3.2);
    const heroH = stage.clientHeight || 1;
    const sp = Math.min(1, Math.max(0, window.scrollY / heroH));

    if (!reduce) {
      rig.rotation.y = smooth.x * 0.018 - sp * 0.16;
      rig.rotation.x = -smooth.y * 0.010;
      rig.position.y = Math.sin(time * 0.55) * 0.018 + sp * 0.35;
      rig.position.z = -sp * 0.6;

    }

    /* tilt, reactive shadow and steam all come from the shared product-hero module */
    if (hero) hero.update({ smooth, time, mobile: layout.mobile, reduce, scrollProgress: sp, open });

    /* cup eases right and back when the ingredients open */
    cup.position.x = cup.userData.baseX * (1 - open);   /* centred while the ingredients are out */
    const cupK = 1 - (layout.mobile ? 0.34 : 0.16) * open;
    cup.scale.set(cup.userData.w * cupK, cup.userData.w * cupK, 1);
    if (rim) { rim.position.set(0.016, 0.004, -0.04); rim.scale.set(1.008, 1.006, 1); }

    /* it lifts, tips and turns while the ingredients are out */
    const lift = parseFloat(stage.dataset.lift || "0");
    const cy0 = parseFloat(stage.dataset.cy || "0");
    if (!reduce) {
      cup.position.y = cy0 - lift * open;
      cup.rotation.z += -0.16 * open;
      /* one slow turn every 12s, easing back to face front as it closes */
      const turn = Math.sin((time - turnStart) * (Math.PI * 2 / 12)) * 0.62;
      cup.rotation.y += (turn + dragYaw) * open;
    }

    /* the splash turns with the cup and drifts with it on scroll */
    const pxw = parseFloat(stage.dataset.pxw || "0") || 1;
    /* the hero hands off as it scrolls away, and the splash and the smoke
       belong to the cup at rest: they fade as it lifts or leaves */
    const handoff = Math.min(1, Math.max(0, (sp - 0.5) / 0.45));
    if (heroEl) heroEl.style.setProperty("--hero-fade", (handoff * handoff * (3 - 2 * handoff)).toFixed(3));
    const restO = Math.max(0, 1 - open * 1.6) * (1 - handoff);
    if (splashEl) {
      splashEl.style.opacity = restO.toFixed(3);
      if (smokeEl) smokeEl.style.opacity = restO.toFixed(3);
      if (smoke2El) smoke2El.style.opacity = (restO * 0.42).toFixed(3);
      const yaw = (rig.rotation.y + cup.rotation.y * 0.55) * (180 / Math.PI);
      const drift = sp * 0.35 * pxw;
      const k = 1 - sp * 0.11;
      splashEl.style.transform =
        "translate3d(0," + (-drift).toFixed(2) + "px,0) perspective(760px) rotateY(" +
        Math.max(-16, Math.min(16, yaw)).toFixed(2) + "deg) scale(" + k.toFixed(3) + ")";
    }
    if (smokeEl) {
      smokeEl.style.transform = "translate3d(0," + (-sp * 0.35 * pxw * 1.02).toFixed(2) + "px,0) scale(" +
        (1 - sp * 0.11).toFixed(3) + ")";
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  resize();
  const SEQ = parseFloat(new URLSearchParams(location.search).get("seq") || "0");
  if (location.search.indexOf("exploded") > -1) { open = 1; target = 1; setOpen(1); turnStart = performance.now() / 1000; }
  if (SEQ > 0) {
    setOpen(1); target = 1; turnStart = performance.now() / 1000;
    setTimeout(() => {
      frozen = true;
      document.getAnimations().forEach((a) => { a.pause(); a.currentTime = SEQ * 1000; });
    }, SEQ * 1000);
  }
  requestAnimationFrame(tick);

  /* adaptive quality */
  setTimeout(() => {
    const dpr = renderer.getPixelRatio();
    if (dpr > 1.25) {
      renderer.setPixelRatio(Math.min(dpr, 1.5));
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    }
  }, 2500);
}

startScene();
