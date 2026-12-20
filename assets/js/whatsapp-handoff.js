/* ==========================================================================
   whatsapp-handoff.js
   After an enquiry is sent (contact form or "Start a project" modal), shows a
   "Send on WhatsApp" button on the thank-you screen. It opens a chat with the
   studio number (data/site.json "whatsapp") with every form detail already typed,
   so the studio gets the brief on WhatsApp as well as by email.
   (A static site cannot send WhatsApp messages by itself; for fully automatic
   alerts use the backend's WhatsApp settings.)
   Works by wrapping EtaraAPI.submitInquiry; never changes what is sent or the
   form result, and fails silently.
   ========================================================================== */
(function () {
  var FALLBACK = "917023011751";
  var number = FALLBACK;
  try {
    if (window.EtaraData) {
      EtaraData.get("site").then(function (s) { var d = String((s && s.whatsapp) || "").replace(/\D/g, ""); if (d.length >= 10) { number = d.length === 10 ? "91" + d : d; } }).catch(function () {});
    }
  } catch (e) { /* keep fallback */ }

  function text(p, ref) {
    var L = [];
    function add(k, v) { if (v !== undefined && v !== null && String(v).trim() !== "" && !(Array.isArray(v) && !v.length)) { L.push(k + ": " + (Array.isArray(v) ? v.join(", ") : String(v).trim())); } }
    L.push("Hello Studio Etara, I just sent an enquiry on your website.");
    L.push("");
    add("Reference", ref);
    add("Name", ((p.title ? p.title + " " : "") + (p.name || "")).trim());
    add("Phone", p.phone); add("Email", p.email);
    add("Project type", p.projectType); add("Space", p.space); add("Needs", p.needs); add("City", p.city);
    add("Area", p.area ? p.area + " sq ft" : ""); add("Rooms", p.rooms); add("Stage", p.stage);
    add("Budget", p.budget); add("Start", p.start); add("Style", p.styles);
    if (p.includeMaterials) { add("Materials & furnishings", "Yes"); }
    add("Best way to reach", p.via); add("Best time", p.time);
    var note = String(p.message || p.notes || "").trim();
    if (note) { L.push(""); L.push("Message: " + (note.length > 600 ? note.slice(0, 600) + "…" : note)); }
    return L.join("\n");
  }

  function block(href) {
    var d = document.createElement("div");
    d.className = "wa-handoff";
    d.innerHTML = '<p class="wa-handoff__txt">Want a faster reply? Send the same details to us on WhatsApp.</p>' +
      '<a class="btn-etara btn-etara--terracotta wa-handoff__btn" target="_blank" rel="noopener" href="' + href + '"><i class="bi bi-whatsapp"></i> Send on WhatsApp</a>';
    return d;
  }

  function show(p, res) {
    var href = "https://wa.me/" + number + "?text=" + encodeURIComponent(text(p, res && res.ref));
    ["#formSuccess", ".pm__success"].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (box) {
        var old = box.querySelector(".wa-handoff"); if (old) { old.remove(); }
        var b = block(href), anchor = box.querySelector(".lead-copy, .pm__lead");
        if (anchor && anchor.nextSibling) { box.insertBefore(b, anchor.nextSibling); } else { box.appendChild(b); }
      });
    });
  }

  function wrap() {
    var api = window.EtaraAPI;
    if (!api || typeof api.submitInquiry !== "function" || api.submitInquiry.__wa) { return; }
    var orig = api.submitInquiry;
    api.submitInquiry = function (payload) {
      return orig.apply(this, arguments).then(function (res) {
        try { if (payload && !payload.website) { show(payload, res); } } catch (e) { /* ignore */ }
        return res;
      });
    };
    api.submitInquiry.__wa = true;
  }
  wrap();
  document.addEventListener("DOMContentLoaded", wrap);
})();
