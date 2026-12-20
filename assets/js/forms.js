/* ==========================================================================
   forms.js
   "Start a project" form: front-end validation + success message.
   Sending is done by EtaraAPI.submitInquiry() in api.js (our backend, or EmailJS as a fallback).
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("inquiryForm");
  if (!form) { return; }

  var success = document.getElementById("formSuccess");
  var submitBtn = form.querySelector("[type='submit']");

  /* Pre-select options coming from other pages, e.g. contact.html?service=execution&addon=materials */
  var params = new URLSearchParams(location.search);
  var map = { architecture: "Architecture", "interior-design": "Interior design", "space-planning": "Space planning", execution: "Execution" };
  if (params.get("service") && map[params.get("service")]) { form.elements.projectType.value = map[params.get("service")]; }
  if (params.get("addon") === "materials") { form.elements.materials.checked = true; }

  /* Field rules. Each returns an error message, or "" when the value is fine. */
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."; },
    phone: function (v) { return /^[+]?[0-9\s-]{10,15}$/.test(v.trim()) ? "" : "Enter a valid phone number (10 to 15 digits)."; },
    city: function (v) { return v.trim().length >= 2 ? "" : "Please tell us the project city."; },
    projectType: function (v) { return v ? "" : "Please choose a project type."; },
    message: function (v) { return v.trim().length >= 15 ? "" : "Tell us a little more (at least 15 characters)."; }
  };

  function check(field) {
    var rule = rules[field.name];
    if (!rule) { return true; }
    var msg = rule(field.value);
    field.classList.toggle("is-invalid", !!msg);
    field.classList.toggle("is-valid", !msg);
    var out = field.parentElement.querySelector(".invalid-feedback");
    if (out) { out.textContent = msg; }
    return !msg;
  }

  /* validate as the user leaves each field, and re-check while fixing */
  form.querySelectorAll("input, select, textarea").forEach(function (f) {
    f.addEventListener("blur", function () { check(f); });
    f.addEventListener("input", function () { if (f.classList.contains("is-invalid")) { check(f); } });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll("input, select, textarea").forEach(function (f) { if (!check(f)) { ok = false; } });
    if (!ok) { form.querySelector(".is-invalid").focus(); return; }

    /* Build the payload exactly as a future API would receive it */
    var payload = {
      title: (form.elements.title ? form.elements.title.value : ""), name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), phone: form.elements.phone.value.trim(),
      city: form.elements.city.value.trim(), projectType: form.elements.projectType.value,
      includeMaterials: form.elements.materials.checked, message: form.elements.message.value.trim()
    };
    var eb = document.getElementById("formError"); if (eb) { eb.hidden = true; }
    submitBtn.disabled = true; submitBtn.firstChild.textContent = "Sending… ";
    EtaraAPI.submitInquiry(payload).then(function (res) {
      form.style.display = "none";
      if (res && res.ref) { var sp = success.querySelector("p, .lead-copy") || success; sp.textContent = sp.textContent.replace(/\s*Your reference number is .*$/, "") + " Your reference number is " + res.ref + "."; }
      success.classList.add("is-shown");
      if (window.EtaraThanks) { window.EtaraThanks.play(form.elements.name.value, res && res.ref, form.elements.title ? form.elements.title.value : ""); }
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }).catch(function (err) {
      var box = document.getElementById("formError");
      if (box) { box.textContent = err.message; box.hidden = false; }
      submitBtn.disabled = false; submitBtn.firstChild.textContent = "Try again ";
    });
  });
});
