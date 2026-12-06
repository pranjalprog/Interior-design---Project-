/* ==========================================================================
   slider.js
   Before/after slider ("The process" vs "The project").
   An invisible <input type="range"> sits on top: it gives us mouse, touch
   and keyboard support for free. We copy its value into a CSS variable.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".ba").forEach(function (box) {
    var range = box.querySelector(".ba__range");
    if (!range) { return; }
    function set() { box.style.setProperty("--pos", range.value + "%"); }
    range.addEventListener("input", set);
    set();

    /* little intro hint: sweep once when the slider first appears */
    var played = false;
    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting && !played) {
        played = true; obs.disconnect();
        var v = 50, dir = 1, steps = 0;
        var t = setInterval(function () { v += dir * 1.2; steps++; range.value = v; set();
          if (v >= 66) { dir = -1; } if (v <= 34 && dir === -1) { dir = 1; } if (steps > 60 && v >= 50) { clearInterval(t); range.value = 50; set(); } }, 16);
      }
    }, { threshold: 0.6 }).observe(box);
  });
});
