# Kamila's Journey — personal website

Trilingual (Kazakh / Russian / English) portfolio website of **Kamila Balabatyr**, 3rd-year
Information Systems student at KBTU. Built for TSIS #01 of the KBTU Software Engineering course
with AI coding assistants (Claude on claude.ai, then the chat agent in VS Code).

**Live (HTTPS):** https://kamilabalabatyr.infinityfreeapp.com

## Features
- One page, 8 numbered sections + hero: About, Experience, Projects, Skills, Education, Beyond work (hobbies, USA, moments), What's next, Contact + privacy
- Language switcher KZ | RU | EN in the header; choice kept in `localStorage` (`kb-lang`) and in the URL (`?lang=kk|ru|en`); scroll position is kept
- 3D/scroll animations with GSAP ScrollTrigger: hero "portal", 3D photo ring, fly-through, card reveals, lanyard badge with physics, 3D avatar that changes emotion with the cursor
- Graceful degradation: with `prefers-reduced-motion`, a blocked CDN or JavaScript turned off, all content stays readable
- Static files only: no build step, no backend, no database, no cookies, no trackers

## Structure
```
index.html            page markup (English text = no-JS fallback)
404.html              trilingual "page not found"
css/styles.css        all styles, mobile-first
js/main.js            1 language · 2 menu · 3 active nav · 4 back-to-top · 5 animations · 6 video · 7 badge · 8 avatar
i18n/{en,ru,kk}.json  flat key → string; en.json is the source of keys
images/               WebP photos (EXIF/GPS removed), avatar-*.webp, favicon.svg, qr-linkedin.svg
.htaccess             HTTPS redirect, 404 page, no directory listing (Apache / InfinityFree)
docs/                 sitemap, wireframes, UML (Mermaid sources in docs/uml/*.mmd + PNG)
tests/                automated acceptance tests T01–T17 (Playwright)
AGENTS.md             rules for AI coding agents
```

## Run locally
Translations are loaded with `fetch`, so use a local web server (not `file://`):
```bash
python3 -m http.server 8765      # in the project root → http://localhost:8765
```

## Tests
```bash
pip install playwright && python -m playwright install chromium
python3 tests/acceptance_tests.py                                   # local server on :8765
BASE_URL=https://kamilabalabatyr.infinityfreeapp.com python3 tests/acceptance_tests.py
```
All 17 tests pass on release v1.0 (results in `tests/test-results.json`).

## Deploy (InfinityFree, free)
1. Free InfinityFree account + free subdomain (`kamilabalabatyr.infinityfreeapp.com`).
2. Upload everything into `htdocs/` with the File Manager or FTP. The web editor cannot save `.htaccess`: upload it as `htaccess.txt` and rename.
3. Free subdomains are covered by InfinityFree's shared SSL certificate — open the `https://` address.
4. Check every language, section, the mobile layout and `/any-wrong-page` (shows 404.html).

## Licences and credits
- Code: MIT (see `LICENSE`).
- Photos and avatar images: © Kamila Balabatyr, all rights reserved. Group photos are published with the consent of the people shown; faces of people who were not asked are blurred; signatures on letters are blurred.
- USA map background: "USA Flag Map" by Lokal_Profil, Wikimedia Commons, CC BY-SA 2.5 (credited on the page).
- GSAP 3.12.5 + ScrollTrigger (GreenSock "no charge" standard licence) via cdnjs.
- Fonts Oswald and Inter (SIL Open Font License) via Google Fonts.
