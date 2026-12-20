/* ==========================================================================
   theme.js  -  Light / Dark mode
   Loaded in <head> (not deferred) so the right theme is set BEFORE the page
   paints (no white flash). Remembers the visitor's choice; until they choose,
   it follows their device setting.  The button is injected by components.js.
   ========================================================================== */
(function () {
  var KEY = "etara-theme", root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: dark)");
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function current() { return saved() || (mq.matches ? "dark" : "light"); }
  function apply(t) {
    root.setAttribute("data-theme", t); root.setAttribute("data-bs-theme", t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) { m.setAttribute("content", t === "dark" ? "#161312" : "#8a4a3a"); }
    document.querySelectorAll(".theme-toggle").forEach(function (b) { b.setAttribute("aria-checked", t === "dark"); b.title = t === "dark" ? "Switch to light mode" : "Switch to dark mode"; });
  }
  function set(t, remember) {
    root.classList.add("theme-anim"); apply(t);
    if (remember) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    clearTimeout(set._t); set._t = setTimeout(function () { root.classList.remove("theme-anim"); }, 600);
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) { root.classList.add("fx"); }   /* enables the scroll/3D effects layer (fx.css + fx.js) */
  apply(current());
  var onChange = function () { if (!saved()) { apply(current()); } };
  if (mq.addEventListener) { mq.addEventListener("change", onChange); } else if (mq.addListener) { mq.addListener(onChange); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".theme-toggle"); if (!b) { return; }
    set(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });
  document.addEventListener("DOMContentLoaded", function () { apply(current()); });
  window.EtaraTheme = { get: function () { return root.getAttribute("data-theme"); }, set: function (t) { set(t, true); } };
})();
