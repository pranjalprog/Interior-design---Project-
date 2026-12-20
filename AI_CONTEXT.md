# AI_CONTEXT.md - Studio Etara website (read this first)

Give this file to any AI assistant before asking it to change the project. It explains what the project is, how it is built, the design system, and the rules to follow.

## 1. What this is
Marketing website for **Studio Etara**, an architecture + interior design studio in **Bhilwara, Rajasthan, India**. Tagline: "The art of subtle living." Brand words: Minimal. Modern. Timeless.
A sister brand, **House of Stones** (stone/marble), has a placeholder "coming soon" page and a split entry screen.
Owner/developer speaks Hinglish (Hindi in English letters). Replying in Hinglish is welcome; code and comments stay in English.

## 2. Stack (no build step for the website)
- Static **HTML5 + CSS3 + vanilla JavaScript**. Bootstrap 5.3.3 (grid + a few components) and Bootstrap Icons 1.11.3 come from the jsDelivr CDN. Fonts from Google Fonts.
- Page content that changes lives in `data/*.json` and is rendered by small JS modules (fetch needs a web server: use VS Code "Live Server", never double-click the HTML).
- Optional **Flask + SQLite backend** in `backend/` (enquiries, email, WhatsApp, admin panel). The site works without it (falls back to EmailJS).
- One compiled file: `assets/js/room3d.js` (three.js bundle). Its source is `tools/room3d/src/room3d.js`; rebuild with `cd tools/room3d && npm install && npm run build`.
- Deploy: static folder to Netlify/Vercel/GitHub Pages; backend to a Python host (Render etc.). Git remote: github.com/pranjalprog/Interior-design---Project- (branch main).

## 3. Folder map
```
index.html            entry split screen (Studio Etara | House of Stones)
home.html             main home page
work.html             all projects grid            project.html?id=<id>  one project story
services.html         services detail              process.html          drawing to reality + 5 steps
about.html            studio story, team, feedback  contact.html         start-a-project form
house-of-stones.html  "coming soon" page
assets/css/   base.css (tokens, type, buttons, dark theme) | components.css (shared pieces) | pages.css (page-specific)
              responsive.css (breakpoints) | fx.css (scroll/3D effects layer, loaded last)
assets/js/    one file per feature (see section 6)
assets/images, assets/videos, assets/icons, assets/fonts
data/         site.json, projects.json, services.json, rooms.json, testimonials.json
backend/      app.py (Flask), templates/ + static/ (admin UI), legacy/ (the first, simple backend kept for reference)
tools/room3d/ source of the 3D room
frames/       reference screenshots (not used by the site)
README.md, ASSET_REPLACEMENT_LIST.md, README-EMAIL.txt, backend/README-BACKEND.md  existing docs
```

## 4. How a page is assembled
1. Each HTML page has `<div id="site-header"></div>` and `<div id="site-footer"></div>`. `components.js` injects the header (logo, nav, services dropdown, theme toggle, CTA) and footer (contact rows, Instagram) from `data/site.json`.
2. Content blocks are marked with hooks that JS fills or animates:
   - `data-render="services-accordion | projects-track | projects-grid | services-rows | testimonials | more-projects | jf-feedback"` (filled from JSON)
   - `data-slideshow` (crossfade hero/entry), `data-hscroll` (pinned horizontal gallery), `data-stepper` (sticky "drawing to reality"), `data-tabs`, `data-room` (explore a room hotspots), `data-room3d` (3D room), `data-room-studio` (palette playground)
   - `.reveal` (+ optional `data-delay`) fades an element in on scroll.
