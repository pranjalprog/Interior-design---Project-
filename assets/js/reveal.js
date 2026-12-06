/* ==========================================================================
   reveal.js
   Fades elements in when they scroll into view.
   Usage in HTML: add class="reveal" (optional data-delay="1|2|3")
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {      /* very old browsers: just show */
    items.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach(function (el) { io.observe(el); });

  /* Content created later by JS (cards etc.) can call this to be revealed too */
  window.etaraObserveReveal = function (root) {
    (root || document).querySelectorAll(".reveal:not(.is-in)").forEach(function (el) { io.observe(el); });
  };
});
