(function () {
  var OPTIONS = {
    projectType: ["Architecture", "Interior design", "Architecture + Interiors", "Execution only"],
    space: ["Home / Villa", "Apartment", "Office", "Other"],
    budget: ["Under ₹15L", "₹15–40L", "₹40L–1Cr", "1Cr +"],
    timeline: ["Right away", "1–3 months", "3–6 months", "Just exploring"]
  };

  var SERVICE_MAP = {
    architecture: "Architecture",
    "interior-design": "Interior design",
    "space-planning": "Interior design",
    execution: "Execution only"
  };

  var TOTAL = 3;
  var modal, panel, form, eyebrow, backBtn, nextBtn, sendBtn, successBox, lastFocus;
  var current = 1;
  var data = {};

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }

  function chips(group, label, extra) {
    var html = '<div class="pm__field"><span class="pm__label" id="pm-l-' + group + '">' + label + '</span>' +
      '<div class="pm__chips" role="group" aria-labelledby="pm-l-' + group + '" data-group="' + group + '">';
    OPTIONS[group].forEach(function (o) {
      html += '<button type="button" class="pm__chip" aria-pressed="false" data-value="' + esc(o) + '">' + esc(o) + '</button>';
    });
    return html + '</div><p class="pm__err" data-err="' + group + '"></p>' + (extra || "") + '</div>';
  }

  function buildHTML() {
    return '' +
    '<div class="pm__backdrop" data-pm-close></div>' +
    '<div class="pm__panel" role="dialog" aria-modal="true" aria-label="Start a project" tabindex="-1">' +
      '<button type="button" class="pm__close" aria-label="Close" data-pm-close><i class="bi bi-x-lg"></i></button>' +
      '<form class="pm__form" novalidate>' +
        '<p class="pm__eyebrow" aria-live="polite">Start a project &middot; <span id="pmCount">1 / 3</span></p>' +

        '<section class="pm__step" data-step="1">' +
          '<h2 class="pm__title">What are we designing?</h2>' +
          chips("projectType", "Project type") +
          chips("space", "Space") +
          '<div class="pm__field"><label class="pm__label" for="pm-city">City</label>' +
            '<input class="pm__input" id="pm-city" name="city" type="text" placeholder="Bhilwara" autocomplete="address-level2">' +
            '<p class="pm__err" data-err="city"></p></div>' +
        '</section>' +

        '<section class="pm__step" data-step="2" hidden>' +
          '<h2 class="pm__title">Size, budget &amp; timing.</h2>' +
          '<div class="pm__field"><label class="pm__label" for="pm-size">Approx. size</label>' +
            '<input class="pm__input" id="pm-size" name="size" type="text" placeholder="e.g. 2,400 sq ft / 3 BHK"></div>' +
          chips("budget", "Budget") +
          chips("timeline", "Timeline") +
          '<label class="pm__check"><input type="checkbox" name="materials"><span class="pm__box" aria-hidden="true"></span>Include materials &amp; furnishings</label>' +
        '</section>' +

        '<section class="pm__step" data-step="3" hidden>' +
          '<h2 class="pm__title">How do we reach you?</h2>' +
          '<div class="pm__field"><label class="pm__label" for="pm-name">Name *</label>' +
            '<input class="pm__input" id="pm-name" name="name" type="text" autocomplete="name">' +
            '<p class="pm__err" data-err="name"></p></div>' +
          '<div class="pm__field"><label class="pm__label" for="pm-phone">Phone *</label>' +
            '<input class="pm__input" id="pm-phone" name="phone" type="tel" autocomplete="tel">' +
            '<p class="pm__err" data-err="phone"></p></div>' +
          '<div class="pm__field"><label class="pm__label" for="pm-email">Email *</label>' +
            '<input class="pm__input" id="pm-email" name="email" type="email" autocomplete="email">' +
            '<p class="pm__err" data-err="email"></p></div>' +
          '<div class="pm__field"><label class="pm__label" for="pm-msg">Anything else?</label>' +
            '<textarea class="pm__input pm__input--area" id="pm-msg" name="message" rows="4"></textarea></div>' +
          '<div class="pm__hp" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '<p class="pm__err pm__err--form" data-err="form" role="alert"></p>' +
        '</section>' +

        '<div class="pm__nav">' +
          '<button type="button" class="btn-etara btn-etara--outline pm__back" hidden>Back</button>' +
          '<button type="button" class="btn-etara btn-etara--terracotta pm__next">Next <i class="bi bi-arrow-right"></i></button>' +
          '<button type="submit" class="btn-etara btn-etara--terracotta pm__send" hidden><span>Send brief</span> <i class="bi bi-arrow-right"></i></button>' +
        '</div>' +
      '</form>' +
      '<div class="pm__success" hidden role="status">' +
        '<p class="pm__eyebrow">Start a project &middot; Done</p>' +
        '<h2 class="pm__title">Thank <em>you.</em></h2>' +
        '<p class="pm__lead">Your brief is with us. We will get back to you shortly.</p>' +
        '<button type="button" class="btn-etara btn-etara--outline" data-pm-close>Close</button>' +
      '</div>' +
    '</div>';
  }

  function setError(name, msg) {
    var el = modal.querySelector('[data-err="' + name + '"]');
    if (el) { el.textContent = msg; }
    var input = form.elements[name];
    if (input && input.classList) { input.classList.toggle("is-invalid", !!msg); }
    var group = modal.querySelector('[data-group="' + name + '"]');
    if (group) { group.classList.toggle("is-invalid", !!msg); }
  }

  var RULES = {
    1: function () {
      var ok = true;
      if (!data.projectType) { setError("projectType", "Please choose a project type."); ok = false; } else { setError("projectType", ""); }
      if (form.elements.city.value.trim().length < 2) { setError("city", "Please tell us the project city."); ok = false; } else { setError("city", ""); }
      return ok;
    },
    2: function () { return true; },
    3: function () {
      var ok = true;
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var email = form.elements.email.value.trim();
      if (name.length < 2) { setError("name", "Please enter your name."); ok = false; } else { setError("name", ""); }
      if (!/^[+]?[0-9\s-]{10,15}$/.test(phone)) { setError("phone", "Enter a valid phone number (10 to 15 digits)."); ok = false; } else { setError("phone", ""); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Please enter a valid email address."); ok = false; } else { setError("email", ""); }
      return ok;
    }
  };

  function showStep(n, focus) {
    current = n;
    modal.querySelectorAll(".pm__step").forEach(function (s) {
      s.hidden = Number(s.dataset.step) !== n;
    });
    modal.querySelector("#pmCount").textContent = n + " / " + TOTAL;
    backBtn.hidden = n === 1;
    nextBtn.hidden = n === TOTAL;
    sendBtn.hidden = n !== TOTAL;
    modal.querySelector(".pm__nav").classList.toggle("is-single", n === 1);
    panel.scrollTop = 0;
    if (focus) {
      var first = modal.querySelector('.pm__step[data-step="' + n + '"] .pm__chip, .pm__step[data-step="' + n + '"] input');
      if (first) { first.focus({ preventScroll: true }); }
    }
  }

  function selectChip(chip, forceOn) {
    var group = chip.parentElement.dataset.group;
    var already = chip.getAttribute("aria-pressed") === "true";
    chip.parentElement.querySelectorAll(".pm__chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    if (forceOn || !already) {
      chip.setAttribute("aria-pressed", "true");
      data[group] = chip.dataset.value;
      setError(group, "");
    } else {
      delete data[group];
    }
  }

  function reset() {
    data = {};
    form.reset();
    modal.querySelectorAll(".pm__chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    modal.querySelectorAll(".pm__err").forEach(function (e) { e.textContent = ""; });
    modal.querySelectorAll(".is-invalid").forEach(function (e) { e.classList.remove("is-invalid"); });
    form.hidden = false;
    successBox.hidden = true;
    sendBtn.disabled = false;
    sendBtn.querySelector("span").textContent = "Send brief";
  }

  function prefill(opts) {
    if (opts.service && SERVICE_MAP[opts.service]) {
      var chip = modal.querySelector('[data-group="projectType"] [data-value="' + SERVICE_MAP[opts.service] + '"]');
      if (chip) { selectChip(chip, true); }
    }
    if (opts.addon === "materials") { form.elements.materials.checked = true; }
  }

  function open(opts) {
    lastFocus = document.activeElement;
    if (!successBox.hidden) { reset(); current = 1; }
    modal.classList.add("is-open");
    document.documentElement.classList.add("pm-lock");
    prefill(opts || {});
    showStep(current, false);
    setTimeout(function () { panel.focus({ preventScroll: true }); }, 30);
  }

  function close() {
    modal.classList.remove("is-open");
    document.documentElement.classList.remove("pm-lock");
    if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
  }

  function trapFocus(e) {
    if (e.key !== "Tab") { return; }
    var items = Array.prototype.filter.call(
      panel.querySelectorAll("button, input, textarea, a[href]"),
      function (el) { return !el.disabled && !el.hidden && el.offsetParent !== null; }
    );
    if (!items.length) { return; }
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function submit() {
    if (!RULES[3]()) { return; }
    var payload = {
      projectType: data.projectType || "",
      space: data.space || "",
      city: form.elements.city.value.trim(),
      size: form.elements.size.value.trim(),
      budget: data.budget || "",
      timeline: data.timeline || "",
      includeMaterials: form.elements.materials.checked,
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
      website: form.elements.website.value
    };
    setError("form", "");
    sendBtn.disabled = true;
    sendBtn.querySelector("span").textContent = "Sending…";
    window.EtaraAPI.submitInquiry(payload).then(function (res) {
      var note = successBox.querySelector(".pm__lead");
      note.textContent = res.confirmation
        ? "Your brief is with us. A copy has been emailed to " + payload.email + " and our team will contact you shortly."
        : "Your brief is with us and our team will contact you shortly.";
      form.hidden = true;
      successBox.hidden = false;
      panel.scrollTop = 0;
      successBox.querySelector("button").focus({ preventScroll: true });
    }).catch(function (err) {
      if (err.fields) { Object.keys(err.fields).forEach(function (k) { setError(k, err.fields[k]); }); }
      setError("form", err.message);
      sendBtn.disabled = false;
      sendBtn.querySelector("span").textContent = "Try again";
    });
  }

  function init() {
    modal = document.createElement("div");
    modal.className = "pm";
    modal.id = "projectModal";
    modal.innerHTML = buildHTML();
    document.body.appendChild(modal);

    panel = modal.querySelector(".pm__panel");
    form = modal.querySelector("form");
    backBtn = modal.querySelector(".pm__back");
    nextBtn = modal.querySelector(".pm__next");
    sendBtn = modal.querySelector(".pm__send");
    successBox = modal.querySelector(".pm__success");

    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-pm-close]")) { close(); return; }
      var chip = e.target.closest(".pm__chip");
      if (chip) { selectChip(chip); }
    });

    nextBtn.addEventListener("click", function () {
      if (RULES[current]()) { showStep(current + 1, true); }
    });
    backBtn.addEventListener("click", function () { showStep(current - 1, true); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (current < TOTAL) { if (RULES[current]()) { showStep(current + 1, true); } return; }
      submit();
    });

    form.querySelectorAll("input[type='text'], input[type='tel'], input[type='email']").forEach(function (f) {
      f.addEventListener("input", function () { if (f.classList.contains("is-invalid")) { RULES[current](); } });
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
