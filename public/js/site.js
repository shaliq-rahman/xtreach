/* =====================================================================
   Xtreach — inner pages (Work, Case study, About, For agencies, Contact)
   Needs js/core.js first. Same motion language as the home page:
   curtain page-in, SplitText line reveals, clip-open images, marquees,
   paper plane + ribbon flying through marked sections.
   ===================================================================== */
(() => {
  'use strict';
  const XT = window.XT;
  const { REDUCED, IS_TOUCH, $, $$, clamp, lerp, smooth, lenis, makeLineReveal, initMarquee } = XT;

  /* 3D-feel items: glossy renders float, tilt toward the pointer and drift with scroll */
  function initTilt() {
    $$('[data-tilt]').forEach((el) => {
      const isFloat = el.classList.contains('float-3d');
      if (isFloat && !REDUCED) {
        gsap.to(el, { y: -14, rotation: 1.2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to(el, { yPercent: 35, scale: 0.92, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
      }
      if (IS_TOUCH || REDUCED) return;
      const host = el.closest('section') || el;
      const qx = gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3.out' });
      const qy = gsap.quickTo(el, 'rotationX', { duration: 0.9, ease: 'power3.out' });
      gsap.set(el, { transformPerspective: 900 });
      host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - 0.5) * (isFloat ? 22 : 10)); qy(-((e.clientY - r.top) / r.height - 0.5) * (isFloat ? 16 : 8)); });
      host.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* About: pinned timeline. The ring turns, the year counts, ticks fill */
  function initTimeline() {
    const sec = $('#timeline'); if (!sec) return;
    const data = sec.dataset.milestones.split('|').map((s) => { const [y, t, d] = s.split('~'); return { y, t, d }; });
    const yEl = $('#tlYear'), tEl = $('#tlTitle'), ring = $('#tlRing'), band = $('#tlBand'), ticks = $$('.tl-tick', sec), dots = $$('.ab-dot', sec);
    let cur = 0;
    const show = (i) => {
      if (i === cur) return; const dir = i > cur ? 1 : -1; cur = i;
      ticks.forEach((t, k) => t.classList.toggle('on', k === i));
      dots.forEach((t, k) => t.classList.toggle('on', k === i));
      gsap.timeline()
        .to([yEl, tEl], { yPercent: -40 * dir, autoAlpha: 0, filter: 'blur(8px)', duration: 0.25, ease: 'power2.in', stagger: 0.03 })
        .add(() => { yEl.textContent = data[i].y; tEl.textContent = data[i].t; if (band) band.textContent = Array(6).fill(data[i].y).join(' / '); })
        .fromTo([yEl, tEl], { yPercent: 40 * dir, autoAlpha: 0, filter: 'blur(8px)' }, { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out', stagger: 0.05 });
    };
    // pin so the ring and the year ticks both stay in view
    // fit the whole ring + ticks inside short laptop viewports, keeping everything centred
    const fit = () => { const pin = $('.tl-pin', sec); if (!pin) return; pin.style.transform = ''; pin.style.marginBottom = ''; const h = pin.offsetHeight, k = Math.min(1, (innerHeight - 150) / h);
      if (k < 1) { pin.style.transformOrigin = 'top center'; pin.style.transform = 'scale(' + k.toFixed(3) + ')'; pin.style.marginBottom = (-(1 - k) * h).toFixed(0) + 'px'; } };
    fit(); addEventListener('resize', () => { fit(); ScrollTrigger.refresh(); });
    const u = () => Math.min(1, innerWidth / 1440);
    const st = ScrollTrigger.create({
      trigger: sec, start: () => 'top+=' + Math.max(0, sec.offsetHeight - innerHeight - 150 * u()) + ' top', end: () => '+=' + innerHeight * 2.5, pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: (s) => {
        const p = s.progress;
        show(Math.min(data.length - 1, Math.floor(p * data.length * 0.999)));
        if (ring) ring.style.transform = `rotate(${p * 300}deg)`;
        if (band) band.style.transform = `translateX(${-p * 18}%)`;
      },
    });
    ticks.forEach((t, i) => t.addEventListener('click', () => lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / data.length), { duration: 1.4 })));
  }

  /* Header: dark glass once the page scrolls */
  function initHeader() {
    const h = $('.site-header'); if (!h) return;
    const on = () => h.classList.toggle('scrolled', scrollY > 40);
    on(); lenis.on('scroll', on); addEventListener('scroll', on, { passive: true });
  }

  /* Testimonial carousel (Figma: arrow, card, arrow) */
  function initFCarousel() {
    $$('.f-carousel').forEach((c) => {
      const stack = !!c.closest('.f-testi') && innerWidth >= 640; // reference: cards fan out behind the active one
      new Swiper($('.f-swiper', c), stack ? {
        slidesPerView: 1, loop: true, speed: 800, grabCursor: true, slideToClickedSlide: true, watchSlidesProgress: true,
        effect: 'creative', creativeEffect: { limitProgress: 2, perspective: true,
          prev: { translate: ['-6%', '-2%', -160], rotate: [0, 0, -6], scale: 0.96, opacity: 1, origin: 'bottom center' },
          next: { translate: ['6%', '-2%', -160], rotate: [0, 0, 6], scale: 0.96, opacity: 1, origin: 'bottom center' } },
        autoplay: REDUCED ? false : { delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true },
        navigation: { prevEl: $('.f-prev', c), nextEl: $('.f-next', c) },
      } : {
        slidesPerView: 1, spaceBetween: 48, loop: true, speed: 900, grabCursor: true,
        autoplay: REDUCED ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
        navigation: { prevEl: $('.f-prev', c), nextEl: $('.f-next', c) },
      });
    });
  }

  /* Work: centred project carousel. The middle card grows and its name turns green */
  function initWorkCarousel() {
    const wrap = $('.w-carousel'); if (!wrap) return;
    const track = $('.w-track', wrap), cards = $$('.w-card', track);
    let idx = 1, drag = 0, down = false, sx = 0, moved = false, timer;
    const place = (instant) => {
      cards.forEach((c, k) => c.classList.toggle('is-center', k === idx));
      const small = innerWidth < 768, u = Math.min(1, innerWidth / 1440);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 40 * u;
      const ws = cards.map((c, k) => small ? c.offsetWidth : (k === idx ? 560 : 440) * u);
      let left = 0; for (let k = 0; k < idx; k++) left += ws[k] + gap;
      const x = wrap.clientWidth / 2 - (left + ws[idx] / 2) + drag;
      gsap.to(track, { x, duration: instant ? 0 : (down ? 0.2 : 0.9), ease: 'expo.out', overwrite: true });
    };
    const go = (i) => { idx = (i + cards.length) % cards.length; place(); };
    const auto = () => { clearInterval(timer); if (!REDUCED) timer = setInterval(() => go(idx + 1), 4500); };
    wrap.addEventListener('pointerdown', (e) => { down = true; moved = false; sx = e.clientX; clearInterval(timer); });
    addEventListener('pointermove', (e) => { if (!down) return; drag = e.clientX - sx; if (Math.abs(drag) > 6) moved = true; place(); });
    const up = () => { if (!down) return; down = false; const d = drag; drag = 0; if (d < -60) go(idx + 1); else if (d > 60) go(idx - 1); else place(); auto(); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    cards.forEach((c, k) => c.addEventListener('click', (e) => { if (moved) { e.preventDefault(); return; } if (k !== idx) { e.preventDefault(); go(k); auto(); } }));
    wrap.addEventListener('mouseenter', () => clearInterval(timer)); wrap.addEventListener('mouseleave', auto);
    addEventListener('resize', () => place(true));
    place(true); auto();
  }

  /* Drag-to-scroll strip (Agencies proof), also drifts with page scroll */
  function initDragTracks() {
    $$('[data-drag-track]').forEach((wrap) => {
      const inner = wrap.firstElementChild; let off = 0, down = false, sx = 0, bo = 0, moved = false, base = 0;
      const max = () => Math.max(0, inner.scrollWidth - wrap.clientWidth);
      const apply = (d) => gsap.to(inner, { x: clamp(base + off, -max(), 0), duration: d, ease: 'expo.out', overwrite: true });
      wrap.addEventListener('pointerdown', (e) => { down = true; moved = false; sx = e.clientX; bo = off; });
      addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 6) moved = true; off = bo + d; apply(0.3); });
      addEventListener('pointerup', () => { down = false; });
      $$('a', wrap).forEach((a) => a.addEventListener('click', (e) => { if (moved) e.preventDefault(); }));
      if (!REDUCED) ScrollTrigger.create({ trigger: wrap, start: 'top 45%', end: 'bottom top', onUpdate: (s) => { base = -max() * 0.6 * s.progress; apply(0.6); } });
    });
  }

  /* Principles: swap the +/– glyph with the open state */
  function initPrinciples() {
    $$('.ab-pr .acc2-btn').forEach((b) => b.addEventListener('click', () => setTimeout(() => $$('.ab-pr').forEach((i) => { $('.tg b', i).textContent = i.classList.contains('open') ? '–' : '+'; }), 0)));
  }

  /* Home: statements light up one by one as you scroll through them */
  function initStatements() {
    const sec = $('#statements'); if (!sec) return;
    const ps = $$('.lines p', sec);
    ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 40%', scrub: true,
      onUpdate: (s) => { const i = Math.min(ps.length - 1, Math.floor(s.progress * ps.length)); ps.forEach((p, k) => p.classList.toggle('on', k === i)); } });
  }

  /* Home: recent work slider (dots + auto advance) */
  function initRecentWork() {
    const box = $('#recentWork'); if (!box) return;
    const items = box.dataset.projects.split('|').map((s) => { const [img, name, sub] = s.split('~'); return { img, name, sub }; });
    const img = $('#rwImg'), nm = $('#rwName'), sb = $('#rwSub'), dots = $$('.dots button', box);
    let cur = 0, timer;
    const show = (i) => {
      if (i === cur) return; cur = i;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      gsap.timeline()
        .to([img, nm, sb], { autoAlpha: 0, filter: 'blur(8px)', duration: 0.3, ease: 'power2.in' })
        .add(() => { img.src = `/assets/img/${items[i].img}.jpg`; nm.textContent = `Sample Project — ${items[i].name}`; sb.textContent = items[i].sub; })
        .to([img, nm, sb], { autoAlpha: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out', stagger: 0.05 });
    };
    const auto = () => { clearInterval(timer); if (!REDUCED) timer = setInterval(() => show((cur + 1) % items.length), 4000); };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); auto(); }));
    auto();
  }

  /* Home: "How we're different" +/– glyphs */
  function initWhy() {
    $$('.hm-why .acc2-btn').forEach((b) => b.addEventListener('click', () => setTimeout(() => $$('.hm-why').forEach((i) => { $('.tg', i).textContent = i.classList.contains('open') ? '–' : '+'; }), 0)));
  }

  /* Home: release cards fan out as they scroll in */
  function initCareStack() {
    const st = $('#careStack'); if (!st || REDUCED) return;
    gsap.from($$('.k', st), { y: 80, rotation: (i) => [-6, 4, 0][i], autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: st, start: 'top 80%' } });
  }

  /* Next-project band: green fill follows the pointer in */
  function initNext() {
    $$('.next-project').forEach((a) => {
      const fill = $('.next-fill', a);
      a.addEventListener('pointerenter', (e) => { const r = a.getBoundingClientRect(); gsap.fromTo(fill, { clipPath: `circle(0% at ${e.clientX - r.left}px ${e.clientY - r.top}px)` }, { clipPath: `circle(150% at ${e.clientX - r.left}px ${e.clientY - r.top}px)`, duration: 0.9, ease: 'expo.out' }); });
      a.addEventListener('pointerleave', (e) => { const r = a.getBoundingClientRect(); gsap.to(fill, { clipPath: `circle(0% at ${e.clientX - r.left}px ${e.clientY - r.top}px)`, duration: 0.6, ease: 'expo.inOut' }); });
    });
  }

  /* Contact form: inline validation + animated success state (no backend yet) */
  function initForm() {
    const form = $('#contactForm'); if (!form) return;
    const fields = $$('input[required], select[required], textarea[required]', form);
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const check = (f) => {
      const v = (f.value || '').trim();
      let ok = !!v;
      if (ok && f.type === 'email') ok = emailOk(v);
      if (ok && f.minLength > 0) ok = v.length >= f.minLength;
      const wrap = f.closest('.cf'); wrap.classList.toggle('invalid', !ok); f.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    $$('select', form).forEach((s) => s.addEventListener('change', () => s.closest('.cf').classList.add('filled')));
    fields.forEach((f) => {
      f.addEventListener('blur', () => { if (f.value) check(f); });
      f.addEventListener('input', () => { if (f.closest('.cf').classList.contains('invalid')) check(f); });
    });
    const success = $('.cf-success', form), fieldsBox = $('.cf-fields', form), foot = $('.cf-foot', form), priv = $('.cf-privacy', form), btn = $('.cf-submit', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.website.value) return; // honeypot
      const bad = fields.filter((f) => !check(f));
      if (bad.length) {
        bad[0].focus({ preventScroll: true });
        lenis.scrollTo(bad[0].closest('.cf'), { offset: -140, duration: 0.8 });
        gsap.fromTo(bad.map((f) => f.closest('.cf')), { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      btn.disabled = true; $('.cf-label', btn).textContent = 'SENDING…';
      $('#cfName').textContent = form.name.value.trim().split(/\s+/)[0] || 'there';
      // Not wired to an inbox yet: swap this timeout for a fetch() to your form service.
      setTimeout(() => {
        gsap.timeline()
          .to([fieldsBox, foot, priv], { autoAlpha: 0, y: -20, filter: 'blur(8px)', duration: 0.5, ease: 'power2.in', stagger: 0.05 })
          .add(() => { [fieldsBox, foot, priv].forEach((n) => n.hidden = true); success.hidden = false; })
          .fromTo(success.children, { autoAlpha: 0, y: 30, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: 0.08 })
          .fromTo('.cf-check circle', { strokeDashoffset: 151 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out' }, '<')
          .fromTo('.cf-check path', { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, '-=0.3')
          .add(() => ScrollTrigger.refresh());
      }, 900);
    });
    $('.cf-again', form).addEventListener('click', () => {
      form.reset(); $$('.cf', form).forEach((c) => c.classList.remove('invalid', 'filled'));
      btn.disabled = false; $('.cf-label', btn).textContent = 'SEND MESSAGE';
      success.hidden = true; [fieldsBox, foot, priv].forEach((n) => { n.hidden = false; gsap.set(n, { clearProps: 'all' }); });
      ScrollTrigger.refresh();
    });
  }


  /* Home hero headline, as on the reference: one line at a time. Chars blur in
     (1s, 0.03 stagger), hold 2.5s, dissolve in random order into smoke puffs
     (35ms apart), next line 1.5s after the last char. */
  function initHeroCycle() {
    const el = $('#heroCycle'); if (!el) return null;
    const LINES = el.dataset.lines.split('|');
    if (REDUCED) { el.textContent = LINES[0]; return null; }
    const cv = $('#smokeCanvas'), ctx = cv.getContext('2d'), DPR = XT.DPR || 1;
    let puffs = [], idx = 0;
    const size = () => { cv.width = cv.clientWidth * DPR; cv.height = cv.clientHeight * DPR; };
    size(); window.addEventListener('resize', size);
    const spawn = (x, y) => { const r = cv.getBoundingClientRect(); if (puffs.length > 90) puffs.shift(); puffs.push({ x: (x - r.left) * DPR, y: (y - r.top) * DPR, born: performance.now(), life: 2000 + 800 * Math.random(), seed: Math.random() * 100, r: (35 + 13 * Math.random()) * DPR }); };
    gsap.ticker.add((t, dt) => {
      if (!puffs.length) return;
      const now = performance.now(); ctx.clearRect(0, 0, cv.width, cv.height);
      puffs = puffs.filter((p) => {
        const u = (now - p.born) / p.life; if (u >= 1) return false;
        const a = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8;
        p.x += 0.3 * Math.sin(p.seed) * dt * 0.06 * DPR; p.y -= (1 + 0.2 * Math.cos(p.seed)) * dt * 0.06 * DPR;
        const rad = p.r * (1 + 1.5 * u), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        g.addColorStop(0, `rgba(196,201,209,${0.32 * a})`); g.addColorStop(0.5, `rgba(150,158,168,${0.14 * a})`); g.addColorStop(1, 'rgba(150,158,168,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 7); ctx.fill(); return true;
      });
      if (!puffs.length) ctx.clearRect(0, 0, cv.width, cv.height);
    });
    const build = (text) => { el.innerHTML = [...text].map((ch) => `<span class="smoke-char">${ch === ' ' ? '&nbsp;' : ch}</span>`).join(''); return $$('.smoke-char', el); };
    const show = () => {
      const chars = build(LINES[idx]);
      gsap.fromTo(chars, { opacity: 0, filter: 'blur(10px)', y: 16, scale: 0.85 }, { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, duration: 1, stagger: 0.03, ease: 'power2.out' });
      setTimeout(vanish, 2500);
    };
    const vanish = () => {
      const chars = $$('.smoke-char', el).map((e) => ({ e, r: Math.random() })).sort((a, b) => a.r - b.r).map((o) => o.e);
      chars.forEach((ch, i) => setTimeout(() => {
        const b = ch.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        if (cy > -100 && cy < innerHeight + 100) for (let k = 0; k < 3; k++) spawn(cx + (Math.random() - 0.5) * 24, cy + (Math.random() - 0.5) * 24);
        gsap.to(ch, { opacity: 0, filter: 'blur(12px)', y: -30 - 16 * Math.random(), x: (Math.random() - 0.5) * 16, scale: 1.15 + 0.4 * Math.random(), duration: 1.1, ease: 'power2.in' });
        if (i === chars.length - 1) setTimeout(() => { idx = (idx + 1) % LINES.length; setTimeout(show, 1500); }, 700);
      }, i * 35));
    };
    return show;
  }



  /* ==================================================================
     What we do: a striped 3D ring that flies in from the left, then
     morphs circle -> square -> triangle -> pentagon as you scroll through
     the four services. Four labels ride the outline on connector lines
     and swap their words; the list on the right opens the active service.
     ================================================================== */
  const DO_VERT = `
    uniform float uTime, uShape, uScale, uPipe, uBump;
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    #define PI 3.14159265359
    float polyR(float th, float n, float p, float off) {
      float s = 0.0; float st = PI * 2.0 / n;
      for (int i = 0; i < 5; i++) { if (float(i) >= n) break; s += pow(max(cos(th - (float(i) * st + off)), 0.0001), p); }
      return 1.0 / pow(s, 1.0 / p);
    }
    float shapeR(float th, float k) {
      float c = 1.0, sq = polyR(th, 4.0, 4.0, 0.0) * 0.9, tr = polyR(th, 3.0, 3.0, PI * 0.5) * 0.7, pe = polyR(th, 5.0, 8.0, PI * 0.5) * 0.95;
      if (k < 1.0) return mix(c, sq, k); if (k < 2.0) return mix(sq, tr, k - 1.0); return mix(tr, pe, k - 2.0);
    }
    float shapeM(float th, float k) {
      float c = 1.0, sq = 0.5 + 0.5 * cos(th * 4.0), tr = 0.5 - 0.5 * sin(th * 3.0), pe = 0.5 + 0.5 * sin(th * 5.0);
      if (k < 1.0) return mix(c, sq, k); if (k < 2.0) return mix(sq, tr, k - 1.0); return mix(tr, pe, k - 2.0);
    }
    vec3 path(float th, float k) { float r = shapeR(th, k) * 2.1; return vec3(r * cos(th), 0.0, r * sin(th)); }
    vec3 tube(vec2 uv, float t, float k) {
      float th = uv.x * PI * 2.0;
      vec3 p0 = path(th, k), p1 = path(th + 0.001, k);
      vec3 T = normalize(p1 - p0), B = normalize(cross(T, vec3(0.0, 1.0, 0.0))), N = cross(B, T);
      float ph = uv.y * PI * 2.0;
      float wave = sin(th * 12.0 - t * 0.8) * uBump * (0.65 + 0.35 * shapeM(th, k));
      return p0 + N * cos(ph) * uPipe + B * sin(ph) * uPipe + B * wave * sin(ph) * sin(ph);
    }
    void main() {
      vUv = uv; float e = 0.0005;
      vec3 p = tube(uv, uTime, uShape) * uScale;
      vec3 pu = tube(uv + vec2(e, 0.0), uTime, uShape) * uScale;
      vec3 pv = tube(uv + vec2(0.0, e), uTime, uShape) * uScale;
      vN = normalize(normalMatrix * cross(pv - p, pu - p));
      vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -normalize(mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  const DO_FRAG = `
    uniform float uTime, uOpacity;
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main() {
      float c = (vUv.y + uTime * 0.04) * 30.0;
      float w = max(fwidth(c), 0.0001);
      float stripe = smoothstep(0.25 - w * 0.75, 0.25 + w * 0.75, abs(fract(c) - 0.5));
      vec3 base = mix(vec3(0.006, 0.008, 0.01), vec3(1.0), stripe);
      vec3 n = normalize(vN), v = normalize(vV);
      if (dot(n, v) < 0.0) n = -n;
      vec3 l1 = normalize(vec3(0.8, 1.0, 0.5)), l2 = normalize(vec3(-0.8, 0.3, 0.4));
      float dif = max(dot(n, l1), 0.0) * 0.8 + max(dot(n, l2), 0.0) * 0.4;
      float sp1 = pow(max(dot(n, normalize(l1 + v)), 0.0), 120.0) * 1.2;
      float sp2 = pow(max(dot(n, normalize(l2 + v)), 0.0), 80.0) * 0.5;
      vec3 r = reflect(-v, n);
      vec3 env = vec3(1.0, 0.97, 0.9) * exp(-pow(r.y * 3.0 - 0.2, 2.0)) * 0.7 + vec3(0.9, 0.95, 1.0) * exp(-pow(r.x * 2.0 + r.z * 2.0, 2.0)) * 0.35 + vec3(0.86) * smoothstep(-1.0, 1.0, r.y) * 0.15;
      float fr = pow(1.0 - max(dot(n, v), 0.0), 4.0);
      vec3 col = base * (0.65 + dif * 0.35) + vec3(1.0, 0.96, 0.9) * sp1 + vec3(0.92, 0.95, 1.0) * sp2
               + env * mix(0.05, 0.45, fr) * mix(0.15, 1.0, stripe) + vec3(fr * 0.2);
      gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), uOpacity);
    }`;

  function initWhatWeDo() {
    const sec = $('#whatWeDo'); if (!sec || !window.THREE) return;
    const scroll = $('#doScroll', sec), pin = $('.do-pin', sec), host = $('.do-canvas', sec), svg = $('.do-svg', sec);
    const rows = $$('.do-row', sec), bubs = [0, 1, 2, 3].map((k) => $('#doBub' + k)), lines = [0, 1, 2, 3].map((k) => $('#doLine' + k));
    const LABELS = rows.map((r) => r.dataset.labels.split('|'));
    // where each label sits on the outline (radians, counter-clockwise from the right), per service
    const ANG = [[145, 195, 35, 325], [135, 190, 45, 330], [145, 200, 35, 330], [155, 210, 18, 340]].map((a) => a.map((d) => d * Math.PI / 180));
    const stacked = () => !(innerWidth >= 1024 && innerWidth > innerHeight);
    const W = () => host.clientWidth || innerWidth, H = () => host.clientHeight || innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setClearColor(0x000000, 0); renderer.setSize(W(), H());
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 100); cam.position.set(0, 0, 10.5);
    const U = { uTime: { value: 0 }, uShape: { value: 0 }, uScale: { value: 0.8 }, uPipe: { value: 0.65 }, uBump: { value: 0.03 }, uOpacity: { value: 0 } };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 600, 180), new THREE.ShaderMaterial({ vertexShader: DO_VERT, fragmentShader: DO_FRAG, uniforms: U, side: THREE.DoubleSide, transparent: true }));
    mesh.rotation.x = Math.PI / 2; mesh.frustumCulled = false; scene.add(mesh);
    const FOV = [45, 42.79, 42.79, 45.8], POSY = [0, 0, -0.05, 0];

    // labels: split into letters so words can blur out / in
    const letters = (el, text) => { el.innerHTML = [...text].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join(''); return $$('span', el); };
    const tx = bubs.map((b) => $('.tx', b));
    const setLabels = (i, dir = 1) => LABELS[i].forEach((text, k) => {
      const el = tx[k]; if (!el || el.dataset.text === text) return;
      const first = !el.dataset.text; el.dataset.text = text;
      if (first || REDUCED) { letters(el, text); return; }
      const w0 = el.offsetWidth; el.style.width = w0 + 'px';
      gsap.to($$('span', el), { opacity: 0, filter: 'blur(6px)', y: -10 * dir, duration: 0.25, stagger: 0.02, ease: 'power2.in', overwrite: true, onComplete: () => {
        const ch = letters(el, text); el.style.width = 'auto'; const w1 = el.offsetWidth; el.style.width = w0 + 'px';
        gsap.to(el, { width: w1, duration: 0.35, ease: 'power2.out', onComplete: () => { el.style.width = 'auto'; } });
        gsap.fromTo(ch, { opacity: 0, filter: 'blur(6px)', y: 10 * dir }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.35, stagger: 0.02, ease: 'power2.out' });
      } });
    });
    setLabels(0);

    // fly-in as the section arrives; labels + lines appear once it has landed
    const st = { intro: 0, shown: false };
    gsap.set(bubs.map((b) => $('.in', b)), { opacity: 0, y: 34, filter: 'blur(6px)' }); gsap.set(svg, { opacity: 0 });
    ScrollTrigger.create({ trigger: scroll, start: 'top bottom', end: () => `top+=${innerHeight * (stacked() ? 3 : 5) * 0.06}px top`, scrub: 1,
      onUpdate: (e) => {
        st.intro = e.progress;
        if (e.progress >= 0.999 && !st.shown) { st.shown = true; gsap.to(bubs.map((b) => $('.in', b)), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', overwrite: true }); gsap.to(svg, { opacity: 1, duration: 0.8, delay: 0.25, ease: 'power2.out', overwrite: true }); }
        else if (e.progress < 0.999 && st.shown) { st.shown = false; gsap.to(bubs.map((b) => $('.in', b)), { opacity: 0, y: 34, filter: 'blur(6px)', duration: 0.35, stagger: 0.04, ease: 'power2.in', overwrite: true }); gsap.to(svg, { opacity: 0, duration: 0.3, ease: 'power2.in', overwrite: true }); }
      } });

    // pinned scroll: which service is active, and how far the shape has morphed
    let active = -1;
    const setActive = (i) => { if (i === active) return; const dir = i > active ? 1 : -1; active = i; rows.forEach((r, k) => r.classList.toggle('on', k === i)); setLabels(i, dir); };
    setActive(0);
    const trig = ScrollTrigger.create({ trigger: scroll, pin: pin, pinSpacing: false, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (e) => {
        const t = Math.min(1, Math.max(0, (e.progress - 0.12) / 0.88) / 0.75), n = 4;
        const x = t * n, r = Math.round(x); let k;
        if (r <= 0) k = 0; else if (r >= n) k = n - 1; else { const s = Math.min(1, Math.max(0, (x - r + 0.3) / 0.6)); k = r - 1 + s * s * (3 - 2 * s); }
        U.uShape.value = Math.min(3, Math.max(0, k));
        setActive(Math.min(n - 1, Math.floor(t * n)));
      } });
    rows.forEach((row, i) => row.addEventListener('click', () => { // jump to that service
      const y = trig.start + (trig.end - trig.start) * (0.12 + 0.88 * 0.75 * (i + 0.5) / 4);
      lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: 'smooth' });
    }));

    // pointer tilt
    let tx0 = 0, ty0 = 0, tz0 = 0, cx = 0, cy = 0, cz = 0;
    if (!IS_TOUCH) window.addEventListener('mousemove', (e) => { const x = e.clientX / innerWidth * 2 - 1, y = -(e.clientY / innerHeight) * 2 + 1; tx0 = 0.8 * y; tz0 = -0.8 * x; ty0 = x * y * 0.2; }, { passive: true });

    const radiusAt = (th, k) => { // same outline as the shader, for placing labels
      const poly = (a, n, p, off) => { let s = 0; for (let i = 0; i < n; i++) s += Math.pow(Math.max(Math.cos(a - (i * 2 * Math.PI / n + off)), 1e-4), p); return 1 / Math.pow(s, 1 / p); };
      const sq = 0.9 * poly(th, 4, 4, 0), tr = 0.7 * poly(th, 3, 3, Math.PI / 2), pe = 0.95 * poly(th, 5, 8, Math.PI / 2);
      return k < 1 ? 1 + (sq - 1) * k : k < 2 ? sq + (tr - sq) * (k - 1) : tr + (pe - tr) * (k - 2);
    };
    const v3 = new THREE.Vector3();
    function place() {
      const w = W(), h = H(), cxp = w / 2, cyp = h / 2, k = U.uShape.value, time = U.uTime.value;
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      for (let i = 0; i < 4; i++) {
        const b = bubs[i], ln = lines[i]; if (!b) continue;
        const bw = b.offsetWidth || 120, bh = b.offsetHeight || 40;
        const seg = Math.min(2, Math.floor(Math.min(2.999, k))), f = Math.min(1, k - seg);
        const a = ANG[seg][i] + (ANG[Math.min(3, seg + 1)][i] - ANG[seg][i]) * (k >= 3 ? 1 : f);
        const rr = 2.1 * radiusAt(-a, k);
        v3.set(rr * Math.cos(-a), 0, rr * Math.sin(-a)).multiplyScalar(U.uScale.value).applyMatrix4(mesh.matrixWorld).project(cam);
        const px = (v3.x * 0.5 + 0.5) * w, py = (-v3.y * 0.5 + 0.5) * h, dx = px - cxp, dy = py - cyp, dist = Math.hypot(dx, dy) || 1;
        const push = stacked() ? (w <= 640 ? 34 : 150) : 160, ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a));
        const R = Math.max(dist, Math.min(dist + push, Math.min(ca > 0.001 ? (w / 2 - bw / 2 - 14) / ca : 1e9, sa > 0.001 ? (h / 2 - bh / 2 - 14) / sa : 1e9)));
        const x = cxp + Math.cos(a) * R - bw / 2 + 8 * Math.sin(0.8 * time + 1.5 * i), y = cyp - Math.sin(a) * R - bh / 2 + 8 * Math.cos(0.6 * time + 2 * i);
        b.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        const sx = i < 2 ? x + bw - 3 : x + 3, sy = y + bh / 2;
        ln.setAttribute('d', `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${cxp} ${cyp}`);
      }
    }

    let on = false, time = 0;
    new IntersectionObserver(([en]) => { on = en.isIntersecting; }, { threshold: 0 }).observe(scroll);
    const resize = () => { const w = W(), h = H(); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h); };
    window.addEventListener('resize', resize); ScrollTrigger.addEventListener('refresh', resize);
    gsap.ticker.add((tt, dt) => {
      if (!on) return; time += REDUCED ? 0 : Math.min(dt, 50) / 1000; U.uTime.value = time;
      const k = U.uShape.value, s = Math.floor(Math.min(2.999, k)), f = k >= 3 ? 1 : k - s, sm = Math.min(3, s + 1);
      const fov = FOV[s] + (FOV[sm] - FOV[s]) * f, py = POSY[s] + (POSY[sm] - POSY[s]) * f, m = stacked() ? (innerWidth < 768 ? 0.7 : 0.8) : 1;
      cam.position.set(0, 0, 10.5 * m); cam.fov = fov; cam.updateProjectionMatrix();
      cx += (tx0 - cx) * 0.05; cy += (ty0 - cy) * 0.05; cz += (tz0 - cz) * 0.05;
      const r = Math.min(1, Math.max(0, st.intro)), e = r < 0.5 ? 4 * r * r * r : 1 - Math.pow(-2 * r + 2, 3) / 2, l = 1 - e;
      U.uOpacity.value = e;
      const pulse = 0.2 * Math.sin((k % 1) * Math.PI), half = Math.tan(fov * Math.PI / 360) * 10.5 * m, extent = (2.1 + 0.65 + 0.03) * 0.8;
      const sc = (stacked() ? Math.max(1, Math.min(2.5, half / extent * 0.9)) : 2.5) * l + e;
      mesh.scale.setScalar(sc * (1 + pulse));
      mesh.position.set(-l * (half * cam.aspect + 2.1 * 0.8 * sc + 1), py, 0);
      mesh.rotation.x = Math.PI / 2 - cx;
      mesh.rotation.y = l * Math.PI * 0.25 + cy + 0.03 * Math.sin(0.25 * time);
      mesh.rotation.z = -l * Math.PI * 2 + cz + 0.02 * Math.cos(0.1 * time);
      mesh.updateMatrixWorld(); renderer.render(scene, cam); place();
    });

    // list rows rise in once when the section arrives
    const tl = gsap.timeline({ paused: true });
    rows.forEach((row, i) => {
      const at = 0.35 * i, div = $('.do-div', row);
      tl.fromTo($('.do-t', row), { autoAlpha: 0, yPercent: 100, filter: 'blur(12px)' }, { autoAlpha: row.classList.contains('on') ? 1 : 0.7, yPercent: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', clearProps: 'opacity,visibility,filter,transform' }, at);
      tl.fromTo($('.do-num', row), { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.9, ease: 'expo.out' }, at);
      if (div) tl.fromTo(div, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, at + 0.1);
    });
    ScrollTrigger.create({ trigger: $('.do-acc', sec), start: 'top 75%', once: true, onEnter: () => tl.play() });
  }

  /* ==================================================================
     Testimonials: a live gradient. Light grey, a soft green glow that
     rises and breathes as you scroll in, dark fog into the footer, a slow
     drifting flow, and the pointer drags the green around like liquid.
     ================================================================== */
  const TB_FRAG = `
    precision highp float;
    uniform vec2 uRes; uniform float uTime, uIntro, uInteract;
    uniform vec4 uPts[16]; uniform float uLife[16];
    float h21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
    float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
    float fbm(vec2 p, int o) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { if (i >= o) break; s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
    vec2 flow(vec2 q, float t) { vec2 s = q * 0.0016 + vec2(t * 0.03, -t * 0.021); float n = fbm(s, 2);
      return vec2(fbm(s + vec2(0.0, 0.9), 2) - n, -(fbm(s + vec2(0.9, 0.0), 2) - n)); }
    float ellD(vec2 p, vec2 r) { float l = length(p / r); if (l < 0.0001) return -min(r.x, r.y); return length(p) * (1.0 - 1.0 / l); }
    float soft(float d, float sig) { return 0.5 - 0.5 * tanh(clamp(0.85 * d / sig, -10.0, 10.0)); }
    vec3 grad(vec2 p, float t, float off) {
      vec3 paper = vec3(0.914, 0.925, 0.922), ink = vec3(0.039, 0.047, 0.063);
      float fade = clamp((uIntro - 1.0) * 1.5, 0.0, 1.0) * smoothstep(0.0, uRes.y * 0.3, p.y);
      vec3 base = mix(paper, ink, fade);
      vec2 q = p - vec2(0.0, off);
      vec2 wander = vec2(sin(t * 0.18) * 0.02, sin(t * 0.26 + 2.1) * 0.015) * uRes;
      float a = soft(ellD(q - (uRes * vec2(0.5, 0.722) + wander), uRes * vec2(0.5, 0.444)), uRes.y * 0.166);
      a *= 1.0 + (sin(t * 0.42) * 0.5 + sin(t * 0.71 + 1.3) * 0.28) * 0.12;
      vec3 col = mix(base, vec3(0.004, 1.0, 0.502), clamp(a, 0.0, 1.0));
      float fog = max(smoothstep(uRes.y * 0.4, 0.0, ellD(q - uRes * vec2(0.5, 1.4), uRes * vec2(0.7, 0.5))), smoothstep(uRes.y * 0.8, uRes.y, p.y));
      return mix(col, ink, fog);
    }
    void main() {
      vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
      float off = (1.0 - uIntro) * uRes.y * 0.3;
      vec2 pb = p + flow(p, uTime) * 26.0;
      vec3 col = grad(pb, uTime, off);
      if (uInteract > 0.001) {
        vec2 drag = vec2(0.0); float ink = 0.0; float rad = uRes.y * 0.16;
        for (int i = 0; i < 16; i++) { float l = uLife[i]; if (l <= 0.001) continue;
          vec2 d = p - uPts[i].xy; float w = exp(-dot(d, d) / (rad * rad)) * l * 0.35; drag += uPts[i].zw * w; ink += w; }
        ink = clamp(ink, 0.0, 1.0) * smoothstep(uRes.y * 0.4, uRes.y * 0.6, p.y) * (1.0 - smoothstep(uRes.y * 0.85, uRes.y * 0.96, p.y));
        float w = smoothstep(0.02, 0.55, ink);
        vec2 fib = (vec2(fbm(p * 0.006 + vec2(uTime * 0.2, -uTime * 0.15), 4), fbm(p * 0.009 - vec2(uTime * 0.13, uTime * 0.18) + 19.0, 4)) - 0.5) * 60.0 * w;
        vec3 wc = grad(pb - (drag * (5.2 * w + 1.2 * smoothstep(0.0, 0.15, ink)) - fib) * uInteract, uTime, off);
        col = mix(col, max(col, wc), 0.6) + vec3(0.01, 0.08, 0.04) * w * uInteract;
      }
      gl_FragColor = vec4(col, 1.0);
    }`;

  function initTestiBg() {
    $$('.f-testi').forEach((sec) => {
      const host = $('.f-testi-bg', sec); if (!host || !window.THREE) return;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); host.appendChild(renderer.domElement); sec.classList.add('has-bg');
      const pts = Array.from({ length: 16 }, () => new THREE.Vector4(-1e4, -1e4, 0, 0)), life = new Array(16).fill(0);
      const U = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uIntro: { value: 0 }, uInteract: { value: 0 }, uPts: { value: pts }, uLife: { value: life } };
      const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.0,1.0);}', fragmentShader: TB_FRAG, depthTest: false, depthWrite: false }));
      q.frustumCulled = false; scene.add(q);
      const size = () => { renderer.setSize(host.clientWidth || innerWidth, host.clientHeight || innerHeight, false); renderer.getDrawingBufferSize(U.uRes.value); };
      size(); new ResizeObserver(size).observe(host);
      let introGoal = 0, hover = 0, last = null, head = 0, t = 0, on = false;
      ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: (e) => { introGoal = 2 * e.progress; }, onRefresh: (e) => { introGoal = 2 * e.progress; U.uIntro.value = introGoal; } });
      if (!IS_TOUCH) {
        sec.addEventListener('pointerenter', () => { hover = 1; });
        sec.addEventListener('pointerleave', () => { hover = 0; last = null; });
        sec.addEventListener('pointermove', (e) => {
          const r = sec.getBoundingClientRect(), k = U.uRes.value.x / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
          if (last) { const vx = x - last.x, vy = y - last.y; if (vx * vx + vy * vy > 64) { pts[head].set(x, y, vx, vy); life[head] = 1; head = (head + 1) % 16; last = { x, y }; } } else last = { x, y };
        }, { passive: true });
      }
      new IntersectionObserver(([en]) => { on = en.isIntersecting; }, { rootMargin: '50% 0px' }).observe(sec);
      gsap.ticker.add((tt, dt) => {
        if (!on) return; const d = Math.min(0.05, dt / 1000); if (!REDUCED) t += d;
        U.uTime.value = t;
        U.uIntro.value += (introGoal - U.uIntro.value) * (1 - Math.exp(-5 * d));
        U.uInteract.value += (hover - U.uInteract.value) * (1 - Math.exp(-5 * d));
        for (let i = 0; i < 16; i++) life[i] = Math.max(0, life[i] - d / 1.1);
        renderer.render(scene, cam);
      });
    });
  }


  /* Footer wordmark: a short trail of soft spots follows the pointer; the green
     fill and bright outline of XTREACH show only inside them, then fade. */
  function initFooterWord() {
    const word = $('.f-footer .f-word'), foot = $('.f-footer'); if (!word || !foot || IS_TOUCH || REDUCED) return;
    const N = 10, pts = Array.from({ length: N }, () => ({ x: 0, y: 0, l: 0, r: 0 }));
    let head = 0, last = null, active = false;
    foot.addEventListener('pointermove', (e) => {
      const b = word.getBoundingClientRect(); const x = e.clientX - b.left, y = e.clientY - b.top;
      if (last && Math.hypot(x - last.x, y - last.y) < 10) return;
      last = { x, y }; const p = pts[head]; p.x = x; p.y = y; p.l = 1; p.r = b.height * (0.34 + Math.random() * 0.2); head = (head + 1) % N; active = true;
    }, { passive: true });
    foot.addEventListener('pointerleave', () => { last = null; });
    gsap.ticker.add((t, dt) => {
      if (!active) return;
      const d = Math.min(dt, 50) / 1000; let any = false;
      const g = pts.filter((p) => { p.l = Math.max(0, p.l - d / 1.4); if (p.l > 0) any = true; return p.l > 0; })
        .map((p) => `radial-gradient(circle ${p.r.toFixed(0)}px at ${p.x.toFixed(0)}px ${p.y.toFixed(0)}px, rgba(0,0,0,${(p.l * p.l).toFixed(3)}) 0%, rgba(0,0,0,${(p.l * p.l * 0.55).toFixed(3)}) 45%, transparent 100%)`);
      word.style.setProperty('--fw-mask', g.length ? g.join(',') : 'linear-gradient(transparent, transparent)');
      if (!any) active = false;
    });
  }


  /* Contact: custom dropdowns (dark list that matches the form), rising cards, FAQ accordion */
  function initDropdowns() {
    $$('#contactForm .cf-select').forEach((wrap) => {
      const sel = $('select', wrap); if (!sel) return;
      const opts = [...sel.options].filter((o) => o.value || o.textContent.trim());
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cf-dd-btn'; btn.setAttribute('role', 'combobox'); btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', ($('span', wrap) || {}).textContent || 'Select');
      const list = document.createElement('div'); list.className = 'cf-list'; list.setAttribute('role', 'listbox');
      opts.forEach((o, i) => { const d = document.createElement('div'); d.setAttribute('role', 'option'); d.textContent = o.textContent; d.dataset.v = o.value || o.textContent; list.appendChild(d); });
      wrap.insertBefore(btn, sel); wrap.appendChild(list);
      let act = -1;
      const items = () => $$('[role=option]', list), mark = (i) => { act = Math.max(0, Math.min(items().length - 1, i)); items().forEach((d, k) => d.classList.toggle('act', k === act)); };
      const open = (v) => { wrap.classList.toggle('open', v); btn.setAttribute('aria-expanded', String(v)); if (v) mark(Math.max(0, items().findIndex((d) => d.textContent === btn.textContent))); };
      const pick = (d) => {
        const o = opts.find((x) => (x.value || x.textContent) === d.dataset.v); sel.value = o.value || o.textContent; btn.textContent = d.textContent;
        wrap.classList.add('filled'); wrap.classList.remove('invalid'); sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); open(false);
      };
      btn.addEventListener('click', () => open(!wrap.classList.contains('open')));
      list.addEventListener('click', (e) => { const d = e.target.closest('[role=option]'); if (d) pick(d); });
      list.addEventListener('mousemove', (e) => { const d = e.target.closest('[role=option]'); if (d) mark(items().indexOf(d)); });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!wrap.classList.contains('open')) open(true); else mark(act + (e.key === 'ArrowDown' ? 1 : -1)); }
        else if ((e.key === 'Enter' || e.key === ' ') && wrap.classList.contains('open')) { e.preventDefault(); items()[act] && pick(items()[act]); }
        else if (e.key === 'Escape') open(false);
      });
      document.addEventListener('mousedown', (e) => { if (!wrap.contains(e.target)) open(false); });
      sel.required && new MutationObserver(() => {}).observe(wrap, { attributes: true });
    });
  }

  function initReach() {
    const sec = $('#ctReach'); if (!sec) return;
    const a = $('.ct-email', sec), b = $('.ct-team', sec), lab = $('.ct-reach-l', sec);
    ScrollTrigger.matchMedia({
      '(min-width: 900px)': () => {
        sec.style.height = REDUCED ? 'auto' : '230vh';
        const pin = $('.ct-pin', sec); if (REDUCED) return;
        gsap.set([a, b], { y: '95vh', rotate: (i) => (i ? -5 : 6), opacity: 0 }); gsap.set(lab, { opacity: 0, y: 20 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.8, pin: pin, pinSpacing: false } });
        tl.to(lab, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0)
          .to(a, { y: 0, rotate: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.05)
          .to(b, { y: 0, rotate: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.3)
          .to({}, { duration: 0.4 });
        return () => { sec.style.height = ''; gsap.set([a, b, lab], { clearProps: 'all' }); };
      },
      '(max-width: 899px)': () => {
        gsap.from([lab, a, b], { autoAlpha: 0, y: 50, filter: 'blur(8px)', duration: 1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 80%', once: true } });
      },
    });
  }

  function initFaq() {
    $$('.faq').forEach((g) => $$('.fq-b', g).forEach((btn) => btn.addEventListener('click', () => {
      const item = btn.closest('.fq'), open = !item.classList.contains('open');
      $$('.fq', g).forEach((i) => { i.classList.remove('open'); $('.fq-b', i).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      setTimeout(() => ScrollTrigger.refresh(), 550);
    })));
  }


  /* Work landing: drifting gradient blobs, a dot grid that lights up under the cursor,
     a cursor dot + ring, and a glossy 3D knot with orbiting shapes that turns toward the pointer. */
  function initWorkHero() {
    const hero = $('#wHero'); if (!hero) return;
    const spot = $('.spot', hero), grid = $('.dotgrid', hero), dot = $('.w-dot', hero), ring = $('.w-ring', hero);
    // drifting gradient blobs
    if (!REDUCED) $$('.w-bg i', hero).forEach((b, i) => gsap.to(b, { x: (i % 2 ? -1 : 1) * 90, y: (i === 1 ? 70 : -60), scale: 1.18, duration: 9 + i * 2.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    // pointer tracking
    let mx = -999, my = -999, dx = -999, dy = -999, rx = -999, ry = -999, inside = false, nx = 0, ny = 0;
    const rel = (e) => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
    if (!IS_TOUCH) {
      hero.addEventListener('pointermove', (e) => { const [x, y, r] = rel(e); if (!inside) { dx = rx = x; dy = ry = y; } mx = x; my = y; nx = (x / r.width - 0.5) * 2; ny = (y / r.height - 0.5) * 2; inside = true; hero.classList.add('pt');
        ring.classList.toggle('big', !!e.target.closest('a, button')); }, { passive: true });
      hero.addEventListener('pointerleave', () => { inside = false; hero.classList.remove('pt'); nx = ny = 0; });
    }
    gsap.ticker.add(() => {
      if (!inside) return;
      dx += (mx - dx) * 0.5; dy += (my - dy) * 0.5; rx += (mx - rx) * 0.14; ry += (my - ry) * 0.14;
      dot.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`; ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      hero.style.setProperty('--mx', rx.toFixed(0) + 'px'); hero.style.setProperty('--my', ry.toFixed(0) + 'px');
      spot.style.transform = `translate3d(${rx.toFixed(0)}px,${ry.toFixed(0)}px,0)`;
    });
    // 3D
    const host = $('#w3d', hero); if (!host || !window.THREE || !XT.KIT) return;
    let kit; const cv = document.createElement('canvas'); try { host.appendChild(cv); kit = XT.KIT.stage(cv); } catch (e) { cv.remove(); return; }
    const { renderer, scene, camera, size } = kit; hero.classList.add('has-3d'); size();
    camera.fov = 30; camera.position.set(0, 0, 13.5); camera.updateProjectionMatrix();
    { const ecv = document.createElement('canvas'); ecv.width = 512; ecv.height = 256; const g = ecv.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a0c10'); gr.addColorStop(0.3, '#12384a'); gr.addColorStop(0.5, '#00ff84'); gr.addColorStop(0.65, '#0a2a20'); gr.addColorStop(1, '#030405');
      g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(90, 50, 90, 22); g.fillRect(300, 80, 130, 12); g.fillRect(430, 40, 40, 70); g.fillStyle = 'rgba(120,170,255,.8)'; g.fillRect(200, 130, 70, 14);
      const t = new THREE.CanvasTexture(ecv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); }
    const root = new THREE.Group(); scene.add(root);
    // a glossy 3D butterfly with painted gradient wings that flap and follow the pointer
    const wingTex = (() => { const c = document.createElement('canvas'); c.width = 768; c.height = 640; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 768, 0); gr.addColorStop(0, '#0b3d3a'); gr.addColorStop(0.35, '#06dea7'); gr.addColorStop(0.7, '#00ff84'); gr.addColorStop(1, '#2d7bff');
      g.fillStyle = gr; g.fillRect(0, 0, 768, 640);
      const vg = g.createLinearGradient(0, 0, 0, 640); vg.addColorStop(0, 'rgba(255,255,255,.35)'); vg.addColorStop(0.5, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(120,60,255,.45)'); g.fillStyle = vg; g.fillRect(0, 0, 768, 640);
      g.strokeStyle = 'rgba(2,20,18,.55)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(300, 300 - 260 + i * 60, 740, 40 + i * 70); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.85)'; [[610, 120, 22], [660, 210, 14], [560, 60, 12], [470, 470, 20], [540, 540, 11]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(3,12,18,.85)'; [[610, 120, 9], [470, 470, 8]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const mkWing = (flip) => {
      const pv = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ map: wingTex, side: THREE.DoubleSide, metalness: 0.15, roughness: 0.35, emissive: 0x0a5a40, emissiveMap: wingTex, emissiveIntensity: 0.55 });
      const mk = (sh) => { const geo = new THREE.ShapeGeometry(sh, 24); const pos = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 3, (pos.getY(i) + 2.2) / 3.6); const m = new THREE.Mesh(geo, mat); pv.add(m); };
      const up = new THREE.Shape(); up.moveTo(0.05, 0.1); up.bezierCurveTo(0.5, 1.7, 2.1, 2.2, 2.7, 1.4); up.bezierCurveTo(3.0, 0.7, 1.9, 0.15, 0.05, 0.0); mk(up);
      const lo = new THREE.Shape(); lo.moveTo(0.05, 0.0); lo.bezierCurveTo(1.7, 0.1, 2.2, -1.0, 1.5, -1.8); lo.bezierCurveTo(1.0, -2.2, 0.2, -1.4, 0.05, 0.0); mk(lo);
      if (flip) pv.children.forEach((m) => { m.scale.x = -1; }); return pv; };
    const bfly = new THREE.Group(), wR = mkWing(false), wL = mkWing(true); bfly.add(wR, wL);
    const dark = new THREE.MeshStandardMaterial({ color: 0x05080c, metalness: 0.6, roughness: 0.25 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1.5, 8, 20), dark); body.position.y = -0.1; bfly.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), dark); head.position.y = 0.82; bfly.add(head);
    [-1, 1].forEach((s) => { const cu = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.04, 0.92, 0), new THREE.Vector3(s * 0.2, 1.4, 0.05), new THREE.Vector3(s * 0.5, 1.6, 0.1)); const a = new THREE.Mesh(new THREE.TubeGeometry(cu, 16, 0.017, 6), dark); bfly.add(a); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: 0x00ff84 })); tip.position.set(s * 0.5, 1.6, 0.1); bfly.add(tip); });
    bfly.scale.setScalar(0.82); bfly.position.set(0, 0.1, 0); root.add(bfly);
    const sparks = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 + Math.random() * 0.04, 8, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x00ff84 : 0x8fd1a9 })); const a = Math.random() * 6.28, r = 2.2 + Math.random() * 1.6; m.userData = { a, r, y: (Math.random() - 0.5) * 3.2, sp: 0.15 + Math.random() * 0.3 }; root.add(m); sparks.push(m); }
        const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(0,255,132,.5)'); rg.addColorStop(0.5, 'rgba(6,222,167,.15)'); rg.addColorStop(1, 'rgba(6,222,167,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(8, 8, 1); s.position.z = -1.5; scene.add(s); return s; })();
    scene.traverse((o) => { if (o.isLight) o.intensity *= 0.35; });
    let on = true, t = 0, ry3 = 0, rx3 = 0, kx = 0, ky = 0; new IntersectionObserver(([en]) => { on = en.isIntersecting; }).observe(hero);
    gsap.set(root.scale, { x: 0.01, y: 0.01, z: 0.01 }); gsap.to(root.scale, { x: 1, y: 1, z: 1, duration: 1.8, delay: 1.2, ease: 'expo.out' });
    gsap.ticker.add((tt, dt) => {
      if (!on) return; const d = Math.min(dt, 50) / 1000; t += REDUCED ? 0 : d;
      const k = 1 - Math.pow(1 - 0.06, d * 60); ry3 += (nx * 0.9 - ry3) * k; rx3 += (ny * 0.5 - rx3) * k; kx += (nx * 0.6 - kx) * k; ky += (-ny * 0.35 - ky) * k;
      root.rotation.set(rx3, ry3, 0); root.position.set(kx * 0.5, ky * 0.4 + Math.sin(t * 0.9) * 0.1, 0);
      const fl = Math.sin(t * 3.2); const ang = 0.15 + (fl * 0.5 + 0.5) * 0.85;
      wR.rotation.y = -ang; wL.rotation.y = ang; bfly.rotation.set(-0.35 + Math.sin(t * 1.1) * 0.05, 0, Math.sin(t * 0.7) * 0.08 + nx * 0.15); bfly.position.y = 0.1 + Math.sin(t * 1.6) * 0.14; bfly.position.x = Math.sin(t * 0.5) * 0.25;
      sparks.forEach((m) => { const u = m.userData; const a = u.a + t * u.sp; m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * u.sp * 3 + u.a) * 0.2, Math.sin(a) * u.r * 0.5); });
      renderer.render(scene, camera);
    });
  }

  /* About hero: a live 3D faceted gem wrapped in glowing orbit rings with small orbs (the team) circling it */
  function initAboutHero() {
    const hero = $('.ab-hero'); const wrap = hero && $('.capwrap', hero); if (!wrap || !window.THREE || !XT.KIT) return;
    let kit; const host = document.createElement('div'); host.className = 'ab3d'; const cv = document.createElement('canvas'); host.appendChild(cv); wrap.appendChild(host);
    try { kit = XT.KIT.stage(cv); } catch (e) { host.remove(); return; }
    const { renderer, scene, camera, size } = kit; size(); wrap.classList.add('has-3d');
    camera.fov = 30; camera.position.set(0, 0, 11); camera.updateProjectionMatrix();
    { const ecv = document.createElement('canvas'); ecv.width = 512; ecv.height = 256; const g = ecv.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a0c10'); gr.addColorStop(0.3, '#1a4a7a'); gr.addColorStop(0.5, '#00ff84'); gr.addColorStop(0.7, '#0a2a20'); gr.addColorStop(1, '#030405');
      g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(60, 40, 110, 20); g.fillRect(330, 90, 120, 14); g.fillRect(250, 20, 30, 80); g.fillStyle = 'rgba(160,120,255,.85)'; g.fillRect(180, 140, 90, 16);
      const t = new THREE.CanvasTexture(ecv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); }
    const root = new THREE.Group(); scene.add(root);
    // a glossy 3D rocket with glowing engine flame, trailing sparks and drifting stars
    const V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
    const white = new THREE.MeshPhysicalMaterial({ color: 0xe9eceb, metalness: 0.55, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });
    const green = new THREE.MeshPhysicalMaterial({ color: 0x06c98f, metalness: 0.6, roughness: 0.2, clearcoat: 1, envMapIntensity: 1.6, emissive: 0x04523a, emissiveIntensity: 0.6 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0a0e13, metalness: 0.8, roughness: 0.25 });
    const rocket = new THREE.Group();
    rocket.add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(V2([[0.0, -1.3], [0.42, -1.3], [0.6, -0.9], [0.66, -0.2], [0.62, 0.5], [0.5, 1.05]])).getPoints(40), 48), white));
    rocket.add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(V2([[0.5, 1.04], [0.4, 1.5], [0.2, 1.95], [0.0, 2.25]])).getPoints(30), 48), green));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 12, 64), green); band.rotation.x = Math.PI / 2; band.position.y = -0.55; rocket.add(band);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 28), new THREE.MeshPhysicalMaterial({ color: 0x0b2a4a, metalness: 0.9, roughness: 0.05, clearcoat: 1, envMapIntensity: 2 })); glass.scale.z = 0.5; glass.position.set(0, 0.4, 0.62); rocket.add(glass);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.05, 12, 40), green); rim.position.set(0, 0.4, 0.66); rocket.add(rim);
    const finShape = new THREE.Shape(); finShape.moveTo(0.5, 0.15); finShape.lineTo(1.35, -1.15); finShape.lineTo(1.35, -1.5); finShape.lineTo(0.5, -1.0); finShape.closePath();
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), green); const h = new THREE.Group(); f.position.z = -0.045; h.add(f); h.rotation.y = (i / 3) * Math.PI * 2 + Math.PI / 2; rocket.add(h); }
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.35, 32), dark); noz.position.y = -1.45; rocket.add(noz);
    const flameMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
    const flameOut = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.9, 28, 1, true), flameMat(0x00ff84, 0.55)); flameOut.rotation.x = Math.PI; rocket.add(flameOut);
    const flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.2, 24, 1, true), flameMat(0xeafff5, 0.9)); flameIn.rotation.x = Math.PI; rocket.add(flameIn);
    const sparks = []; for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), flameMat(i % 3 ? 0x00ff84 : 0x8fd1a9, 0.9)); m.userData = { x: (Math.random() - 0.5) * 0.5, z: (Math.random() - 0.5) * 0.5, o: Math.random(), sp: 0.25 + Math.random() * 0.25 }; rocket.add(m); sparks.push(m); }
    rocket.scale.setScalar(0.78); rocket.rotation.z = -0.55; root.add(rocket);
    const sg = new THREE.BufferGeometry(); const sp = new Float32Array(60 * 3); for (let i = 0; i < 60; i++) { sp[i * 3] = (Math.random() - 0.5) * 11; sp[i * 3 + 1] = (Math.random() - 0.5) * 6.5; sp[i * 3 + 2] = -1 - Math.random() * 3; } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xb9ffe0, size: 0.06, transparent: true, opacity: 0.8 })); root.add(stars);
    const ring = { rotation: { z: 0 } };
    const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(0,255,132,.45)'); rg.addColorStop(0.5, 'rgba(6,222,167,.14)'); rg.addColorStop(1, 'rgba(6,222,167,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(6.2, 6.2, 1); s.position.z = -1.5; scene.add(s); return s; })();
    scene.traverse((o) => { if (o.isLight) o.intensity *= 0.5; });
    let mx = 0, my = 0, rx = 0, ry = 0, t = 0, on = true; new IntersectionObserver(([en]) => { on = en.isIntersecting; }).observe(hero);
    hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); mx = ((e.clientX - b.left) / b.width - 0.5) * 2; my = ((e.clientY - b.top) / b.height - 0.5) * 2; });
    gsap.set(root.scale, { x: 0.01, y: 0.01, z: 0.01 }); gsap.to(root.scale, { x: 1, y: 1, z: 1, duration: 1.8, delay: 1.2, ease: 'expo.out' });
    gsap.ticker.add((tt, dt) => {
      if (!on) return; const d = Math.min(dt, 50) / 1000; t += REDUCED ? 0 : d; const k = 1 - Math.pow(0.94, d * 60);
      ry += (mx * 0.8 - ry) * k; rx += (my * 0.5 - rx) * k;
      root.rotation.set(rx * 0.35, ry * 0.5, 0); rocket.position.set(Math.sin(t * 0.7) * 0.1, Math.sin(t * 1.3) * 0.16, 0); rocket.rotation.z = -0.55 + Math.sin(t * 0.9) * 0.04 - mx * 0.12;
      const fk = 1 + Math.sin(t * 22) * 0.08 + Math.sin(t * 37) * 0.05; flameOut.scale.set(1, fk, 1); flameOut.position.y = -1.62 - 0.95 * fk + 0.95; flameIn.scale.set(1, fk * 1.05, 1); flameIn.position.y = -1.62 - 0.6 * fk + 0.6;
      sparks.forEach((m) => { const u = m.userData; const k2 = (t * u.sp + u.o) % 1; m.position.set(u.x * (1 + k2 * 2), -1.9 - k2 * 3.6, u.z * (1 + k2 * 2)); m.scale.setScalar(1 - k2 * 0.85); });
      stars.rotation.z = t * 0.01; ring.rotation.z = -0.3 + t * 0.08;
      renderer.render(scene, camera);
    });
  }

  async function boot() {
    $$('.marquee').forEach(initMarquee);
    try { await Promise.all(['500 120px Geist', '500 30px "Geist Mono"'].map((f) => document.fonts.load(f))); } catch (e) {}
    XT.initShared();
    XT.initAccordions();
    initTimeline();
    initHeader();
    initFCarousel();
    initWorkCarousel();
    initDragTracks();
    initPrinciples();
    initStatements();
    initRecentWork();
    initWhy();
    initCareStack();
    XT.initHGallery();
    initTilt();
    initWorkHero();
    initAboutHero();
    initFooterWord();
    initWhatWeDo();
    initTestiBg();
    initNext();
    initDropdowns();
    initForm();
    initReach();
    initFaq();
    XT.initReveals();
    const heroStart = initHeroCycle();
    const immediates = $$('.reveal-immediate').map((el) => makeLineReveal(el, { delay: Math.max(0, (+el.dataset.delay || 1.2) - 1.0) }));
    // paper plane removed (Dec 2026); XT.createPlaneLayer + planeFromSections still exist in core.js if wanted again
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    window.scrollTo(0, 0);
    XT.pageIn(() => {
      document.body.classList.remove('is-loading');
      lenis.start();
      immediates.forEach((t) => t && t.play());
      if (heroStart) setTimeout(heroStart, 200);
      ScrollTrigger.refresh();
    });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve()).then(boot);
})();
