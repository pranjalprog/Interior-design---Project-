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
          '<button type="button" class="acc__more" aria-expanded="false">Details <i class="bi bi-plus-lg"></i></button>' +
        '</div>' +
        /* details panel: slides up INSIDE the card, so the layout never changes */
        '<div class="acc__panel" role="region" aria-label="' + EtaraData.esc(s.title) + ' details">' +
          '<button type="button" class="acc__x" aria-label="Close details"><i class="bi bi-x-lg"></i></button>' +
          '<div class="acc__pl">' +
            '<span class="acc__ghost" aria-hidden="true">' + s.no + '</span>' +
            '<h3 class="acc__ptitle">' + EtaraData.esc(s.title) + '</h3>' +
            '<p class="acc__about">' + EtaraData.esc(s.about || s.long) + '</p>' +
            '<a class="acc__cta" href="contact.html?service=' + s.id + '">Enquire about ' + EtaraData.esc(s.title.toLowerCase()) + ' <i class="bi bi-arrow-right"></i></a>' +
          '</div>' +
          '<ol class="acc__scope">' + (s.scope || s.points).map(function (p, i) {
            return '<li style="--i:' + i + '"><b>' + String(i + 1).padStart(2, "0") + '</b><span>' + EtaraData.esc(p) + '</span></li>';
          }).join("") + '</ol>' +
        '</div></article>';
    }).join("");

    /* 2. Activate one card at a time */
    var items = box.querySelectorAll(".acc__item");
    function activate(el) {
      items.forEach(function (i) {
        i.classList.toggle("is-active", i === el);
        if (i !== el) { setOpen(i, false); }
      });
    }
    /* details panel open / close */
    function setOpen(el, on) {
      el.classList.toggle("is-open", on);
      var b = el.querySelector(".acc__more"); if (b) { b.setAttribute("aria-expanded", on); }
    }
    items.forEach(function (item) {
      item.addEventListener("mouseenter", function () { if (window.matchMedia("(hover: hover)").matches) { activate(item); } });
      item.addEventListener("click", function (e) {
        if (e.target.closest("a")) { return; }                          /* Learn more / Enquire keep working */
        if (e.target.closest(".acc__x")) { setOpen(item, false); return; }
        activate(item);
        setOpen(item, !(item.classList.contains("is-open") && e.target.closest(".acc__more")));  /* click = show info */
      });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { setOpen(item, false); }
        if ((e.key === "Enter" || e.key === " ") && e.target === item) { e.preventDefault(); activate(item); setOpen(item, true); }
      });
      item.addEventListener("focus", function () { activate(item); });
    });
    activate(items[0]);   /* first card open by default */
  }).catch(function (err) { EtaraData.showError(box, err); });
});
