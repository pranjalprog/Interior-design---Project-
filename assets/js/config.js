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

  apiBaseUrl: "/api",

  // ---- BACKEND (optional, recommended) ----
  // Put the address of your deployed backend here, e.g. "https://etara-backend.onrender.com" (no trailing slash).
  // If the SAME server hosts the website and the backend (python backend/app.py), write "same-origin".
  // When set, every enquiry is sent to the backend, which saves it, emails + WhatsApps the studio,
  // emails a confirmation to the client, and shows it in the admin panel (/admin).
  // When empty, the site falls back to the EmailJS settings below (client confirmation email only).
  backendUrl: "",

  // ---- Fallback: confirmation email to the VISITOR (EmailJS, no backend) ----
  // When someone fills the form, EmailJS mails the details to the email address THEY typed.
  // Setup (free account at https://www.emailjs.com):
  //  1) Email Services -> Add service (Gmail etc.)  -> copy the Service ID
  //  2) Email Templates -> Create template. In the template set:
  //       To Email : {{to_email}}
  //       Subject  : Your enquiry with {{studio_name}} has been received
  //       Body     : Hi {{to_name}}, ... {{summary}} ... (see README-EMAIL.txt for a ready template)
  //     -> copy the Template ID
  //  3) Account -> General -> copy the Public Key
  // Paste the three values below.
  emailjs: {
    publicKey: "Xp0F_U7OAqmCHvfJN",
    serviceId: "service_89187xp",
    templateId: "template_05jeshd"
  },
  studioName: "Studio Etara",

  // Studio alerts (EmailJS path only): a copy of every enquiry is also sent to EACH address here (comma separated), same template.
  // The client's name / phone / email are at the top, and "Reply" answers the client directly.
  // Leave empty to stop the studio copy. (With the backend, set the studio email in /admin > Settings instead.)
  studioEmail: "etarastudio@gmail.com, pranjaljain19022005@gmail.com"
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
