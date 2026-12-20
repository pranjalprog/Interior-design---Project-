/* ==========================================================================
   site-crew.js  -  source of assets/js/site-crew.js
   A small 3D "work on site" scene for the last step of the "Start a project"
   brief: architect-model style figures (cream, terracotta helmets) painting a
   wall, laying tiles, carrying a plank and checking the plan on a tablet.
   Build:  cd tools/room3d && npm install && npm run build:crew
   API:    EtaraSiteCrew.mount(container, { still: bool }) -> { destroy() }
   ========================================================================== */
import * as THREE from "three";

const TAU = Math.PI * 2;

function cssColor(el, name, fallback) {
  try {
    const v = getComputedStyle(el).getPropertyValue(name).trim();
    return v ? new THREE.Color(v) : new THREE.Color(fallback);
  } catch (e) { return new THREE.Color(fallback); }
}

export function mount(container, opts) {
  opts = opts || {};
  const still = !!opts.still;

  /* ---------- palette (follows the site theme) ---------- */
  const bg = cssColor(container, "--sand", "#ddd3c4");
  const dark = (bg.r + bg.g + bg.b) / 3 < 0.35;
  const C = {
    body: new THREE.Color(dark ? "#d9cdbd" : "#f1e9de"),
    clothes: new THREE.Color(dark ? "#bfb2a1" : "#e2d6c6"),
    terracotta: new THREE.Color("#b5654f"),
    charcoal: new THREE.Color("#2b2624"),
    wood: new THREE.Color("#a77a55"),
    floor: new THREE.Color(dark ? "#3a332f" : "#e7dfd3"),
    wall: new THREE.Color(dark ? "#4a423d" : "#f3eee7"),
    paint: new THREE.Color("#c98e6f"),
    tile: new THREE.Color(dark ? "#8c837a" : "#d6cdbf")
  };
  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.85 : r, metalness: 0 });
  const mat = {
    body: M(C.body), clothes: M(C.clothes), terracotta: M(C.terracotta, 0.6), charcoal: M(C.charcoal, 0.5),
    wood: M(C.wood, 0.7), floor: M(C.floor, 0.95), wall: M(C.wall, 0.95), paint: M(C.paint, 0.9), tile: M(C.tile, 0.4),
    screen: new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6e2c9") })
  };

  /* ---------- renderer / scene / camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(bg, 1);
  const canvas = renderer.domElement;
  canvas.className = "crew__canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Animated illustration: a painter, a tile setter, a carpenter and an architect at work on site");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1.6, 0.1, 60);
  const target = new THREE.Vector3(-0.15, 0.95, -0.55);

  scene.add(new THREE.HemisphereLight(dark ? 0x8d7f74 : 0xfff6ea, dark ? 0x221c19 : 0xb9a892, dark ? 1.1 : 1.35));
  const sun = new THREE.DirectionalLight(0xfff0dc, dark ? 1.6 : 2.0);
  sun.position.set(4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const add = (geo, m, x, y, z, parent) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = true; mesh.receiveShadow = true;
    (parent || scene).add(mesh);
    return mesh;
  };

  /* ---------- the room corner ---------- */
  add(new THREE.BoxGeometry(7, 0.1, 6), mat.floor, 0, -0.05, 0).castShadow = false;
  add(new THREE.BoxGeometry(7, 3.2, 0.14), mat.wall, 0, 1.6, -2.4);              /* back wall */
  add(new THREE.BoxGeometry(0.14, 3.2, 6), mat.wall, -3.4, 1.6, 0.4);            /* left wall */
  /* painted band on the back wall: grows while the painter works */
  const paint = add(new THREE.PlaneGeometry(1, 1), mat.paint, 0, 0, -2.32);
  paint.castShadow = false;
  /* a window opening on the left wall */
  add(new THREE.BoxGeometry(0.16, 1.3, 1.2), M(new THREE.Color(dark ? "#5d6b70" : "#cfdde2"), 0.2), -3.36, 1.65, -0.9);
  /* skirting line + a stack of material */
  add(new THREE.BoxGeometry(0.9, 0.24, 0.6), mat.wood, 2.4, 0.12, -1.7);
  add(new THREE.BoxGeometry(0.8, 0.2, 0.55), mat.clothes, 2.4, 0.34, -1.7);
  add(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 20), mat.terracotta, 1.75, 0.17, -1.85);   /* paint bucket */

  /* ---------- a figure: hierarchical joints so limbs can move ---------- */
  function person(withHelmet) {
    const root = new THREE.Group();
    const hips = new THREE.Group(); hips.position.y = 0.92; root.add(hips);
    add(new THREE.CapsuleGeometry(0.16, 0.42, 6, 14), mat.clothes, 0, 0.34, 0, hips);       /* torso */
    const neck = new THREE.Group(); neck.position.y = 0.66; hips.add(neck);
    const head = add(new THREE.SphereGeometry(0.115, 20, 16), mat.body, 0, 0.13, 0, neck);
    if (withHelmet) {
      add(new THREE.SphereGeometry(0.128, 20, 12, 0, TAU, 0, Math.PI / 2), mat.terracotta, 0, 0.02, 0, head);
      add(new THREE.CylinderGeometry(0.15, 0.15, 0.015, 24), mat.terracotta, 0, 0.02, 0.015, head);
    }
    function limb(x, y, r1, l1, r2, l2, m1, m2) {
      const top = new THREE.Group(); top.position.set(x, y, 0);
      add(new THREE.CapsuleGeometry(r1, l1, 4, 10), m1, 0, -l1 / 2 - r1 * 0.6, 0, top);
      const mid = new THREE.Group(); mid.position.y = -l1 - r1 * 1.4; top.add(mid);
      add(new THREE.CapsuleGeometry(r2, l2, 4, 10), m2, 0, -l2 / 2 - r2 * 0.6, 0, mid);
      const end = new THREE.Group(); end.position.y = -l2 - r2 * 1.5; mid.add(end);
      return { top, mid, end };
    }
    const armL = limb(0.24, 0.55, 0.05, 0.24, 0.045, 0.22, mat.clothes, mat.body);
    const armR = limb(-0.24, 0.55, 0.05, 0.24, 0.045, 0.22, mat.clothes, mat.body);
    const legL = limb(0.095, 0, 0.07, 0.36, 0.06, 0.36, mat.clothes, mat.clothes);
    const legR = limb(-0.095, 0, 0.07, 0.36, 0.06, 0.36, mat.clothes, mat.clothes);
    [armL, armR].forEach(a => add(new THREE.SphereGeometry(0.048, 12, 10), mat.body, 0, 0, 0, a.end));
    [legL, legR].forEach(l => add(new THREE.BoxGeometry(0.11, 0.07, 0.22), mat.charcoal, 0, 0.02, 0.05, l.end));
    [armL, armR, legL, legR].forEach(p => hips.add(p.top));
    scene.add(root);
    return { root, hips, neck, armL, armR, legL, legR };
  }

  /* 1. painter on a two-step ladder, rolling the back wall */
  const ladder = new THREE.Group(); ladder.position.set(-1.35, 0, -1.75); scene.add(ladder);
  [-0.22, 0.22].forEach(x => add(new THREE.BoxGeometry(0.05, 0.9, 0.05), mat.wood, x, 0.45, 0, ladder));
  [0.3, 0.62].forEach(y => add(new THREE.BoxGeometry(0.5, 0.05, 0.22), mat.wood, 0, y, 0, ladder));
  const painter = person(true);
  painter.root.position.set(-1.35, 0.64, -1.78); painter.root.rotation.y = Math.PI - 0.35;
  const roller = new THREE.Group(); painter.armR.end.add(roller);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8), mat.charcoal, 0, -0.14, 0, roller);
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 14), mat.terracotta, 0, -0.3, 0, roller).rotation.z = Math.PI / 2;

  /* 2. tile setter kneeling, tapping tiles with a mallet */
  const tiler = person(true);
  tiler.root.position.set(1.55, 0, -0.2); tiler.root.rotation.y = -0.25;
  const mallet = new THREE.Group(); tiler.armR.end.add(mallet);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 8), mat.wood, 0, -0.1, 0, mallet);
  add(new THREE.BoxGeometry(0.12, 0.06, 0.06), mat.charcoal, 0, -0.22, 0, mallet);
  const tiles = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const t = add(new THREE.BoxGeometry(0.4, 0.03, 0.4), mat.tile, 0.85 + c * 0.42, 0.015, 0.45 + r * 0.42);
      t.castShadow = false; tiles.push(t);
    }
  }

  /* 3. carpenter carrying a plank across the room */
  const carrier = person(true);
  const plank = add(new THREE.BoxGeometry(1.7, 0.05, 0.16), mat.wood, 0, 0, 0);

  /* 4. architect with a tablet, checking the drawings */
  const architect = person(false);
  architect.root.position.set(0.55, 0, -1.45); architect.root.rotation.y = -1.15;
  const tablet = new THREE.Group(); architect.armL.end.add(tablet);
  add(new THREE.BoxGeometry(0.24, 0.17, 0.015), mat.charcoal, 0, -0.04, 0.03, tablet);
  add(new THREE.PlaneGeometry(0.21, 0.14), mat.screen, 0, -0.04, 0.039, tablet);

  /* ---------- animation ---------- */
  function pose(t) {
    /* painter: right arm up and down on the wall, body sways a little */
    const s = Math.sin(t * 2.3);
    painter.armR.top.rotation.x = -2.55 + s * 0.32;
    painter.armR.mid.rotation.x = -0.35 - s * 0.25;
    painter.armL.top.rotation.x = -0.25; painter.armL.top.rotation.z = 0.15;
    painter.hips.rotation.z = s * 0.03;
    painter.neck.rotation.x = -0.25;
    const phase = (t % 16) / 16;                                 /* paint band grows, then starts again */
    const w = 0.15 + phase * 1.6, h = 1.35;
    paint.scale.set(w, h, 1);
    paint.position.set(-1.35 - 0.45 + w / 2, 1.35 + 0.2, -2.32);
    paint.material.opacity = 1;

    /* tile setter: kneeling, mallet taps, tiles appear one by one */
    const k = tiler;
    const lean = 0.45;                                          /* torso leans forward; legs compensate so the knee stays down */
    k.hips.position.y = 0.5; k.hips.rotation.x = lean;
    k.legL.top.rotation.x = -1.5 - lean; k.legL.mid.rotation.x = 1.55;   /* front leg: foot flat */
    k.legR.top.rotation.x = 0.05 - lean; k.legR.mid.rotation.x = 1.55;   /* back leg: knee on the floor */
    const tap = Math.max(0, Math.sin(t * 5.5));
    k.armR.top.rotation.x = -0.9 - tap * 0.7; k.armR.mid.rotation.x = -0.6;
    k.armL.top.rotation.x = -0.75; k.armL.mid.rotation.x = -0.3;
    k.neck.rotation.x = 0.35;
    const shown = Math.min(tiles.length, Math.floor((t % 18) / 1.3) + 2);
    tiles.forEach((tl, i) => { tl.visible = i < shown; });

    /* carpenter: walks back and forth with the plank on the shoulder */
    const period = 9, u = (t % period) / period, dir = u < 0.5 ? 1 : -1;
    const along = u < 0.5 ? u * 2 : (1 - u) * 2;               /* 0..1..0 */
    const x = -2.5 + along * 2.7;
    const turning = Math.min(1, Math.abs(u - 0.5) * 20, Math.min(u, 1 - u) * 20);
    carrier.root.position.set(x, 0, 0.6);
    carrier.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    const step = Math.sin(t * 7) * 0.45 * turning;
    carrier.legL.top.rotation.x = step; carrier.legR.top.rotation.x = -step;
    carrier.legL.mid.rotation.x = Math.max(0, -step) * 0.9; carrier.legR.mid.rotation.x = Math.max(0, step) * 0.9;
    carrier.hips.position.y = 0.92 + Math.abs(Math.sin(t * 7)) * 0.025;
    carrier.armR.top.rotation.x = -2.5; carrier.armR.top.rotation.z = -0.25; carrier.armR.mid.rotation.x = -1.3;  /* hand steadies the plank */
    carrier.armL.top.rotation.x = -step * 0.6;
    plank.position.set(x, 1.58 + Math.abs(Math.sin(t * 7)) * 0.025, 0.6 + 0.25 * dir);   /* on the right shoulder */
    plank.rotation.y = 0;

    /* architect: looks around, now and then points at the wall */
    architect.neck.rotation.y = Math.sin(t * 0.6) * 0.45;
    architect.armL.top.rotation.x = -0.75; architect.armL.mid.rotation.x = -1.25;
    const point = Math.max(0, Math.sin(t * 0.7 - 1)) ** 2;
    architect.armR.top.rotation.x = -0.2 - point * 1.2; architect.armR.top.rotation.z = -point * 0.5;
    architect.armR.mid.rotation.x = -0.15;
    architect.hips.rotation.y = Math.sin(t * 0.4) * 0.12;

    /* gentle camera drift */
    camera.position.set(3.2 + Math.sin(t * 0.12) * 0.25, 2.55, 4.9);
    camera.lookAt(target);
  }

  /* ---------- size, loop, cleanup ---------- */
  function resize() {
    const w = Math.max(1, container.clientWidth), h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1.3 ? 46 : (w / h > 2.2 ? 30 : 36);
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (ro) { ro.observe(container); }

  let running = false, start = performance.now(), alive = true;
  function frame(now) { pose((now - start) / 1000); renderer.render(scene, camera); }
  function play() {
    if (!alive || still || running) { return; }
    running = true; renderer.setAnimationLoop(frame);
  }
  function pause() { running = false; renderer.setAnimationLoop(null); }
  function vis() { if (document.hidden) { pause(); } else { play(); } }
  document.addEventListener("visibilitychange", vis);

  pose(still ? 3.2 : 0); renderer.render(scene, camera);
  play();

  return {
    destroy() {
      alive = false; pause();
      document.removeEventListener("visibilitychange", vis);
      if (ro) { ro.disconnect(); }
      scene.traverse(o => { if (o.geometry) { o.geometry.dispose(); } });
      Object.values(mat).forEach(m => m.dispose());
      renderer.dispose();
      if (canvas.parentNode) { canvas.parentNode.removeChild(canvas); }
    }
  };
}
