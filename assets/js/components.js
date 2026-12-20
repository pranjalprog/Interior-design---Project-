/* ==========================================================================
   components.js
   Builds the shared header (navbar) and footer on every page so we do not
   copy-paste them into each HTML file.
   Each page only needs:  <div id="site-header"></div>  and  <div id="site-footer"></div>
   ========================================================================== */
(function () {
  /* Animated logo: on hover the inner arch swings open like a door and the studio card slides out */
  /* New Studio Etara mark (arch + S/E monogram), same shape as assets/icons/logo-mark.svg.
     lg-outer = arch with the S, lg-door = the E (swings on hover), lg-glow = warm light inside the arch. */
  var LOGO = '<svg class="brand__mark" viewBox="20 20 600 740" fill="none" stroke="currentColor" stroke-width="28" aria-hidden="true">' +
    '<path class="lg-glow" d="M52 724V317A269 269 0 0 1 590 317V724z" fill="currentColor" stroke="none"/>' +
    '<path class="lg-outer" d="M590 742V317A269 269 0 0 0 52 317V724H128C170 724 196 694 196 648C196 590 138 566 138 512C138 460 160 420 208 420H455"/>' +
    '<path class="lg-door" d="M590 245H285V420M285 464V724H455"/></svg>';

  /* ---- Header ---- */
  function headerHTML() {
    return '' +
    '<a class="skip-link" href="#main">Skip to content</a>' +
    '<header class="site-header" id="siteHeader">' +
      '<span class="site-header__progress" aria-hidden="true"></span>' +
      '<nav class="navbar navbar-expand-lg" aria-label="Main navigation">' +
        '<div class="brand-wrap">' +
          '<a class="brand navbar-brand m-0" href="home.html" aria-label="Studio Etara home">' + LOGO + '<span class="brand__name">Studio Etara</span></a>' +
          '<div class="brand-flyout" role="group" aria-label="Studio Etara quick links">' +
            '<p class="brand-flyout__tag">The art of subtle living.</p>' +
            '<p class="brand-flyout__sub">Architecture &amp; Interiors · Bhilwara, Rajasthan</p>' +
            '<div class="brand-flyout__links"><a href="work.html">Work</a><a href="services.html">Services</a><a href="about.html">About</a><a href="contact.html">Contact</a></div>' +
          '</div>' +
        '</div>' +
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
          '<button type="button" class="theme-toggle" role="switch" aria-checked="false" aria-label="Dark mode">' +
            '<span class="theme-toggle__track"><i class="bi bi-sun-fill"></i><i class="bi bi-moon-stars-fill"></i><span class="theme-toggle__knob"></span></span></button>' +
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
    var isSet = function (v) { return v && v !== "To be added"; };
    var digitsOf = function (v) { return String(v || "").replace(/\D/g, ""); };
    /* one contact row: icon + value become ONE link (hover animates, click opens) once real data exists */
    var row = function (icon, value, href, tip, external) {
      var inner = '<i class="bi bi-' + icon + '"></i><span class="ci__val">' + value + '</span>';
      if (!href) { return '<li><span class="ci is-off" data-tip="Coming soon">' + inner + '</span></li>'; }
      return '<li><a class="ci" data-tip="' + tip + '" href="' + href + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a></li>';
    };
    var phVal = '<span class="ph">[ to be added ]</span>';
    var phoneRow = row("telephone", isSet(site.phone) ? EtaraData.esc(site.phone) : phVal, isSet(site.phone) && digitsOf(site.phone).length >= 8 ? "tel:" + String(site.phone).replace(/[^\d+]/g, "") : "", "Call us ↗");
    var mailRow = row("envelope", isSet(site.email) ? EtaraData.esc(site.email) : phVal, isSet(site.email) ? "mailto:" + EtaraData.esc(site.email) : "", "Send an email ↗");
    var waRow = row("whatsapp", digitsOf(site.whatsapp).length >= 10 ? EtaraData.esc(site.whatsapp) : phVal, digitsOf(site.whatsapp).length >= 10 ? "https://wa.me/" + digitsOf(site.whatsapp) : "", "Chat on WhatsApp ↗", true);
    /* location opens Google Maps (uses the address if set, otherwise Studio Etara + city) */
    /* address already names the city (e.g. "Bhilwara, Rajasthan")? then do not repeat the city */
    var hasCity = isSet(site.address) && String(site.address).toLowerCase().indexOf(String(site.city || "").toLowerCase()) !== -1;
    var q = encodeURIComponent((isSet(site.address) ? site.address + (hasCity ? "" : " " + site.city) : "Studio Etara " + site.city));
    var mapRow = row("geo-alt", (isSet(site.address) ? EtaraData.esc(site.address) : phVal) + (hasCity ? "" : ' · ' + EtaraData.esc(site.city)), "https://www.google.com/maps/search/?api=1&query=" + q, "Open in Google Maps ↗", true);
    var be = String((window.ETARA_CONFIG || {}).backendUrl || "").trim();
    if (be === "same-origin" || be === "/") { be = ""; var hasBe = true; } else { be = be.replace(/\/+$/, ""); hasBe = !!be; }
    var adminLink = hasBe ? ' · <a href="' + EtaraData.esc(be) + '/admin" rel="noopener">Studio login</a>' : "";
    var igRow = row("instagram", EtaraData.esc(site.instagram), EtaraData.esc(site.instagramUrl), "Open Instagram ↗", true);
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
          phoneRow + mailRow + waRow + mapRow + igRow + '</ul></div>' +
      '</div>' +
      '<div class="bottom"><span>© ' + new Date().getFullYear() + ' Studio Etara' + adminLink + '</span>' +
        '<span>Also: <a href="#" data-hos-link>House of Stones — stone &amp; materials ↗</a></span></div>' +
    '</footer>';
  }

  /* Contact page: fill [data-site-field] placeholders + enable the WhatsApp button once data/site.json has real values */
  function fillSiteFields(site) {
    document.querySelectorAll("[data-site-field]").forEach(function (el) {
      var v = site[el.dataset.siteField];
      if (v && v !== "To be added") {
        el.classList.remove("ph"); el.textContent = v;
        /* make phone / email / WhatsApp tappable */
        var f = el.dataset.siteField, d = String(v).replace(/\D/g, ""), href = "";
        if (f === "phone" && d.length >= 8) { href = "tel:+" + d; }
        else if (f === "email" && /@/.test(v)) { href = "mailto:" + v; }
        else if (f === "whatsapp" && d.length >= 10) { href = "https://wa.me/" + d; }
        if (href && el.tagName !== "A" && !el.querySelector("a")) {
          var a = document.createElement("a"); a.className = "link-quiet"; a.href = href; a.textContent = v;
          if (f === "whatsapp") { a.target = "_blank"; a.rel = "noopener"; }
          el.textContent = ""; el.appendChild(a);
        }
      }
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
        phone: "+91 70230 11751", email: "etarastudio@gmail.com", address: "Bhilwara, Rajasthan", city: "Bhilwara",
        instagram: "@studio.etara", whatsapp: "+91 70230 11751",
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
