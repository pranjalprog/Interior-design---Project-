/* ==========================================================================
   room3d.js (source)  -  "Watch a room come together"
   A real WebGL room (three.js). Scrolling builds it:
     architecture  ->  space planning  ->  interior design  ->  execution (evening light)
   Mounted by assets/js/room3d-loader.js:  EtaraRoom3D.mount({ section, canvas, stage })
   ========================================================================== */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOutBack = (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;

function plankTexture(renderer) {
  const c = document.createElement("canvas"); c.width = c.height = 1024;
  const g = c.getContext("2d"); g.fillStyle = "#c79a6b"; g.fillRect(0, 0, 1024, 1024);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pw = 1024 / 8;
  for (let i = 0; i < 8; i++) {
    const tone = 0.86 + rnd() * 0.22;
    g.fillStyle = `rgb(${(199 * tone) | 0},${(154 * tone) | 0},${(107 * tone) | 0})`; g.fillRect(i * pw, 0, pw, 1024);
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(80,50,25,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 1.4; const x = i * pw + rnd() * pw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 10 - 5, 300, x + rnd() * 10 - 5, 700, x + rnd() * 8 - 4, 1024); g.stroke(); }
    g.fillStyle = "rgba(40,22,10,.35)"; g.fillRect(i * pw, 0, 2, 1024);
    const cut = rnd() * 1024; g.fillRect(i * pw, cut, pw, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.2);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
}

export function mount({ section, canvas, stage, onStep }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobile = window.matchMedia("(max-width: 767px)").matches || !window.matchMedia("(hover: hover)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.4 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  const M = (color, rough = 0.85, metal = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
  const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const rbox = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const cyl = (rt, rb, h, mat, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

  /* ---------------- the shell (always there) ---------------- */
  const room = new THREE.Group(); scene.add(room);
  const wallMat = M(0xd2cdc4, 0.95), wallDark = M(0xbfb9ae, 0.95);
  const slab = shadowed(box(6.7, 0.34, 5.7, M(0x8d8a84, 0.9))); slab.position.y = -0.17; room.add(slab);
  const back = shadowed(box(6.7, 3.1, 0.22, wallMat)); back.position.set(0, 1.55, -2.74); room.add(back);
  const WZ0 = -1.5, WZ1 = 0.45, WY0 = 0.95, WY1 = 2.3;            /* window opening on the left wall */
  const LX = -3.2, LT = 0.22, LZ = 5.7;
  /* explicit pieces keep the maths obvious */
  const part = (sx, sy, sz, px, py, pz) => { const m = shadowed(box(sx, sy, sz, wallMat)); m.position.set(px, py, pz); room.add(m); return m; };
  part(LT, WY0, LZ, LX, WY0 / 2, 0);                                              /* under the window */
  part(LT, 3.1 - WY1, LZ, LX, WY1 + (3.1 - WY1) / 2, 0);                           /* above the window */
  const zA = -LZ / 2, zB = LZ / 2;
  part(LT, WY1 - WY0, WZ0 - zA, LX, (WY0 + WY1) / 2, (zA + WZ0) / 2);              /* beside the window, back */
  part(LT, WY1 - WY0, zB - WZ1, LX, (WY0 + WY1) / 2, (WZ1 + zB) / 2);              /* beside the window, front */
  const frameMat = M(0x2a2523, 0.5);
  const fr = (sx, sy, sz, px, py, pz) => { const m = box(sx, sy, sz, frameMat); m.position.set(px, py, pz); m.castShadow = true; room.add(m); };
  const wzC = (WZ0 + WZ1) / 2, wyC = (WY0 + WY1) / 2;
  fr(0.12, 0.07, WZ1 - WZ0 + 0.1, LX + 0.02, WY0, wzC); fr(0.12, 0.07, WZ1 - WZ0 + 0.1, LX + 0.02, WY1, wzC);
  fr(0.12, WY1 - WY0, 0.07, LX + 0.02, wyC, WZ0); fr(0.12, WY1 - WY0, 0.07, LX + 0.02, wyC, WZ1);
  fr(0.08, WY1 - WY0, 0.05, LX + 0.02, wyC, wzC); fr(0.08, 0.05, WZ1 - WZ0, LX + 0.02, wyC, wzC);
  const skyMat = new THREE.MeshBasicMaterial({ color: 0xbfe0f0, toneMapped: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WZ1 - WZ0, WY1 - WY0), skyMat); glass.rotation.y = Math.PI / 2; glass.position.set(LX - 0.06, wyC, wzC); room.add(glass);
  const sill = box(0.36, 0.06, WZ1 - WZ0 + 0.2, M(0xe8e2d8, 0.6)); sill.position.set(LX + 0.1, WY0 - 0.01, wzC); sill.castShadow = true; room.add(sill);
  const skirtMat = M(0xf0ebe2, 0.7);
  const sk1 = box(6.2, 0.14, 0.05, skirtMat); sk1.position.set(0, 0.07, -2.61); room.add(sk1);
  const sk2 = box(0.05, 0.14, 5.2, skirtMat); sk2.position.set(-3.06, 0.07, 0); room.add(sk2);
  /* blueprint edges on the shell: they fade out as the room gets furnished */
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x8a4a3a, transparent: true, opacity: 1 });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.2, 3.0, 5.2)), edgeMat); edges.position.set(0, 1.5, 0); room.add(edges);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.34; ground.receiveShadow = true; scene.add(ground);

  /* ---------------- things that get added while you scroll ---------------- */
  const items = [];
  const add = (obj, t0, t1, drop = 2.4, spin = 0.5) => { obj.userData = { y: obj.position.y, ry: obj.rotation.y, t0, t1, drop, spin }; obj.visible = false; room.add(obj); items.push(obj); return obj; };

  const woodMat = new THREE.MeshStandardMaterial({ map: plankTexture(renderer), roughness: 0.55, metalness: 0 });
  const floor = box(6.0, 0.07, 5.2, woodMat); floor.receiveShadow = true; floor.position.y = 0.035; floor.userData = { t0: 0.3, t1: 0.42 }; floor.visible = false; room.add(floor);

  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.03, 64), M(0xb9ab97, 1)); rug.scale.z = 0.7; rug.position.set(-0.1, 0.085, -0.25); rug.receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.012, 8, 80), M(0xf1ebdf, 1)); ring.rotation.x = Math.PI / 2; ring.scale.y = 0.7; ring.position.y = 0.02; rug.add(ring); add(rug, 0.13, 0.22, 1.6, 0.8);

  const sofa = new THREE.Group(); const sofaMat = M(0xd8cfc0, 0.95), accent1 = M(0xb5705c, 0.95), accent2 = M(0x9fae8a, 0.95);
  const sb = rbox(2.7, 0.42, 1.05, 0.1, sofaMat); sb.position.y = 0.32; sofa.add(sb);
  const bk = rbox(2.7, 0.78, 0.3, 0.1, sofaMat); bk.position.set(0, 0.74, -0.4); sofa.add(bk);
  [-1.2, 1.2].forEach((x) => { const a = rbox(0.3, 0.64, 1.05, 0.1, sofaMat); a.position.set(x, 0.5, 0); sofa.add(a); });
  [-0.55, 0.55].forEach((x) => { const s = rbox(1.0, 0.18, 0.8, 0.07, sofaMat); s.position.set(x, 0.62, 0.08); sofa.add(s); const b = rbox(1.0, 0.5, 0.2, 0.08, sofaMat); b.position.set(x, 0.9, -0.28); b.rotation.x = -0.18; sofa.add(b); });
  const c1 = rbox(0.5, 0.5, 0.16, 0.07, accent1); c1.position.set(-0.95, 0.88, 0.05); c1.rotation.set(-0.2, 0.3, 0.12); sofa.add(c1);
  const c2 = rbox(0.46, 0.46, 0.16, 0.07, accent2); c2.position.set(0.95, 0.86, 0.05); c2.rotation.set(-0.2, -0.3, -0.1); sofa.add(c2);
  [[-1.2, -0.42], [1.2, -0.42], [-1.2, 0.42], [1.2, 0.42]].forEach(([x, z]) => { const l = cyl(0.04, 0.03, 0.14, M(0x2a2523, 0.5)); l.position.set(x, 0.07, z); sofa.add(l); });
  sofa.position.set(-0.2, 0.07, -2.0); add(shadowed(sofa), 0.16, 0.27);

  const table = new THREE.Group(); const tWood = M(0xa97c55, 0.5);
  const tt = cyl(0.68, 0.68, 0.07, tWood, 48); tt.position.y = 0.42; table.add(tt);
  [0, 1, 2].forEach((i) => { const a = (i / 3) * Math.PI * 2 + 0.5; const l = cyl(0.03, 0.025, 0.4, M(0x2a2523, 0.4), 12); l.position.set(Math.cos(a) * 0.42, 0.2, Math.sin(a) * 0.42); table.add(l); });
  const bookA = box(0.5, 0.05, 0.36, M(0x7a3f31, 0.7)); bookA.position.set(-0.15, 0.48, 0.05); bookA.rotation.y = 0.25; table.add(bookA);
  const bookB = box(0.42, 0.04, 0.3, M(0xe9dfcc, 0.7)); bookB.position.set(-0.13, 0.52, 0.05); bookB.rotation.y = 0.5; table.add(bookB);
  const vase = cyl(0.07, 0.1, 0.26, M(0xe4ddd0, 0.3, 0.1), 24); vase.position.set(0.28, 0.58, -0.1); table.add(vase);
  const twig = cyl(0.008, 0.008, 0.5, M(0x4c3a2a, 0.8), 6); twig.position.set(0.3, 0.9, -0.1); twig.rotation.z = 0.15; table.add(twig);
  table.position.set(-0.2, 0.07, -0.55); add(shadowed(table), 0.21, 0.3);

  const chair = new THREE.Group(); const chMat = M(0xa97a64, 0.95);
  const cs = rbox(1.0, 0.36, 0.95, 0.1, chMat); cs.position.y = 0.3; chair.add(cs);
  const cb = rbox(1.0, 0.8, 0.26, 0.1, chMat); cb.position.set(0, 0.7, -0.38); chair.add(cb);
  [-0.5, 0.5].forEach((x) => { const a = rbox(0.2, 0.55, 0.95, 0.08, chMat); a.position.set(x, 0.5, 0); chair.add(a); });
  const cc = rbox(0.8, 0.16, 0.74, 0.06, M(0xc19a83, 0.95)); cc.position.set(0, 0.54, 0.06); chair.add(cc);
  chair.position.set(2.15, 0.07, -0.1); chair.rotation.y = -0.7; add(shadowed(chair), 0.24, 0.33);

  const shelf = new THREE.Group(); const sh = box(1.9, 0.07, 0.3, M(0x6b4a35, 0.6)); shelf.add(sh);
  [[-0.7, 0.34, 0x8a4a3a], [-0.58, 0.3, 0xd9c6a8], [-0.46, 0.36, 0x6c7a58], [0.2, 0.3, 0xb5705c]].forEach(([x, h, col]) => { const b = box(0.09, h, 0.2, M(col, 0.8)); b.position.set(x, 0.035 + h / 2, 0); shelf.add(b); });
  const pot = cyl(0.12, 0.09, 0.2, M(0xe4ddd0, 0.5), 20); pot.position.set(0.6, 0.17, 0); shelf.add(pot);
  const leafMat = M(0x5d7048, 0.8); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), leafMat); l.scale.set(0.12, 0.5, 0.2); l.position.set(0.6 + (i - 1.5) * 0.05, 0.42, 0); l.rotation.z = (i - 1.5) * 0.3; shelf.add(l); }
  shelf.position.set(1.7, 1.55, -2.5); add(shadowed(shelf), 0.28, 0.36, 1.6, 0.2);

  const art = new THREE.Group(); const af = box(1.6, 1.05, 0.06, M(0x6b4a35, 0.5)); art.add(af);
  const ap = box(1.44, 0.89, 0.02, M(0xf6f0e4, 0.9)); ap.position.z = 0.03; art.add(ap);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), M(0xb5705c, 0.9)); sun.position.set(-0.2, 0.08, 0.045); art.add(sun);
  const hill = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40, 0, Math.PI), M(0x9fae8a, 0.9)); hill.position.set(0.25, -0.42, 0.045); art.add(hill);
  art.position.set(-0.2, 2.0, -2.6); add(shadowed(art), 0.3, 0.38, 1.4, 0.2);

  const plant = new THREE.Group(); const pp = cyl(0.26, 0.2, 0.46, M(0x8a4a3a, 0.8), 28); pp.position.y = 0.23; plant.add(pp);
  const leaves = []; for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), leafMat); l.scale.set(0.1, 0.9, 0.26); const a = (i / 9) * Math.PI * 2; l.position.set(Math.cos(a) * 0.12, 0.95, Math.sin(a) * 0.12); l.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5); l.castShadow = true; plant.add(l); leaves.push(l); }
  plant.position.set(-2.55, 0.07, -2.0); add(shadowed(plant), 0.33, 0.4);

  const lamp = new THREE.Group(); const lampBase = cyl(0.2, 0.22, 0.04, M(0x2a2523, 0.4)); lampBase.position.y = 0.02; lamp.add(lampBase);
  const pole = cyl(0.018, 0.018, 1.6, M(0x2a2523, 0.4), 10); pole.position.y = 0.82; lamp.add(pole);
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0xf0dcae, roughness: 0.9, emissive: 0xffc77a, emissiveIntensity: 0, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.42, 32, 1, true), shadeMat); shade.position.y = 1.78; lamp.add(shade);
  const lampLight = new THREE.PointLight(0xffc27a, 0, 9, 2); lampLight.position.y = 1.75; lamp.add(lampLight);
  lamp.position.set(2.6, 0.07, -2.0); add(shadowed(lamp), 0.35, 0.43);

  const pend = new THREE.Group(); const cord = cyl(0.008, 0.008, 1.0, M(0x2a2523, 0.5), 6); cord.position.y = 0.5; pend.add(cord);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xf2dcae, roughness: 0.3, emissive: 0xffc77a, emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), bulbMat); pend.add(bulb);
  const pendLight = new THREE.PointLight(0xffc27a, 0, 8, 2); pend.add(pendLight);
  pend.position.set(-0.2, 1.95, -0.3); add(pend, 0.38, 0.46, 1.2, 0.2); pend.userData.noShadow = true;

  const curtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const curtains = new THREE.Group();
  [wzC - 0.95, wzC + 0.95].forEach((z) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.6, 8, 1), curtMat); c.position.set(0, 1.3, z); c.rotation.y = Math.PI / 2; curtains.add(c); });
  const rod = cyl(0.02, 0.02, 2.9, M(0x2a2523, 0.4), 8); rod.rotation.x = Math.PI / 2; rod.position.set(0, 2.62, wzC); curtains.add(rod);
  curtains.position.set(LX + 0.35, 0, 0); add(curtains, 0.4, 0.48, 1.2, 0.0);

  /* fluted oak panel behind the sofa */
  const slats = new THREE.Group(); const slatMat = M(0xa97c55, 0.55);
  for (let i = 0; i < 22; i++) { const s = box(0.07, 2.5, 0.07, slatMat); s.position.set(-1.9 + i * 0.18, 1.3, -2.6); s.castShadow = true; slats.add(s); }
  slats.userData = { t0: 0.44, t1: 0.58 }; slats.visible = false; room.add(slats);

  /* dust in the sunbeam */
  const NP = mobile ? 70 : 150, dp = new Float32Array(NP * 3), dv = [];
  for (let i = 0; i < NP; i++) { dp[i * 3] = -3 + Math.random() * 3.4; dp[i * 3 + 1] = 0.2 + Math.random() * 2.2; dp[i * 3 + 2] = -1.6 + Math.random() * 2.6; dv.push(0.02 + Math.random() * 0.05); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xfff1d0, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); room.add(dust);

  /* ---------------- light ---------------- */
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x8a7a6a, 0.55); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xfff0d0, 3.2); sunL.position.set(-9, 6, 1.5); sunL.target.position.set(0, 0, -0.4); scene.add(sunL, sunL.target);
  sunL.castShadow = true; const SM = mobile ? 1024 : 2048; sunL.shadow.mapSize.set(SM, SM);
  Object.assign(sunL.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 }); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.03; sunL.shadow.radius = 5;

  /* ---------------- camera path ---------------- */
  const P = [[7.8, 5.4, 9.4], [6.4, 4.3, 7.2], [3.4, 2.7, 5.9], [-1.4, 2.0, 5.0], [2.3, 1.4, 4.0]].map((a) => new THREE.Vector3(...a));
  const T = [[0, 0.9, -0.3], [0, 0.85, -0.5], [-0.2, 0.8, -0.7], [0, 0.95, -1.1], [-0.5, 1.05, -1.2]].map((a) => new THREE.Vector3(...a));
  const posC = new THREE.CatmullRomCurve3(P, false, "centripetal"), tgtC = new THREE.CatmullRomCurve3(T, false, "centripetal");
  const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();

  /* ---------------- state ---------------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let p = reduce ? 1 : 0, targetP = p, yaw = 0, pitch = 0, yawT = 0, pitchT = 0, lastDrag = 0, px = 0, py = 0, visible = false, last = performance.now(), step = -1, W = 0, H = 0, running = false;
  const dayBg = [new THREE.Color(0xf1ece4), new THREE.Color(0xdcd2c2)], nightBg = [new THREE.Color(0x141a33), new THREE.Color(0x0b0e1d)];
  const bgA = new THREE.Color(), bgB = new THREE.Color();
  const paint = new THREE.Color(0xd9c6a8), raw = new THREE.Color(0xd2cdc4), skyDay = new THREE.Color(0xbfe0f0), skyNight = new THREE.Color(0x141c3a);
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) { return; }
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = W / H < 0.85 ? 46 : 32; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  function progress() {
    const r = section.getBoundingClientRect(), total = Math.max(1, r.height - window.innerHeight);
    return clamp(-r.top / total, 0, 1);
  }

  function update(dt, t) {
    p += (targetP - p) * Math.min(1, dt * 5.5);
    /* furnish */
    items.forEach((o) => {
      const u = o.userData, k = clamp((p - u.t0) / (u.t1 - u.t0), 0, 1), e = k <= 0 ? 0 : easeOutBack(k);
      o.visible = k > 0.001; o.position.y = u.y + (1 - e) * u.drop; o.rotation.y = u.ry + (1 - e) * u.spin; const s = lerp(0.82, 1, clamp(e, 0, 1)); o.scale.setScalar(s);
    });
    const fk = smooth(floor.userData.t0, floor.userData.t1, p); floor.visible = fk > 0.001; floor.scale.set(1, Math.max(0.001, fk), 1); floor.position.y = 0.035 * fk;
    const sk = smooth(slats.userData.t0, slats.userData.t1, p); slats.visible = sk > 0.001; slats.children.forEach((s, i) => { const kk = clamp(sk * 1.6 - i * 0.03, 0, 1); s.scale.y = Math.max(0.001, kk); s.position.y = 0.05 + 1.25 * kk; });
    wallMat.color.copy(raw).lerp(paint, smooth(0.38, 0.52, p));
    edgeMat.opacity = 1 - smooth(0.08, 0.3, p); edges.visible = edgeMat.opacity > 0.01;
    /* evening */
    const ev = smooth(0.72, 0.92, p);
    sunL.intensity = 3.2 * (1 - ev * 0.96); hemi.intensity = lerp(0.55, 0.1, ev); scene.environmentIntensity = lerp(0.55, 0.1, ev);
    renderer.toneMappingExposure = lerp(1.0, 1.05, ev);
    lampLight.intensity = ev * 5.5; pendLight.intensity = ev * 3.5; shadeMat.emissiveIntensity = ev * 1.1; bulbMat.emissiveIntensity = ev * 1.0;
    skyMat.color.copy(skyDay).lerp(skyNight, ev); dust.material.opacity = 0.7 * (1 - ev);
    const dark = isDark(); bgA.copy(dark ? new THREE.Color(0x1f1b19) : dayBg[0]).lerp(nightBg[0], ev); bgB.copy(dark ? new THREE.Color(0x161312) : dayBg[1]).lerp(nightBg[1], ev);
    stage.style.background = "radial-gradient(120% 90% at 50% 35%, #" + bgA.getHexString() + ", #" + bgB.getHexString() + ")";
    /* living details */
    leaves.forEach((l, i) => { l.rotation.z += Math.sin(t * 0.0012 + i) * 0.0005; });
    curtains.rotation.z = Math.sin(t * 0.0006) * 0.012;
    const a = dust.geometry.attributes.position; for (let i = 0; i < NP; i++) { a.array[i * 3 + 1] += dv[i] * dt; a.array[i * 3] += Math.sin(t * 0.0004 + i) * 0.0006; if (a.array[i * 3 + 1] > 2.5) { a.array[i * 3 + 1] = 0.2; } } a.needsUpdate = true;
    /* camera: scroll path + pointer / drag */
    if (performance.now() - lastDrag > 2600) { yawT *= 0.96; pitchT *= 0.96; }
    yaw += (yawT + px * 0.05 - yaw) * Math.min(1, dt * 4); pitch += (pitchT + py * 0.03 - pitch) * Math.min(1, dt * 4);
    posC.getPoint(clamp(p, 0, 0.9999), tmpP); tgtC.getPoint(clamp(p, 0, 0.9999), tmpT);
    const off = tmpP.clone().sub(tmpT), sph = new THREE.Spherical().setFromVector3(off);
    sph.theta += yaw; sph.phi = clamp(sph.phi - pitch, 0.35, 1.5);
    if (W / H < 0.85) { sph.radius *= 1.28; }
    camera.position.copy(tmpT).add(new THREE.Vector3().setFromSpherical(sph)); camera.lookAt(tmpT);
    const s = p < 0.14 ? 0 : p < 0.5 ? 1 : p < 0.72 ? 2 : 3; if (s !== step) { step = s; if (onStep) { onStep(s); } }
    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) { return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce) { targetP = progress(); }
    update(dt, now);
    requestAnimationFrame(loop);
  }
  function start() { if (running) { return; } running = true; last = performance.now(); requestAnimationFrame(loop); }
  function stop() { running = false; }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible && !document.hidden) { start(); } else { stop(); } }, { rootMargin: "100px 0px" }).observe(section);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stop(); } else if (visible) { start(); } });

  /* pointer: gentle parallax, drag to look around (mouse / pen only: touch keeps scrolling the page) */
  let drag = null;
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width - 0.5) * 2; py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (drag && e.pointerType !== "touch") { yawT = clamp(yawT - (e.clientX - drag.x) * 0.006, -0.9, 0.9); pitchT = clamp(pitchT + (e.clientY - drag.y) * 0.004, -0.35, 0.35); drag = { x: e.clientX, y: e.clientY }; lastDrag = performance.now(); }
  });
  stage.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") { return; } drag = { x: e.clientX, y: e.clientY }; stage.classList.add("is-drag"); stage.setPointerCapture(e.pointerId); });
  const end = () => { drag = null; stage.classList.remove("is-drag"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end); stage.addEventListener("pointerleave", () => { px = 0; py = 0; });

  update(0.016, 0); renderer.render(scene, camera);
  return { dispose() { stop(); renderer.dispose(); } };
}
