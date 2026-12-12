# Studio Etara - Frontend (HTML, CSS, Bootstrap 5, Vanilla JS)

## Run in VS Code
1. Open the `studio-etara` folder in VS Code.
2. Install the extension "Live Server".
3. Right-click `index.html` -> "Open with Live Server".
   (Do not double-click the HTML files: the site loads data/*.json with fetch(), which needs a server.)

## Contact form emails
The form needs the Flask backend in `backend/` (see backend/README.md). Run `python backend/app.py` and open http://127.0.0.1:5000.

## Pages
| File | What it is |
|---|---|
| index.html | Entry split screen: Studio Etara / House of Stones |
| home.html | Full home page (hero, services, work, drawing to reality, room explorer, about, testimonials, CTA) |
| work.html | All projects grid |
| project.html?id=siddham | Project story page (reads data/projects.json) |
| services.html | Service details + room explorer |
| process.html | Drawing to reality + 5 project steps |
| about.html | Studio story, team, testimonials |
| contact.html | Start a project form (front-end validation only) |
| house-of-stones.html | Temporary "coming soon" page |

## Folders
- assets/css: base.css (tokens, typography, buttons), components.css (shared pieces), pages.css (page-specific), responsive.css (breakpoints)
- assets/js: one file per feature (see the comment at the top of each file)
- assets/images: stills taken from the client videos (same file names as before). Replace with final client photos any time (see ASSET_REPLACEMENT_LIST.md)
- data: dummy JSON (projects, services, rooms, testimonials, site)

## Latest changes
- Header: always visible (fixed), frosted glass over the hero, solid after scroll, progress line (nav.js + components.css section 1)
- Landing: House of Stones gold logo (assets/icons/logo-hos.svg), centred above the title
- Services cards: labels are horizontal
- "Spaces we've designed": pinned right-to-left showcase (assets/js/hscroll.js); swipe row on tablet/mobile
- "The art of subtle living": heading + text centred
- "Explore a room": new palette (#explore variables in components.css)
- Contact page: styled studio card with WhatsApp + Instagram. WhatsApp number goes in data/site.json -> "whatsapp"

## Common changes
- House of Stones link: assets/js/config.js -> houseOfStonesUrl
- Contact details (footer): data/site.json
- Add a project: data/projects.json
- Colors and fonts: top of assets/css/base.css (:root)
- Future Flask API: assets/js/api.js (mock now, real fetch() commented inside)

## Deploy
Netlify or Vercel: drag the folder in, no build step needed.
- assets/js/media.js: plays a video only while it is on screen and is the active slide, pauses it otherwise, and shows the poster when the visitor prefers reduced motion or Save-Data is on
