(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saver = navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || ""));
  var seen = new WeakSet();
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      v._inView = e.isIntersecting;
      if (e.isIntersecting && v.preload !== "auto") { v.preload = "auto"; }
      sync(v);
    });
  }, { rootMargin: "120px 0px", threshold: 0.01 }) : null;

  function slideOf(v) { return v.closest("[data-slide]"); }
  function active(v) {
    var s = slideOf(v);
    return !s || s.classList.contains("is-active") || v.classList.contains("is-active");
  }
  function sync(v) {
    var run = v._inView !== false && active(v) && !document.hidden && !reduce && !saver;
    if (run) {
      if (!v._running) {
        v._running = true;
        if (v._wasIdle) { try { v.currentTime = 0; } catch (e) {} }
        var p = v.play();
        if (p && p.catch) { p.catch(function () {}); }
      }
    } else if (v._running !== false) {
      v._running = false;
      v._wasIdle = true;
      v.pause();
    }
  }
  function register(v) {
    if (seen.has(v)) { return; }
    seen.add(v);
    v.muted = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.tabIndex = -1;
    if (v.preload === "auto") { v.preload = "metadata"; }
    v._inView = io ? false : true;
    var mo = new MutationObserver(function () { sync(v); });
    var s = slideOf(v);
    mo.observe(v, { attributes: true, attributeFilter: ["class"] });
    if (s && s !== v) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); }
    if (io) { io.observe(v); }
    sync(v);
  }
  function scan(root) {
    if (root.tagName === "VIDEO") { register(root); return; }
    if (root.querySelectorAll) { root.querySelectorAll("video").forEach(register); }
  }



  document.addEventListener("DOMContentLoaded", function () {
    scan(document);
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { scan(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  });
  document.addEventListener("visibilitychange", function () {
    document.querySelectorAll("video").forEach(function (v) { if (seen.has(v)) { sync(v); } });
  });
}());