3. Scripts are `defer`red at the bottom of each page in this order: bootstrap, config, data, api, components, nav, reveal, fx, room3d-loader, slideshow, accordion, gallery, hscroll, stepper, hotspots, slider, tabs, testimonials, journal, services-page, project-page, forms, thankyou-walker, project-modal, room-designer, room-studio, media. `theme.js` is the only non-deferred script (in `<head>`).
4. Globals: `ETARA_CONFIG` (config.js), `EtaraData` (data.js: `get(name)`, `esc`), `EtaraAPI.submitInquiry` (api.js), `EtaraProjectModal.open({service,addon,style,note})`, `EtaraThanks.play(name, ref, title)`, `EtaraTheme`, `EtaraRoom3D.mount`, `EtaraRoomDesigner.mount`.

## 5. Home page section order (home.html)
hero (slideshow video) > #services (accordion, click a card for details) > #room-studio (Design a room / Try colours on a photo) > #work (pinned horizontal projects) > #room3d (WebGL room builds as you scroll) > #drawing-to-reality (sticky stepper) > #philosophy (scroll-scrubbed statement + blueprint line art + Minimal/Modern/Timeless trio) > #explore (room hotspots) > #details (materials/furniture/finishing) > #process (before/after slider, site reel) > #testimonials > CTA band.

## 6. JS modules (assets/js)
theme (light/dark, in head) | config | data | api (sends enquiry) | whatsapp-handoff (WhatsApp button after an enquiry) | site-crew-loader + site-crew (3D workers on the last brief step) | project-gallery (project photos + lightbox) | components (header+footer) | nav (frosted header, progress line) | reveal | fx (effects layer) | slideshow | media (video play only when visible) | accordion | gallery | hscroll | stepper | hotspots | slider | tabs | testimonials | journal | services-page | project-page | forms (contact page form) | project-modal (6-step brief) | thankyou-walker (animated Mr./Ms. thank-you) | room-designer | room-studio | room3d-loader + room3d.

## 7. Design system (tokens live in `:root` of base.css; dark values in `html[data-theme="dark"]`)
- Colors: cream `#eae3d9` page bg, sand `#ddd3c4` alt sections, offwhite `#f3eee7` cards/scrolled nav, terracotta `#8a4a3a` accent, terracotta-dark `#6f3a2d`, charcoal `#1c1a19` footer/dark buttons, ink `#2a2523` text, muted `#6f655e`, gold `#c9a05a` (House of Stones only). Dark mode swaps these (cream `#161312`, sand `#1f1b19`, offwhite `#27211f`, ink `#ece4d9`, terracotta `#bb6a52`).
- Fonts: **Cormorant Garamond** (serif headings, italic terracotta emphasis), **Inter** (body), **Space Mono** (small uppercase labels, eyebrows), **Syne** (House of Stones only).
- Layout tokens: `--gutter` (page padding), `--section-y` (section padding), `--nav-h: 72px`, `--ease`.
- Recurring patterns: `.eyebrow` mono label above a heading; `.display` large serif heading with an italic `<em>` accent word; `.section` / `.section--sand` / `.section--offwhite`; `.btn-etara` with `--terracotta` / `--dark` / `--outline` / `--light` / `--ghost` / `--gold` / `--cta` variants; `.frame` photo container with hover zoom; hairline borders `var(--line)`; square corners (no rounded cards); generous whitespace; photos/videos from real projects are the hero of every section.
- Use tokens (`var(--terracotta)`, `rgba(var(--ink-rgb), .2)`), never hard-coded colors, so dark mode keeps working.
- Effects layer: `html.fx` is set by theme.js unless the visitor prefers reduced motion. fx.css/fx.js add word-by-word heading reveals, hero camera tilt, doors that swing open, 3D tilt + glare on photos, cursor lamp-light, magnetic buttons, blueprint line art. They are additive: never rebuild or move page structure; add `data-fx="off"` to a heading to skip it.

