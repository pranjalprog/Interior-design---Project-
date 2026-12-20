/* ==========================================================================
   room-studio.js  -  "Play with a palette, see the room" on a REAL photo
   - Starts with a real project photo (or the visitor uploads their own room).
   - Tap a wall, floor, sofa... the surface under the finger is found
     (colour-based region grow) and repainted. Light and shadow stay, so it
     looks like paint / material, not a flat colour.
   - Day / Evening mood, Undo, Reset, PNG download.
   - "Start a project with this look" opens the brief with the choices filled in.
   Everything runs in the browser. An uploaded photo never leaves the device.
   Markup: <div data-room-studio></div>
   ========================================================================== */
(function () {
  var SAMPLES = [
    { name: "Living room", src: "assets/images/project-final.jpg" },
    { name: "Lounge", src: "assets/images/proj-6.jpg" },
    { name: "Sitting nook", src: "assets/images/room-niche.jpg" }
  ];
  var PAINTS = [
    { n: "Warm sand", c: "#d4bc98" }, { n: "Soft sage", c: "#a9b793" }, { n: "Terracotta", c: "#b5705c" },
    { n: "Ivory", c: "#efe8dc" }, { n: "Charcoal", c: "#4a4543" }, { n: "Dusty blue", c: "#8fa3b3" },
    { n: "Mustard", c: "#c9a03f" }, { n: "Blush", c: "#dcb2a6" }
  ];
  var MATERIALS = [
    { n: "Light oak", c: "#c79a6b" }, { n: "Walnut", c: "#6b4a35" }, { n: "White marble", c: "#e9e6e0" },
    { n: "Grey stone", c: "#8d8a84" }, { n: "Black slate", c: "#2f2d2c" }
  ];
  var MAXSIDE = 1280;

  var root, cv, ctx, stage, W = 0, H = 0, orig = null, Y, CB, CR, G;
  var layers = [], active = -1, night = false, color = PAINTS[1], uploaded = false, hinted = true;
  var tol = 24;
  var tmpA, tmpB;

  function $(s) { return root.querySelector(s); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* ---------------- UI ---------------- */
  function build() {
    root.innerHTML = '' +
    '<div class="rs__left">' +
      '<div class="rs__stage" data-drop>' +
        '<canvas class="rs__cv" aria-label="Room photo. Tap a surface to repaint it."></canvas>' +
        '<span class="rs__ring"></span>' +
        '<span class="rs__hint"><i class="bi bi-hand-index-thumb"></i> Tap a wall, floor or sofa to repaint it</span>' +
        '<span class="rs__tag"></span>' +
        '<span class="rs__busy">Loading…</span>' +
      '</div>' +
    '</div>' +
    '<div class="rs__panel">' +
      '<div class="rs__group"><span class="rs__label">1 · Choose a room</span>' +
        '<div class="rs__thumbs">' + SAMPLES.map(function (s, i) {
          return '<button type="button" class="rs__thumb" data-sample="' + i + '" aria-label="' + s.name + '"><img src="' + s.src + '" alt="" loading="lazy"><span>' + s.name + '</span></button>';
        }).join("") +
        '<label class="rs__thumb rs__thumb--up" tabindex="0"><input type="file" accept="image/*" hidden><i class="bi bi-camera"></i><span>Your own room</span></label></div>' +
        '<p class="rs__note"><i class="bi bi-shield-lock"></i> Your photo stays on your device. Nothing is uploaded.</p></div>' +
      '<div class="rs__group"><span class="rs__label">2 · Tap a surface, then pick a colour</span>' +
        '<div class="rs__sw" data-set="paint">' + PAINTS.map(function (p, i) { return '<button type="button" class="rs__swatch" style="--sw:' + p.c + '" data-i="' + i + '" aria-label="' + p.n + '" title="' + p.n + '"></button>'; }).join("") + '</div>' +
        '<div class="rs__sw rs__sw--mat" data-set="mat">' + MATERIALS.map(function (p, i) { return '<button type="button" class="rs__swatch" style="--sw:' + p.c + '" data-i="' + i + '" aria-label="' + p.n + '" title="' + p.n + '"></button>'; }).join("") +
          '<label class="rs__swatch rs__swatch--custom" title="Any colour"><input type="color" value="#b9c2a8"><i class="bi bi-plus-lg"></i></label></div>' +
        '<label class="rs__range"><span>Selection spread</span><input type="range" min="10" max="60" value="24"><em>Tight &harr; Wide</em></label></div>' +
      '<div class="rs__group"><span class="rs__label">3 · Light</span><div class="rs__toggle">' +
        '<button type="button" class="rs__opt is-on" data-light="0"><i class="bi bi-sun"></i> Day</button><button type="button" class="rs__opt" data-light="1"><i class="bi bi-moon-stars"></i> Evening</button></div></div>' +
      '<div class="rs__actions">' +
        '<button type="button" class="btn-etara btn-etara--terracotta rs__go">Start a project with this look <i class="bi bi-arrow-right"></i></button>' +
        '<div class="rs__links"><button type="button" class="rs__lnk" data-act="undo"><i class="bi bi-arrow-counterclockwise"></i> Undo</button>' +
        '<button type="button" class="rs__lnk" data-act="reset"><i class="bi bi-x-circle"></i> Reset</button>' +
        '<button type="button" class="rs__lnk" data-act="dl"><i class="bi bi-download"></i> Download</button></div>' +
      '</div>' +
    '</div>';
    cv = $(".rs__cv"); ctx = cv.getContext("2d", { willReadFrequently: true }); stage = $(".rs__stage");
  }

  function busy(on) { stage.classList.toggle("is-busy", on); }
  function setTag() {
    var t = $(".rs__tag");
    var names = layers.map(function (l) { return l.name; });
    t.textContent = layers.length ? names.join(" · ") + (night ? " · evening" : "") : (night ? "Evening light" : "Original");
  }

  /* ---------------- load a photo ---------------- */
  function loadURL(src, isUpload) {
    busy(true);
    var img = new Image();
    img.onload = function () {
      var s = Math.min(1, MAXSIDE / Math.max(img.naturalWidth, img.naturalHeight));
      W = Math.max(2, Math.round(img.naturalWidth * s)); H = Math.max(2, Math.round(img.naturalHeight * s));
      cv.width = W; cv.height = H;
      ctx.drawImage(img, 0, 0, W, H);
      orig = ctx.getImageData(0, 0, W, H);
      /* luminance + chroma planes, used to find the surface under the finger */
      var n = W * H, d = orig.data; Y = new Float32Array(n); CB = new Float32Array(n); CR = new Float32Array(n);
      for (var i = 0, p = 0; i < n; i++, p += 4) {
        var r = d[p], g = d[p + 1], b = d[p + 2];
        Y[i] = 0.299 * r + 0.587 * g + 0.114 * b;
        CB[i] = -0.1687 * r - 0.3313 * g + 0.5 * b; CR[i] = 0.5 * r - 0.4187 * g - 0.0813 * b;
      }
      /* edge strength (Sobel on a lightly blurred luminance): strong edges stop the selection */
      var Yb = new Float32Array(n), x, y, q;
      for (y = 0; y < H; y++) { for (x = 0; x < W; x++) { var sA = 0, cN = 0; for (var oy = -1; oy <= 1; oy++) { for (var ox = -1; ox <= 1; ox++) { var xx = x + ox, yy = y + oy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) { sA += Y[yy * W + xx]; cN++; } } } Yb[y * W + x] = sA / cN; } }
      G = new Float32Array(n);
      for (y = 1; y < H - 1; y++) { for (x = 1; x < W - 1; x++) { q = y * W + x;
        var gx = (Yb[q - W + 1] + 2 * Yb[q + 1] + Yb[q + W + 1] - Yb[q - W - 1] - 2 * Yb[q - 1] - Yb[q + W - 1]) / 4;
        var gy = (Yb[q + W - 1] + 2 * Yb[q + W] + Yb[q + W + 1] - Yb[q - W - 1] - 2 * Yb[q - W] - Yb[q - W + 1]) / 4;
        G[q] = Math.max(Math.abs(gx), Math.abs(gy)); } }
      layers = []; active = -1; uploaded = !!isUpload;
      stage.style.setProperty("--ratio", W / H);
      render(); busy(false);
      if (isUpload && src.indexOf("blob:") === 0) { URL.revokeObjectURL(src); }
    };
    img.onerror = function () { busy(false); alert("Sorry, that image could not be opened. Please try a JPG or PNG photo."); };
    img.src = src;
  }
  function loadFile(f) {
    if (!f || f.type.indexOf("image/") !== 0) { alert("Please choose an image file (JPG, PNG or WebP)."); return; }
    if (f.size > 20 * 1024 * 1024) { alert("That photo is larger than 20 MB. Please pick a smaller one."); return; }
    root.querySelectorAll(".rs__thumb").forEach(function (t) { t.classList.remove("is-on"); });
    $(".rs__thumb--up").classList.add("is-on");
    loadURL(URL.createObjectURL(f), true);
  }

  /* ---------------- find the surface under a tap ---------------- */
  function pick(px, py) {
    var n = W * H, seedI = py * W + px, sy = 0, scb = 0, scr = 0, c = 0, x, y;
    for (y = Math.max(0, py - 2); y <= Math.min(H - 1, py + 2); y++) { for (x = Math.max(0, px - 2); x <= Math.min(W - 1, px + 2); x++) { var k = y * W + x; sy += Y[k]; scb += CB[k]; scr += CR[k]; c++; } }
    sy /= c; scb /= c; scr /= c;
    var vis = new Uint8Array(n), stack = new Int32Array(n), sp = 0, count = 0, sumY = 0;
    var tl = tol, lw = 0.7, edgeT = 12 + tol * 0.55;
    function dSeed(i) { var a = CB[i] - scb, b = CR[i] - scr, l = Y[i] - sy; return Math.sqrt(a * a + b * b + l * l * lw); }
    vis[seedI] = 1; stack[sp++] = seedI;
    while (sp) {
      var cur = stack[--sp]; count++; sumY += Y[cur];
      var cx = cur % W, cyy = (cur - cx) / W;
      for (var m = 0; m < 4; m++) {
        var nx = cx + (m === 0 ? 1 : m === 1 ? -1 : 0), ny = cyy + (m === 2 ? 1 : m === 3 ? -1 : 0);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) { continue; }
        var ni = ny * W + nx; if (vis[ni]) { continue; }
        if (G[ni] > edgeT) { continue; }                /* a clear edge (sofa, curtain, frame) ends the surface */
        var ds = dSeed(ni), ok = ds <= tl;
        if (!ok && ds <= tl * 1.6) {                    /* soft light gradients across a wall */
          var a2 = CB[ni] - CB[cur], b2 = CR[ni] - CR[cur], l2 = Y[ni] - Y[cur];
          ok = Math.sqrt(a2 * a2 + b2 * b2 + l2 * l2 * lw) <= tl * 0.12;
        }
        if (ok) { vis[ni] = 1; stack[sp++] = ni; }
      }
    }
    if (count < 60) { return null; }
    /* fill pin-holes, then soften the edge */
    var pass, i2;
    for (pass = 0; pass < 2; pass++) {
      var add = [];
      for (y = 1; y < H - 1; y++) { for (x = 1; x < W - 1; x++) {
        i2 = y * W + x; if (vis[i2]) { continue; }
        var s = vis[i2 - 1] + vis[i2 + 1] + vis[i2 - W] + vis[i2 + W] + vis[i2 - W - 1] + vis[i2 - W + 1] + vis[i2 + W - 1] + vis[i2 + W + 1];
        if (s >= 6) { add.push(i2); }
      } }
      add.forEach(function (q) { vis[q] = 1; });
    }
    var alpha = blur(vis);
    return { alpha: alpha, ym: sumY / count };
  }
  /* 5x5 separable box blur of a 0/1 mask -> 0..1 soft alpha */
  function blur(mask) {
    var r = 2, n = W * H, tmp = new Float32Array(n), out = new Float32Array(n), x, y, k, s;
    for (y = 0; y < H; y++) { for (x = 0; x < W; x++) { s = 0; for (k = -r; k <= r; k++) { var xx = Math.min(W - 1, Math.max(0, x + k)); s += mask[y * W + xx]; } tmp[y * W + x] = s / (2 * r + 1); } }
    for (y = 0; y < H; y++) { for (x = 0; x < W; x++) { s = 0; for (k = -r; k <= r; k++) { var yy = Math.min(H - 1, Math.max(0, y + k)); s += tmp[yy * W + x]; } out[y * W + x] = s / (2 * r + 1); } }
    return out;
  }

  /* ---------------- drawing ---------------- */
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function render() {
    if (!orig) { return; }
    var out = new ImageData(new Uint8ClampedArray(orig.data), W, H), d = out.data, o = orig.data, i, p;
    layers.forEach(function (L) {
      var t = hex(L.color), al = L.alpha, ym = Math.max(20, L.ym);
      for (i = 0, p = 0; i < al.length; i++, p += 4) {
        var a = al[i]; if (a < 0.02) { continue; }
        var f = Math.pow(Math.min(2.2, Math.max(0.25, Y[i] / ym)), 0.92);
        var nr = Math.min(255, t[0] * f), ng = Math.min(255, t[1] * f), nb = Math.min(255, t[2] * f);
        d[p] = d[p] * (1 - a) + nr * a; d[p + 1] = d[p + 1] * (1 - a) + ng * a; d[p + 2] = d[p + 2] * (1 - a) + nb * a;
      }
    });
    if (night) { dusk(d); }
    ctx.putImageData(out, 0, 0);
    if (night) { bloom(out); }
    setTag();
  }
  /* evening: cooler + darker with a soft vignette */
  function dusk(d) {
    var cx = W / 2, cy = H / 2, md = Math.sqrt(cx * cx + cy * cy);
    for (var y = 0, p = 0; y < H; y++) { for (var x = 0; x < W; x++, p += 4) {
      var dx = x - cx, dy = y - cy, v = 1 - 0.42 * Math.pow(Math.sqrt(dx * dx + dy * dy) / md, 2);
      d[p] *= 0.55 * v; d[p + 1] *= 0.48 * v; d[p + 2] *= 0.55 * v;
    } }
  }
  /* evening: bright spots (lamps, cove lights, windows) glow warm */
  function bloom(img) {
    var d = img.data, o = orig.data, hl = new ImageData(W, H), h = hl.data, any = false;
    for (var i = 0, p = 0; i < W * H; i++, p += 4) {
      var y = Y[i]; var k = (y - 238) / 17;
      if (k > 0) { any = true; k = Math.min(1, k); h[p] = 255 * k; h[p + 1] = 196 * k; h[p + 2] = 120 * k; h[p + 3] = 255; }
    }
    if (!any) { return; }
    tmpA = tmpA || document.createElement("canvas"); tmpB = tmpB || document.createElement("canvas");
    tmpA.width = W; tmpA.height = H; tmpA.getContext("2d").putImageData(hl, 0, 0);
    [[14, 0.7], [5, 0.45]].forEach(function (s) {
      var w = Math.max(2, Math.round(W / s[0])), hh = Math.max(2, Math.round(H / s[0]));
      tmpB.width = w; tmpB.height = hh; var b = tmpB.getContext("2d"); b.imageSmoothingQuality = "high"; b.drawImage(tmpA, 0, 0, w, hh);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = s[1]; ctx.imageSmoothingQuality = "high"; ctx.drawImage(tmpB, 0, 0, W, H); ctx.restore();
    });
  }

  /* ---------------- actions ---------------- */
  function applyAt(clientX, clientY) {
    if (!orig) { return; }
    var r = cv.getBoundingClientRect();
    var px = Math.floor((clientX - r.left) / r.width * W), py = Math.floor((clientY - r.top) / r.height * H);
    if (px < 0 || py < 0 || px >= W || py >= H) { return; }
    var ring = $(".rs__ring"); ring.style.left = (clientX - stage.getBoundingClientRect().left) + "px"; ring.style.top = (clientY - stage.getBoundingClientRect().top) + "px";
    ring.classList.remove("is-go"); void ring.offsetWidth; ring.classList.add("is-go");
    stage.classList.remove("is-hint"); hinted = false;
    /* tapping an already repainted surface re-selects it with the current spread */
    layers = layers.filter(function (L) { return L.alpha[py * W + px] < 0.5; });
    var res = pick(px, py);
    if (!res) { return; }
    layers.push({ alpha: res.alpha, ym: res.ym, color: color.c, name: color.n });
    active = layers.length - 1;
    render();
  }
  function setColor(item) {
    color = item;
    if (active >= 0 && layers[active]) { layers[active].color = item.c; layers[active].name = item.n; render(); }
    root.querySelectorAll(".rs__swatch").forEach(function (b) { b.classList.remove("is-on"); });
  }
  function download() {
    var ex = document.createElement("canvas"); ex.width = W; ex.height = H; var c = ex.getContext("2d");
    c.drawImage(cv, 0, 0);
    c.fillStyle = "rgba(28,26,25,.72)"; c.fillRect(0, H - 44, 250, 44);
    c.fillStyle = "#fff"; c.font = "600 14px sans-serif"; c.fillText("STUDIO ETARA · ROOM STUDIO", 16, H - 17);
    ex.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-studio-etara-look.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, "image/png");
  }
  function note() {
    var parts = layers.map(function (l, i) { return "surface " + (i + 1) + " in " + l.name; });
    return "My look from the Room Studio" + (uploaded ? " (on my own room photo)" : "") + ": " + (parts.length ? parts.join(", ") : "no colours changed yet") + (night ? ", evening mood" : ", daylight mood") + ".";
  }

  function init() {
    var host = document.querySelector("[data-room-studio]");
    if (!host) { return; }
    /* two modes: a designed room where every option works, and "try colours on a photo" */
    host.innerHTML = '<div class="rs-tabs" role="tablist">' +
      '<button type="button" class="rs-tab is-on" role="tab" data-mode="design"><i class="bi bi-house-heart"></i> Design a room</button>' +
      '<button type="button" class="rs-tab" role="tab" data-mode="photo"><i class="bi bi-camera"></i> Try colours on a photo</button></div>' +
      '<div class="rs rs-design"></div><div class="rs rs-photo" hidden></div>';
    var designEl = host.querySelector(".rs-design"), photoEl = host.querySelector(".rs-photo"), photoReady = false;
    if (window.EtaraRoomDesigner) { window.EtaraRoomDesigner.mount(designEl); }
    root = photoEl;
    host.querySelector(".rs-tabs").addEventListener("click", function (e) {
      var t = e.target.closest(".rs-tab"); if (!t) { return; }
      host.querySelectorAll(".rs-tab").forEach(function (b) { b.classList.toggle("is-on", b === t); });
      var photo = t.dataset.mode === "photo";
      designEl.hidden = photo; photoEl.hidden = !photo;
      if (photo && !photoReady) { photoReady = true; startPhoto(); }
    });
    function startPhoto() {
    build();
    stage.classList.add("is-hint");
    $('[data-sample="0"]').classList.add("is-on");
    loadURL(SAMPLES[0].src, false);

    cv.addEventListener("click", function (e) { applyAt(e.clientX, e.clientY); });
    root.addEventListener("click", function (e) {
      var t = e.target.closest("button, label"); if (!t) { return; }
      if (t.dataset.sample != null) {
        root.querySelectorAll(".rs__thumb").forEach(function (b) { b.classList.remove("is-on"); }); t.classList.add("is-on");
        loadURL(SAMPLES[+t.dataset.sample].src, false); return;
      }
      var set = t.closest("[data-set]");
      if (set && t.classList.contains("rs__swatch") && t.tagName === "BUTTON") {
        var item = (set.dataset.set === "paint" ? PAINTS : MATERIALS)[+t.dataset.i]; setColor(item); t.classList.add("is-on"); return;
      }
      if (t.dataset.light != null) { night = t.dataset.light === "1"; root.querySelectorAll("[data-light]").forEach(function (b) { b.classList.toggle("is-on", b === t); }); render(); return; }
      var act = t.dataset.act;
      if (act === "undo") { layers.pop(); active = layers.length - 1; render(); }
      else if (act === "reset") { layers = []; active = -1; render(); }
      else if (act === "dl") { download(); }
      else if (t.classList.contains("rs__go") && window.EtaraProjectModal) { window.EtaraProjectModal.open({ note: note() }); }
    });
    var fileIn = $('input[type="file"]');
    fileIn.addEventListener("change", function () { loadFile(fileIn.files[0]); fileIn.value = ""; });
    $(".rs__thumb--up").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileIn.click(); } });
    var cc = $('input[type="color"]');
    cc.addEventListener("input", function () { setColor({ n: "Custom " + cc.value, c: cc.value }); cc.parentNode.classList.add("is-on"); });
    $('input[type="range"]').addEventListener("input", function (e) { tol = +e.target.value; });
    ["dragover", "dragenter"].forEach(function (ev) { stage.addEventListener(ev, function (e) { e.preventDefault(); stage.classList.add("is-drop"); }); });
    ["dragleave", "drop"].forEach(function (ev) { stage.addEventListener(ev, function (e) { e.preventDefault(); stage.classList.remove("is-drop"); }); });
    stage.addEventListener("drop", function (e) { if (e.dataTransfer.files[0]) { loadFile(e.dataTransfer.files[0]); } });
    $('[data-set="paint"] [data-i="1"]').classList.add("is-on");
    }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
