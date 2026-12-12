/* ==========================================================================
   journal.js
   The small "Journal / Client feedback" card in the About block:
   - tab switching
   - feedback tab is filled from data/testimonials.json
   Blog posts are sample titles in the HTML until real posts exist.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var card = document.querySelector("[data-journal-feedback]");
  if (!card) { return; }

  var tabs = card.querySelectorAll("[data-jf]");
  var panels = card.querySelectorAll("[data-jf-panel]");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { var on = t === tab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.dataset.jfPanel === tab.dataset.jf); });
    });
  });

  var fb = card.querySelector("[data-render='jf-feedback']");
  EtaraData.get("testimonials").then(function (list) {
    fb.innerHTML = list.map(function (t) {
      return '<blockquote class="jf__quote"><p>“' + EtaraData.esc(t.quote) + '”</p><cite>' + EtaraData.esc(t.name) + ' · ' + EtaraData.esc(t.place) + '</cite></blockquote>';
    }).join("") + '<a class="jf__more" href="contact.html">Share your experience with us →</a>';
  }).catch(function () { fb.innerHTML = '<p class="loading-note">Feedback will appear here.</p>'; });
});
