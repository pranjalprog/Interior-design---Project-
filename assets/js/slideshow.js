/* ==========================================================================
   slideshow.js
   Generic crossfading slideshow used by the home hero, the entry split
   screen and the site-photo reel.
   HTML:  <div data-slideshow data-interval="5000" data-effect="slide-x|slide-y"> <img data-slide> or <video data-slide> ... </div>
   Optional dots: <div data-slide-dots></div> anywhere inside the container.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-slideshow]").forEach(function (box) {
    var slides = box.querySelectorAll("[data-slide]");
    if (slides.length < 2) { if (slides[0]) { slides[0].classList.add("is-active"); } return; }

    var interval = parseInt(box.dataset.interval, 10) || ETARA_CONFIG.slideInterval;
    var index = 0, timer = null;
    var dotsBox = box.querySelector("[data-slide-dots]");
    var dots = [];

    /* build dots if requested */
    if (dotsBox) {
      slides.forEach(function (_, i) {
        var b = document.createElement("button");
        b.type = "button"; b.setAttribute("aria-label", "Go to slide " + (i + 1));
        b.addEventListener("click", function () { show(i); restart(); });
        dotsBox.appendChild(b); dots.push(b);
      });
    }

    function show(i) {
      slides.forEach(function (s) { s.classList.remove("is-prev"); });
      slides[index].classList.remove("is-active");
      if (i !== index) { slides[index].classList.add("is-prev"); }   /* outgoing slide: CSS slides it away */
      if (dots[index]) { dots[index].classList.remove("is-active"); }
      index = (i + slides.length) % slides.length;
      slides[index].classList.add("is-active");
      if (dots[index]) { dots[index].classList.add("is-active"); }
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { show(index + 1); }, interval); }

    show(0); restart();

    /* pause when the tab is hidden to save battery */
    document.addEventListener("visibilitychange", function () { if (document.hidden) { clearInterval(timer); } else { restart(); } });
  });
});
