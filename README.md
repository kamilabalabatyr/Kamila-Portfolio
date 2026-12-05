# Kamila's Journey — personal website

A trilingual (Kazakh / Russian / English), scroll-driven personal website of **Kamila Balabatyr**,
Information Systems student at KBTU. Built for TSIS #01 of the KBTU Software Engineering course
with an AI coding assistant (Claude), documented as a full engineering process.

## Features
- 10 sections: hero, roots, education, completed subjects, projects, experience, USA (Work and Travel), hobbies + moments, future plans, contact + privacy
- Language switcher KZ | RU | EN on every screen; choice saved in `localStorage` and in the URL (`?lang=kk|ru|en`)
- Cinematic scroll animations (GSAP ScrollTrigger): hero zoom-through, reveals, counters, pinned horizontal film strip
- Works without animations: `prefers-reduced-motion`, blocked CDN or disabled JavaScript still give a readable page
- Static files only: no build step, no backend, no database, no trackers

## Structure
```
index.html          page markup (English text = no-JS fallback)
404.html            trilingual "page not found"
css/styles.css      all styles, mobile-first
js/main.js          i18n, menu, active nav, back-to-top, animations
i18n/en.json        English strings (source of truth for keys)
i18n/ru.json        Russian strings
i18n/kk.json        Kazakh strings
images/             WebP photos (EXIF/GPS removed) + favicon.svg
.htaccess           HTTPS redirect, 404 page, security headers (Apache / InfinityFree)
AGENTS.md           instructions for AI coding agents
```

## Run locally
The translations are loaded with `fetch`, so open the site through a local web server, not `file://`:
```bash
cd kamila-site
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to InfinityFree (free)
1. Create a free InfinityFree account and a free subdomain.
2. Open the **File Manager** (or connect with FTP) and go to `htdocs/`.
3. Upload **all** files and folders from this project into `htdocs/` (including the hidden `.htaccess`).
4. In the InfinityFree control panel install the free SSL certificate, then open the `https://` address.
5. Check every language, every section, the mobile layout and `/any-wrong-page` (should show 404.html).

## Licence
- Code: MIT (see `LICENSE`).
- Photos: © Kamila Balabatyr, all rights reserved. Group photos are published with the consent of the people shown; faces of people who were not asked are blurred.
- Third-party: GSAP 3.12.5 (GreenSock standard licence, free to use) via cdnjs; fonts Cormorant Garamond and Inter (SIL Open Font License) via Google Fonts.
