/* =========================================================
   Kamila's Journey — main.js
   1. Language (i18n)      4. Back-to-top button
   2. Mobile menu          5. Animations (GSAP, optional)
   3. Active nav link
   The page is fully readable without this file: English text
   is in the HTML and all hidden animation states depend on the
   .anim class that is added only when GSAP is available.
   ========================================================= */
(function () {
  "use strict";

  const SUPPORTED = ["kk", "ru", "en"];
  const FALLBACK = "en";
  const STORAGE_KEY = "kb-lang";
  const root = document.documentElement;
  const cache = {};

  /* ---------- 1. LANGUAGE ---------- */

  // localStorage can throw (private mode, blocked storage) — never let it break the page
  function readStoredLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function storeLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  // Priority: ?lang= in URL → saved choice → browser language → English
  function detectLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (SUPPORTED.includes(fromUrl)) return fromUrl;
    const saved = readStoredLang();
    if (SUPPORTED.includes(saved)) return saved;
    const browser = (navigator.language || "").slice(0, 2).toLowerCase();
    return SUPPORTED.includes(browser) ? browser : FALLBACK;
  }

  async function loadDict(lang) {
    if (cache[lang]) return cache[lang];
    const res = await fetch("i18n/" + lang + ".json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Cannot load " + lang + ".json (" + res.status + ")");
    cache[lang] = await res.json();
    return cache[lang];
  }

  // Missing key → English → keep the text already in the HTML
  function t(dict, en, key) {
    if (dict && typeof dict[key] === "string") return dict[key];
    if (en && typeof en[key] === "string") return en[key];
    return null;
  }

  // Words for the rotating role line ("I build web apps / interfaces / ...")
  let roleWords = [];
  let roleIndex = 0;

  function applyDict(dict, en) {
    const words = t(dict, en, "hero.roleWords");
    if (words) {
      roleWords = words.split("|");
      roleIndex = 0;
      document.querySelector(".rotator__word").textContent = roleWords[0];
    }
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const v = t(dict, en, el.dataset.i18n);
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      const v = t(dict, en, el.dataset.i18nAlt);
      if (v !== null) el.setAttribute("alt", v);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const v = t(dict, en, el.dataset.i18nAria);
      if (v !== null) el.setAttribute("aria-label", v);
    });
    document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
      const v = t(dict, en, el.dataset.i18nContent);
      if (v !== null) el.setAttribute("content", v);
    });
  }

  async function setLang(lang, opts) {
    const keepY = window.scrollY;
    try {
      const en = await loadDict(FALLBACK);
      const dict = lang === FALLBACK ? en : await loadDict(lang);
      applyDict(dict, en);
    } catch (err) {
      // e.g. opened from file:// or a network error: English HTML stays visible
      console.warn("[i18n]", err.message);
      if (lang !== FALLBACK) return;
    }
    root.lang = lang;
    document.querySelectorAll(".lang__btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    storeLang(lang);
    if (!opts || !opts.initial) {
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    }
    // Text length changes between languages → keep the visitor in the same place
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
    window.scrollTo(0, keepY);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  document.querySelectorAll(".lang__btn").forEach(function (btn) {
    btn.addEventListener("click", function () { setLang(btn.dataset.lang); });
  });

  /* ---------- 2. MOBILE MENU ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");

  function closeMenu() {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
  });

  /* ---------- 3. ACTIVE NAV LINK ---------- */
  const links = Array.from(document.querySelectorAll(".nav__list a"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          const active = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) {
      const section = document.querySelector(a.getAttribute("href"));
      if (section) io.observe(section);
    });
  }

  /* ---------- 4. BACK TO TOP ---------- */
  const toTop = document.querySelector(".to-top");
  window.addEventListener("scroll", function () {
    toTop.classList.toggle("is-visible", window.scrollY > 700);
  }, { passive: true });

  /* ---------- 5. ANIMATIONS (progressive enhancement) ---------- */

  // Split the hero name into letters for the 3D "letters fly apart" effect.
  // Screen readers get each part from a visually hidden span.
  function splitName() {
    document.querySelectorAll("[data-split]").forEach(function (el) {
      const text = el.textContent.trim();
      el.textContent = "";
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = text;
      const vis = document.createElement("span");
      vis.setAttribute("aria-hidden", "true");
      text.split(" ").forEach(function (word, i) {
        if (i) vis.appendChild(document.createTextNode(" "));
        const w = document.createElement("span");
        w.className = "word";
        Array.from(word).forEach(function (ch) {
          const c = document.createElement("span");
          c.className = "char";
          c.textContent = ch;
          w.appendChild(c);
        });
        vis.appendChild(w);
      });
      el.append(sr, vis);
    });
  }

  // Floating light particles over the Caspian sky (paused when the hero is off-screen)
  function sparkles() {
    const canvas = document.querySelector(".hero__sparkles");
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w, h, running = false, raf;
    const dots = [];
    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(d, anywhere) {
      d.x = Math.random() * w;
      d.y = anywhere ? Math.random() * h : h + 10;
      d.r = 0.6 + Math.random() * 2.2;
      d.vy = 0.15 + Math.random() * 0.5;
      d.vx = (Math.random() - 0.5) * 0.25;
      d.a = 0.12 + Math.random() * 0.3;
      d.p = Math.random() * Math.PI * 2;
      d.c = Math.random() < 0.35 ? "200,70,58" : "21,23,28";
    }
    resize();
    for (let i = 0; i < (w < 700 ? 40 : 80); i++) { const d = {}; spawn(d, true); dots.push(d); }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(function (d) {
        d.y -= d.vy; d.x += d.vx; d.p += 0.03;
        if (d.y < -10) spawn(d, false);
        const a = d.a * (0.6 + 0.4 * Math.sin(d.p));
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3);
        g.addColorStop(0, "rgba(" + d.c + "," + a + ")");
        g.addColorStop(1, "rgba(" + d.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 3, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !running) { running = true; frame(); }
      else if (!e[0].isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
    window.addEventListener("resize", resize);
  }

  function initAnimations() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !window.gsap || !window.ScrollTrigger) return;

    const gsap = window.gsap;
    const ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    root.classList.add("anim");
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // --- 5.1 Hero entrance ---
    splitName();
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".hero__first .char", { yPercent: 110, rotationX: -90, opacity: 0, duration: 1, stagger: 0.05, transformOrigin: "50% 100%" })
      .from(".hero__last .char", { y: 40, rotationY: 90, opacity: 0, duration: 0.8, stagger: 0.03 }, 0.35)
      .from(".hero__orb", { scale: 0, duration: 1.1, ease: "back.out(1.6)" }, 0.3)
      .from(".hero__portrait", { y: 120, opacity: 0, duration: 1.2 }, 0.45)
      .from(".hero__star", { scale: 0, rotation: -180, duration: 1, ease: "back.out(2)" }, 0.9)
      .from(".hero__info > *", { y: 30, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.7)
      .from(".hl-item", { x: 40, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.8);
    gsap.to(".hero__star", { rotation: 360, duration: 18, repeat: -1, ease: "none" });
    sparkles();

    // Rotating role word with a 3D flip
    const rot = document.querySelector(".rotator__word");
    function nextWord() {
      if (roleWords.length < 2) return;
      gsap.to(rot, {
        rotationX: 90, opacity: 0, duration: 0.35, ease: "power2.in",
        onComplete: function () {
          roleIndex = (roleIndex + 1) % roleWords.length;
          rot.textContent = roleWords[roleIndex];
          gsap.fromTo(rot, { rotationX: -90, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.45, ease: "power2.out" });
        }
      });
    }
    setInterval(nextWord, 2400);

    // --- 5.2 Hero portal: letters fly apart in 3D, the arch grows until we "enter" it ---
    let heroTl = null;
    function buildHeroPortal() {
      if (heroTl) { heroTl.scrollTrigger.kill(true); heroTl.kill(); heroTl = null; }
      // Portal only on wide screens; on phones the hero scrolls normally so the cards stay readable
      if (!window.matchMedia("(min-width: 900px)").matches) return;
      const rnd = gsap.utils.random;
      heroTl = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "+=130%", pin: true, scrub: 1, anticipatePin: 1 }
      });
      heroTl
        .fromTo(".hero__name .char", {
          x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, opacity: 1
        }, {
          x: function () { return rnd(-300, 300); }, y: function () { return rnd(-220, 200); },
          z: function () { return rnd(300, 900); }, rotationX: function () { return rnd(-140, 140); },
          rotationY: function () { return rnd(-100, 100); }, opacity: 0,
          ease: "power2.in", duration: 0.55, stagger: { each: 0.01, from: "center" }
        }, 0)
        .fromTo(".hero__info > *", { y: 0, opacity: 1 }, { y: -60, opacity: 0, duration: 0.3, stagger: 0.03 }, 0)
        .fromTo(".hl-item", { x: 0, opacity: 1 }, { x: 80, opacity: 0, duration: 0.3, stagger: 0.03 }, 0)
        .fromTo(".hero__portrait", { yPercent: 0, scale: 1, opacity: 1 }, { yPercent: 35, scale: 0.85, opacity: 0, duration: 0.45 }, 0.15)
        .fromTo(".hero__star", { scale: 1, opacity: 1 }, { scale: 3, opacity: 0, duration: 0.4 }, 0.1)
        .fromTo(".hero__orb", { scale: 1 }, { scale: 14, duration: 1, ease: "power2.in" }, 0.1)
        .fromTo(".hero__veil", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.84);
    }
    buildHeroPortal();
    // The name has a different length in every language → split and rebuild after a switch
    document.addEventListener("langchange", function () {
      splitName();
      buildHeroPortal();
      ST.refresh();
    });

    // Mouse depth: layers move at different speeds
    if (finePointer) {
      const layers = [
        [".hero__first", 14], [".hero__last", 24], [".hero__portrait-wrap", 36], [".hero__info", 8]
      ].map(function (l) {
        return { x: gsap.quickTo(l[0], "x", { duration: 0.8 }), y: gsap.quickTo(l[0], "y", { duration: 0.8 }), k: l[1] };
      });
      const tilt = gsap.quickTo(".hero__portrait-wrap", "rotationY", { duration: 0.8 });
      document.querySelector(".hero").addEventListener("pointermove", function (e) {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        layers.forEach(function (l) { l.x(-nx * l.k); l.y(-ny * l.k); });
        tilt(nx * 10);
      });
    }

    const mm = gsap.matchMedia();

    // --- 5.4 USA: photos on a rotating 3D cylinder (all screen sizes) ---
    mm.add({ wide: "(min-width: 900px)", narrow: "(max-width: 899px)" }, function (ctx) {
      const usa = document.querySelector(".usa");
      const track = document.querySelector(".film__track");
      const frames = gsap.utils.toArray(".frame");
      const n = frames.length;
      const fw = ctx.conditions.wide ? 280 : Math.min(window.innerWidth * 0.56, 230);
      const radius = (fw / (2 * Math.tan(Math.PI / n))) * 1.2;
      usa.classList.add("usa--ring");
      track.style.setProperty("--fw", fw + "px");
      frames.forEach(function (f, i) {
        f.style.transform = "translate(-50%, -50%) rotateY(" + (i * 360 / n) + "deg) translateZ(" + radius + "px)";
      });
      gsap.set(track, { z: -radius, rotationX: -6 });
      function shade() {
        const rot = gsap.getProperty(track, "rotationY");
        frames.forEach(function (f, i) {
          const a = (((i * 360 / n + rot) % 360) + 360) % 360;
          const d = Math.min(a, 360 - a) / 180; // 0 = facing us, 1 = behind
          f.style.opacity = String(1 - d * 0.8);
        });
      }
      shade();
      gsap.to(track, {
        rotationY: -360 * (n - 1) / n, ease: "none",
        scrollTrigger: { trigger: ".usa", start: "top top", end: "+=" + (n * 45) + "%", pin: true, scrub: 1, onUpdate: shade }
      });
      return function () {
        usa.classList.remove("usa--ring");
        frames.forEach(function (f) { f.style.transform = ""; f.style.opacity = ""; });
      };
    });

    // --- 5.5 Moments: fly through photos hanging at different depths (wide screens) ---
    mm.add("(min-width: 900px)", function () {
      const stage = document.querySelector(".moments-stage");
      const list = stage.querySelector(".moments");
      const items = gsap.utils.toArray(".moment");
      const GAP = 650;
      const spots = [[-24, -6], [22, 4], [-18, 10], [26, -10], [-26, 2], [20, 12], [0, -4]];
      stage.classList.add("is-space");
      items.forEach(function (li, i) {
        li.classList.remove("reveal");
        li.dataset.z = String(-i * GAP);
        const s = spots[i % spots.length];
        li.style.transform = "translate(-50%, -50%) translate3d(" + s[0] + "vw," + s[1] + "vh," + (-i * GAP) + "px)";
      });
      function fade() {
        const cam = gsap.getProperty(list, "z");
        items.forEach(function (li) {
          const e = Number(li.dataset.z) + cam;          // distance in front of the camera plane
          let o = 1;
          if (e > 450) o = Math.max(0, 1 - (e - 450) / 350); // passed the viewer → fade out
          else if (e < -2600) o = Math.max(0, 1 - (-2600 - e) / 900); // far away → fade in
          li.style.opacity = String(o);
          li.style.visibility = o < 0.02 ? "hidden" : "visible";
        });
      }
      fade();
      gsap.to(list, {
        z: (items.length - 1) * GAP + 500, ease: "none",
        scrollTrigger: { trigger: stage, start: "top top", end: "+=" + (items.length * 55) + "%", pin: true, scrub: 1, onUpdate: fade }
      });
      return function () {
        stage.classList.remove("is-space");
        items.forEach(function (li) { li.style.transform = ""; li.style.opacity = ""; li.style.visibility = ""; li.classList.add("reveal"); });
      };
    });

    // --- 5.6 Reveals: cards rise out of the floor in 3D, the rest fades up ---
    gsap.set(".polaroid.reveal, .card.reveal, .project.reveal, .subject.reveal, .skill.reveal, .timeline__item.reveal", {
      rotationX: -60, z: -120, transformPerspective: 900, transformOrigin: "50% 100%"
    });
    ST.batch(".reveal", {
      start: "top 88%",
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, rotationX: 0, z: 0, duration: 1, ease: "power3.out", stagger: 0.09, overwrite: true });
      }
    });

    // --- 5.6b Giant outlined words drift sideways behind sections ---
    gsap.utils.toArray(".bg-word").forEach(function (w) {
      gsap.fromTo(w, { xPercent: 4 }, {
        xPercent: -38, ease: "none",
        scrollTrigger: { trigger: w.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // --- 5.8 Hobby cards: 3D tilt under the mouse ---
    if (finePointer) {
      document.querySelectorAll("[data-tilt]").forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, { rotationY: x * 16, rotationX: -y * 16, transformPerspective: 800, duration: 0.4 });
        });
        card.addEventListener("pointerleave", function () { gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.6 }); });
      });
    }

    // Images load lazily → recalculate trigger positions once everything is in
    window.addEventListener("load", function () { ST.refresh(); });
  }

  /* ---------- 6. HOBBY VIDEO: plays muted only while visible ---------- */
  const vid = document.querySelector(".hobby__video");
  if (vid && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { vid.play().catch(function () {}); } else { vid.pause(); }
    }, { threshold: 0.4 }).observe(vid);
  }

  /* ---------- 7. BADGE ON A LANYARD: drag to swing, click to flip ---------- */
  (function badge() {
    const swing = document.querySelector(".badge-swing");
    const card = document.querySelector(".badge");
    if (!swing || !card) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0, vel = 0, dragging = false, moved = 0, raf = null, lastX = 0;
    function draw() { swing.style.transform = "rotate(" + angle.toFixed(2) + "deg)"; }
    function step() {
      if (!dragging) {
        vel += -0.035 * angle;   // spring back to the centre
        vel *= 0.965;            // air friction
        angle += vel;
        if (Math.abs(angle) < 0.05 && Math.abs(vel) < 0.05) { angle = 0; vel = 0; draw(); raf = null; return; }
      }
      draw();
      raf = requestAnimationFrame(step);
    }
    function kick(v) { if (still) return; vel += v; if (!raf) raf = requestAnimationFrame(step); }
    card.addEventListener("pointerdown", function (e) {
      if (still) return;
      dragging = true; moved = 0; lastX = e.clientX;
      card.setPointerCapture(e.pointerId);
      if (!raf) raf = requestAnimationFrame(step);
    });
    card.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      const r = swing.getBoundingClientRect();
      const ax = r.left + r.width / 2, ay = r.top;
      const a = Math.atan2(e.clientX - ax, Math.max(40, e.clientY - ay)) * 180 / Math.PI;
      vel = (-a - angle) * 0.3;
      angle = Math.max(-55, Math.min(55, -a));
      moved += Math.abs(e.clientX - lastX); lastX = e.clientX;
    });
    function release() { dragging = false; }
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("click", function () {
      if (moved > 8) { moved = 0; return; }   // it was a drag, not a click
      card.classList.toggle("is-flipped");
      kick(2.5);
    });
    // a gentle swing when the badge scrolls into view
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) kick(3.2); }, { threshold: 0.5 }).observe(card);
    }
  })();

  /* ---------- 8. AVATAR WITH REAL EMOTIONS (hero + finale) ---------- */
  // Swaps between stacked images (.avatar__img[data-emo]) inside `root`
  function faceSwitcher(root) {
    const imgs = root.querySelectorAll(".avatar__img");
    const texts = root.querySelectorAll("[data-emo-text]");
    let current = "";
    return {
      get: function () { return current; },
      show: function (emo) {
        if (emo === current) return;
        current = emo;
        const face = emo === "tap" ? "neutral" : emo; // "tap" = neutral face + touch hint
        imgs.forEach(function (i) { i.classList.toggle("is-on", i.dataset.emo === face); });
        texts.forEach(function (t) { t.classList.toggle("is-on", t.dataset.emoText === emo); });
      }
    };
  }
  // Emotion by where the cursor is relative to the face
  function emoByCursor(faceEl, e) {
    const r = faceEl.getBoundingClientRect();
    const fx = r.left + r.width / 2, fy = r.top + r.height * 0.38, unit = r.width;
    const dx = e.clientX - fx, dy = e.clientY - fy;
    if (Math.hypot(dx, dy) < unit * 0.2) return "smile";
    if (dy < -unit * 0.3 && Math.abs(dx) < unit * 0.6) return "surprised";
    if (Math.abs(dx) > unit * 0.75) return "thinking";
    return "neutral";
  }
  const ORDER = ["neutral", "smile", "laugh", "wink", "surprised", "thinking"];
  const touchOnly = window.matchMedia("(hover: none)").matches;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero: the avatar greets you on the title page
  (function heroAvatar() {
    const el = document.querySelector("[data-face]");
    if (!el) return;
    const f = faceSwitcher(el);
    f.show("neutral");
    const hero = document.getElementById("hero");
    let hoverEmo = null;
    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch" || hoverEmo) return;
      f.show(emoByCursor(el, e));
    });
    hero.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { hoverEmo = null; f.show("neutral"); } });
    hero.querySelectorAll(".hero__ctas a, .hl").forEach(function (a) {
      const emo = a.getAttribute("href") === "#contact" ? "laugh" : (a.classList.contains("hl") ? "surprised" : "wink");
      a.addEventListener("pointerenter", function () { hoverEmo = emo; f.show(emo); });
      a.addEventListener("pointerleave", function () { hoverEmo = null; });
    });
    el.addEventListener("click", function () { f.show(ORDER[(Math.max(0, ORDER.indexOf(f.get())) + 1) % ORDER.length]); });
    // on phones: a little "hello" — smile and wink after the page opens
    if (touchOnly && !still) {
      setTimeout(function () { f.show("smile"); }, 1800);
      setTimeout(function () { f.show("wink"); }, 3000);
      setTimeout(function () { f.show("neutral"); }, 3800);
    }
  })();

  // Finale: big avatar with speech bubble
  (function finaleAvatar() {
    const fig = document.querySelector(".avatar");
    if (!fig) return;
    const f = faceSwitcher(fig);
    const section = document.getElementById("contact");
    const hello = section.querySelector(".contact__hello");
    f.show(touchOnly ? "tap" : "neutral");

    // the head turns a little towards the cursor (3D), the big name drifts the other way
    const turn = (window.gsap && !still) ? {
      ry: gsap.quickTo(fig, "rotationY", { duration: 0.6, ease: "power3" }),
      rx: gsap.quickTo(fig, "rotationX", { duration: 0.6, ease: "power3" }),
      hx: gsap.quickTo(hello, "x", { duration: 0.9, ease: "power3" })
    } : null;

    let hoverEmo = null;
    section.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      if (turn) {
        const r = fig.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.38);
        turn.ry(Math.max(-12, Math.min(12, dx / 40)));
        turn.rx(Math.max(-8, Math.min(8, -dy / 50)));
        turn.hx(-dx / 25);
      }
      if (!hoverEmo) f.show(emoByCursor(fig, e));
    });
    section.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      hoverEmo = null; f.show("neutral");
      if (turn) { turn.ry(0); turn.rx(0); turn.hx(0); }
    });
    section.querySelectorAll(".contact__links a").forEach(function (a) {
      const emo = a.getAttribute("href").indexOf("mailto:") === 0 ? "laugh" : "wink";
      a.addEventListener("pointerenter", function () { hoverEmo = emo; f.show(emo); });
      a.addEventListener("pointerleave", function () { hoverEmo = null; });
      a.addEventListener("focus", function () { f.show(emo); });
    });
    fig.addEventListener("click", function () { f.show(ORDER[(Math.max(0, ORDER.indexOf(f.get())) + 1) % ORDER.length]); });

    // entrance: the avatar rises from below when the finale scrolls in
    if (window.gsap && window.ScrollTrigger && !still) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.from(fig, { yPercent: 25, opacity: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 70%" } });
      gsap.from(hello, { scale: 0.85, opacity: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 70%" } });
    }
  })();

  /* ---------- 9. EXPERIENCE LINE + LANGUAGE BARS (v1.1) ---------- */
  (function sectionExtras() {
    const tl = document.querySelector(".experience .timeline");
    // the accent line (CSS ::after, scaled by --fill) "draws" itself while you scroll
    if (tl && window.gsap && window.ScrollTrigger && !still) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo(tl, { "--fill": 0 }, { "--fill": 1, ease: "none",
        scrollTrigger: { trigger: tl, start: "top 75%", end: "bottom 60%", scrub: true } });
    }
    const bars = document.querySelector(".lang-bars");
    if (bars && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en, obs) {
        if (en[0].isIntersecting) { bars.classList.add("is-on"); obs.disconnect(); }
      }, { threshold: 0.4 }).observe(bars);
    } else if (bars) { bars.classList.add("is-on"); }
  })();

  /* ---------- START ---------- */
  // Translate first, then build the animations on the final text
  setLang(detectLang(), { initial: true }).then(initAnimations);
})();
