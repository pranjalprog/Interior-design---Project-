/* ==========================================================================
   stepper.js
   "From drawing to reality" sticky-scroll section.
   The outer .dtr is very tall; as the user scrolls through it, we work out
   how far they are (0 to 1) and switch the active step + image.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var section = document.querySelector("[data-stepper]");
  if (!section) { return; }

  var steps = section.querySelectorAll(".dtr__step");
  var images = section.querySelectorAll(".dtr__img");
  var tag = section.querySelector(".dtr__tag");
  var caption = section.querySelector(".dtr__caption");
  var tags = ["[ Architectural drawing ] Prototype", "3D design render", "Final execution"];
  var captions = [
    "The drawing is a placeholder. It will be replaced with the studio's own plan.",
    "The render is a placeholder. It will be replaced with the studio's own visual.",
    "The final photograph is a placeholder. It will be replaced with the finished room."
  ];
  var current = -1;

  function setStep(i) {
    if (i === current) { return; }
    current = i;
    steps.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    images.forEach(function (im, n) { im.classList.toggle("is-active", n === i); });
    if (tag) { tag.textContent = tags[i]; }
    if (caption) { caption.textContent = captions[i]; }
  }

  function update() {
    var rect = section.getBoundingClientRect();
    var scrollable = section.offsetHeight - window.innerHeight;       /* distance we can scroll inside */
    var progress = Math.min(1, Math.max(0, -rect.top / scrollable));  /* 0 to 1 */
    setStep(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
  }

  /* Clicking a step jumps the scroll position to that part */
  steps.forEach(function (s, n) {
    s.addEventListener("click", function () {
      var top = section.getBoundingClientRect().top + window.scrollY;
      var scrollable = section.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + (scrollable * (n + 0.5)) / steps.length, behavior: "smooth" });
    });
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
});
