/* ==========================================================================
   testimonials.js
   Fills the Bootstrap carousel from data/testimonials.json.
   NOTE: the entries are DUMMY text until the client sends real ones.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector("[data-render='testimonials']");
  if (!box) { return; }

  EtaraData.get("testimonials").then(function (list) {
    var slides = list.map(function (t, i) {
      return '<div class="carousel-item' + (i === 0 ? " active" : "") + '"><blockquote>“' + EtaraData.esc(t.quote) + "”</blockquote>" +
        "<cite>" + EtaraData.esc(t.name) + " · " + EtaraData.esc(t.place) + "</cite></div>";
    }).join("");
    var dots = list.map(function (_, i) {
      return '<button type="button" data-bs-target="#testiCarousel" data-bs-slide-to="' + i + '"' + (i === 0 ? ' class="active"' : "") + ' aria-label="Testimonial ' + (i + 1) + '"></button>';
    }).join("");
    box.innerHTML = '<div id="testiCarousel" class="carousel slide testi" data-bs-ride="carousel" data-bs-interval="6500">' +
      '<div class="carousel-inner">' + slides + "</div>" +
      '<div class="carousel-indicators">' + dots + "</div></div>";
  }).catch(function (err) { EtaraData.showError(box, err); });
});
