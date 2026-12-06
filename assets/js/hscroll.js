/* ==========================================================================
   hscroll.js
   "Spaces we've designed": pinned horizontal showcase.
   While the visitor scrolls over the section, the heading stays on the extreme
   left and the project cards glide RIGHT -> LEFT (like the reference video).
   Desktop only (>= 992px). On tablet / phone the cards are a normal swipe row.

   HTML:  <section class="hgal" data-hscroll>
            <div class="hgal__sticky">
              <div class="hgal__head">...</div>
              <div class="hgal__view"><div class="hgal__track" data-render="projects-track"></div></div>
            </div>
          </section>
   ========================================================================== */
(function () {
  var section, view, track, hint, travel = 0, current = 0, target = 0, raf = null;
  var desktop = window.matchMedia("(min-width: 992px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function measure() {
    if (!section) { return; }
    if (!desktop.matches) {                       /* mobile: native swipe, nothing pinned */
      section.style.height = ""; track.style.transform = ""; return;
    }
    travel = Math.max(0, track.scrollWidth - view.clientWidth);
    /* tall outer box = scroll distance. 1px of scrolling moves the cards ~1px */
    section.style.height = (window.innerHeight + travel) + "px";
    read();
  }

  /* 0..1 : how far through the pinned section we are */
  function read() {
    var rect = section.getBoundingClientRect();
    var total = section.offsetHeight - window.innerHeight;
    var p = total > 0 ? -rect.top / total : 0;
    target = Math.min(1, Math.max(0, p)) * travel;
    if (hint) { section.style.setProperty("--gp", Math.min(1, Math.max(0, p)).toFixed(3)); }
    if (!raf) { raf = requestAnimationFrame(tick); }
  }

  /* ease towards the target so the motion feels smooth, not jumpy */
  function tick() {
    raf = null;
    current += (target - current) * (reduce.matches ? 1 : 0.12);
    if (Math.abs(target - current) < 0.4) { current = target; }
    track.style.transform = "translate3d(" + (-current).toFixed(2) + "px,0,0)";
    if (current !== target) { raf = requestAnimationFrame(tick); }
  }

  function init() {
    section = document.querySelector("[data-hscroll]");
    if (!section) { return; }
    view = section.querySelector(".hgal__view");
    track = section.querySelector(".hgal__track");
    hint = section.querySelector(".hgal__hint");
    measure();
    window.addEventListener("scroll", function () { if (desktop.matches) { read(); } }, { passive: true });
    window.addEventListener("resize", measure);
    /* images change the track width as they load */
    track.querySelectorAll("img").forEach(function (im) { if (!im.complete) { im.addEventListener("load", measure, { once: true }); } });
    window.addEventListener("load", measure);
    if (desktop.addEventListener) { desktop.addEventListener("change", measure); }
  }

  /* cards are rendered by gallery.js once data/projects.json has loaded */
  document.addEventListener("etara:projects-ready", init);
})();
