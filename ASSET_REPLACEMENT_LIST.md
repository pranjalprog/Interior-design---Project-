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
