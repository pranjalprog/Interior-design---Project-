/* ==========================================================================
   tabs.js
   Simple tabs for the project steps (Brief, Concept, Design, ...).
   HTML: <div data-tabs> <button data-tab="a"> ... <div class="step-panel" data-panel="a"> </div>
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var buttons = box.querySelectorAll("[data-tab]");
    var panels = box.querySelectorAll("[data-panel]");
    function open(id) {
      buttons.forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === id); b.setAttribute("aria-selected", b.dataset.tab === id); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.dataset.panel === id); });
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { open(b.dataset.tab); }); });
    if (buttons[0]) { open(buttons[0].dataset.tab); }
  });
});
