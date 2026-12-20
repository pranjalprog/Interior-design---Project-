/* ==========================================================================
   thankyou-walker.js
   After a form is sent, a little designer walks in from the left of the screen,
   stops, waves and says "Thank you, <name>!", then walks off to the right.
   Use:  EtaraThanks.play("Pranjal Jain", "ETR-2026-0001", "Mr.");   // title "Mr." / "Ms." picks the character
   Pure SVG + CSS, no images. Respects "reduce motion" (figure just appears).
   ========================================================================== */
(function () {
  /* Two formal characters (same limb names, so the walking / waving animation is shared) */
  var SKIN = "#dca47c", SHOE = "#15120f";
  function head(female) {
    var hair = female
      ? '<path d="M37 52 Q35 21 60 19 Q85 21 83 52 L85 100 Q72 106 60 100 Q48 106 35 100 Z" fill="#2a1c17"/>'
      : '';
    var face = '<circle cx="60" cy="53" r="19" fill="' + SKIN + '"/>';
    var topHair = female
      ? '<path d="M41 50 Q42 29 61 29 Q80 30 79 51 Q72 38 56 37 Q46 38 41 50Z" fill="#2a1c17"/>'
      : '<path d="M41 49 Q40 30 60 30 Q80 30 79 49 Q76 38 64 36 Q52 34 46 40 Q42 43 41 49Z" fill="#241a16"/><rect x="40" y="46" width="4" height="9" rx="2" fill="#241a16"/><rect x="76" y="46" width="4" height="9" rx="2" fill="#241a16"/>';
    var feat = '<ellipse cx="53" cy="54" rx="1.9" ry="2.3" fill="#2a1c17"/><ellipse cx="67" cy="54" rx="1.9" ry="2.3" fill="#2a1c17"/>' +
      '<path d="M48.5 48.5 Q53 46 57 48" fill="none" stroke="#2a1c17" stroke-width="1.5" stroke-linecap="round"/><path d="M63 48 Q67 46 71.5 48.5" fill="none" stroke="#2a1c17" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M60 56 L58.8 61.5 L61.5 61.8" fill="none" stroke="#b9805c" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="tw__smile" d="M52.5 66 Q60 72.5 67.5 66" fill="none" stroke="' + (female ? "#a2423a" : "#8a4a3a") + '" stroke-width="' + (female ? 2.6 : 2) + '" stroke-linecap="round"/>' +
      (female ? '<circle cx="41.5" cy="60" r="2.1" fill="#c9a05a"/><circle cx="78.5" cy="60" r="2.1" fill="#c9a05a"/>' : '');
    return { back: hair, front: face + topHair + feat };
  }

  function maleFig() {
    var h = head(false), suit = "#1f2a44", suit2 = "#161f35";
    return '<svg class="tw__svg" viewBox="0 0 120 280" aria-hidden="true"><ellipse cx="60" cy="273" rx="34" ry="5" fill="rgba(0,0,0,.2)"/><g class="tw__bob">' +
      /* trousers + oxfords */
      '<g class="tw__leg tw__legB"><rect x="45" y="150" width="15" height="97" rx="7" fill="#262b38"/><path d="M42 241 H70 Q73 247 71 253 H41 Q40 246 42 241Z" fill="' + SHOE + '"/></g>' +
      '<g class="tw__leg tw__legF"><rect x="61" y="150" width="15" height="97" rx="7" fill="#303646"/><line x1="68.5" y1="160" x2="68.5" y2="236" stroke="rgba(255,255,255,.07)" stroke-width="1.2"/><path d="M58 241 H86 Q89 247 87 253 H57 Q56 246 58 241Z" fill="' + SHOE + '"/></g>' +
      /* back arm: leather portfolio */
      '<g class="tw__arm tw__armB"><rect x="27" y="90" width="14" height="70" rx="7" fill="' + suit2 + '"/><rect x="28" y="154" width="12" height="6" fill="#f4efe8"/><circle cx="34" cy="165" r="6.5" fill="' + SKIN + '"/>' +
        '<g transform="rotate(10 30 150)"><rect x="14" y="132" width="26" height="40" rx="3" fill="#5a3b2d"/><rect x="14" y="132" width="26" height="40" rx="3" fill="none" stroke="#c9a05a" stroke-width="1"/><rect x="25" y="144" width="4" height="9" rx="1" fill="#c9a05a"/></g></g>' +
      /* jacket, shirt, tie */
      '<path d="M35 90 Q60 80 85 90 L84 162 Q60 168 36 162 Z" fill="' + suit + '"/>' +
      '<path d="M51 86 L60 118 L69 86 Z" fill="#f6f2ea"/>' +
      '<path d="M51 86 L42 116 L58 150 L60 118Z" fill="' + suit2 + '"/><path d="M69 86 L78 116 L62 150 L60 118Z" fill="' + suit2 + '"/>' +
      '<path d="M57.5 90 L62.5 90 L61.5 97 L58.5 97Z" fill="#8a4a3a"/><path d="M58.5 97 L61.5 97 L63.5 126 L60 132 L56.5 126Z" fill="#8a4a3a"/>' +
      '<rect x="72" y="108" width="8" height="2.4" rx="1" fill="#f6f2ea"/><circle cx="60" cy="146" r="1.6" fill="#c9a05a"/><circle cx="60" cy="156" r="1.6" fill="#c9a05a"/>' +
      '<rect x="54" y="68" width="12" height="20" rx="5" fill="' + SKIN + '"/>' +
      h.front +
      /* front arm waves */
      '<g class="tw__arm tw__armF"><rect x="79" y="90" width="14" height="70" rx="7" fill="' + suit + '"/><rect x="80" y="154" width="12" height="6" fill="#f4efe8"/><circle cx="86" cy="166" r="7" fill="' + SKIN + '"/></g>' +
      '</g></svg>';
  }

  function femaleFig() {
    var h = head(true), blazer = "#3b4252", blazer2 = "#2c313e", skirt = "#323846";
    return '<svg class="tw__svg" viewBox="0 0 120 280" aria-hidden="true"><ellipse cx="60" cy="273" rx="32" ry="5" fill="rgba(0,0,0,.2)"/><g class="tw__bob">' +
      /* back hair first */ h.back +
      /* legs (skirt covers the top) + heels */
      '<g class="tw__leg tw__legB"><rect x="49" y="150" width="9" height="95" rx="4.5" fill="' + SKIN + '"/><path d="M46 238 H61 Q63 246 60 250 H56 L55 254 H52 L52 250 Q46 249 46 238Z" fill="' + SHOE + '"/></g>' +
      '<g class="tw__leg tw__legF"><rect x="62" y="150" width="9" height="95" rx="4.5" fill="#e2b08a"/><path d="M59 238 H74 Q76 246 73 250 H69 L68 254 H65 L65 250 Q59 249 59 238Z" fill="' + SHOE + '"/></g>' +
      /* back arm: portfolio / tote */
      '<g class="tw__arm tw__armB"><rect x="30" y="91" width="12" height="66" rx="6" fill="' + blazer2 + '"/><rect x="31" y="151" width="10" height="5" fill="#f4efe8"/><circle cx="36" cy="161" r="6" fill="' + SKIN + '"/>' +
        '<g transform="rotate(8 30 150)"><rect x="14" y="140" width="28" height="36" rx="4" fill="#7a3a34"/><path d="M20 140 Q28 128 36 140" fill="none" stroke="#7a3a34" stroke-width="2.4"/><rect x="26" y="150" width="4" height="6" rx="1" fill="#c9a05a"/></g></g>' +
      /* blazer, blouse, pencil skirt */
      '<path d="M39 90 Q60 82 81 90 L78 128 Q60 134 42 128 Z" fill="' + blazer + '"/>' +
      '<path d="M52 87 L60 112 L68 87 Z" fill="#f7f1e6"/><path d="M52 87 L46 112 L58 126 L60 112Z" fill="' + blazer2 + '"/><path d="M68 87 L74 112 L62 126 L60 112Z" fill="' + blazer2 + '"/>' +
      '<path d="M44 128 Q60 134 76 128 L79 150 Q60 156 41 150Z" fill="' + blazer + '"/>' +
      '<path d="M41 148 Q60 154 79 148 L75 206 Q60 210 45 206 Z" fill="' + skirt + '"/><line x1="60" y1="152" x2="60" y2="206" stroke="rgba(255,255,255,.08)" stroke-width="1.2"/>' +
      '<circle cx="60" cy="128" r="1.5" fill="#c9a05a"/><path d="M45 112 q2 -4 6 -2" fill="none" stroke="#c9a05a" stroke-width="1.2" stroke-linecap="round"/><circle cx="73" cy="106" r="2.2" fill="#c9a05a"/>' +
      '<rect x="55" y="69" width="10" height="19" rx="5" fill="' + SKIN + '"/>' +
      h.front +
      /* front arm waves */
      '<g class="tw__arm tw__armF"><rect x="78" y="91" width="12" height="66" rx="6" fill="' + blazer + '"/><rect x="79" y="151" width="10" height="5" fill="#f4efe8"/><circle cx="84" cy="162" r="6.4" fill="' + SKIN + '"/></g>' +
      '</g></svg>';
  }

  /* who is thanking: from the optional "Mr. / Ms." choice. Not chosen = either one, we do not guess from names. */
  function pickGender(title) {
    var t = String(title || "").toLowerCase();
    if (/^(ms|mrs|miss|madam|ma'am)/.test(t)) { return "f"; }
    if (/^(mr|sir)/.test(t)) { return "m"; }
    return Math.random() < 0.5 ? "m" : "f";
  }
  function greet(name, title) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) { return ""; }
    if (title) { return title + " " + (parts.length > 1 ? parts[parts.length - 1] : parts[0]); }
    return parts[0];
  }

  var stage, fig, timer;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function cleanup() { clearTimeout(timer); if (stage && stage.parentNode) { stage.parentNode.removeChild(stage); } stage = null; }

  function play(name, ref, title) {
    cleanup();
    var first = greet(name, title), svg = pickGender(title) === "f" ? femaleFig() : maleFig();
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    stage = document.createElement("div");
    stage.className = "tw-stage";
    stage.innerHTML = '<div class="tw">' +
      '<div class="tw__bubble" role="status"><b>Thank you' + (first ? ", " + esc(first) : "") + '!</b><span>Your brief is with us. We will be in touch very soon.' + (ref ? '<br>Reference: <b style="font-style:normal;font-family:var(--font-mono);font-size:.8rem;color:var(--ink)">' + esc(ref) + '</b>' : '') + '</span></div>' +
      svg + '</div>';
    document.body.appendChild(stage);
    fig = stage.querySelector(".tw");

    var w = fig.offsetWidth, vw = window.innerWidth;
    var stopX = Math.max(8, vw / 2 - w / 2);
    var bubble = stage.querySelector(".tw__bubble");

    function talk() { fig.classList.remove("is-walking"); fig.classList.add("is-talking"); bubble.classList.add("is-on"); }
    function leave() {
      bubble.classList.remove("is-on"); fig.classList.remove("is-talking"); fig.classList.add("is-walking");
      var a = fig.animate([{ transform: "translateX(" + stopX + "px)" }, { transform: "translateX(" + (vw + 20) + "px)" }], { duration: 2600, easing: "ease-in", fill: "forwards" });
      a.onfinish = cleanup;
    }

    if (reduce) {
      fig.style.transform = "translateX(" + stopX + "px)";
      talk(); timer = setTimeout(cleanup, 6000); return;
    }
    fig.classList.add("is-walking");
    var dur = Math.min(4800, Math.max(2600, (stopX + w) / 0.2));       /* ~200 px per second */
    var walk = fig.animate([{ transform: "translateX(" + (-w - 10) + "px)" }, { transform: "translateX(" + stopX + "px)" }], { duration: dur, easing: "cubic-bezier(.3,.1,.45,1)", fill: "forwards" });
    walk.onfinish = function () { talk(); timer = setTimeout(leave, 4800); };
  }

  window.EtaraThanks = { play: play, stop: cleanup };
})();
