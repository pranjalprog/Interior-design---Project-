/* ==========================================================================
   testimonials.js
   Shows testimonials from data/testimonials.json as: previous (left) +
   current (centre) + next (right). Click a side quote, or wait - it auto-plays.
   On mobile only the centre quote is shown.
   Names are placeholders until the client sends real ones.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector("[data-render='testimonials']");
  if (!box) { return; }

  EtaraData.get("testimonials").then(function (list) {
    if (!list.length) { return; }
    var n = list.length, cur = n > 1 ? 1 : 0, timer = null;
    var esc = EtaraData.esc;

    box.innerHTML = '<div class="testi3" aria-roledescription="carousel"><div class="testi3__row">' +
      '<button type="button" class="testi3__item testi3__item--side" data-dir="-1" aria-label="Previous testimonial"></button>' +
      '<div class="testi3__item testi3__item--main" aria-live="polite"></div>' +
      '<button type="button" class="testi3__item testi3__item--side" data-dir="1" aria-label="Next testimonial"></button>' +
      '</div><div class="testi3__dots"></div></div>';

    var left = box.querySelector('[data-dir="-1"]'), right = box.querySelector('[data-dir="1"]');
    var main = box.querySelector(".testi3__item--main"), dots = box.querySelector(".testi3__dots");

    var FALLBACK = "assets/images/proj-5.jpg";
    function side(t) {
      return '<span class="testi3__img"><img src="' + esc(t.image || FALLBACK) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK + '\'">' +
        '<span class="testi3__cap"><em>“' + esc(t.quote) + '”</em><small>' + esc(t.name) + ' · ' + esc(t.place) + '</small></span></span>';
    }
    function card(t) { return "<blockquote>“" + esc(t.quote) + "”</blockquote><cite>" + esc(t.name) + " · " + esc(t.place) + "</cite>"; }
    function at(i) { return list[((i % n) + n) % n]; }

    dots.innerHTML = list.map(function (_, i) { return '<button type="button" data-i="' + i + '" aria-label="Testimonial ' + (i + 1) + '"></button>'; }).join("");

    function render(animate) {
      function paint() {
        left.innerHTML = n > 1 ? side(at(cur - 1)) : "";
        right.innerHTML = n > 1 ? side(at(cur + 1)) : "";
        main.innerHTML = card(at(cur));
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle("is-active", i === cur); });
        main.classList.remove("is-changing");
      }
      if (animate) { main.classList.add("is-changing"); setTimeout(paint, 250); } else { paint(); }
    }
    function go(i) { cur = ((i % n) + n) % n; render(true); restart(); }
    function restart() { clearInterval(timer); if (n > 1) { timer = setInterval(function () { go(cur + 1); }, 6500); } }

    left.addEventListener("click", function () { go(cur - 1); });
    right.addEventListener("click", function () { go(cur + 1); });
    dots.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { go(+b.dataset.i); } });
    box.addEventListener("mouseenter", function () { clearInterval(timer); });
    box.addEventListener("mouseleave", restart);

    render(false); restart();
  }).catch(function (err) { EtaraData.showError(box, err); });
});
