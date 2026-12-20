/* ==========================================================================
   room3d-loader.js
   Loads the 3D room (assets/js/room3d.js, ~560 KB) only when the visitor scrolls near
   it, and only if the browser supports WebGL. If anything fails the section hides itself,
   so nobody ever sees an empty box.
   ========================================================================== */
(function () {
  var sec = document.querySelector("[data-room3d]");
  if (!sec) { return; }
  function webgl() { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }
  if (!webgl()) { sec.hidden = true; return; }
  var started = false;
  function load() {
    if (started) { return; } started = true;
    var s = document.createElement("script"); s.src = "assets/js/room3d.js";
    s.onload = function () {
      try {
        var steps = [].slice.call(sec.querySelectorAll(".r3d__steps li"));
        window.EtaraRoom3D.mount({ section: sec, canvas: sec.querySelector("canvas"), stage: sec.querySelector(".r3d__stage"),
          onStep: function (i) { steps.forEach(function (li, n) { li.classList.toggle("is-active", n === i); }); } });
        sec.classList.add("is-ready");
      } catch (e) { if (window.console) { console.warn("room3d", e); } sec.hidden = true; }
    };
    s.onerror = function () { sec.hidden = true; };
    document.head.appendChild(s);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "900px 0px" });
    io.observe(sec);
  } else { load(); }
})();
