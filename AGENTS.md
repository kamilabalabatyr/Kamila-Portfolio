# AGENTS.md — rules for AI coding agents working on this repository

## Scope
Personal website of Kamila Balabatyr (KBTU, Information Systems). Static site only.
Out of scope: backend, database, login/authentication, contact forms, analytics, paid services.

## File map
- `index.html` — all sections; every visible string has a `data-i18n*` key and English default text
- `css/styles.css` — mobile-first; animation start states only under `.anim`
- `js/main.js` — sections: 1 language, 2 mobile menu, 3 active nav, 4 back-to-top, 5 animations, 6 hobby video, 7 badge pendulum, 8 avatar emotions
- `i18n/{en,ru,kk}.json` — flat key → string; `en.json` is the source of truth
- `images/` — WebP only, metadata stripped, max 1600 px on the long side
- `404.html`, `.htaccess` — hosting (Apache/InfinityFree)
- `docs/` — sitemap, wireframes, UML (Mermaid `.mmd` sources)
- `tests/acceptance_tests.py` — Playwright acceptance tests T01–T17

## Commands
- Run: `python3 -m http.server 8765` in the project root, open http://localhost:8765
- Test: `python3 tests/acceptance_tests.py` (all 17 must pass before a release)
- Deploy: upload everything to InfinityFree `htdocs/` via File Manager or FTP

## Conventions
- No frameworks, no build step, no new dependencies without a reason written in the PR/commit.
- External resources allowed: cdnjs.cloudflare.com (GSAP), fonts.googleapis.com / fonts.gstatic.com. Do not add other third-party hosts without a reason.
- No inline `<script>` or `style=""` attributes in HTML (keeps a strict Content-Security-Policy possible).
- Content must be true. Never invent facts, numbers, grades, awards, links or testimonials. Never publish phone, address, grades or documents.
- New photo with other people → only with their consent, otherwise blur faces; strip EXIF/GPS.

## i18n rules
- Add a new string: add `data-i18n="section.key"` + English text in HTML, then the same key in all three JSON files.
- Attributes: `data-i18n-alt` (alt), `data-i18n-aria` (aria-label), `data-i18n-content` (meta content).
- Kazakh must use the Kazakh letters ә ғ қ ң ө ұ ү һ і. Translations are reviewed by the owner, not only by AI.
- `<html lang>` codes: `kk`, `ru`, `en`.

## Acceptance criteria (must stay true after every change)
- AC: all three JSON files have exactly the same keys.
- AC: language switch updates text, alt, aria-labels, `<title>`, meta description and `<html lang>` without reload and keeps the scroll position.
- AC: no horizontal page scroll from 360 px to 1920 px.
- AC: with `prefers-reduced-motion`, blocked CDN or disabled JS, all content is visible.
- AC: every image has alt text in all languages; keyboard focus is visible; first Tab = skip link.
- AC: external links use `rel="noopener noreferrer"`.
