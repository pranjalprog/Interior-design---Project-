window.EtaraAPI = (function () {
  function base() {
    return (window.ETARA_CONFIG && window.ETARA_CONFIG.apiBaseUrl) || "/api";
  }

  function submitInquiry(payload) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch(base() + "/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok || !body.ok) {
          var err = new Error(body.error || "Something went wrong. Please try again.");
          err.fields = body.fields || null;
          throw err;
        }
        return body;
      });
    }).catch(function (err) {
      if (err.name === "AbortError") { throw new Error("The request timed out. Please try again."); }
      if (err instanceof TypeError) { throw new Error("Could not reach the server. Please check your connection and try again."); }
      throw err;
    }).then(function (body) {
      clearTimeout(timer);
      return body;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  return { submitInquiry: submitInquiry };
})();
