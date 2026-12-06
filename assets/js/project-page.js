/* ==========================================================================
   project-page.js
   project.html?id=siddham  ->  finds that project in projects.json and fills
   the page. Elements are marked with data-field="name", "type", etc.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var page = document.querySelector("[data-project-page]");
  if (!page) { return; }

  var id = new URLSearchParams(location.search).get("id") || "siddham";

  EtaraData.get("projects").then(function (projects) {
    var p = projects.filter(function (x) { return x.id === id; })[0] || projects[0];
    document.title = p.name + " | Studio Etara";

    page.querySelectorAll("[data-field]").forEach(function (el) {
      var key = el.dataset.field;
      if (p[key] !== undefined) { el.textContent = p[key]; }
    });
    var img = page.querySelector("[data-field-image]");
    if (img) { img.src = p.image; img.alt = p.name + ""; }

    /* "More projects" strip: every other project */
    var more = document.querySelector("[data-render='more-projects']");
    if (more) {
      more.innerHTML = projects.filter(function (x) { return x.id !== p.id; }).slice(0, 4).map(function (x) {
        return '<a class="pcard" href="project.html?id=' + x.id + '"><div class="frame"><img class="ph-img" src="' + x.image + '" alt="" loading="lazy"></div>' +
          '<h3 class="pcard__name">' + EtaraData.esc(x.name) + '</h3><p class="pcard__meta">' + EtaraData.esc(x.type) + "</p></a>";
      }).join("");
    }
  }).catch(function (err) { EtaraData.showError(page, err); });
});
