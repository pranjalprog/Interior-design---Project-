/* ==========================================================================
   accordion.js
   Builds the 4-card services accordion from data/services.json.
   The hovered / focused / clicked card expands and shows its description.
   HTML: <div class="acc" data-render="services-accordion"></div>
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector('[data-render="services-accordion"]');
  if (!box) { return; }

  EtaraData.get("services").then(function (services) {
    /* 1. Build the cards */
    box.innerHTML = services.map(function (s) {
      return '<article class="acc__item" tabindex="0" data-id="' + s.id + '">' +
        '<img src="' + s.image + '" alt="' + EtaraData.esc(s.title) + '" loading="lazy">' +
        '<div class="acc__body">' +
          '<span class="acc__no">' + s.no + '</span>' +
          '<h3 class="acc__title">' + EtaraData.esc(s.title) + '</h3>' +
          '<p class="acc__desc">' + EtaraData.esc(s.short) +
          ' <a class="link-quiet text-white" href="services.html#' + s.id + '">Learn more</a></p>' +
        '</div></article>';
    }).join("");

    /* 2. Activate one card at a time */
    var items = box.querySelectorAll(".acc__item");
    function activate(el) {
      items.forEach(function (i) { i.classList.toggle("is-active", i === el); });
    }
    items.forEach(function (item) {
      item.addEventListener("mouseenter", function () { if (window.matchMedia("(hover: hover)").matches) { activate(item); } });
      item.addEventListener("click", function () { activate(item); });
      item.addEventListener("focus", function () { activate(item); });
    });
    activate(items[0]);   /* first card open by default */
  }).catch(function (err) { EtaraData.showError(box, err); });
});
