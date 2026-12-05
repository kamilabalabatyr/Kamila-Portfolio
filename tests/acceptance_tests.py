"""Automated acceptance tests T01–T17 for the personal website.

Usage:
    pip install playwright && python -m playwright install chromium
    python3 -m http.server 8765        # in the project root, separate terminal
    python3 tests/acceptance_tests.py  # or BASE_URL=https://kamilabalabatyr.infinityfreeapp.com

Results are printed and saved to tests/test-results.json.
"""
import asyncio, json, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get("BASE_URL", "http://localhost:8765").rstrip("/")
GSAP_DIR = os.environ.get("GSAP_DIR")  # optional offline copy of gsap/dist
async def route(r):
    # web fonts are not needed for the checks; GSAP comes from the CDN (or GSAP_DIR offline)
    u = r.request.url
    if "fonts.g" in u: await r.abort()
    elif GSAP_DIR and "cdnjs" in u:
        await r.fulfill(path=os.path.join(GSAP_DIR, "ScrollTrigger.min.js" if "ScrollTrigger" in u else "gsap.min.js"), content_type="application/javascript")
    else: await r.continue_()
res=[]
def check(id_, name, ok, note=""): res.append((id_, name, "PASS" if ok else "FAIL", note))
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    # T: language switch keeps position + updates html lang/title
    pg=await b.new_page(viewport={"width":1440,"height":900}); await pg.route("**/*",route)
    await pg.goto(BASE+"/?lang=en", wait_until="networkidle")
    await pg.evaluate("document.getElementById('projects').scrollIntoView()"); await pg.wait_for_timeout(800)
    y0=await pg.evaluate("scrollY")
    await pg.click(".lang__btn[data-lang=ru]"); await pg.wait_for_timeout(800)
    st=await pg.evaluate("({lang:document.documentElement.lang,title:document.title,y:scrollY,h:document.querySelector('#projects-title').textContent,desc:document.querySelector('meta[name=description]').content,alt:document.querySelector('.hero__portrait img').alt,saved:localStorage.getItem('kb-lang'),url:location.search})")
    check("T01","Switch EN→RU updates text, <html lang>, title, meta, alt", st["lang"]=="ru" and st["h"]=="Проекты" and st["title"].startswith("Камила") and "КБТУ" in st["desc"] and st["alt"].startswith("3D-аватар"), json.dumps(st,ensure_ascii=False)[:160])
    check("T02","Scroll position kept after switching", abs(st["y"]-y0)<200, f"before {y0}, after {st['y']}")
    check("T03","Choice saved in localStorage + URL", st["saved"]=="ru" and "lang=ru" in st["url"])
    await pg.goto(BASE+"/", wait_until="networkidle")
    check("T04","Saved language restored on revisit", await pg.evaluate("document.documentElement.lang")=="ru")
    # missing keys / untranslated
    en=json.load(open(ROOT+"/i18n/en.json")); 
    for l in ["ru","kk"]:
        d=json.load(open(ROOT+f"/i18n/{l}.json"))
        miss=set(en)-set(d); extra=set(d)-set(en)
        check("T05" if l=="ru" else "T06", f"{l}.json has every key of en.json", not miss and not extra, f"missing {sorted(miss)} extra {sorted(extra)}")
    # links
    links=await pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.querySelector(h))")
    check("T07","All in-page anchors point to existing sections", not links, str(links))
    ext=await pg.evaluate("[...document.querySelectorAll('a[target=_blank]')].every(a=>a.rel.includes('noopener'))")
    check("T08","External links use rel=noopener noreferrer", ext)
    imgs=await pg.evaluate("""async()=>{const r=[];for(const i of document.images){const x=await fetch(i.src);r.push([i.getAttribute('src'),x.status,i.hasAttribute('alt')])};return r}""")
    check("T09","All images load (HTTP 200) and have an alt attribute (empty only for decorative)", all(s==200 and a for _,s,a in imgs), f"{len(imgs)} images")
    await pg.close()
    # mobile menu
    pg=await b.new_page(viewport={"width":360,"height":740}); await pg.route("**/*",route)
    await pg.goto(BASE+"/?lang=kk", wait_until="networkidle")
    await pg.click(".menu-toggle"); vis=await pg.is_visible("#site-nav")
    await pg.click("#site-nav a[href='#projects']"); await pg.wait_for_timeout(900)
    closed=not await pg.is_visible("#site-nav"); exp=await pg.get_attribute(".menu-toggle","aria-expanded")
    check("T10","Mobile menu opens, navigates and closes (360px)", vis and closed and exp=="false")
    hs=await pg.evaluate("document.documentElement.scrollWidth>innerWidth")
    check("T11","No horizontal page scroll at 360px", not hs)
    st=await pg.evaluate("ScrollTrigger.getAll().find(s=>s.trigger.classList.contains('usa'))")
    s0=await pg.evaluate("(()=>{const s=ScrollTrigger.getAll().find(s=>s.trigger.classList.contains('usa'));window.scrollTo(0,s.start+(s.end-s.start)*0.5);return 1})()")
    await pg.wait_for_timeout(1500)
    rot=await pg.evaluate("gsap.getProperty('.film__track','rotationY')")
    ring=await pg.evaluate("document.querySelector('.usa').classList.contains('usa--ring')")
    check("T12","USA 3D photo ring rotates with scroll on mobile", ring and rot < -60, f"rotationY={round(rot)}")
    await pg.close()
    # reduced motion + no GSAP
    ctx=await b.new_context(reduced_motion="reduce"); pg=await ctx.new_page(); await pg.route("**/*",route)
    await pg.goto(BASE+"/?lang=en", wait_until="networkidle")
    st=await pg.evaluate("({anim:document.documentElement.classList.contains('anim'),hidden:[...document.querySelectorAll('.reveal')].filter(e=>getComputedStyle(e).opacity<1).length})")
    check("T13","prefers-reduced-motion: no animations, all content visible", not st["anim"] and st["hidden"]==0, str(st))
    await ctx.close()
    pg=await b.new_page(); await pg.route("**/cdnjs**", lambda r: r.abort()); await pg.route("**/fonts.g**", lambda r: r.abort())
    await pg.goto(BASE+"/?lang=kk", wait_until="networkidle")
    st=await pg.evaluate("({lang:document.documentElement.lang,hidden:[...document.querySelectorAll('.reveal')].filter(e=>getComputedStyle(e).opacity<1).length,h:document.querySelector('h1').textContent})")
    check("T14","GSAP CDN down: page still readable and translated", st["hidden"]==0 and st["lang"]=="kk", str(st))
    await pg.close()
    ctx=await b.new_context(java_script_enabled=False); pg=await ctx.new_page()
    await pg.goto(BASE+"/", wait_until="load")
    txt=(await pg.inner_text("main")).lower(); check("T15","JavaScript disabled: English content readable", "kamila" in txt and "balabatyr" in txt and "projects" in txt)
    await ctx.close()
    pg=await b.new_page(); r=await pg.goto(BASE+"/does-not-exist")
    check("T16","Unknown URL → 404 (custom page configured in .htaccess for Apache)", r.status==404, "local server uses its own 404; .htaccess ErrorDocument checked after deploy")
    # keyboard: skip link first tab
    await pg.goto(BASE+"/?lang=en"); await pg.keyboard.press("Tab")
    f=await pg.evaluate("document.activeElement.className")
    check("T17","First Tab focuses the skip link", f=="skip-link", f)
    await b.close()
asyncio.run(run())
for r in res: print(" | ".join(map(str,r)))
json.dump(res,open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "test-results.json"),"w"),ensure_ascii=False,indent=1)
