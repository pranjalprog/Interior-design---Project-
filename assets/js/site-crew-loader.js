/* ==========================================================================
   site-crew-loader.js
   Shows the animated 3D "work on site" scene (assets/js/site-crew.js) over the
   side photo on the last step of the "Start a project" brief.
   - loads the 3D file only when needed (prefetch from step 5), only with WebGL
   - prefers-reduced-motion: one still frame, no animation
   - if anything fails the photo underneath simply stays (never an empty box)
   API used by project-modal.js:  EtaraCrew.prefetch(), EtaraCrew.show(mediaEl), EtaraCrew.hide()
   ========================================================================== */
(function () {
  var SRC = "assets/js/site-crew.js", loading = null, inst = null, box = null;
  function webgl() { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }
  var ok = webgl();
  function load() {
    if (!ok) { return Promise.reject(new Error("no webgl")); }
    if (window.EtaraSiteCrew) { return Promise.resolve(); }
    if (!loading) {
      loading = new Promise(function (res, rej) {
        var s = document.createElement("script"); s.src = SRC; s.async = true;
        s.onload = function () { window.EtaraSiteCrew ? res() : rej(new Error("crew missing")); };
        s.onerror = function () { loading = null; rej(new Error("crew load failed")); };
        document.head.appendChild(s);
      });
    }
    return loading;
  }
  function hide() {
    try { if (inst) { inst.destroy(); } } catch (e) { /* ignore */ }
    inst = null;
    if (box) { if (box.parentNode && box.parentNode.classList) { box.parentNode.classList.remove("has-crew"); } if (box.parentNode) { box.parentNode.removeChild(box); } }
    box = null;
  }
  function show(media) {
    if (!media || !ok || inst || box) { return; }
    box = document.createElement("div"); box.className = "crew";
    media.appendChild(box);
    var mine = box;
    load().then(function () {
      if (box !== mine) { return; }                       /* hidden again while loading */
      var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      inst = window.EtaraSiteCrew.mount(box, { still: still });
      requestAnimationFrame(function () { if (box === mine) { media.classList.add("has-crew"); } });
    }).catch(function () { if (box === mine) { hide(); } });
  }
  window.EtaraCrew = { prefetch: function () { load().catch(function () {}); }, show: show, hide: hide };
})();
