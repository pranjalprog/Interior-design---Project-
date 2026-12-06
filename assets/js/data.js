/* ==========================================================================
   data.js
   Small helper that loads the dummy JSON files from /data.
   Later, the same names can point to real Flask API endpoints (see api.js).
   NOTE: fetch() needs a web server. Open the site with the VS Code
   "Live Server" extension (do not double-click the HTML files).
   ========================================================================== */
window.EtaraData = (function () {
  var cache = {};

  /* Load data/<name>.json once and remember it */
  function get(name) {
    if (!cache[name]) {
      cache[name] = fetch("data/" + name + ".json").then(function (res) {
        if (!res.ok) { throw new Error("Could not load " + name + ".json"); }
        return res.json();
      });
    }
    return cache[name];
  }

  /* Escape text before putting it inside innerHTML (basic XSS safety) */
  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Show a friendly error inside a container if data fails to load */
  function showError(container, err) {
    console.error(err);
    container.innerHTML = '<p class="loading-note">Could not load data. Please open this site with Live Server.</p>';
  }

  return { get: get, esc: esc, showError: showError };
})();
