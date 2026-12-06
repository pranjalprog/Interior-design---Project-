/* ==========================================================================
   services-page.js
   Renders the detailed service rows (image + text) on services.html
   from data/services.json. Each row has an id so the header dropdown can
   link straight to it (services.html#architecture).
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.querySelector("[data-render='services-rows']");
  if (!box) { return; }
  EtaraData.get("services").then(function (list) {
    box.innerHTML = list.map(function (s) {
      return '<article class="svc-row" id="' + s.id + '">' +
        '<div class="svc-row__media frame reveal"><img class="ph-img" src="' + s.image + '" alt="' + EtaraData.esc(s.title) + '" loading="lazy"></div>' +
        '<div class="reveal" data-delay="1"><span class="svc-row__no">' + s.no + '</span>' +
        '<h2 class="display display--md mt-2">' + EtaraData.esc(s.title) + '</h2>' +
        '<p class="lead-copy mt-3">' + EtaraData.esc(s.long) + '</p><ul>' +
        s.points.map(function (p) { return '<li><i class="bi bi-dash-lg"></i>' + EtaraData.esc(p) + "</li>"; }).join("") +
        '</ul><a class="btn-etara btn-etara--outline mt-4" href="contact.html?service=' + s.id + '">Enquire <i class="bi bi-arrow-right"></i></a></div></article>';
    }).join("");
    if (window.etaraObserveReveal) { etaraObserveReveal(); }
  }).catch(function (err) { EtaraData.showError(box, err); });
});
