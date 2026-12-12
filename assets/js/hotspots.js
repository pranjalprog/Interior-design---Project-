/* ==========================================================================
   hotspots.js
   "Explore a room": tabs (Niche wall / Media wall), clickable dots on the
   photo, and a detail panel that fades in. Data: data/rooms.json
   HTML: <div class="room" data-room></div>
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  var root = document.querySelector("[data-room]");
  if (!root) { return; }
  var esc = EtaraData.esc;

  EtaraData.get("rooms").then(function (rooms) {
    var room = rooms[0];       /* currently selected room */
    var selected = null;       /* currently selected hotspot id (or null = show list) */

    /* Static frame: left column + stage. Dynamic parts are filled by render(). */
    root.innerHTML =
      '<div class="room__left">' +
        '<p class="eyebrow">Project details</p>' +
        '<h2 class="display display--lg">Explore a <br>room.</h2>' +
        '<p class="lead-copy mt-3" style="font-size:.78rem">Tap the floor, wall, lighting, furniture or stone in a Studio Etara living space.</p>' +
        '<div class="room__tabs" role="tablist"></div>' +
        '<div class="room__info" aria-live="polite"></div>' +
      '</div>' +
      '<div class="room__stage"><img src="" alt="" class="room__img"><video class="room__video" autoplay muted loop playsinline preload="auto" hidden></video><div class="room__dots"></div></div>';

    var tabsBox = root.querySelector(".room__tabs");
    var info = root.querySelector(".room__info");
    var img = root.querySelector(".room__img");
    var vid = root.querySelector(".room__video");
    var dots = root.querySelector(".room__dots");

    function render() {
      /* tabs */
      tabsBox.innerHTML = rooms.map(function (r) {
        return '<button type="button" class="room__tab' + (r.id === room.id ? " is-active" : "") + '" data-room-tab="' + r.id + '">' + esc(r.tab) + "</button>";
      }).join("");

      /* photo + dots */
      img.src = room.image; img.alt = room.tab + "";
      if (room.video) {
        vid.poster = room.image;
        if (vid.getAttribute("src") !== room.video) { vid.src = room.video; }
        vid.hidden = false; vid.play().catch(function () {});
      } else { vid.hidden = true; vid.removeAttribute("src"); }
      dots.innerHTML = room.hotspots.map(function (h) {
        return '<button type="button" class="hotspot' + (h.id === selected ? " is-active" : "") + (h.x > 62 ? " flip" : "") +
          '" style="left:' + h.x + "%;top:" + h.y + '%" data-hot="' + h.id + '" aria-label="' + esc(h.label) + '">' +
          '<span class="hotspot__label">' + esc(h.label) + "</span></button>";
      }).join("");

      /* left info: list OR detail */
      var h = room.hotspots.filter(function (x) { return x.id === selected; })[0];
      if (!h) {
        info.innerHTML = '<ul class="room__list">' + room.hotspots.map(function (x) {
          return '<li><button type="button" data-hot="' + x.id + '"><b>' + esc(x.title) + "</b><span>" + esc(x.tag) + "</span></button></li>";
        }).join("") + "</ul>";
      } else {
        info.innerHTML = '<div class="room__detail"><button type="button" class="room__back" data-back>&larr; All details</button>' +
          '<span class="micro" style="color:var(--terracotta)">' + esc(h.kicker) + "</span><h3>" + esc(h.title) + "</h3><p>" + esc(h.desc) + "</p>" +
          "<dl><div><dt>Material</dt><dd>[ " + esc(h.material) + " ]</dd></div><div><dt>Finish</dt><dd>[ " + esc(h.finish) + " ]</dd></div></dl>" +
          '<p class="placeholder-note">Designed by Studio Etara · observed from the photograph</p>' +
          (h.stoneLink ? '<p class="mt-3"><a class="link-quiet" href="#" data-hos-link>Looking for stone like this? House of Stones ↗</a></p>' : "") +
          "</div>";
        if (h.stoneLink) { info.querySelectorAll("[data-hos-link]").forEach(function (a) { a.href = ETARA_CONFIG.houseOfStonesUrl; }); }
      }
    }

    /* One click handler for everything inside the section (event delegation) */
    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-room-tab]");
      var hot = e.target.closest("[data-hot]");
      if (e.target.closest("[data-back]")) { selected = null; render(); return; }
      if (hot) { selected = hot.dataset.hot; render(); return; }
      if (tab) {
        room = rooms.filter(function (r) { return r.id === tab.dataset.roomTab; })[0];
        selected = null; render();
      }
    });
    render();
  }).catch(function (err) { EtaraData.showError(root, err); });
});
