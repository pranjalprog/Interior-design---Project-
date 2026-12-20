/* ==========================================================================
   project-modal.js  -  "Start a project" brief: 6 steps + review
   1 The space  2 What you need  3 Details  4 Budget & timing  5 Your taste  6 You  7 Review
   On send, EtaraAPI.submitInquiry() emails the visitor a confirmation (EmailJS).
   ========================================================================== */
(function () {
  var SPACES = {
    Residential: ["Apartment / flat", "Villa / bungalow", "Independent floor", "Farmhouse"],
    Commercial: ["Office", "Retail / showroom", "Restaurant / café", "Clinic / studio", "Something else"]
  };
  var NEEDS = ["Architecture", "Interior design", "Space planning", "Execution on site", "Materials & furnishings", "Not sure yet"];
  var ROOMS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5+ BHK", "Not applicable"];
  var STAGES = ["Just an idea", "Plans ready", "Under construction", "Ready to move in", "Renovating existing"];
  var BUDGETS = ["Under ₹10 lakh", "₹10-25 lakh", "₹25-50 lakh", "₹50 lakh-1 crore", "Above ₹1 crore", "Not sure yet"];
  var STARTS = ["As soon as possible", "Within 3 months", "3-6 months", "Just exploring"];
  var STYLES = [
    { name: "Minimal", text: "Clean lines, nothing unnecessary.", img: "assets/images/p-sub-minimal.jpg" },
    { name: "Modern", text: "Custom detailing and curated textures.", img: "assets/images/p-sub-modern.jpg" },
    { name: "Timeless", text: "Soft tones and ambient light that stay.", img: "assets/images/p-sub-timeless.jpg" }
  ];
  var TITLES = ["Mr.", "Ms."];
  var WAYS = ["Call", "WhatsApp", "Email"];
  var TIMES = ["Morning", "Afternoon", "Evening", "Anytime"];

  var SIDE = [["01", "The space"], ["02", "What you need"], ["03", "Details"], ["04", "Budget & timing"], ["05", "Your taste"], ["06", "You"], ["07", "Review"]];
  /* side photo for each step: from the first look at the site to the work on site (last step) */
  var ASIDE = [
    ["assets/images/brief/step-1.jpg", "Siddham, Bhilwara: the house from the street", "01 · Your space, as it is today"],
    ["assets/images/brief/step-2.jpg", "Floor plan sheet", "02 · Plans for what you need"],
    ["assets/images/brief/step-3.jpg", "Measuring tape on site", "03 · Every room measured"],
    ["assets/images/brief/step-4.jpg", "3D view of a drawing room on a tablet", "04 · See it before it is built"],
    ["assets/images/brief/step-5.jpg", "Finished lounge at Siddham", "05 · Finishes that feel like you"],
    ["assets/images/brief/step-6.jpg", "Dining chair detail at Siddham", "06 · One studio, one point of contact"],
    ["assets/images/brief/step-7.jpg", "Work in progress on site", "07 · On site: the work begins"]
  ];
  function setAside(n) {
    try {
      var a = ASIDE[Math.max(1, Math.min(n, ASIDE.length)) - 1], img = modal.querySelector(".pm__aside-img"), cap = modal.querySelector(".pm__aside-cap");
      /* last step: animated 3D "work on site" scene over the photo (site-crew-loader.js); photo stays as fallback */
      if (window.EtaraCrew) {
        if (n >= 5) { window.EtaraCrew.prefetch(); }
        if (n >= ASIDE.length) { window.EtaraCrew.show(modal.querySelector(".pm__aside-media")); } else { window.EtaraCrew.hide(); }
      }
      if (!img || img.getAttribute("src") === a[0]) { return; }
      img.classList.add("is-swap");
      setTimeout(function () { img.src = a[0]; img.alt = a[1]; if (cap) { cap.textContent = a[2]; } img.classList.remove("is-swap"); }, 180);
    } catch (e) { /* keep the current photo */ }
  }

  var SERVICE_MAP = { architecture: "Architecture", "interior-design": "Interior design", "space-planning": "Space planning", execution: "Execution on site" };

  var TOTAL = 6, REVIEW = 7;
  var modal, panel, form, bar, backBtn, nextBtn, successBox, lastFocus, nextLabel;
  var current = 1;
  var data = {};

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* a group of chips. mode: "single" | "multi" */
  function chips(group, list, mode) {
    return '<div class="pm__chips" role="group" data-group="' + group + '" data-mode="' + mode + '">' +
      list.map(function (o) { return '<button type="button" class="pm__chip" aria-pressed="false" data-value="' + esc(o) + '">' + esc(o) + '</button>'; }).join("") +
      '</div>';
  }
  function field(label, inner, err, id) {
    return '<div class="pm__field"><span class="pm__label"' + (id ? ' id="' + id + '"' : '') + '>' + label + '</span>' + inner + (err ? '<p class="pm__err" data-err="' + err + '"></p>' : '') + '</div>';
  }
  function input(id, name, label, type, ph, auto, err) {
    return '<div class="pm__field"><label class="pm__label" for="' + id + '">' + label + '</label>' +
      '<input class="pm__input" id="' + id + '" name="' + name + '" type="' + type + '"' + (ph ? ' placeholder="' + ph + '"' : '') + (auto ? ' autocomplete="' + auto + '"' : '') + '>' +
      (err ? '<p class="pm__err" data-err="' + err + '"></p>' : '') + '</div>';
  }

  function buildHTML() {
    var spaceHTML = Object.keys(SPACES).map(function (k) {
      return '<div class="pm__field"><span class="pm__label">' + k + '</span>' + chips("space", SPACES[k], "single") + '</div>';
    }).join("");

    var styleHTML = '<div class="pm__styles" data-group="styles" data-mode="multi" data-max="2">' + STYLES.map(function (s) {
      return '<button type="button" class="pm__style" aria-pressed="false" data-value="' + s.name + '">' +
        '<span class="pm__style-img"><img src="' + s.img + '" alt="' + s.name + '" loading="lazy"></span>' +
        '<b>' + s.name + '</b><small>' + s.text + '</small></button>';
    }).join("") + '</div>';

    var side = SIDE.map(function (s, i) {
      return '<li data-side="' + (i + 1) + '"><span>' + s[0] + '</span><em>' + s[1] + '</em></li>';
    }).join("");

    return '' +
    '<div class="pm__panel" role="dialog" aria-modal="true" aria-label="Start a project" tabindex="-1">' +
      '<aside class="pm__aside">' +
        '<p class="pm__eyebrow">Start a project</p>' +
        '<h2 class="pm__big">Let’s design <em>your space.</em></h2>' +
        '<p class="pm__intro">Tell us about your space — it takes about two minutes.</p>' +
        '<ol class="pm__side">' + side + '</ol>' +
        '<figure class="pm__aside-fig"><div class="pm__aside-media"><img class="pm__aside-img" src="' + ASIDE[0][0] + '" alt="' + esc(ASIDE[0][1]) + '"></div><figcaption class="pm__aside-cap">' + ASIDE[0][2] + '</figcaption></figure>' +
      '</aside>' +
      '<div class="pm__main">' +
        '<button type="button" class="pm__close" data-pm-close aria-label="Close">Close <i class="bi bi-x-lg"></i></button>' +
        '<form class="pm__form" novalidate>' +
          '<div class="pm__bar"><i></i></div>' +
          '<p class="pm__eyebrow pm__step-count" aria-live="polite"></p>' +

          '<section class="pm__step" data-step="1">' +
            '<h2 class="pm__title">What are we designing?</h2><p class="pm__sub">Pick the one that fits best. You can tell us more later.</p>' +
            spaceHTML + '<p class="pm__err" data-err="space"></p>' +
          '</section>' +

          '<section class="pm__step" data-step="2" hidden>' +
            '<h2 class="pm__title">What do you need from us?</h2><p class="pm__sub">Choose everything that applies. One studio, one point of contact.</p>' +
            '<div class="pm__field">' + chips("needs", NEEDS, "multi") + '<p class="pm__err" data-err="needs"></p></div>' +
          '</section>' +

          '<section class="pm__step" data-step="3" hidden>' +
            '<h2 class="pm__title">Tell us about the space.</h2><p class="pm__sub">Rough numbers are fine.</p>' +
            '<div class="pm__row">' + input("pm-city", "city", "City / town", "text", "", "address-level2", "city") + input("pm-area", "area", "Area (sq ft)", "text", "", "", "") + '</div>' +
            field("Rooms", chips("rooms", ROOMS, "single")) +
            field("Where is the project now?", chips("stage", STAGES, "single")) +
          '</section>' +

          '<section class="pm__step" data-step="4" hidden>' +
            '<h2 class="pm__title">Budget and timing.</h2><p class="pm__sub">This helps us suggest what is realistic. Nothing here is a commitment.</p>' +
            field("Budget", chips("budget", BUDGETS, "single")) +
            field("When would you like to start?", chips("start", STARTS, "single")) +
          '</section>' +

          '<section class="pm__step" data-step="5" hidden>' +
            '<h2 class="pm__title">What feels like you?</h2><p class="pm__sub">Pick up to two. This step is optional.</p>' +
            styleHTML +
            '<div class="pm__field"><label class="pm__label" for="pm-notes">Anything else we should know?</label>' +
              '<textarea class="pm__input pm__input--area" id="pm-notes" name="notes" rows="3" placeholder="Who lives or works in the space, what you love, what must change…"></textarea></div>' +
            input("pm-ref", "reference", "Reference link (optional)", "url", "Pinterest / Google Drive / Instagram link", "", "reference") +
          '</section>' +

          '<section class="pm__step" data-step="6" hidden>' +
            '<h2 class="pm__title">Where do we reach you?</h2><p class="pm__sub">We reply within one working day.</p>' +
            '<div class="pm__row">' + input("pm-name", "name", "Your name", "text", "", "name", "name") + input("pm-phone", "phone", "Phone / WhatsApp", "tel", "", "tel", "phone") + '</div>' +
            input("pm-email", "email", "Email (your confirmation is sent here)", "email", "", "email", "email") +
            field("Address me as (optional)", chips("title", TITLES, "single")) +
            field("Best way to reach you", chips("via", WAYS, "single")) +
            field("Best time", chips("time", TIMES, "single")) +
            '<label class="pm__check"><input type="checkbox" name="consent"><span class="pm__box" aria-hidden="true"></span>I agree that Studio Etara may contact me about this project.</label>' +
            '<p class="pm__err" data-err="consent"></p>' +
            '<div class="pm__hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '</section>' +

          '<section class="pm__step" data-step="7" hidden>' +
            '<p class="pm__eyebrow pm__eyebrow--accent">Review</p>' +
            '<h2 class="pm__title">Does this look right?</h2><p class="pm__sub">Check your brief, then send it to the studio.</p>' +
            '<dl class="pm__review" id="pmReview"></dl>' +
            '<p class="pm__err pm__err--form" data-err="form" role="alert"></p>' +
          '</section>' +

          '<div class="pm__nav">' +
            '<button type="button" class="pm__back" hidden><i class="bi bi-arrow-left"></i> Back</button>' +
            '<button type="button" class="btn-etara btn-etara--terracotta pm__next"><span>Continue</span> <i class="bi bi-arrow-right"></i></button>' +
          '</div>' +
        '</form>' +
        '<div class="pm__success" hidden role="status">' +
          '<p class="pm__eyebrow">Start a project &middot; Done</p>' +
          '<h2 class="pm__title">Thank <em>you.</em></h2>' +
          '<p class="pm__lead">Your brief is with us. Our team will contact you shortly.</p>' +
          '<button type="button" class="btn-etara btn-etara--outline" data-pm-close>Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------- validation ---------- */
  function setError(name, msg) {
    var el = modal.querySelector('[data-err="' + name + '"]');
    if (el) { el.textContent = msg; }
    var inp = form.elements[name];
    if (inp && inp.classList) { inp.classList.toggle("is-invalid", !!msg); }
  }
  var RULES = {
    1: function () { if (!data.space) { setError("space", "Please choose what we are designing."); return false; } setError("space", ""); return true; },
    2: function () { if (!data.needs || !data.needs.length) { setError("needs", "Choose at least one."); return false; } setError("needs", ""); return true; },
    3: function () {
      if (form.elements.city.value.trim().length < 2) { setError("city", "Please tell us the project city."); return false; }
      setError("city", ""); return true;
    },
    4: function () { return true; },
    5: function () {
      var r = form.elements.reference.value.trim();
      if (r && !/^https?:\/\/\S+\.\S+/i.test(r)) { setError("reference", "Please paste a full link starting with http:// or https://"); return false; }
      setError("reference", ""); return true;
    },
    6: function () {
      var ok = true;
      var name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim(), email = form.elements.email.value.trim();
      if (name.length < 2) { setError("name", "Please enter your name."); ok = false; } else { setError("name", ""); }
      if (!/^[+]?[0-9\s-]{10,15}$/.test(phone)) { setError("phone", "Enter a valid phone number (10 to 15 digits)."); ok = false; } else { setError("phone", ""); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Please enter a valid email address."); ok = false; } else { setError("email", ""); }
      if (!form.elements.consent.checked) { setError("consent", "Please tick to let us contact you."); ok = false; } else { setError("consent", ""); }
      return ok;
    },
    7: function () { return true; }
  };

  /* ---------- review ---------- */
  function row(label, value, step) {
    return '<div class="pm__rv"><dt>' + label + '</dt><dd>' + (value ? esc(value) : "—") + '</dd><button type="button" class="pm__edit" data-goto="' + step + '">Edit</button></div>';
  }
  function collect() {
    return {
      space: data.space || "",
      needs: (data.needs || []).slice(),
      city: form.elements.city.value.trim(),
      area: form.elements.area.value.trim(),
      rooms: data.rooms || "",
      stage: data.stage || "",
      budget: data.budget || "",
      start: data.start || "",
      styles: (data.styles || []).slice(),
      notes: form.elements.notes.value.trim(),
      reference: form.elements.reference.value.trim(),
      title: data.title || "",
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      via: data.via || "",
      time: data.time || "",
      website: form.elements.website.value
    };
  }
  function renderReview() {
    var p = collect();
    var loc = [p.city, p.area ? p.area + " sq ft" : "", p.rooms].filter(Boolean).join(" · ");
    modal.querySelector("#pmReview").innerHTML =
      row("Space", p.space, 1) + row("Needs", p.needs.join(", "), 2) + row("Location", loc, 3) + row("Stage", p.stage, 3) +
      row("Budget", p.budget, 4) + row("Start", p.start, 4) + row("Style", p.styles.join(", "), 5) + row("Notes", p.notes, 5) +
      row("Reference", p.reference, 5) + row("Name", (p.title ? p.title + " " : "") + p.name, 6) + row("Phone", p.phone, 6) + row("Email", p.email, 6) +
      row("Contact", [p.via, p.time].filter(Boolean).join(" · "), 6);
  }

  /* ---------- navigation ---------- */
  function showStep(n, focus) {
    current = n;
    modal.querySelectorAll(".pm__step").forEach(function (s) { s.hidden = Number(s.dataset.step) !== n; });
    var count = modal.querySelector(".pm__step-count");
    count.textContent = n === REVIEW ? "" : "Step " + n + " of " + TOTAL;
    count.hidden = n === REVIEW;
    bar.style.width = Math.min(100, (n / REVIEW) * 100) + "%";
    modal.querySelectorAll("[data-side]").forEach(function (li) {
      var i = Number(li.dataset.side);
      li.classList.toggle("is-current", i === n);
      li.classList.toggle("is-done", i < n);
    });
    backBtn.hidden = n === 1;
    nextBtn.querySelector("span").textContent = n === 6 ? "Review" : (n === REVIEW ? "Send to Studio Etara" : "Continue");
    modal.querySelector(".pm__nav").classList.toggle("is-single", n === 1);
    if (n === REVIEW) { renderReview(); }
    setAside(n);
    panel.querySelector(".pm__main").scrollTop = 0;
    if (focus) {
      var first = modal.querySelector('.pm__step[data-step="' + n + '"] .pm__chip, .pm__step[data-step="' + n + '"] input:not([type=checkbox])');
      if (first) { first.focus({ preventScroll: true }); }
    }
  }
  function goNext() {
    if (!RULES[current]()) { return; }
    if (current === REVIEW) { submit(); return; }
    showStep(current + 1, true);
  }

  /* ---------- chips ---------- */
  function pick(btn) {
    var holder = btn.parentElement;
    var group = holder.dataset.group, mode = holder.dataset.mode;
    var on = btn.getAttribute("aria-pressed") === "true";
    var val = btn.dataset.value;
    if (mode === "single") {
      /* clear every chip of this group (the "space" group spans two rows) */
      modal.querySelectorAll('[data-group="' + group + '"] [aria-pressed]').forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      if (on) { delete data[group]; } else { btn.setAttribute("aria-pressed", "true"); data[group] = val; setError(group, ""); }
      return;
    }
    var list = data[group] || [];
    if (on) { list = list.filter(function (x) { return x !== val; }); btn.setAttribute("aria-pressed", "false"); }
    else {
      var max = Number(holder.dataset.max || 99);
      if (list.length >= max) { return; }
      /* "Not sure yet" excludes the other needs and vice-versa */
      if (group === "needs") {
        if (val === "Not sure yet") { list = []; holder.querySelectorAll("[aria-pressed]").forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); }
        else { list = list.filter(function (x) { return x !== "Not sure yet"; }); var ns = holder.querySelector('[data-value="Not sure yet"]'); if (ns) { ns.setAttribute("aria-pressed", "false"); } }
      }
      list.push(val); btn.setAttribute("aria-pressed", "true"); setError(group, "");
    }
    data[group] = list;
  }
  function setChip(group, value, forceOn) {
    var btn = modal.querySelector('[data-group="' + group + '"] [data-value="' + value + '"]');
    if (btn && (forceOn ? btn.getAttribute("aria-pressed") !== "true" : true)) { pick(btn); }
  }

  /* ---------- open / close / reset ---------- */
  function reset() {
    data = {};
    form.reset();
    modal.querySelectorAll("[aria-pressed]").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    modal.querySelectorAll(".pm__err").forEach(function (e) { e.textContent = ""; });
    modal.querySelectorAll(".is-invalid").forEach(function (e) { e.classList.remove("is-invalid"); });
    form.hidden = false; successBox.hidden = true;
    nextBtn.disabled = false;
    current = 1;
  }
  function prefill(opts) {
    if (opts.service && SERVICE_MAP[opts.service]) { setChip("needs", SERVICE_MAP[opts.service], true); }
    if (opts.addon === "materials") { setChip("needs", "Materials & furnishings", true); }
    if (opts.style) { setChip("styles", opts.style, true); }
    if (opts.note) { var n = form.elements.notes; if (!n.value) { n.value = opts.note; } }
  }
  function open(opts) {
    lastFocus = document.activeElement;
    if (!successBox.hidden) { reset(); }
    modal.classList.add("is-open");
    document.documentElement.classList.add("pm-lock");
    prefill(opts || {});
    showStep(current, false);
    setTimeout(function () { panel.focus({ preventScroll: true }); }, 30);
  }
  function close() {
    modal.classList.remove("is-open");
    if (window.EtaraCrew) { window.EtaraCrew.hide(); }
    document.documentElement.classList.remove("pm-lock");
    if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
  }
  function trapFocus(e) {
    if (e.key !== "Tab") { return; }
    var items = Array.prototype.filter.call(panel.querySelectorAll("button, input, textarea, a[href]"),
      function (el) { return !el.disabled && !el.hidden && el.offsetParent !== null; });
    if (!items.length) { return; }
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- send ---------- */
  function submit() {
    var payload = collect();
    setError("form", "");
    var label = nextBtn.querySelector("span");
    nextBtn.disabled = true; label.textContent = "Sending…";
    window.EtaraAPI.submitInquiry(payload).then(function (res) {
      successBox.querySelector(".pm__lead").textContent = (res.confirmation
        ? "Your brief is with us. A copy has been emailed to " + payload.email + " and our team will contact you shortly."
        : "Your brief is with us and our team will contact you shortly.") + (res.ref ? " Your reference number is " + res.ref + "." : "");
      form.hidden = true; successBox.hidden = false;
      successBox.querySelector("button").focus({ preventScroll: true });
      bar.style.width = "100%";
      if (window.EtaraThanks) { window.EtaraThanks.play(payload.name, res.ref, payload.title); }
      modal.querySelectorAll("[data-side]").forEach(function (li) { li.classList.remove("is-current"); li.classList.add("is-done"); });
      setAside(ASIDE.length);
    }).catch(function (err) {
      setError("form", err.message);
      nextBtn.disabled = false; label.textContent = "Try again";
    });
  }

  function init() {
    modal = document.createElement("div");
    modal.className = "pm";
    modal.id = "projectModal";
    modal.innerHTML = buildHTML();
    ASIDE.forEach(function (a) { var im = new Image(); im.src = a[0]; });   /* so step changes swap instantly */
    document.body.appendChild(modal);

    panel = modal.querySelector(".pm__panel");
    form = modal.querySelector("form");
    bar = modal.querySelector(".pm__bar i");
    backBtn = modal.querySelector(".pm__back");
    nextBtn = modal.querySelector(".pm__next");
    successBox = modal.querySelector(".pm__success");

    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-pm-close]")) { close(); return; }
      var edit = e.target.closest("[data-goto]");
      if (edit) { showStep(Number(edit.dataset.goto), true); return; }
      var c = e.target.closest(".pm__chip, .pm__style");
      if (c) { pick(c); }
    });
    nextBtn.addEventListener("click", goNext);
    backBtn.addEventListener("click", function () { showStep(current - 1, true); });
    form.addEventListener("submit", function (e) { e.preventDefault(); goNext(); });
    form.querySelectorAll("input[type='text'], input[type='tel'], input[type='email'], input[type='url']").forEach(function (f) {
      f.addEventListener("input", function () { if (f.classList.contains("is-invalid") && RULES[current]) { RULES[current](); } });
    });
    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("is-open")) { return; }
      if (e.key === "Escape") { close(); }
      trapFocus(e);
    });
    document.addEventListener("click", function (e) {
      var link = e.target.closest("a.btn-etara[href^='contact.html']");
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
      e.preventDefault();
      var q = new URLSearchParams(link.getAttribute("href").split("?")[1] || "");
      open({ service: q.get("service"), addon: q.get("addon") });
    });
    window.EtaraProjectModal = { open: open, close: close };
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
