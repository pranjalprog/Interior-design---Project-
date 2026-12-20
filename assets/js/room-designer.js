/* ==========================================================================
   room-designer.js  -  "Design a room": a live room where EVERY option works
   Wall colour · Floor (oak, walnut, white / black marble, stone, terrazzo) ·
   Style (Minimal / Modern / Timeless) · Spacing (Airy / Balanced / Cosy) ·
   Decor (Minimal <-> Layered) · Light (Day / Golden hour / Evening).
   Pure SVG, all changes are instant. Download as PNG. Send the look with the brief.
   Mounted by room-studio.js:  EtaraRoomDesigner.mount(element)
   ========================================================================== */
(function () {
  var PAINTS = [
    { n: "Warm sand", c: "#d9c6a8" }, { n: "Soft sage", c: "#aebb98" }, { n: "Terracotta", c: "#b5705c" },
    { n: "Ivory", c: "#efe8dc" }, { n: "Charcoal", c: "#4a4543" }, { n: "Dusty blue", c: "#8fa3b3" },
    { n: "Mustard", c: "#c9a03f" }, { n: "Blush", c: "#dcb2a6" }
  ];
  var FLOORS = [
    { n: "Light oak", c: "#c79a6b", k: "wood", sw: "linear-gradient(135deg,#d3a877,#b98a5e)", gloss: .07 },
    { n: "Walnut", c: "#6b4a35", k: "wood", sw: "linear-gradient(135deg,#7a5640,#563827)", gloss: .12 },
    { n: "White marble", c: "#ece9e3", k: "marbleL", sw: "linear-gradient(135deg,#f6f4ef,#cfcac1)", gloss: .34 },
    { n: "Black marble", c: "#25221f", k: "marbleD", sw: "linear-gradient(135deg,#3a3632,#14120f)", gloss: .38 },
    { n: "Grey stone", c: "#8d8a84", k: "stone", sw: "linear-gradient(135deg,#9a968f,#75716b)", gloss: .05 },
    { n: "Terrazzo", c: "#e3d9c9", k: "terrazzo", sw: "linear-gradient(135deg,#ece3d4,#d3c6b0)", gloss: .14 }
  ];
  var STYLES = [
    { id: "Minimal", t: "Clean lines, nothing unnecessary." },
    { id: "Modern", t: "Curves, fluted walls and arches." },
    { id: "Timeless", t: "Panelling, rolled arms, framed art." }
  ];
  var SPACING = [
    { id: "Airy", s: .84 }, { id: "Balanced", s: 1 }, { id: "Cosy", s: 1.06 }
  ];
  var LIGHTS = [
    { id: "Day", i: "sun", sky: ["#bfe0f0", "#f3ecd9"], dark: 0, warm: 0, glow: 0, beam: .5, beamC: "#fff6dc", dc: "#0c1230", stars: 0 },
    { id: "Golden hour", i: "brightness-alt-high", sky: ["#ff9f5a", "#ffe2b0"], dark: .12, warm: .2, glow: .45, beam: .6, beamC: "#ffc47a", dc: "#4a1d0a", stars: 0 },
    { id: "Evening", i: "moon-stars", sky: ["#101a35", "#2c3558"], dark: .6, warm: 0, glow: 1, beam: 0, beamC: "#fff6dc", dc: "#0a1030", stars: 1 }
  ];
  var DECOR = ["Minimal", "Light", "Balanced", "Layered", "Full"];

  var host, svg, S = { wall: 1, wallC: null, floor: 2, style: 1, spacing: 1, decor: 2, light: 0 };
  var NS = "http://www.w3.org/2000/svg";
  var el = {};

  function q(s) { return host.querySelector(s); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------------- the room ---------------- */
  function planks() {
    var s = "", i;
    for (i = -4; i <= 14; i++) { var xt = i * 80 + 20; s += '<line x1="' + xt + '" y1="410" x2="' + (500 + (xt - 500) * 2.3) + '" y2="600"/>'; }
    return s;
  }
  function terrazzo() {
    var r = rng(42), s = "", cols = ["#b9a68a", "#8a6f55", "#d6c7ae", "#6e5a49", "#c0a98b", "#f4efe6"];
    for (var i = 0; i < 170; i++) {
      var x = r() * 1000, y = 410 + r() * 190, w = 3 + r() * 9, h = 2 + r() * 6, rot = r() * 180;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="1.5" fill="' + cols[(r() * cols.length) | 0] + '" opacity=".85" transform="rotate(' + rot.toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    return s;
  }
  function slats() { var s = ""; for (var i = 0; i < 18; i++) { s += '<rect x="' + (370 + i * 36) + '" y="26" width="14" height="384" rx="2"/>'; } return s; }

  function furniture() {
    return '' +
    /* ---------- sofas (one per style) ---------- */
    '<g id="rdSofa-Minimal" class="rd-st">' +
      '<rect x="300" y="438" width="400" height="74" rx="5" fill="#4b4540"/><rect x="312" y="396" width="376" height="52" rx="5" fill="#5b544e"/>' +
      '<rect x="314" y="436" width="184" height="42" rx="4" fill="#6a625b"/><rect x="502" y="436" width="184" height="42" rx="4" fill="#6a625b"/>' +
      '<rect x="318" y="510" width="9" height="22" fill="#1f1b19"/><rect x="673" y="510" width="9" height="22" fill="#1f1b19"/></g>' +
    '<g id="rdSofa-Modern" class="rd-st">' +
      '<path d="M290 500 Q290 404 384 404 H616 Q710 404 710 500 V516 H290Z" fill="#e8dfd0"/><path d="M318 508 Q318 438 384 438 H616 Q682 438 682 508Z" fill="#f4ede0"/>' +
      '<path d="M290 500 Q290 404 384 404 H616 Q710 404 710 500" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="3"/>' +
      '<rect x="306" y="514" width="11" height="20" rx="5" fill="#5a4636"/><rect x="683" y="514" width="11" height="20" rx="5" fill="#5a4636"/></g>' +
    '<g id="rdSofa-Timeless" class="rd-st">' +
      '<rect x="298" y="438" width="404" height="80" rx="12" fill="#6c4a3c"/><rect x="314" y="400" width="372" height="56" rx="15" fill="#7d5848"/>' +
      '<rect x="282" y="424" width="46" height="94" rx="21" fill="#7d5848"/><rect x="672" y="424" width="46" height="94" rx="21" fill="#7d5848"/>' +
      '<rect x="336" y="448" width="150" height="50" rx="11" fill="#8d6858"/><rect x="514" y="448" width="150" height="50" rx="11" fill="#8d6858"/>' +
      '<g fill="#c9a05a"><circle cx="360" cy="472" r="2.6"/><circle cx="392" cy="472" r="2.6"/><circle cx="424" cy="472" r="2.6"/><circle cx="540" cy="472" r="2.6"/><circle cx="572" cy="472" r="2.6"/><circle cx="604" cy="472" r="2.6"/></g>' +
      '<rect x="300" y="518" width="15" height="18" fill="#3d2a22"/><rect x="685" y="518" width="15" height="18" fill="#3d2a22"/></g>' +
    /* ---------- coffee tables ---------- */
    '<g id="rdTable-Minimal" class="rd-st"><rect x="400" y="552" width="200" height="11" rx="3" fill="#2c2623"/><rect x="418" y="562" width="6" height="26" fill="#2c2623"/><rect x="576" y="562" width="6" height="26" fill="#2c2623"/></g>' +
    '<g id="rdTable-Modern" class="rd-st"><ellipse cx="500" cy="571" rx="96" ry="15" fill="#d8c8b0"/><ellipse cx="500" cy="565" rx="96" ry="15" fill="#efe3cf"/><rect x="494" y="570" width="12" height="20" fill="#bfa98a"/></g>' +
    '<g id="rdTable-Timeless" class="rd-st"><rect x="396" y="550" width="208" height="12" rx="3" fill="#5a3b2d"/><rect x="404" y="561" width="192" height="6" fill="#43291f"/><rect x="408" y="566" width="9" height="26" rx="3" fill="#43291f"/><rect x="583" y="566" width="9" height="26" rx="3" fill="#43291f"/></g>' +
    '<g id="rdA2" class="rd-ac"><rect x="452" y="540" width="52" height="7" fill="#c9a05a"/><rect x="456" y="533" width="44" height="7" fill="#7a3f31"/><ellipse cx="556" cy="548" rx="24" ry="5" fill="#2a2523"/><path d="M536 548 Q556 524 576 548Z" fill="#c9a05a"/></g>' +
    '<g id="rdA3" class="rd-ac"><g transform="rotate(-9 344 448)"><rect x="318" y="418" width="56" height="52" rx="10" fill="#b5705c"/></g><g transform="rotate(8 656 448)"><rect x="628" y="420" width="56" height="50" rx="10" fill="#d9c8b0"/></g></g>' +
    '<g id="rdA5" class="rd-ac"><path d="M672 420 q22 4 26 40 q4 36 -2 60 l-30 0 q10 -50 -8 -90z" fill="#c9a05a" opacity=".9"/></g>' +
    /* ---------- cosy extras: armchair + ottoman ---------- */
    '<g id="rdCosy" class="rd-sp">' +
      '<rect x="744" y="446" width="132" height="76" rx="14" fill="#a47a64"/><rect x="752" y="412" width="116" height="52" rx="14" fill="#b58b74"/><rect x="738" y="440" width="26" height="80" rx="12" fill="#b58b74"/><rect x="856" y="440" width="26" height="80" rx="12" fill="#b58b74"/>' +
      '<rect x="760" y="462" width="100" height="40" rx="9" fill="#c19a83"/><rect x="752" y="520" width="9" height="16" fill="#3d2a22"/><rect x="859" y="520" width="9" height="16" fill="#3d2a22"/>' +
      '<ellipse cx="660" cy="566" rx="34" ry="11" fill="#8d6858"/><rect x="626" y="566" width="68" height="20" rx="8" fill="#a47a64"/><ellipse cx="660" cy="566" rx="34" ry="11" fill="#b58b74"/></g>' +
    /* ---------- accessories, revealed by the Decor slider ---------- */
    '<g id="rdA1" class="rd-ac">' +                                    /* plant by the window */
      '<rect x="62" y="482" width="46" height="52" rx="5" fill="#8a4a3a"/><path d="M85 482 q-34 -44 -8 -92 q9 46 8 92z M85 482 q10 -58 42 -80 q-7 54 -42 80z M85 482 q-22 -22 -48 -24 q16 -16 48 24z M85 482 q24 -34 52 -34 q-14 24 -52 34z" fill="#5d7048"/></g>' +


    '<g id="rdA4" class="rd-ac"><rect x="700" y="196" width="230" height="7" fill="#3a302a"/><rect x="718" y="150" width="14" height="46" fill="#c9a05a"/><rect x="734" y="162" width="12" height="34" fill="#7a3f31"/><rect x="748" y="170" width="10" height="26" fill="#d9c8b0"/>' +
      '<path d="M860 196 q-10 -34 6 -52 q2 28 -6 52z M860 196 q14 -26 34 -28 q-12 22 -34 28z" fill="#5d7048"/><rect x="848" y="170" width="24" height="26" rx="4" fill="#8a4a3a"/></g>' +

    /* floor lamp (always) */
    '<g id="rdLamp"><rect x="902" y="276" width="5" height="256" fill="#2a2523"/><ellipse cx="904" cy="534" rx="26" ry="6" fill="#2a2523"/><path d="M874 276 L936 276 L924 232 L886 232 Z" fill="#f0dcae" stroke="#2a2523" stroke-width="2"/></g>';
  }

  function build() {
    var r = rng(9), stars = "";
    for (var i = 0; i < 14; i++) { stars += '<circle cx="' + (92 + r() * 130).toFixed(0) + '" cy="' + (80 + r() * 90).toFixed(0) + '" r="' + (0.8 + r() * 1.3).toFixed(1) + '"/>'; }
    var floorShapes = '' +
      '<g id="rdWood" class="rd-fk"><rect x="0" y="410" width="1000" height="190" filter="url(#rdFWood)"/></g>' +
      '<g id="rdMarbleL" class="rd-fk"><rect x="0" y="410" width="1000" height="190" filter="url(#rdFMarbleL)"/></g>' +
      '<g id="rdMarbleD" class="rd-fk"><rect x="0" y="410" width="1000" height="190" filter="url(#rdFMarbleD)"/></g>' +
      '<g id="rdStone" class="rd-fk"><rect x="0" y="410" width="1000" height="190" filter="url(#rdFStone)"/></g>' +
      '<g id="rdTerr" class="rd-fk">' + terrazzo() + '</g>';
    return '' +
    '<svg class="rd__svg" viewBox="0 0 1000 600" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Interactive room design preview">' +
    '<defs>' +
      '<filter id="rdFWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.5" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .04  1.7 0 0 0 -.62"/></filter>' +
      '<filter id="rdFMarbleL" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.005 0.02" numOctaves="4" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 .42  0 0 0 0 .4  0 0 0 0 .38  -3.6 0 0 0 .62"/></filter>' +
      '<filter id="rdFMarbleD" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.005 0.02" numOctaves="4" seed="23"/><feColorMatrix type="matrix" values="0 0 0 0 .86  0 0 0 0 .77  0 0 0 0 .56  -3.6 0 0 0 .66"/></filter>' +
      '<filter id="rdFStone" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 .12  0 0 0 0 .12  0 0 0 0 .12  1.5 0 0 0 -.52"/></filter>' +
      '<filter id="rdFWall" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .16 0"/></filter>' +
      '<filter id="rdBlurL" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter><filter id="rdBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<linearGradient id="rdWallLight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' +
      '<linearGradient id="rdFloorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>' +
      '<linearGradient id="rdGloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".35" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="rdFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="rdMask"><rect x="0" y="520" width="1000" height="80" fill="url(#rdFade)"/></mask>' +
      '<clipPath id="rdFloorClip"><rect x="0" y="410" width="1000" height="190"/></clipPath>' +
      '<linearGradient id="rdSky" x1="0" y1="0" x2="0" y2="1"><stop id="rdSky0" offset="0" stop-color="#bfe0f0"/><stop id="rdSky1" offset="1" stop-color="#f3ecd9"/></linearGradient>' +
      '<radialGradient id="rdGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffbf73" stop-opacity=".35"/><stop offset="1" stop-color="#ffbf73" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rdCove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></linearGradient>' +
    '</defs>' +
    /* wall */
    '<rect id="rdWall" x="0" y="0" width="1000" height="412" fill="#aebb98"/>' +
    '<rect x="0" y="0" width="1000" height="412" filter="url(#rdFWall)"/>' +
    /* style wall treatments */
    '<g id="rdW-Modern" class="rd-st" fill="#000" opacity="0">' + slats() + '</g>' +
    '<g id="rdW-Timeless" class="rd-st" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="2.5"><rect x="330" y="214" width="150" height="150"/><rect x="515" y="214" width="150" height="150"/><rect x="700" y="214" width="150" height="150"/><rect x="876" y="214" width="110" height="150"/><line x1="330" y1="198" x2="1000" y2="198" stroke-width="5"/><line x1="330" y1="376" x2="1000" y2="376" stroke-width="5"/></g>' +
    '<rect x="0" y="0" width="1000" height="412" fill="url(#rdWallLight)"/>' +
    '<rect id="rdSkirt" x="0" y="396" width="1000" height="16" fill="#000" opacity=".12"/>' +
    /* ceiling cove light */
    '<rect x="0" y="0" width="1000" height="34" fill="#000" opacity=".1"/><rect id="rdCove" x="0" y="0" width="1000" height="60" fill="url(#rdCove)" opacity="0"/>' +
    /* window + curtains */
    '<g><rect x="70" y="60" width="190" height="282" fill="#2a2523"/><rect x="80" y="70" width="170" height="262" fill="url(#rdSky)"/>' +
      '<g id="rdStars" fill="#fff" opacity="0">' + stars + '</g><circle id="rdMoon" cx="206" cy="118" r="15" fill="#f6f0dc" opacity="0"/>' +
      '<rect x="162" y="70" width="5" height="262" fill="#2a2523"/><rect x="80" y="196" width="170" height="5" fill="#2a2523"/>' +
      '<rect x="46" y="50" width="238" height="6" fill="#2a2523"/><path d="M52 56 H120 V352 Q92 340 52 352Z" fill="#fff" opacity=".3"/><path d="M212 56 H280 V352 Q248 340 212 352Z" fill="#fff" opacity=".3"/></g>' +
    /* wall art per style + modern pendant */
    '<g id="rdD-Minimal" class="rd-st"><rect x="440" y="88" width="190" height="132" fill="#f7f3ec" stroke="#2a2523" stroke-width="4"/><path d="M468 190 Q520 118 574 176 T612 140" fill="none" stroke="#2a2523" stroke-width="3"/></g>' +
    '<g id="rdD-Modern" class="rd-st"><path d="M432 250 V150 a60 60 0 0 1 120 0 V250 Z" fill="#e7e1d6" stroke="#b98a5e" stroke-width="7"/><path d="M448 244 V152 a44 44 0 0 1 88 0 V244 Z" fill="#fff" opacity=".4"/>' +
      '<line x1="640" y1="0" x2="640" y2="110" stroke="#2a2523" stroke-width="2"/><circle cx="640" cy="136" r="26" fill="#ecd29a" stroke="#2a2523" stroke-width="2.4"/></g>' +
    '<g id="rdD-Timeless" class="rd-st"><rect x="396" y="86" width="116" height="148" fill="#f6f0e4" stroke="#8a6a3a" stroke-width="8"/><rect x="414" y="104" width="80" height="112" fill="#c9a05a" opacity=".5"/><circle cx="454" cy="146" r="22" fill="#8a4a3a" opacity=".8"/>' +
      '<rect x="534" y="116" width="76" height="98" fill="#f6f0e4" stroke="#8a6a3a" stroke-width="7"/><path d="M546 198 L574 154 L598 184 L604 176 L604 202 L546 202Z" fill="#6c7a58" opacity=".8"/>' +
      '<path d="M690 120 q-15 0 -15 15 v16 h30 v-16 q0 -15 -15 -15z" fill="#c9a05a"/><rect x="683" y="150" width="14" height="22" fill="#8a6a3a"/></g>' +
    '<g id="rdA4w"></g>' +
    '<polygon id="rdBeam" points="250,74 250,334 640,412 330,412" fill="#fff6dc" opacity=".5" filter="url(#rdBlurL)"/>' +
    /* floor */
    '<g clip-path="url(#rdFloorClip)"><rect id="rdFloor" x="0" y="410" width="1000" height="190" fill="#ece9e3"/>' + floorShapes +
      '<g id="rdLWood" class="rd-fl" stroke="#000" stroke-opacity=".28" stroke-width="1.4">' + planks() + '<line x1="0" y1="440" x2="1000" y2="440"/><line x1="0" y1="490" x2="1000" y2="490"/><line x1="0" y1="556" x2="1000" y2="556"/></g>' +
      '<g id="rdLMarble" class="rd-fl" stroke="#000" stroke-opacity=".16" stroke-width="1.4"><line x1="0" y1="476" x2="1000" y2="476"/><line x1="0" y1="548" x2="1000" y2="548"/><line x1="250" y1="410" x2="-60" y2="600"/><line x1="500" y1="410" x2="500" y2="600"/><line x1="750" y1="410" x2="1060" y2="600"/></g>' +
      '<g id="rdLStone" class="rd-fl" stroke="#000" stroke-opacity=".3" stroke-width="1.6"><line x1="0" y1="452" x2="1000" y2="452"/><line x1="0" y1="502" x2="1000" y2="502"/><line x1="0" y1="566" x2="1000" y2="566"/>' + planks() + '</g>' +
      '<rect x="0" y="410" width="1000" height="190" fill="url(#rdFloorShade)"/>' +
      '<polygon id="rdPatch" points="90,418 262,418 450,600 20,600" fill="#fff6dc" opacity=".16" filter="url(#rdBlurL)"/>' +
      '<rect id="rdGlossR" x="0" y="410" width="1000" height="190" fill="url(#rdGloss)" opacity=".2"/>' +
      '<g id="rdRefl" opacity="0" mask="url(#rdMask)"><g transform="translate(0 1040) scale(1 -1)"><use href="#rdFurn" xlink:href="#rdFurn"/></g></g>' +
    '</g>' +
    /* rug (under furniture) */
    '<g id="rdRug"><ellipse id="rdRugE" cx="500" cy="556" rx="300" ry="38" fill="#d9c6a8"/><ellipse id="rdRugI" cx="500" cy="556" rx="262" ry="29" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/></g>' +
    /* soft shadows */
    '<g id="rdShadows"><ellipse cx="500" cy="534" rx="230" ry="12" fill="#000" opacity=".28" filter="url(#rdBlur)"/><ellipse cx="904" cy="536" rx="40" ry="8" fill="#000" opacity=".28" filter="url(#rdBlur)"/></g>' +
    /* furniture */
    '<g id="rdFurn"><g id="rdMain" style="transform-box:view-box;transform-origin:500px 536px;transition:transform .7s cubic-bezier(.2,.7,.2,1)">' + furniture().replace('<g id="rdCosy"', '</g><g id="rdCosy"').replace('<g id="rdA1"', '<g id="rdA1"') + '</g>' +
    /* light patch + atmosphere */
    '<rect id="rdWarm" x="0" y="0" width="1000" height="600" fill="#ff8a3d" opacity="0" style="mix-blend-mode:multiply"/>' +
    '<rect id="rdDark" x="0" y="0" width="1000" height="600" fill="#0c1230" opacity="0"/>' +
    '<circle id="rdG1" cx="904" cy="252" r="230" fill="url(#rdGlow)" opacity="0" style="mix-blend-mode:screen"/>' +
    '<circle id="rdG2" cx="640" cy="136" r="150" fill="url(#rdGlow)" opacity="0" style="mix-blend-mode:screen"/>' +
    '</svg>';
  }

  /* ---------------- apply state ---------------- */
  function $id(i) { return svg.querySelector("#" + i); }
  function op(node, v) { if (node) { node.style.opacity = v; } }
  function apply() {
    var wallC = S.wallC || PAINTS[S.wall].c, fl = FLOORS[S.floor], st = STYLES[S.style].id, sp = SPACING[S.spacing], lt = LIGHTS[S.light];
    $id("rdWall").style.fill = wallC;
    $id("rdFloor").style.fill = fl.c;
    /* floor materials */
    var map = { wood: ["rdWood", "rdLWood"], marbleL: ["rdMarbleL", "rdLMarble"], marbleD: ["rdMarbleD", "rdLMarble"], stone: ["rdStone", "rdLStone"], terrazzo: ["rdTerr", null] };
    svg.querySelectorAll(".rd-fk, .rd-fl").forEach(function (n) { op(n, 0); });
    op($id(map[fl.k][0]), 1); if (map[fl.k][1]) { op($id(map[fl.k][1]), 1); }
    $id("rdGlossR").style.opacity = fl.gloss;
    var refl = (fl.k === "marbleL" || fl.k === "marbleD") ? .34 : (fl.k === "wood" && fl.n === "Walnut" ? .1 : 0);
    op($id("rdRefl"), refl);
    /* style */
    ["Minimal", "Modern", "Timeless"].forEach(function (n) {
      var on = n === st ? 1 : 0;
      ["rdSofa-", "rdTable-", "rdD-"].forEach(function (p) { op($id(p + n), on); });
    });
    op($id("rdW-Modern"), st === "Modern" ? 0.14 : 0); op($id("rdW-Timeless"), st === "Timeless" ? 1 : 0);
    /* spacing */
    $id("rdMain").style.transform = "scale(" + sp.s + ")";
    var cosy = S.spacing === 2 ? 1 : 0;
    op($id("rdCosy"), cosy);
    $id("rdRugE").setAttribute("rx", S.spacing === 0 ? 210 : (S.spacing === 1 ? 300 : 350));
    $id("rdRugI").setAttribute("rx", S.spacing === 0 ? 176 : (S.spacing === 1 ? 262 : 312));
    var rug = { Minimal: "#b9ab97", Modern: "#e0d3bd", Timeless: "#9d6f55" }[st];
    $id("rdRugE").style.fill = rug;
    /* decor level 0..4 */
    for (var i = 1; i <= 5; i++) { var a = $id("rdA" + i); if (a) { op(a, S.decor >= Math.min(i, 4) && !(i === 5 && S.decor < 4) ? 1 : 0); } }
    /* light */
    $id("rdSky0").setAttribute("stop-color", lt.sky[0]); $id("rdSky1").setAttribute("stop-color", lt.sky[1]);
    op($id("rdStars"), lt.stars); op($id("rdMoon"), lt.stars);
    $id("rdDark").style.opacity = lt.dark; $id("rdDark").style.fill = lt.dc;
    $id("rdWarm").style.opacity = lt.warm;
    $id("rdG1").style.opacity = lt.glow; $id("rdG2").style.opacity = st === "Modern" ? lt.glow * .9 : 0;
    $id("rdCove").style.opacity = S.light === 2 ? 1 : (S.light === 1 ? .35 : 0);
    $id("rdBeam").style.opacity = lt.beam * .7; $id("rdBeam").style.fill = lt.beamC;
    $id("rdPatch").style.opacity = S.light === 2 ? 0 : (S.light === 1 ? .22 : .16);
    $id("rdPatch").style.fill = lt.beamC;
    /* labels + controls */
    q(".rd__tag").textContent = (S.wallC ? "Custom" : PAINTS[S.wall].n) + " · " + fl.n + " · " + st + " · " + sp.id + " · " + lt.id;
    host.querySelectorAll("[data-k]").forEach(function (g) {
      var k = g.dataset.k;
      g.querySelectorAll("[data-i]").forEach(function (b) { var on = (k === "wall" ? (!S.wallC && +b.dataset.i === S.wall) : +b.dataset.i === S[k]); b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
    });
    q(".rd__panel output").textContent = DECOR[S.decor];
    /* current choice next to each heading (spec-sheet style) */
    var vals = { wall: S.wallC ? "Custom " + S.wallC : PAINTS[S.wall].n, floor: fl.n, style: st, spacing: sp.id, light: lt.id };
    host.querySelectorAll(".rd__val[data-v]").forEach(function (v) { v.textContent = vals[v.dataset.v] || ""; });
  }

  function summary() {
    return (S.wallC ? "custom colour" : PAINTS[S.wall].n.toLowerCase()) + " walls, " + FLOORS[S.floor].n.toLowerCase() + " floor, " + STYLES[S.style].id.toLowerCase() + " style, " + SPACING[S.spacing].id.toLowerCase() + " spacing, " + DECOR[S.decor].toLowerCase() + " decor, " + LIGHTS[S.light].id.toLowerCase() + " light";
  }

  function download() {
    var c = svg.cloneNode(true); c.setAttribute("width", 2000); c.setAttribute("height", 1200);
    var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
    var img = new Image();
    img.onload = function () {
      var cv = document.createElement("canvas"); cv.width = 2000; cv.height = 1200; var x = cv.getContext("2d"); x.drawImage(img, 0, 0, 2000, 1200);
      x.fillStyle = "rgba(28,26,25,.75)"; x.fillRect(0, 1150, 520, 50); x.fillStyle = "#fff"; x.font = "600 22px sans-serif"; x.fillText("STUDIO ETARA · ROOM STUDIO", 24, 1182);
      cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-studio-etara-room.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, "image/png");
    };
    img.src = url;
  }

  function mount(node) {
    host = node;
    host.innerHTML = '' +
    '<div class="rs__left"><div class="rd__stage">' + build() + '<span class="rd__tag rs__tag"></span></div></div>' +
    '<div class="rs__panel rd__panel">' +
      '<p class="rd__intro">Six choices, one room. Change anything and watch it update.</p>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">01</span><span class="rs__label">Walls</span><em class="rd__val" data-v="wall"></em></div><div class="rs__sw" data-k="wall">' +
        PAINTS.map(function (p, i) { return '<button type="button" class="rs__swatch" style="--sw:' + p.c + '" data-i="' + i + '" aria-label="' + p.n + '" title="' + p.n + '"></button>'; }).join("") +
        '<label class="rs__swatch rs__swatch--custom" title="Any colour"><input type="color" value="#9fb4c7"><i class="bi bi-plus-lg"></i></label></div></div>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">02</span><span class="rs__label">Floor</span><em class="rd__val" data-v="floor"></em></div><div class="rs__sw rd__floors" data-k="floor">' +
        FLOORS.map(function (f, i) { return '<button type="button" class="rd__floor" data-i="' + i + '" aria-label="' + f.n + '"><span style="background:' + f.sw + '"></span><small>' + f.n + '</small></button>'; }).join("") + '</div></div>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">03</span><span class="rs__label">Style</span><em class="rd__val" data-v="style"></em></div><div class="rs__opts rs__opts--col" data-k="style">' +
        STYLES.map(function (s, i) { return '<button type="button" class="rs__opt" data-i="' + i + '"><span class="rd__mark" aria-hidden="true"></span><b>' + s.id + '</b><small>' + s.t + '</small></button>'; }).join("") + '</div></div>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">04</span><span class="rs__label">Spacing</span><em class="rd__val" data-v="spacing"></em></div><div class="rs__toggle" data-k="spacing">' +
        SPACING.map(function (s, i) { return '<button type="button" class="rs__opt" data-i="' + i + '">' + s.id + '</button>'; }).join("") + '</div></div>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">05</span><label class="rs__label" for="rdDecor">Decor</label><em class="rd__val"><output></output></em></div><div class="rd__decor"><input id="rdDecor" type="range" min="0" max="4" value="2" aria-describedby="rdDecorHint"><span class="rd__ticks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span id="rdDecorHint">Minimal</span><span>Layered</span></div></div>' +
      '<div class="rs__group"><div class="rd__head"><span class="rd__no">06</span><span class="rs__label">Light</span><em class="rd__val" data-v="light"></em></div><div class="rs__toggle" data-k="light">' +
        LIGHTS.map(function (l, i) { return '<button type="button" class="rs__opt" data-i="' + i + '"><i class="bi bi-' + l.i + '"></i> ' + l.id + '</button>'; }).join("") + '</div></div>' +
      '<div class="rs__actions"><button type="button" class="btn-etara btn-etara--terracotta rd__go">Start a project with this look <i class="bi bi-arrow-right"></i></button>' +
        '<div class="rs__links"><button type="button" class="rs__lnk" data-act="rand"><i class="bi bi-shuffle"></i> Surprise me</button><button type="button" class="rs__lnk" data-act="dl"><i class="bi bi-download"></i> Download</button></div></div>' +
    '</div>';
    svg = host.querySelector(".rd__svg");
    host.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) { return; }
      var g = b.closest("[data-k]");
      if (g && b.dataset.i != null) { var k = g.dataset.k; S[k] = +b.dataset.i; if (k === "wall") { S.wallC = null; } apply(); return; }
      if (b.dataset.act === "dl") { download(); }
      else if (b.dataset.act === "rand") {
        S.wall = (Math.random() * PAINTS.length) | 0; S.wallC = null; S.floor = (Math.random() * FLOORS.length) | 0; S.style = (Math.random() * 3) | 0;
        S.spacing = (Math.random() * 3) | 0; S.decor = (Math.random() * 5) | 0; S.light = (Math.random() * 3) | 0; q("#rdDecor").value = S.decor; apply();
      } else if (b.classList.contains("rd__go") && window.EtaraProjectModal) {
        window.EtaraProjectModal.open({ style: STYLES[S.style].id, note: "My look from the Room Studio: " + summary() + "." });
      }
    });
    q('input[type="color"]').addEventListener("input", function (e) { S.wallC = e.target.value; apply(); });
    q("#rdDecor").addEventListener("input", function (e) { S.decor = +e.target.value; apply(); });
    apply();
  }

  window.EtaraRoomDesigner = { mount: mount };
})();
