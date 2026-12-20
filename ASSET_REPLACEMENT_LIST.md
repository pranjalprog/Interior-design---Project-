# Asset replacement list

All images in assets/images are generated PLACEHOLDERS, not client photos. Replace each file (keep the file name, or update the path in the HTML / data JSON).

| Placeholder file(s) | Where used | Needed from client | Ratio |
|---|---|---|---|
| split-studio-1..3.svg | Entry page left half | Interior video loop or photos | portrait/landscape, full half screen |
| split-stone-1..3.svg | Entry page right half | Stone/marble photos or video | full half screen |
| hero-1..4.svg | Home hero | Best interior videos/photos | 16:9 |
| svc-architecture, svc-interior, svc-planning, svc-execution | Services accordion + services page | One photo per service | 3:4 |
| proj-1..8.svg | Work gallery and grid | Real project photos (Siddham first) + names, locations, areas, years in data/projects.json | 3:4 |
| process-site.svg, project-final.svg | Project page, about slider | Site photo and finished photo of the same view | 4:3 |
| draw-1, draw-2, draw-3.svg | Drawing to reality | Plan/drawing, 3D render, final photo of one room | 4:3 to 3:2 |
| sub-1..3.svg | Minimal / Modern / Timeless | 3 portrait interior photos | 4:5 |
| room-niche.svg, room-media.svg | Explore a room | Portrait room photos; hotspot positions in data/rooms.json | 4:5 |
| mat-1..3.svg | Materials, Furniture, Finishing | 3 portrait photos | 3:4.4 |
| site-1..5.svg | Site photo reel | Black-and-white site photographs | 4:5 |
| team.svg, member-1..3.svg | About | Team photos, names and roles | 16:9 and 4:5 |

## Text still to confirm
- Phone, email, studio address: data/site.json and contact.html
- Real project names, locations, areas: data/projects.json
- Real testimonials: data/testimonials.json (current ones are dummy)
- Material and finish for each hotspot: data/rooms.json
- Exact brand colors and fonts (current values are estimated from the video)
- House of Stones URL: assets/js/config.js

## Update: photos and videos taken from the reference screen recording
Most placeholders were replaced with stills/clips cut from a 736x480 screen recording of the reference site, so they are LOW RESOLUTION (upscaled 3x). Replace them with the original files when you have them (keep the file names).
- New: assets/videos/hero-lamp.mp4 (home hero, slide 1), assets/videos/split-stone.mp4 (entry page, stone half, slide 1)
- Still placeholders (not shown in the recording): team.svg, member-1..3.svg, room-media.svg, site-5 (removed from the slideshow), hero images 2-4 are blur-framed stills.
- proj-5..8 reuse photos from other sections (dummy projects).

## Update 2: entry page
- Entry slides: Studio half = living-lamp, bedroom-panels, calm-design; Stone half = stone-a, split-stone-1, stone-b, stone-slab (assets/videos + assets/images). Add or remove <video data-slide> / <img data-slide> lines in index.html to change them.
- Slide speed: data-interval (ms) on each .split__bg in index.html. Slide direction: data-effect="slide-x" or "slide-y".
- Replace the clips with your original videos (same names, ~1080p, no sound, 4-8s loops) for full quality.

- Client videos added: living-lamp, bedroom-panels, calm-design (entry Studio half); wardrobe-curtain, exterior-night (home hero slides 2 and 3); process-partition (Designed in the studio reel, slide 1); room-niche (Explore a room, Niche wall tab; set in data/rooms.json "video").
- More client videos: reel (home, Designed in the studio) = process-partition, site-pe-chalte, process-vs-product, hand-tools-plan, site-diwali, site-craftsmanship, studio-team; home hero slide 4 = dream-home; entry Studio half also = bedroom-arch, dining-kitchen, exterior-corridor.

## Update 3: HD videos + new logo (v27)
- 9 clips re-cut from the client's ORIGINAL HD/4K videos: same shots, same timing, same file names, same size on screen, only sharper:
  hero-lamp, split-hero-lamp, sub-modern (from 7FD30AAA 4K + FRONT ELEVATION), exterior-corridor, split-exterior-corridor (FRONT ELEVATION),
  dream-home, sub-timeless (IMG_7375), split-dining-kitchen (IMG_0153), room-niche (ETARA HALL).
  Their posters (assets/images/p-*.jpg) were regenerated from the new first frame.
  exterior-corridor / split-exterior-corridor: the last 1.8 s (plant close-up) is not in any original, so the old low-res piece is kept there.
