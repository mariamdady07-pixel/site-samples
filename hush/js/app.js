/* Hush Café — hero scene + menu */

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

/* Prices are hidden until the café's current menu is confirmed. Flip to true to show them. */
const SHOW_PRICES = false;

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

const stage = document.getElementById("stage");
const canvas = document.getElementById("scene");
const labelsEl = document.getElementById("labels");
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

  /* soft radial textures */
  function discTex() {
    const s = 512;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, "rgba(72,102,78,1)");
    grd.addColorStop(0.965, "rgba(56,82,63,1)");
    grd.addColorStop(1, "rgba(56,82,63,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
    g.fill();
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
    grd.addColorStop(0.55, outer);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const cupTex = await load("assets/cup.webp");

  /* brand circle */
  const circleMat = new THREE.MeshBasicMaterial({ map: discTex(), transparent: true, depthWrite: false });
  const circle = new THREE.Mesh(new THREE.CircleGeometry(1, 64), circleMat);
  circle.position.z = -0.5;
  rig.add(circle);

  /* contact shadow */
  const shadowMat = new THREE.MeshBasicMaterial({ map: radialTex("rgba(0,0,0,.62)", "rgba(0,0,0,.18)"), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadow.position.z = -0.05;
  rig.add(shadow);

  /* cup */
  const cupAspect = cupTex ? cupTex.image.width / cupTex.image.height : 0.565;
  const cupMat = new THREE.MeshBasicMaterial({ map: cupTex, transparent: true, alphaTest: 0.02, depthWrite: true });
  const cup = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / cupAspect), cupMat);
  cup.position.z = 0.1;
  rig.add(cup);

  /* lights for the 3D ingredients */
  scene.add(new THREE.AmbientLight(0xfff4e2, 1.15));
  const key = new THREE.DirectionalLight(0xffe6c4, 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc4a8, 0.9);
  rim.position.set(4, -2, 2);
  scene.add(rim);

  /* ingredients */
  const ing = [];
  function mkGroup(name, sub, build, target) {
    const g = new THREE.Group();
    build(g);
    g.userData = { name, sub, target, base: new THREE.Vector3() };
    rig.add(g);
    const label = document.createElement("div");
    label.className = "ilabel";
    label.innerHTML = `${name}<span>${sub}</span>`;
    labelsEl.appendChild(label);
    g.userData.label = label;
    ing.push(g);
    return g;
  }

  const cocoaMat = new THREE.MeshStandardMaterial({ color: 0x4a2c1d, roughness: 0.95, metalness: 0 });
  const milkMat = new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.35, metalness: 0 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xdfe8e0, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.35 });
  const sugarMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.6, metalness: 0 });

  mkGroup("Cocoa", "the base", (g) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), cocoaMat);
    m.scale.set(1, 0.55, 1);
    g.add(m);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.14, 0.012, 24), cocoaMat);
    ring.position.y = -0.004;
    g.add(ring);
  });

  mkGroup("Milk", "steamed", (g) => {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.24, 28, 1, true), glassMat);
    g.add(glass);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.082, 0.18, 28), milkMat);
    fill.position.y = -0.02;
    g.add(fill);
  });

  const marshMat = new THREE.MeshStandardMaterial({ color: 0xfdf7ec, roughness: 0.85, metalness: 0 });
  mkGroup("Marshmallow", "two, on top", (g) => {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.105, 24), marshMat);
    a.position.set(-0.04, 0, 0.03);
    a.rotation.set(0.1, 0.3, 0.06);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 24), marshMat);
    b.position.set(0.07, 0.035, -0.04);
    b.rotation.set(-0.12, 0.7, -0.08);
    g.add(a, b);
  });

  const sauceMat = new THREE.MeshStandardMaterial({ color: 0x3a1f12, roughness: 0.18, metalness: 0.05 });
  mkGroup("Sauce", "chocolate", (g) => {
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.05, 32), sauceMat);
    g.add(dish);
    const gloss = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), sauceMat);
    gloss.scale.set(1, 0.35, 1);
    gloss.position.y = 0.02;
    g.add(gloss);
  });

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
    cup.scale.set(cupW, cupW, 1);
    cup.position.x = mobile ? 0 : vw * 0.175;
    cup.userData.baseX = cup.position.x;
    cup.userData.w = cupW;
    cup.position.y = mobile ? vh * 0.02 : -0.5;

    const cupH = cupW / cupAspect;
    circle.scale.setScalar(mobile ? cupW * 1.05 : 1.12);
    circle.position.set(cup.position.x, cup.position.y - cupH * 0.34, -0.5);

    shadow.scale.set(cupW * 1.9, cupW * 0.4, 1);
    shadow.position.set(cup.position.x, cup.position.y - cupH * 0.47, -0.05);

    const sx = mobile ? vw * 0.26 : vw * 0.155;
    const sy = mobile ? vh * 0.20 : vh * 0.20;
    const targets = [
      [cup.position.x - sx, cup.position.y + sy],
      [cup.position.x - sx * 1.12, cup.position.y - sy * 0.72],
      [cup.position.x + sx, cup.position.y + sy * 1.02],
      [cup.position.x + sx * 1.05, cup.position.y - sy * 0.66]
    ];
    ing.forEach((g, i) => {
      g.userData.base.set(targets[i][0], targets[i][1], 0.25);
      g.userData.label.style.fontSize = mobile ? "10px" : "11px";
    });

    const scale = mobile ? 0.95 : 1.55;
    ing.forEach((g) => g.scale.setScalar(scale));

    /* hit area over the cup */
    const rect = stage.getBoundingClientRect();
    const halfH = (cupH * cupW) / 2;
    const px = ((cup.position.x / vw) + 0.5) * rect.width;
    const py = (0.5 - cup.position.y / vh) * rect.height;
    const pw = (cupW / vw) * rect.width * 1.05;
    const ph = (cupH * cupW / vh) * rect.height * 1.05;
    hit.style.left = px - pw / 2 + "px";
    hit.style.top = py - ph / 2 + "px";
    hit.style.width = pw + "px";
    hit.style.height = ph + "px";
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
  let t0 = performance.now();
  let running = true;

  function setOpen(v) {
    target = v;
    explodeBtn.setAttribute("aria-pressed", v ? "true" : "false");
    explodeLabel.textContent = v ? "Put it back together" : "Tap the cup — see what's in it";
  }
  const toggle = () => setOpen(target > 0.5 ? 0 : 1);
  hit.addEventListener("click", toggle);
  explodeBtn.addEventListener("click", toggle);

  if (!reduce) {
    window.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
  }

  /* pause when the hero leaves the viewport */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting;
      if (running) { t0 = performance.now(); requestAnimationFrame(tick); }
    }, { threshold: 0.01 }).observe(stage);
  }
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });

  const ease = (x) => 1 - Math.pow(1 - x, 4);
  const tmp = new THREE.Vector3();

  function tick(now) {
    if (!running) return;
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
      rig.rotation.y = smooth.x * 0.06 - sp * 0.16;
      rig.rotation.x = -smooth.y * 0.035;
      rig.position.y = Math.sin(time * 0.55) * 0.018 + sp * 0.35;
      rig.position.z = -sp * 0.6;
    }

    /* cup eases right and back when the ingredients open */
    cup.position.x = cup.userData.baseX + (layout.vw * 0.035) * open;
    cup.scale.set(cup.userData.w * (1 - 0.12 * open), cup.userData.w * (1 - 0.12 * open), 1);

    /* ingredients */
    ing.forEach((g, i) => {
      const delay = i * 0.07;
      const local = Math.max(0, Math.min(1, (open - delay) / Math.max(0.0001, 1 - delay)));
      const e = ease(local);
      const base = g.userData.base;
      const from = new THREE.Vector3(cup.position.x, cup.position.y, 0.3);
      g.position.lerpVectors(from, base, e);
      const s = (layout.mobile ? 0.95 : 1.55) * (0.4 + 0.6 * e);
      g.scale.setScalar(s);
      g.rotation.y = e * 0.5 + (reduce ? 0 : Math.sin(time * 0.7 + i) * 0.08);
      g.visible = e > 0.01;

      const label = g.userData.label;
      label.style.opacity = String(Math.max(0, (e - 0.45) / 0.55));
      if (e > 0.02) {
        tmp.copy(g.position).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * 100;
        const y = (-tmp.y * 0.5 + 0.5) * 100;
        label.style.left = x + "%";
        label.style.top = y + "%";
        label.style.transform = `translate(-50%,-50%) translateY(${-34 * e}px)`;
      }
    });

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  resize();
  if (location.search.indexOf("exploded") > -1) { open = 1; target = 1; setOpen(1); }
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
