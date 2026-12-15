/* ==========================================================================
   fx.js  -  the effects layer (styles in fx.css). Purely additive: it never moves
   or rebuilds the page structure. Every module is isolated in try/catch, so one
   failing effect can never break the site. Off for visitors who prefer reduced motion.
   ========================================================================== */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains("fx")) { return; }
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var SKIP = ".pm, .acc__panel, [data-render], .rs, .rd__stage, .room, .tw-stage, #site-header, .site-footer, footer, form, .testi3, .room-studio, [data-room-studio]";
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vh = window.innerHeight;
  var frameFns = [];                      /* run on scroll / animation frames */
  var raf = 0, dirty = true;

  function guard(name, fn) { try { fn(); } catch (e) { if (window.console) { console.warn("fx:" + name, e); } } }

  /* one IntersectionObserver for every "appear on scroll" thing */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("fx-in"); io.unobserve(en.target); } });
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }) : null;
  function watch(el) { if (io) { io.observe(el); } else { el.classList.add("fx-in"); } }

  /* ---------------------------------------------------------------- 1. TEXT */
  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, " ").trim(), n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) { return; }
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"), i = document.createElement("span");
            w.className = "fx-w"; w.setAttribute("aria-hidden", "true"); i.className = "fx-wi"; i.style.setProperty("--i", n++); i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          ch.parentNode.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && !/^(BR|IMG|SVG|I|VIDEO|CANVAS)$/i.test(ch.tagName)) { walk(ch); }
      });
    })(el);
    el.setAttribute("aria-label", label);
    return n;
  }

  function text() {
    /* headings: words rise out of a mask */
    var seen = [];
    $$("main h1, main h2, main .display").forEach(function (h) {
      if (seen.indexOf(h) > -1 || h.closest(SKIP) || h.dataset.fx === "off") { return; }
      seen.push(h);
      h.classList.remove("reveal"); h.removeAttribute("data-delay");
      splitWords(h); h.classList.add("fx-ready");
      if (h.closest(".hero")) { return; }                  /* the hero is timed separately below */
      watch(h);
    });
    /* eyebrows: a thin wipe */
    $$("main .eyebrow").forEach(function (e) {
      if (e.closest(SKIP) || e.classList.contains("reveal") || e.closest(".reveal") || e.closest(".hero")) { return; }
      e.classList.add("fx-eyebrow"); watch(e);
    });
    /* paragraphs / list items / captions: soft focus-in, staggered by position */
    $$("main section p, main section li, main section figcaption").forEach(function (p) {
      if (p.closest(SKIP + ", .reveal, .hero, .dtr, .hgal, .r3d, .fx-blueprint") || p.classList.contains("eyebrow") || p.classList.contains("fx-eyebrow")) { return; }
      if (p.closest("#philosophy .philo__body")) { return; }
      var sibs = p.parentNode ? Array.prototype.indexOf.call(p.parentNode.children, p) : 0;
      p.style.setProperty("--d", Math.min(sibs, 5) * 90 + "ms");
      p.classList.add("fx-fade"); watch(p);
    });
    /* the hero introduces itself on load */
    var hero = $(".hero");
    if (hero) {
      var h1 = $("h1", hero), eb = $(".eyebrow", hero), side = $(".hero__side p", hero), cta = $(".hero__ctas", hero);
      if (eb) { eb.classList.add("fx-eyebrow"); eb.style.setProperty("--d", "100ms"); }
      [[side, 900], [cta, 1100]].forEach(function (x) { if (x[0]) { x[0].classList.add("fx-fade"); x[0].style.setProperty("--d", x[1] + "ms"); } });
      if (h1) { $$(".fx-wi", h1).forEach(function (w) { w.style.setProperty("--base", "250ms"); }); }
      setTimeout(function () { [h1, eb, side, cta].forEach(function (x) { if (x) { x.classList.add("fx-in"); } }); }, 320);
    }
  }

  /* the studio statement fills in word by word as you scroll past it */
  function scrub() {
    var p = $("#philosophy .philo__body .lead-copy");
    if (!p || p.closest(SKIP)) { return; }
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) { return; }
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span"); s.className = "fx-s"; s.textContent = part; s.style.opacity = ".16"; words.push(s); frag.appendChild(s);
          });
          ch.parentNode.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && !/^(BR|IMG|SVG|I)$/i.test(ch.tagName)) { walk(ch); }
      });
    })(p);
    var label = p.textContent.replace(/\s+/g, " ").trim(); p.setAttribute("aria-label", label);
    frameFns.push(function () {
      var r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) { return; }
      var prog = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.42), 0, 1), n = words.length;
      words.forEach(function (w, i) { w.style.opacity = (0.16 + 0.84 * clamp(prog * (n + 5) - i, 0, 1)).toFixed(2); });
    });
  }

  /* ------------------------------------------------------- 2. HERO CAMERA */
  var cam = { tx: 0, ty: 0, x: 0, y: 0 };
  function hero() {
    var h = $(".hero"); if (!h) { return; }
    var visible = true;
    if (io) { new IntersectionObserver(function (e) { visible = e[0].isIntersecting; dirty = true; }, { threshold: 0 }).observe(h); }
    if (fine) {
      h.addEventListener("pointermove", function (e) { var r = h.getBoundingClientRect(); cam.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; cam.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; dirty = true; });
      h.addEventListener("pointerleave", function () { cam.tx = 0; cam.ty = 0; dirty = true; });
    }
    frameFns.push(function () {
      if (!visible) { return; }
      var hh = h.offsetHeight || vh, p = clamp(window.scrollY / hh, 0, 1);
      cam.x += (cam.tx - cam.x) * 0.07; cam.y += (cam.ty - cam.y) * 0.07;
      var s = h.style;
      s.setProperty("--hry", (cam.x * 2.4).toFixed(3) + "deg");
      s.setProperty("--hrx", (-cam.y * 1.7).toFixed(3) + "deg");
      s.setProperty("--htx", (-cam.x * 18).toFixed(2) + "px");
      s.setProperty("--hty", (-cam.y * 12 + p * 80).toFixed(2) + "px");
      s.setProperty("--hs", (1.1 + p * 0.18).toFixed(4));
      s.setProperty("--itx", (cam.x * 12).toFixed(2) + "px");
      s.setProperty("--ity", (cam.y * 7 - p * 70).toFixed(2) + "px");
      s.setProperty("--hio", clamp(1 - p * 1.25, 0, 1).toFixed(3));
      s.setProperty("--vx", (cam.x * 10).toFixed(2) + "%");
      if (Math.abs(cam.tx - cam.x) > 0.002 || Math.abs(cam.ty - cam.y) > 0.002) { dirty = true; }
    });
  }

  /* --------------------------------------------- 4. TILT + GLARE, PARALLAX */
  function tilt() {
    if (!fine) { return; }
    var SEL = ".pcard .frame, .trio .frame, .details__cards .frame, .member .frame", cur = null;
    function reset(f) { f.classList.remove("fx-on"); f.style.transform = ""; }
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") { return; }
      var f = e.target.closest ? e.target.closest(SEL) : null;
      if (cur && cur !== f) { reset(cur); cur = null; }
      if (!f) { return; }
      if (!f.classList.contains("fx-tilt")) { f.classList.add("fx-tilt"); var g = document.createElement("span"); g.className = "fx-glare"; f.appendChild(g); }
      cur = f;
      var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      f.classList.add("fx-on");
      f.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); f.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      f.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 9).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 11).toFixed(2) + "deg) scale3d(1.025,1.025,1.025)";
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (cur) { reset(cur); cur = null; } });
    window.addEventListener("blur", function () { if (cur) { reset(cur); cur = null; } });
  }
  function depth() {
    var frames = $$(".trio .frame, .details__cards .frame");
    frames.forEach(function (f) { f.setAttribute("data-fx-par", ""); });
    frameFns.push(function () {
      frames.forEach(function (f) {
        var r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) { return; }
        f.style.setProperty("--py", (((r.top + r.height / 2) / vh - 0.5) * -26).toFixed(1) + "px");
      });
    });
  }

  /* ------------------------------------------------- 5. LAMP-LIGHT CURSOR */
  function light() {
    if (!fine) { return; }
    var l = document.createElement("div"); l.className = "fx-light"; l.setAttribute("aria-hidden", "true"); document.body.appendChild(l);
    var tx = 0, ty = 0, x = 0, y = 0, running = false;
    function step() { x += (tx - x) * 0.14; y += (ty - y) * 0.14; l.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; if (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) { requestAnimationFrame(step); } else { running = false; } }
    window.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") { return; } tx = e.clientX; ty = e.clientY; l.classList.add("is-on"); if (!running) { running = true; requestAnimationFrame(step); } }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { l.classList.remove("is-on"); });
  }

  /* -------------------------------------------------- 6. MAGNETIC BUTTONS */
  function magnets() {
    if (!fine) { return; }
    var cur = null;
    function reset(b) { b.classList.remove("fx-mag"); b.style.removeProperty("--mgx"); b.style.removeProperty("--mgy"); }
    document.addEventListener("pointermove", function (e) {
      var b = e.target.closest ? e.target.closest(".btn-etara") : null;
      if (b && b.closest(".pm, .rs, .rd__stage")) { b = null; }
      if (cur && cur !== b) { reset(cur); cur = null; }
      if (!b) { return; }
      cur = b; var r = b.getBoundingClientRect();
      b.classList.add("fx-mag");
      b.style.setProperty("--mgx", clamp((e.clientX - (r.left + r.width / 2)) * 0.18, -9, 9).toFixed(1) + "px");
      b.style.setProperty("--mgy", clamp((e.clientY - (r.top + r.height / 2)) * 0.28, -6, 6).toFixed(1) + "px");
    }, { passive: true });
  }

  /* ------------------------------------------------------- 7. BLUEPRINT */
  function blueprint() {
    var sec = $("#philosophy"); if (!sec || window.innerWidth < 1100 || !fine) { return; }
    var P = function (a, b, z) { return [260 + 260 * a - 260 * b, 220 + 150 * a + 150 * b - z]; };
    var d = function (pts, close) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + (close ? " Z" : ""); };
    var box = function (a0, a1, b0, b1, h) {      /* the 3 faces a viewer sees, as one outline */
      return d([P(a0, b0, h), P(a1, b0, h), P(a1, b1, h), P(a0, b1, h)], true) + " " + d([P(a1, b0, h), P(a1, b0, 0), P(a1, b1, 0), P(a1, b1, h)]) + " " + d([P(a1, b1, 0), P(a0, b1, 0), P(a0, b1, h)]);
    };
    var lamp = P(0.9, 0.1, 150), pend = P(0.5, 0.45, 140), pl = P(0.1, 0.82, 26);
    var items = [
      ["soft", d([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], true)],                                   /* floor */
      ["soft", d([P(0, 0, 0), P(0, 0, 200)]) + " " + d([P(1, 0, 0), P(1, 0, 200), P(0, 0, 200), P(0, 1, 200), P(0, 1, 0)])],   /* walls */
      ["", d([P(0.26, 0, 95), P(0.66, 0, 95), P(0.66, 0, 170), P(0.26, 0, 170)], true) + " " + d([P(0.46, 0, 95), P(0.46, 0, 170)]) + " " + d([P(0.26, 0, 132), P(0.66, 0, 132)])],   /* window */
      ["", d([P(0, 0.3, 0), P(0, 0.3, 150), P(0, 0.58, 150), P(0, 0.58, 0)]) + " " + d([P(0, 0.54, 70), P(0, 0.54, 78)])],   /* door */
      ["", d([P(0.72, 0, 112), P(0.9, 0, 112), P(0.9, 0, 160), P(0.72, 0, 160)], true)],                      /* picture */
      ["soft", d([P(0.2, 0.36, 0), P(0.8, 0.36, 0), P(0.8, 0.9, 0), P(0.2, 0.9, 0)], true)],                  /* rug */
      ["", box(0.22, 0.78, 0, 0.3, 48)],                                                                       /* sofa seat */
      ["", box(0.22, 0.78, 0, 0.09, 100)],                                                                     /* sofa back */
      ["", box(0.22, 0.3, 0, 0.3, 72) + " " + box(0.7, 0.78, 0, 0.3, 72)],                                     /* arms */
      ["", box(0.4, 0.6, 0.52, 0.72, 30)],                                                                     /* coffee table */
      ["", d([P(0.9, 0.1, 0), P(0.9, 0.1, 150)]) + " " + d([[lamp[0] - 15, lamp[1]], [lamp[0] + 15, lamp[1]], [lamp[0] + 23, lamp[1] + 28], [lamp[0] - 23, lamp[1] + 28]], true)],   /* floor lamp */
      ["", d([P(0.5, 0.45, 200), P(0.5, 0.45, 140)]) + " M" + (pend[0] - 14) + " " + pend[1] + " a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0"],   /* pendant */
      ["", box(0.07, 0.13, 0.79, 0.85, 26) + " M" + pl[0] + " " + pl[1] + " q-34 -40 -8 -82 M" + pl[0] + " " + pl[1] + " q4 -52 38 -74 M" + pl[0] + " " + pl[1] + " q-22 -20 -46 -22"]   /* plant */
    ];
    var wrap = document.createElement("div"); wrap.className = "fx-blueprint"; wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 520 560">' + items.map(function (it) { return '<path pathLength="1" class="' + (it[0] ? "bp-soft" : "") + '" d="' + it[1] + '"/>'; }).join("") + "</svg>";
    sec.insertBefore(wrap, sec.firstChild);
    var paths = $$("path", wrap), N = paths.length;
    frameFns.push(function () {
      var r = sec.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; }
      var p = clamp((vh * 0.92 - r.top) / (r.height * 0.7 + vh * 0.3), 0, 1);
      paths.forEach(function (el, i) { var s = (i / N) * 0.62; el.style.strokeDashoffset = (1 - clamp((p - s) / 0.34, 0, 1)).toFixed(3); });
    });
  }

  /* --------------------------------------------------------------- loop */
  function frame() {
    raf = 0; dirty = false;
    frameFns.forEach(function (fn) { try { fn(); } catch (e) {} });
    if (dirty) { schedule(); }
  }
  function schedule() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function mark() { dirty = true; schedule(); }

  document.addEventListener("DOMContentLoaded", function () {
    guard("text", text); guard("scrub", scrub); guard("hero", hero); guard("tilt", tilt); guard("depth", depth);
    guard("light", light); guard("magnets", magnets); guard("blueprint", blueprint);
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", function () { vh = window.innerHeight; mark(); });
    if (fine) { window.addEventListener("pointermove", function () { if (cam.tx !== cam.x || cam.ty !== cam.y) { mark(); } }, { passive: true }); }
    mark();
  });
})();
