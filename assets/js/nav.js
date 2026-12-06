/* ==========================================================================
   nav.js
   - Frosted-glass header: transparent over the hero, solid after scrolling (+ progress line)
   - Highlights the link of the current page
   - Marks the header while the mobile menu is open
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var header = document.getElementById("siteHeader");
  if (!header) { return; }

  /* 1. Scroll effects (header is position:fixed, so it is always visible = sticky)
        - .is-scrolled : frosted solid bar + slightly slimmer after 40px
        - --progress   : width of the thin reading-progress line under the bar */
  var ticking = false;
  function update() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", y > 40);
    header.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* 2. Active link: compare each link's data-page with the current file name */
  var current = location.pathname.split("/").pop() || "index.html";
  header.querySelectorAll(".nav-link[data-page]").forEach(function (link) {
    if (link.dataset.page.split(" ").indexOf(current) !== -1) { link.classList.add("active"); }
  });

  /* 3. Mobile menu open/close state (Bootstrap collapse events) */
  var menu = document.getElementById("mainNav");
  if (menu) {
    menu.addEventListener("show.bs.collapse", function () { header.classList.add("menu-open"); });
    menu.addEventListener("hidden.bs.collapse", function () { header.classList.remove("menu-open"); });
    /* close the menu after tapping a link on mobile */
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (window.innerWidth < 992 && menu.classList.contains("show")) { bootstrap.Collapse.getOrCreateInstance(menu).hide(); }
      });
    });
  }
});
