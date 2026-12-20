/* ==========================================================================
   project-gallery.js
   project.html?id=<id>: if that project has a "gallery" list in data/projects.json,
   show its photographs in [data-render="project-gallery"] (the section stays hidden
   otherwise). Click a photo to view it large (native <dialog>; Esc or click to close).
   Fails silently: without JS or data the section simply stays hidden.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  try {
    var sec = document.querySelector("[data-render='project-gallery']");
    if (!sec || !window.EtaraData) { return; }
    var id = new URLSearchParams(location.search).get("id") || "siddham";
    EtaraData.get("projects").then(function (projects) {
      var p = projects.filter(function (x) { return x.id === id; })[0] || projects[0];
      var g = (p && p.gallery) || [];
      if (!g.length) { return; }
      var grid = sec.querySelector(".pgal");
      grid.innerHTML = g.map(function (it, i) {
        return '<button type="button" class="pgal__item frame" data-i="' + i + '" aria-label="View larger: ' + EtaraData.esc(it.alt || p.name) + '">' +
          '<img class="ph-img" src="' + EtaraData.esc(it.src) + '" alt="' + EtaraData.esc(it.alt || "") + '" loading="lazy" decoding="async"></button>';
      }).join("");
      sec.hidden = false;

      if (typeof HTMLDialogElement !== "function") { return; }   /* old browsers: grid only */
      var dlg = document.createElement("dialog");
      dlg.className = "pgal__dlg";
      dlg.innerHTML = '<img alt=""><p class="pgal__cap"></p><button type="button" class="pgal__close" aria-label="Close"><i class="bi bi-x-lg"></i></button>' +
        '<button type="button" class="pgal__nav pgal__nav--prev" aria-label="Previous photo"><i class="bi bi-arrow-left"></i></button>' +
        '<button type="button" class="pgal__nav pgal__nav--next" aria-label="Next photo"><i class="bi bi-arrow-right"></i></button>';
      document.body.appendChild(dlg);
      var cur = 0, img = dlg.querySelector("img"), cap = dlg.querySelector(".pgal__cap");
      function show(i) { cur = (i + g.length) % g.length; img.src = g[cur].src; img.alt = g[cur].alt || ""; cap.textContent = (cur + 1) + " / " + g.length + (g[cur].alt ? "  ·  " + g[cur].alt : ""); }
      grid.addEventListener("click", function (e) { var b = e.target.closest(".pgal__item"); if (!b) { return; } show(+b.dataset.i); dlg.showModal(); });
      dlg.addEventListener("click", function (e) {
        if (e.target.closest(".pgal__nav--prev")) { show(cur - 1); }
        else if (e.target.closest(".pgal__nav--next")) { show(cur + 1); }
        else if (e.target === dlg || e.target.closest(".pgal__close")) { dlg.close(); }
      });
      dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { show(cur - 1); } if (e.key === "ArrowRight") { show(cur + 1); } });
    }).catch(function () {});
  } catch (e) { /* stay hidden */ }
});
