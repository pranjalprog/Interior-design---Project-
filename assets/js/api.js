/* ==========================================================================
   api.js
   Sends the "your brief has been placed" confirmation to the email address the
   VISITOR typed in the form, using EmailJS (https://www.emailjs.com). No backend.
   Also sends a studio copy to ETARA_CONFIG.studioEmail (same template).
   Keys live in config.js (ETARA_CONFIG.emailjs).
   ========================================================================== */
window.EtaraAPI = (function () {
  var cfg = function () { return window.ETARA_CONFIG || {}; };

  function pretty(p) {
    var rows = [
      ["Project type", p.projectType], ["Space", p.space], ["Needs", (p.needs || []).join(", ")], ["City", p.city], ["Area", p.area ? p.area + " sq ft" : ""],
      ["Rooms", p.rooms], ["Project stage", p.stage], ["Budget", p.budget], ["Start", p.start],
      ["Style", (p.styles || []).join(", ")], ["Notes", p.notes || p.message], ["Reference", p.reference],
      ["Best way to reach", p.via], ["Best time", p.time]
    ];
    return rows.filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
  }

  function viaBackend(base, payload) {
    var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(base + "/api/inquiries", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data.ok) {
          var e = new Error(data.error || "Something went wrong. Please try again.");
          if (res.status === 404 || res.status === 405 || res.status >= 500) { e.unreachable = true; }   /* no backend there / server error */
          throw e;
        }
        return { ok: true, confirmation: true, ref: data.ref };
      });
    }).catch(function (err) {
      var e2;
      if (err.name === "AbortError") { e2 = new Error("The request timed out. Please try again."); e2.unreachable = true; throw e2; }
      if (err instanceof TypeError) { e2 = new Error("Could not reach the studio server. Please check your connection and try again."); e2.unreachable = true; throw e2; }
      throw err;
    }).then(function (r) { clearTimeout(timer); return r; }, function (e) { clearTimeout(timer); throw e; });
  }

  function submitInquiry(payload) {
    /* hidden honeypot field: bots fill it, people do not. Pretend success, send nothing. */
    if (payload.website) { return Promise.resolve({ ok: true }); }

    /* ---- preferred: our own backend (saves it, alerts the studio, confirms to the client) ---- */
    var raw = String(cfg().backendUrl || "").trim();
    if (raw) {
      return viaBackend(raw === "same-origin" || raw === "/" ? "" : raw.replace(/\/+$/, ""), payload).catch(function (err) {
        /* safety net: if the backend is down / asleep / not there, still deliver the enquiry by EmailJS. Real form errors are shown as before. */
        var k0 = cfg().emailjs || {};
        if (err && err.unreachable && k0.publicKey && k0.serviceId && k0.templateId) { return viaEmailJS(payload); }
        throw err;
      });
    }
    return viaEmailJS(payload);
  }

  function viaEmailJS(payload) {
    var k = cfg().emailjs || {};
    if (!k.publicKey || !k.serviceId || !k.templateId) {
      return Promise.reject(new Error("Email is not set up yet. Add the EmailJS keys in assets/js/config.js."));
    }

    var body = {
      service_id: k.serviceId,
      template_id: k.templateId,
      user_id: k.publicKey,
      template_params: {
        to_email: payload.email,          /* the visitor's own address: set "To Email" = {{to_email}} in the template */
        to_name: payload.name,
        reply_to: payload.email,
        phone: payload.phone,
        summary: pretty(payload),
        studio_name: cfg().studioName || "Studio Etara"
      }
    };

    /* studio copies: same template, one mail per studio address (config.js studioEmail, comma separated).
       Best effort: never blocks or fails the visitor's submit. An address equal to the visitor's own is skipped. */
    var visitor = String(payload.email || "").trim().toLowerCase();
    var list = [].concat(cfg().studioEmail || []).join(",").split(/[,;\s]+/).map(function (x) { return x.trim(); })
      .filter(function (x, i, a) { return /@/.test(x) && x.toLowerCase() !== visitor && a.indexOf(x) === i; });
    var who = [(payload.title ? payload.title + " " : "") + (payload.name || ""), "Phone: " + (payload.phone || "-"), "Email: " + (payload.email || "-")].join("\n");
    list.forEach(function (studioTo) {
      try {
        fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
          body: JSON.stringify({ service_id: k.serviceId, template_id: k.templateId, user_id: k.publicKey, template_params: {
            to_email: studioTo,
            to_name: (cfg().studioName || "Studio Etara") + " team",
            /* Reply-To = the studio address, not the client's: a Reply-To that differs from the sender is a strong
               spam signal in Gmail. The client's email and phone are at the top of the mail for replying. */
            reply_to: list[0],
            phone: payload.phone,
            summary: "New enquiry from the website\n" + who + "\n\n" + pretty(payload),
            studio_name: cfg().studioName || "Studio Etara"
          } })
        }).catch(function () {});
      } catch (e) { /* ignore */ }
    });

    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (res) {
      return res.text().then(function (txt) {
        if (!res.ok) { throw new Error(txt && txt.length < 160 ? txt : "Something went wrong. Please try again."); }
        return { ok: true, confirmation: true };
      });
    }).catch(function (err) {
      if (err.name === "AbortError") { throw new Error("The request timed out. Please try again."); }
      if (err instanceof TypeError) { throw new Error("Could not reach the email service. Please check your connection."); }
      throw err;
    }).then(function (r) { clearTimeout(timer); return r; }, function (e) { clearTimeout(timer); throw e; });
  }

  return { submitInquiry: submitInquiry };
})();
