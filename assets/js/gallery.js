/* ==========================================================================
   gallery.js
   Renders project cards from data/projects.json in two layouts:
     - [data-render="projects-track"]  horizontal track (home; moved by hscroll.js, native swipe on mobile)
     - [data-render="projects-grid"]   staggered grid (work page)
   Also wires the prev/next arrow buttons and mouse drag-to-scroll.
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var track = document.querySelector('[data-render="projects-track"]');
  var grid = document.querySelector('[data-render="projects-grid"]');
  if (!track && !grid) { return; }

  /* One project card -> HTML string */
  function media(p, withVideo) {
    if (withVideo && p.video) {
      return '<video class="ph-img" src="' + p.video + '" poster="' + (p.poster || p.image) + '" muted loop playsinline preload="none" aria-label="' + EtaraData.esc(p.name) + '"></video>';
    }
    return '<img class="ph-img" src="' + p.image + '" alt="' + EtaraData.esc(p.name) + '" loading="lazy" draggable="false">';
  }

  function card(p, noReveal, withVideo) {
    return '<a class="pcard' + (noReveal ? '' : ' reveal') + '" href="project.html?id=' + p.id + '">' +
      '<div class="frame">' + media(p, withVideo) +
      '<img class="watermark" src="assets/icons/logo-mark.svg" alt=""></div>' +
      '<h3 class="pcard__name">' + EtaraData.esc(p.name) + '</h3>' +
      '<p class="pcard__meta">' + EtaraData.esc(p.type) + ' · ' + EtaraData.esc(p.location) + '</p></a>';
  }

  EtaraData.get("projects").then(function (projects) {
    if (track) {
      /* home: cards live inside the pinned scroller (hscroll.js) so they skip the fade-in reveal */
      track.innerHTML = projects.map(function (p) { return card(p, true, false); }).join("");
      initTrack(track);
      document.dispatchEvent(new Event("etara:projects-ready"));
    }
    if (grid) { grid.innerHTML = projects.map(function (p) { return card(p, false, true); }).join(""); }
    if (window.etaraObserveReveal) { etaraObserveReveal(); }
  }).catch(function (err) { EtaraData.showError(track || grid, err); });

  /* Drag-to-scroll with the mouse + arrow buttons */
  function initTrack(el) {
    var down = false, startX = 0, startLeft = 0, moved = 0;

    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") { return; }          /* touch already scrolls natively */
      down = true; moved = 0; startX = e.clientX; startLeft = el.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) { return; }
      moved = e.clientX - startX;
      if (Math.abs(moved) > 5) { el.classList.add("is-dragging"); }
      el.scrollLeft = startLeft - moved;
    });
    window.addEventListener("pointerup", function () { down = false; setTimeout(function () { el.classList.remove("is-dragging"); }, 0); });

    document.querySelectorAll("[data-gallery-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.dataset.galleryNav === "next" ? 1 : -1;
        el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" });
      });
    });
  }
});
