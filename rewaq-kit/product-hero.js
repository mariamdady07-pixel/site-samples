/* ==========================================================================
   product-hero.js — THE reference implementation for every hero product.
   The hot-chocolate cup is the reference item; every other product
   (a second cup, a croffle, a menu product photo) should be built by calling
   createProductHero() with its own image so it inherits the exact same
   treatment. Change a value in TOKENS once and every product follows.
   ========================================================================== */

export const TOKENS = {
  /* mouse tilt, in radians (0.082 + 0.018 on the rig ≈ 5.7deg total) */
  tilt: { y: 0.082, x: 0.048, z: 0.014, rigY: 0.018, rigX: 0.010 },
  /* scroll parallax */
  parallax: { rigLift: 0.35, rigDepth: 0.6, rigTurn: 0.16 },
  /* contact shadow: how far it slides against the tilt, how it widens/fades */
  shadow: { slide: 0.13, widen: 0.07, fade: 0.2, opacity: 0.95 },
  /* warm rim light baked over the cut-out edge */
  rim: { color: 0xE9A45C, opacity: 0.55, offset: [0.016, 0.006, 0.06] },
  /* steam: soft sprites rising from the opening */
  /* steam is off: two attempts still read as a smudge on the background, not steam.
     Flip steamOn to true in the createProductHero call to bring it back. */
  steam: { count: 14, maxOpacity: 0.13, speed: [0.07, 0.12], wobble: 0.022, rise: 0.42, riseMobile: 0.30, size: [0.035, 0.085] },
  /* image: keep the native pixels, never upscale */
  image: { alphaTest: 0.02 },
  glow: { inner: "rgba(201,138,75,.85)", outer: "rgba(201,138,75,.30)" }
};

export function radialTexture(THREE, inner, outer) {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.42, outer);
  grd.addColorStop(0.78, "rgba(0,0,0,0.16)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* one shadow factory for every product, so no product gets a hand-made shadow */
export function createShadow(THREE, { color = "rgba(0,0,0,.62)", edge = "rgba(0,0,0,.18)" } = {}) {
  const mat = new THREE.MeshBasicMaterial({ map: radialTexture(THREE, color, edge), transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.position.z = -0.05;
  return mesh;
}

/* one glow factory for every product */
export function createGlow(THREE, texture) {
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat);
  mesh.position.z = -0.5;
  return mesh;
}

export function createProductHero({ THREE, rig, texture, aspect, glowTexture, steamOn = false }) {
  const t = TOKENS;
  const glow = createGlow(THREE, glowTexture);
  rig.add(glow);
  const shadow = createShadow(THREE);
  rig.add(shadow);

  const group = new THREE.Group();
  group.position.z = 0.1;
  rig.add(group);

  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: t.image.alphaTest, depthWrite: true });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / aspect), mat);
  plane.position.z = 0.1;
  group.add(plane);

  const rimMat = new THREE.MeshBasicMaterial({
    map: texture, color: t.rim.color, transparent: true,
    alphaTest: t.image.alphaTest, depthWrite: false, opacity: t.rim.opacity
  });
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / aspect), rimMat);
  rim.position.set(...t.rim.offset);
  group.add(rim);

  /* steam */
  const steam = [];
  if (steamOn) {
    const tex = radialTexture(THREE, "rgba(245,234,215,0.5)", "rgba(245,234,215,0.10)");
    for (let i = 0; i < t.steam.count; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false })
      );
      m.userData = {
        seed: Math.random(),
        phase: Math.random() * Math.PI * 2,
        speed: t.steam.speed[0] + Math.random() * (t.steam.speed[1] - t.steam.speed[0])
      };
      steam.push(m);
      rig.add(m);
    }
  }

  return {
    group, glow, shadow, rim, plane, steam,
    /* lay the product out: width in world units, x/y position, glow/shadow scale */
    layout({ width, x, y, glowScale, shadowW, shadowH }) {
      group.scale.set(width, width, 1);
      group.position.x = x;
      group.position.y = y;
      group.userData.baseX = x;
      group.userData.w = width;
      glow.scale.setScalar(glowScale);
      glow.position.set(x, y - (width / aspect) * 0.16, -0.5);
      shadow.scale.set(shadowW, shadowH, 1);
      shadow.position.set(x, y - (width / aspect) * 0.47, -0.05);
      shadow.userData.bx = shadow.position.x;
      shadow.userData.bw = shadowW;
    },
    /* per-frame: tilt, reactive shadow, steam */
    update({ smooth, time, mobile, reduce, scrollProgress = 0, open = 0 }) {
      if (!reduce) {
        group.rotation.y = smooth.x * t.tilt.y;
        group.rotation.x = -smooth.y * t.tilt.x;
        group.rotation.z = smooth.x * t.tilt.z;
        if (shadow.userData.bx !== undefined) {
          shadow.position.x = shadow.userData.bx - smooth.x * t.shadow.slide;
          shadow.scale.x = shadow.userData.bw * (1 + Math.abs(smooth.x) * t.shadow.widen);
          shadow.material.opacity = t.shadow.opacity - Math.abs(smooth.y) * t.shadow.fade;
        }
        glow.position.x = group.userData.baseX - smooth.x * 0.05;
      }
      if (!steam.length) return;
      /* steam rises straight up from the middle of the cup opening and fades
         out before it reaches half the cup height */
      const h = group.userData.w / aspect;
      const rimY = group.position.y + h * 0.47;
      steam.forEach((m, i) => {
        const u = (time * m.userData.speed + m.userData.seed) % 1;
        const s = t.steam.size[0] + u * (t.steam.size[1] - t.steam.size[0]);
        const wob = Math.sin(time * 0.9 + m.userData.phase) * t.steam.wobble * (0.3 + u);
        m.position.set(group.position.x + wob, rimY + u * (mobile ? t.steam.riseMobile : t.steam.rise), 0.24);
        m.scale.set(s, s * 1.3, 1);
        m.material.opacity = Math.sin(Math.PI * u) * t.steam.maxOpacity;
      });
    }
  };
}
