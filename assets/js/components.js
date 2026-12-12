/* ==========================================================================
   components.js
   Builds the shared header (navbar) and footer on every page so we do not
   copy-paste them into each HTML file.
   Each page only needs:  <div id="site-header"></div>  and  <div id="site-footer"></div>
   ========================================================================== */
(function () {
  var LOGO = '<img src="assets/icons/logo-mark.svg" alt="">';

  /* ---- Header ---- */
  function headerHTML() {
    return '' +
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<header class="site-header" id="siteHeader">' +
      '<span class="site-header__progress" aria-hidden="true"></span>' +
      '<nav class="navbar navbar-expand-lg" aria-label="Main navigation">' +
        '<a class="brand navbar-brand m-0" href="home.html">' + LOGO + '<span>Studio Etara</span></a>' +
        '<button class="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle menu">' +
          '<i class="bi bi-list"></i></button>' +
        '<div class="collapse navbar-collapse" id="mainNav">' +
          '<ul class="navbar-nav mx-auto align-items-lg-center">' +
            '<li class="nav-item dropdown">' +
              '<a class="nav-link" href="work.html" data-page="work.html project.html">Work</a>' +
              '<ul class="dropdown-menu">' +
                '<li><a class="dropdown-item" href="work.html">All projects</a></li>' +
                '<li><a class="dropdown-item" href="project.html?id=siddham">Siddham</a></li>' +
                '<li><a class="dropdown-item" href="about.html#process">Process vs product</a></li>' +
              '</ul></li>' +
            '<li class="nav-item"><a class="nav-link" href="process.html" data-page="process.html">Drawing to reality</a></li>' +
            '<li class="nav-item dropdown">' +
              '<a class="nav-link" href="services.html" data-page="services.html">Services</a>' +
              '<ul class="dropdown-menu">' +
                '<li><a class="dropdown-item" href="services.html#architecture">Architecture</a></li>' +
                '<li><a class="dropdown-item" href="services.html#interior-design">Interior design</a></li>' +
                '<li><a class="dropdown-item" href="services.html#space-planning">Space planning</a></li>' +
                '<li><a class="dropdown-item" href="services.html#execution">Execution</a></li>' +
              '</ul></li>' +
            '<li class="nav-item"><a class="nav-link" href="about.html" data-page="about.html">About</a></li>' +
          '</ul>' +
          '<a class="btn-etara btn-etara--cta" href="contact.html">Start a project</a>' +
        '</div>' +
      '</nav>' +
    '</header>';
  }

  /* ---- Footer (contact details come from data/site.json) ---- */
  function footerHTML(site) {
    /* WhatsApp: becomes a wa.me link as soon as a real number is in data/site.json */
    var waLink = function (v) {
      var digits = String(v || "").replace(/\D/g, "");
      return digits.length >= 10 ? '<a href="https://wa.me/' + digits + '" target="_blank" rel="noopener">' + EtaraData.esc(v) + '</a>' : '<span class="ph">[ to be added ]</span>';
    };
    var ph = function (v) { return v === "To be added" ? '<span class="ph">[ to be added ]</span>' : EtaraData.esc(v); };
    return '' +
    '<footer class="site-footer">' +
      '<div class="row g-5">' +
        '<div class="col-lg-5">' +
          '<a class="brand" href="home.html">' + LOGO + '<span>Studio Etara</span></a>' +
          '<p class="tag">' + EtaraData.esc(site.tagline) + '</p>' +
          '<p class="small-copy">' + EtaraData.esc(site.summary) + '</p>' +
          '<a class="btn-etara btn-etara--terracotta mt-3" href="contact.html">Start a project</a>' +
        '</div>' +
        '<div class="col-6 col-lg-3"><h6>Studio</h6><ul>' +
          '<li><a href="work.html">Work</a></li><li><a href="services.html">Services</a></li>' +
          '<li><a href="process.html">Drawing to reality</a></li><li><a href="about.html">About</a></li>' +
          '<li><a href="contact.html">Contact</a></li></ul></div>' +
        '<div class="col-6 col-lg-4 contact-line"><h6>Contact</h6><ul>' +
          '<li><i class="bi bi-telephone"></i>' + ph(site.phone) + '</li>' +
          '<li><i class="bi bi-envelope"></i>' + ph(site.email) + '</li>' +
          '<li><i class="bi bi-whatsapp"></i>' + waLink(site.whatsapp) + '</li>' +
          '<li><i class="bi bi-geo-alt"></i>' + ph(site.address) + ' · ' + EtaraData.esc(site.city) + '</li>' +
          '<li><i class="bi bi-instagram"></i><a href="' + EtaraData.esc(site.instagramUrl) + '" target="_blank" rel="noopener">' + EtaraData.esc(site.instagram) + '</a></li></ul></div>' +
      '</div>' +
      '<div class="bottom"><span>© ' + new Date().getFullYear() + ' Studio Etara</span>' +
        '<span>Also: <a href="#" data-hos-link>House of Stones — stone &amp; materials ↗</a></span></div>' +
    '</footer>';
  }

  /* Contact page: fill [data-site-field] placeholders + enable the WhatsApp button once data/site.json has real values */
  function fillSiteFields(site) {
    document.querySelectorAll("[data-site-field]").forEach(function (el) {
      var v = site[el.dataset.siteField];
      if (v && v !== "To be added") { el.classList.remove("ph"); el.textContent = v; }
    });
    var digits = String(site.whatsapp || "").replace(/\D/g, "");
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
      if (digits.length >= 10) {
        a.href = "https://wa.me/" + digits; a.target = "_blank"; a.rel = "noopener"; a.removeAttribute("aria-disabled");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var h = document.getElementById("site-header");
    if (h) { h.outerHTML = headerHTML(); }

    var f = document.getElementById("site-footer");
    if (f) {
      /* Fallback text is used if site.json cannot be loaded */
      var fallback = { name: "Studio Etara", tagline: "The art of subtle living.",
        summary: "Minimal. Modern. Timeless. Architecture & Interiors · Bhilwara, Rajasthan",
        phone: "To be added", email: "To be added", address: "To be added", city: "Bhilwara",
        instagram: "@studio.etara", whatsapp: "To be added",
        instagramUrl: "https://www.instagram.com/studio.etara?jplx=MWQ1dnVwa3UxbWxiOQ==" };
      EtaraData.get("site").catch(function () { return fallback; }).then(function (site) {
        fillSiteFields(site);
        f.outerHTML = footerHTML(site);
        /* footer contains a House of Stones link: re-apply config */
        document.dispatchEvent(new Event("etara:footer-ready"));
        document.querySelectorAll("[data-hos-link]").forEach(function (el) {
          el.setAttribute("href", ETARA_CONFIG.houseOfStonesUrl);
        });
      });
    }
  });
})();
