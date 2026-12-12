/* ==========================================================================
   config.js
   One place for site-wide settings. Change values here, not in the HTML.
   ========================================================================== */
window.ETARA_CONFIG = {
  // Where every "House of Stones" button/link goes.
  // For now it points to a local "coming soon" page.
  // Later replace with the real site, e.g. "https://houseofstones.in"
  houseOfStonesUrl: "house-of-stones.html",

  // Set to true once houseOfStonesUrl is an external website (opens in a new tab)
  houseOfStonesExternal: false,

  // Seconds between slides for the hero / entry slideshows
  slideInterval: 5500,

  apiBaseUrl: "/api"
};

/* Point every element marked data-hos-link to the configured URL */
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-hos-link]").forEach(function (el) {
    el.setAttribute("href", ETARA_CONFIG.houseOfStonesUrl);
    if (ETARA_CONFIG.houseOfStonesExternal) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    }
  });
});