## 8. Data files (edit content here, not in HTML)
- `site.json`: name, tagline, summary, phone, email, address, city, instagram, instagramUrl, whatsapp (values "To be added" are placeholders; footer/contact show them).
- `projects.json` (8): id, name, type, location, year, area, image, summary, video, poster. `project.html?id=<id>` reads one.
- `services.json` (4): id, no, title, short, long, points[], image, about, scope[] (4 bullets shown in the accordion detail panel).
- `rooms.json`: id, tab, image, video, hotspots[] (positions + material/finish text) for "Explore a room".
- `testimonials.json`: quote, name, place, image (names are placeholders).

## 9. The enquiry flow
`project-modal.js` (6 steps + review: space, needs, details, budget/timing, taste, contact incl. optional Mr./Ms.) or the contact page form > `EtaraAPI.submitInquiry(payload)` in api.js:
- If `ETARA_CONFIG.backendUrl` is set ("https://host" or "same-origin"): POST `/api/inquiries` on the Flask backend.
- Else: EmailJS REST call (keys in config.js) that emails a confirmation to the visitor only.
Success shows the reference number (ETR-YYYY-NNNN), the walking thank-you character (male/female by chosen title; random if none, never guessed from the name) and a confirmation email.

## 10. Backend (backend/app.py, Flask + SQLite)
- Public: `POST /api/inquiries` (validation, honeypot `website` field, rate limit 6 per 10 min per IP, CORS from setting `allowed_origins`), `GET /api/health`. It can also serve the whole website (`SERVE_SITE=1`; source and database folders are never served).
- On each enquiry: save > email studio > WhatsApp studio (CallMeBot | Meta Cloud API | Twilio) > confirmation email to client. Each step is logged; failures never block the form; "Resend" exists in admin.
- Admin (`/admin`, password, CSRF, login throttling): Dashboard, Enquiries (search/filter/export CSV), enquiry detail (status pipeline New > Contacted > Meeting > Proposal sent > Confirmed > In progress > Completed / On hold / Lost, notes, timeline, resend, delete), History (all events), Settings (studio email, SMTP, WhatsApp provider, test buttons, password).
- Tables: `enquiries`, `events`, `settings`. Config via admin Settings or env vars (`ADMIN_PASSWORD`, `SECRET_KEY`, `DATA_DIR`, `COOKIE_SECURE`, `ETARA_DRY_RUN`, `ETARA_<SETTING>`; old names SMTP_HOST, STUDIO_EMAIL... still work). Full guide: `backend/README-BACKEND.md`.

## 11. Rules for an AI editing this project
1. Do not restructure pages or rename ids/classes/data hooks without being asked. Make additive changes.
2. Content goes in `data/*.json` where a JSON exists; reuse tokens and existing component classes; keep serif + italic terracotta accent, mono eyebrows, square corners.
3. Every visual change must work in light and dark mode, on mobile, and with `prefers-reduced-motion`.
4. Keep JS dependency-free and in its own file with a header comment. New effects must fail silently (try/catch) and never hide content if JS fails.
5. Test through a local web server. Never commit secrets (`.env`, database, passwords). EmailJS public key in config.js is public by design.
6. Replace placeholders only with real client data. Never invent client facts (phone, address, testimonials, project details).
7. Ask the owner before changing anything that sends data (forms, backend, emails).

## 12. Known open items
Backend deploy guide: BACKEND-SETUP-STEPS.md (render.yaml at root, rootDir backend). api.js falls back to EmailJS when the backend is unreachable. Contact (site.json): +91 70230 11751, etarastudio@gmail.com (public), WhatsApp same number, address Bhilwara, Rajasthan. Enquiry alerts go to etarastudio@gmail.com and pranjaljain19022005@gmail.com (comma separated list). Logo: new arch + S/E monogram (assets/icons/logo-mark.svg; inline copy in components.js, keep both in sync). Placeholders listed in `CLIENT_CHECKLIST.md` and `ASSET_REPLACEMENT_LIST.md` (contact details, real project data/photos, testimonial names, team, final brand colors/fonts, House of Stones URL, domain). Many images/videos are low resolution stills cut from a screen recording; replace with originals keeping file names.
