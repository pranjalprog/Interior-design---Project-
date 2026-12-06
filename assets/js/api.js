/* ==========================================================================
   api.js
   ALL future backend calls live here. Right now every function returns
   mock data so the frontend works without a server.

   When the Flask backend is ready:
     1. set API_BASE_URL
     2. delete the "MOCK" block in each function
     3. un-comment the fetch() block above it
   ========================================================================== */
window.EtaraAPI = (function () {
  var API_BASE_URL = "http://127.0.0.1:5000/api";   // Flask dev server (future)

  /* Send the "Start a project" form.  Future endpoint: POST /api/inquiries */
  function submitInquiry(payload) {
    /* ---- REAL VERSION (use later) ----
    return fetch(API_BASE_URL + "/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) { throw new Error("Request failed"); }
      return res.json();
    });
    ---------------------------------- */

    /* ---- MOCK (remove later) ---- */
    console.info("[mock API] POST " + API_BASE_URL + "/inquiries", payload);
    return new Promise(function (resolve) {
      setTimeout(function () { resolve({ ok: true, id: "demo-001" }); }, 900);
    });
  }

  return { submitInquiry: submitInquiry };
})();