- Still low-res (no original found among the uploaded videos): wardrobe-curtain, split-wardrobe-curtain, split-bedroom-panels, process-partition,
  site-pe-chalte, hand-tools-plan, sub-minimal, stone-a, stone-b, stone-hand, stone-slab.
- Old files kept in _backup/ (videos-lowres-v26, posters-v26, icons-v26). Delete _backup/ before deploying.
- New logo (arch + S/E monogram) redrawn as vector: assets/icons/logo-mark.svg and the inline LOGO in assets/js/components.js.
- Before/after slider (home, about, project pages) now uses the client's real site photo of the lit-strip wall (assets/images/ba-site.jpg)
  and the same wall finished, taken from IMG_7375 at 10.7 s (assets/images/ba-final.jpg). The site photo was perspective-aligned to the
  finished frame so the shelf, strips and switch line up while dragging. process-site.jpg / project-final.jpg are untouched
  (still used by the project page hero placeholder and the "Try colours on a photo" tool). Old HTML in _backup/html-v26.
- Process steps (process.html + project.html, 01 Brief to 05 Final space) now show real studio images instead of hatch placeholders:
  step-brief.jpg (tape measure, from the studio reel hand-tools-plan), draw-1.jpg (plan), draw-2.jpg (3D view),
  step-execution.jpg (client site photo), ba-final.jpg (same wall finished). step-brief / draw-1 / draw-2 are low-res reel stills: replace with originals when available.
- Contact: phone +91 70230 11751, email etarastudio@gmail.com, WhatsApp +91 70230 11751 set in data/site.json (footer + contact card read it). Address: Bhilwara, Rajasthan. Enquiry alerts go to etarastudio@gmail.com and pranjaljain19022005@gmail.com (config.js studioEmail / backend studio_email, comma separated).
- Room designer panel restyled as a numbered "spec sheet" (CSS block "Room designer panel" at the end of components.css, scoped to .rd__panel).

## Update 4: professional Siddham photographs (v30)
- Client sent 20 professional photos of Siddham (A29I1399-A29I1908, 3648x5472). Low-res stills replaced, same file names and crop ratios:
  hero-1 (share image) 1614 · hero-2 (enquiry modal) 1490 · draw-3 1490 · mat-2 1663 · proj-1 1712 · proj-2 1614 · proj-3 1445 ·
  proj-4 1908 · proj-5 1399 · project-final (colour tool "Living room") 1520 · svc-architecture 1895 · svc-interior 1632. Old files in _backup/images-v28.
- New: Siddham gallery on project.html?id=siddham (12 photos in assets/images/siddham/, list = "gallery" in data/projects.json,
  rendered by assets/js/project-gallery.js; other projects show it as soon as they get a "gallery" list).
- Not replaced (no matching photo): construction/site images, stone images, team/member, room-niche, room-media (hotspot positions), sub-1/sub-3, mat-1/mat-3, svc-planning/execution, proj-6..8.

## Update 5: enquiries to WhatsApp
- assets/js/whatsapp-handoff.js: after a successful enquiry the thank-you screen shows "Send on WhatsApp", which opens a chat with
  the studio number (site.json "whatsapp") with all form details typed in. The visitor taps Send.
- Fully automatic WhatsApp alerts (no tap needed) need the backend: deploy backend/, set backendUrl in config.js,
  then /admin > Settings > WhatsApp (CallMeBot is free; Meta Cloud API / Twilio also supported).

## Update 6 (v36)
- All 8 projects in data/projects.json are named "Siddham" (owner's request). project.html default title = Siddham.
- "Start a project" modal: the side photo changes with every step (assets/images/brief/step-1..7.jpg, list ASIDE in project-modal.js):
  1 Siddham exterior · 2 plan sheet · 3 tape measure · 4 3D view · 5 Siddham lounge · 6 chair detail · 7 work in progress on site (last step + thank-you).
  Steps 2, 3, 4, 7 are low-res reel/screen stills: replace with originals when available (same file names).

## Update 7 (v37): 3D crew on the last brief step
- Step 07 (Review) and the thank-you screen of "Start a project" show an animated 3D scene over the photo:
  architect-model figures painting a wall (paint grows), laying tiles (tiles appear), carrying a plank, architect with a tablet.
- Files: assets/js/site-crew.js (three.js bundle, ~540 KB, loaded only from step 5, only with WebGL),
  assets/js/site-crew-loader.js (lazy load, show/hide), source tools/room3d/src/site-crew.js (npm run build:crew).
- Reduced motion: one still frame. No WebGL / load error: the step-7 photo stays. Mobile: the side panel is hidden as before.
