/* =====================================================================
   Xtreach — shared motion core (every page)
   Lenis smooth scroll, scramble links, SplitText line reveals, menu,
   marquees, page transitions, the 3D kit and the paper-plane layer.
   Exposes window.XT for js/main.js (home) and js/site.js (inner pages).
   ===================================================================== */
(() => {
  'use strict';
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IS_TOUCH = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e) => e * e * (3 - 2 * e);
  $('#year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     1. Lenis smooth scroll — same options as the reference
     ------------------------------------------------------------------ */
  const lenis = new Lenis({
    duration: IS_TOUCH ? 1.05 : 1.2,
    easing: (e) => IS_TOUCH ? 1 - Math.pow(1 - e, 3) : Math.min(1, 1.001 - Math.pow(2, -10 * e)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: !REDUCED,
    touchMultiplier: 1.2,
    wheelMultiplier: 0.85,
  });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(500, 33);
  lenis.stop();
  let scrollVel = 0;
  lenis.on('scroll', (l) => { scrollVel = l.velocity || 0; });

  // Smooth anchor links
  $$('[data-scroll-to]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = a.getAttribute('data-scroll-to');
    if (menuOpen) toggleMenu(false);
    setTimeout(() => lenis.scrollTo(target === '#top' ? 0 : target, { duration: 1.6 }), menuOpen ? 450 : 0);
  }));

  /* ------------------------------------------------------------------
     2. Scramble text — 2 flash glyphs per char wipe away, char fades in
     ------------------------------------------------------------------ */
  const GLYPHS = '##·$%&/=€|()@+09*+]}{[';
  const hashGlyph = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x1000193); } return GLYPHS[(h >>> 0) % GLYPHS.length]; };
  function buildScramble(el) {
    const text = el.dataset.text || el.textContent;
    el.innerHTML = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; el.appendChild(sr);
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach((word, wi) => {
      if (wi > 0) vis.appendChild(document.createTextNode(' '));
      const w = document.createElement('span'); w.className = 'word';
      [...word].forEach((ch, ci) => {
        const c = document.createElement('span'); c.className = 'char';
        for (let k = 0; k < 2; k++) { const f = document.createElement('span'); f.className = 'f'; f.textContent = hashGlyph(`${text}:${wi}:${ci}:${k}`); c.appendChild(f); }
        const n = document.createElement('span'); n.className = 'n'; n.textContent = ch; c.appendChild(n);
        w.appendChild(c);
      });
      vis.appendChild(w);
    });
    el.appendChild(vis);
    if (REDUCED) return;
    const tl = gsap.timeline({ paused: true });
    $$('.char', el).forEach((c, i) => {
      const at = 0.05 * i;
      tl.fromTo($('.n', c), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power4.inOut', immediateRender: false }, at);
      $$('.f', c).forEach((f, k) => tl.fromTo(f, { scaleX: 1, opacity: 1 }, { scaleX: 0, opacity: 0, duration: 0.16, ease: 'power4.inOut', immediateRender: false }, at + (k + 1) * 0.016));
    });
    const host = el.closest('a, li, button') || el;
    host.addEventListener('mouseenter', () => tl.restart());
    el._scramble = tl;
  }
  $$('.scramble').forEach(buildScramble);

  /* ------------------------------------------------------------------
     3. Line reveal (SplitText lines, masked, blur + rise)
     ------------------------------------------------------------------ */
  function makeLineReveal(el, { delay = 0, duration = 1.8, stagger = 0.15 } = {}) {
    el.style.visibility = 'visible';
    if (REDUCED) return null;
    if (el.querySelector('.marquee, .scramble, .button-link')) {
      gsap.set(el, { autoAlpha: 0, y: 30, filter: 'blur(12px)' });
      return gsap.timeline({ paused: true }).to(el, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: duration * 0.8, delay, ease: 'expo.out' });
    }
    const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    gsap.set(split.masks, { overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em' });
    gsap.set(split.lines, { autoAlpha: 0, yPercent: 100, filter: 'blur(12px)' });
    return gsap.timeline({ paused: true }).fromTo(split.lines,
      { transformOrigin: 'left bottom', filter: 'blur(12px)', autoAlpha: 0, yPercent: 100, force3D: true },
      { filter: 'blur(0px)', autoAlpha: 1, yPercent: 0, duration, delay, ease: 'expo.out', stagger });
  }

  /* ------------------------------------------------------------------
     4. Preloader — counter to 100, wordmark rises, then clips away
     ------------------------------------------------------------------ */
  // starts immediately; waits at 100% until the page is ready, then clips away
  let bootReady; const bootPromise = new Promise((r) => bootReady = r);
  function runPreloader(done) {
    const pl = $('#preloader'), counter = $('#plCounter'), letters = $$('.pl-wordmark span');
    if (REDUCED) { bootPromise.then(() => { pl.remove(); done(); }); return; }
    gsap.set(letters, { yPercent: 110 });
    const c = { v: 0 };
    const intro = gsap.timeline();
    intro.to(letters, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 }, 0.1)
      .to(c, { v: 100, duration: 2.2, ease: 'power2.inOut', onUpdate: () => { counter.textContent = String(Math.round(c.v)).padStart(3, '0'); } }, 0);
    Promise.all([bootPromise, new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
      gsap.timeline()
        .to(letters, { yPercent: -110, duration: 0.8, ease: 'expo.in', stagger: 0.04 }, 0.1)
        .to('.pl-count', { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power2.in' }, '<')
        .add(() => done(), '-=0.15')
        .fromTo(pl, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2, ease: 'expo.inOut' }, '-=0.25')
        .add(() => pl.remove());
    });
  }

  /* ------------------------------------------------------------------
     5. Fullscreen menu — circle clip-path reveal (expo.inOut)
     ------------------------------------------------------------------ */
  let menuOpen = false;
  const menuBtn = $('#menuBtn'), menuPanel = $('#menuPanel'), menuOverlay = $('#menuOverlay');
  const mbPaths = $$('path', menuBtn);
  mbPaths.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: p.classList.contains('mb-x1') || p.classList.contains('mb-x2') ? L : 0 }); });
  const menuTl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'expo.inOut' } })
    .to(menuOverlay, { autoAlpha: 1, duration: 0.5 }, 0)
    .to('.mb-l1', { strokeDashoffset: (i, t) => t.getTotalLength() }, 0)
    .to('.mb-l2', { strokeDashoffset: (i, t) => t.getTotalLength() }, 0.05)
    .to('.mb-x1', { strokeDashoffset: 0 }, 0.2)
    .to('.mb-x2', { strokeDashoffset: 0 }, 0.25)
    .fromTo(menuPanel, { clipPath: 'circle(0% at 95% 5%)', scale: 0.9, rotation: 2, autoAlpha: 1 },
      { clipPath: 'circle(150% at 0% 5%)', scale: 1, rotation: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.inOut' }, 0)
    .fromTo('.menu-panel .fill-link, .menu-panel-meta > div', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'expo.out' }, 0.4);
  function toggleMenu(open = !menuOpen) {
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuPanel.setAttribute('aria-hidden', String(!open));
    if (open) { lenis.stop(); menuTl.play(); } else { lenis.start(); menuTl.reverse(); }
  }
  menuBtn.addEventListener('click', () => toggleMenu());
  menuOverlay.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) toggleMenu(false); });

  /* ------------------------------------------------------------------
     6. Marquee — rAF loop, slows on hover, draggable, speeds with scroll
     ------------------------------------------------------------------ */
  function initMarquee(el) {
    const track = $('.marquee-track', el), chunk = track.firstElementChild;
    const fill = () => { while (track.children.length < 2 || track.scrollWidth < el.offsetWidth * 2 + chunk.offsetWidth) track.appendChild(chunk.cloneNode(true)); };
    fill();
    let x = 0, k = 1, hover = false, dragging = false, lastX = 0, w = chunk.offsetWidth;
    const speed = parseFloat(el.dataset.speed || '1');
    window.addEventListener('resize', () => { fill(); w = chunk.offsetWidth; });
    el.addEventListener('mouseenter', () => hover = true);
    el.addEventListener('mouseleave', () => hover = false);
    if (el.dataset.drag) {
      el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', (e) => { if (!dragging) return; x += e.clientX - lastX; lastX = e.clientX; });
      el.addEventListener('pointerup', () => dragging = false);
    }
    let visible = true;
    new IntersectionObserver(([en]) => visible = en.isIntersecting, { rootMargin: '64px 0px' }).observe(el);
    gsap.ticker.add(() => {
      if (!visible || REDUCED) return;
      k += ((hover ? 0.15 : 1) - k) * 0.06;
      const boost = 1 + Math.min(5, Math.abs(scrollVel) * 0.08);
      if (!dragging) x -= speed * k * boost;
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  /* ------------------------------------------------------------------
     3D asset kit (original Xtreach visuals, green palette):
     rounded device bodies, generated app / web screens, app-icon tiles
     ------------------------------------------------------------------ */
  const KIT = (() => {
    const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const rounded = (w, h, r) => { const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
      sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
    const slab = (w, h, r, depth) => { const g = new THREE.ExtrudeGeometry(rounded(w, h, r), { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10 }); g.center(); return g; };
    const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const grad = (g, x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#06dea7'); gr.addColorStop(1, '#00ff84'); return gr; };
    function appScreen(kind) {
      const cv = document.createElement('canvas'); cv.width = 540; cv.height = 1140; const g = cv.getContext('2d');
      g.fillStyle = kind === 'dark' ? '#0f1419' : '#f3f5f4'; g.fillRect(0, 0, 540, 1140);
      const ink = kind === 'dark' ? '#e9eceb' : '#141b23', sub = kind === 'dark' ? 'rgba(233,236,235,.12)' : 'rgba(20,27,35,.08)';
      g.fillStyle = ink; g.font = '500 28px "Geist Mono", monospace'; g.fillText('9:41', 40, 60);
      g.font = '500 56px Geist, sans-serif'; g.fillText(kind === 'dark' ? 'Activity' : 'Good morning', 40, 170);
      g.fillStyle = grad(g, 40, 210, 500, 520); rr(g, 40, 210, 460, 300, 36); g.fill();
      g.fillStyle = '#141b23'; g.font = '500 30px "Geist Mono", monospace'; g.fillText('THIS WEEK', 76, 270); g.font = '500 110px Geist, sans-serif'; g.fillText(kind === 'dark' ? '8.4k' : '£248', 70, 400);
      g.strokeStyle = 'rgba(20,27,35,.6)'; g.lineWidth = 5; g.beginPath(); [0, 1, 2, 3, 4, 5, 6].forEach((i) => g.lineTo(80 + i * 62, 470 - Math.abs(Math.sin(i * 1.3)) * 50 - i * 6)); g.stroke();
      for (let i = 0; i < 4; i++) { g.fillStyle = sub; rr(g, 40, 550 + i * 120, 460, 100, 26); g.fill(); g.fillStyle = i % 2 ? '#06dea7' : '#298459'; rr(g, 62, 572 + i * 120, 56, 56, 16); g.fill(); g.fillStyle = ink; g.globalAlpha = .85; rr(g, 140, 580 + i * 120, 200, 16, 8); g.fill(); g.globalAlpha = .35; rr(g, 140, 612 + i * 120, 140, 14, 7); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = sub; rr(g, 40, 1030, 460, 80, 40); g.fill(); g.fillStyle = '#00ff84'; g.beginPath(); g.arc(270, 1070, 22, 0, 7); g.fill();
      return tex(cv);
    }
    function webScreen() {
      const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 800; const g = cv.getContext('2d');
      g.fillStyle = '#0a0c10'; g.fillRect(0, 0, 1280, 800);
      g.fillStyle = '#1f2128'; g.fillRect(0, 0, 1280, 56); ['#ff6b50', '#ffcc33', '#00ff84'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 26, 28, 8, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, 420, 14, 440, 28, 14); g.fill();
      const rg = g.createRadialGradient(640, 800, 0, 640, 800, 700); rg.addColorStop(0, 'rgba(3,239,149,.45)'); rg.addColorStop(1, 'rgba(3,239,149,0)'); g.fillStyle = rg; g.fillRect(0, 56, 1280, 744);
      g.fillStyle = '#e9eceb'; g.font = '500 30px Geist, sans-serif'; g.fillText('XTREACH', 60, 120);
      g.font = '400 92px Geist, sans-serif'; g.fillText('Built to reach', 60, 300); g.fillText('further.', 60, 400);
      g.fillStyle = grad(g, 60, 460, 360, 520); rr(g, 60, 460, 300, 64, 32); g.fill(); g.fillStyle = '#141b23'; g.font = '500 24px "Geist Mono", monospace'; g.fillText('START A PROJECT', 98, 500);
      for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, 60 + i * 400, 580, 370, 170, 18); g.fill(); g.fillStyle = i === 1 ? '#00ff84' : '#06dea7'; g.globalAlpha = .8; rr(g, 84 + i * 400, 604, 60, 60, 14); g.fill(); g.globalAlpha = 1; }
      g.strokeStyle = 'rgba(0,255,132,.7)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 520; x += 20) g.lineTo(700 + x, 360 - Math.sin(x / 70) * 60 - x * 0.25); g.stroke();
      return tex(cv);
    }
    function iconTex(glyph) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
      g.fillStyle = grad(g, 0, 0, 0, 256); g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#141b23'; g.fillStyle = '#141b23'; g.lineWidth = 14; g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      if (glyph === 'cart') { g.moveTo(60, 80); g.lineTo(84, 80); g.lineTo(104, 160); g.lineTo(188, 160); g.lineTo(200, 104); g.lineTo(92, 104); g.stroke(); g.beginPath(); g.arc(112, 190, 11, 0, 7); g.arc(178, 190, 11, 0, 7); g.fill(); }
      if (glyph === 'pin') { g.arc(128, 112, 44, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(128, 206); g.closePath(); g.stroke(); g.beginPath(); g.arc(128, 112, 14, 0, 7); g.fill(); }
      if (glyph === 'chart') { [[70, 180, 120], [118, 180, 80], [166, 180, 150]].forEach(([x, y, h], i) => { g.fillRect(x, y - (i === 2 ? 110 : i ? 70 : 40), 26, i === 2 ? 110 : i ? 70 : 40); }); }
      if (glyph === 'play') { g.moveTo(100, 76); g.lineTo(186, 128); g.lineTo(100, 180); g.closePath(); g.fill(); }
      if (glyph === 'chat') { g.roundRect(62, 70, 132, 96, 26); g.stroke(); g.beginPath(); g.moveTo(96, 166); g.lineTo(84, 198); g.lineTo(124, 166); g.stroke(); }
      if (glyph === 'check') { g.moveTo(70, 132); g.lineTo(110, 172); g.lineTo(190, 88); g.stroke(); }
      if (glyph === 'bolt') { g.moveTo(140, 56); g.lineTo(84, 140); g.lineTo(126, 140); g.lineTo(112, 200); g.lineTo(174, 112); g.lineTo(130, 112); g.closePath(); g.fill(); }
      if (glyph === 'code') { g.moveTo(98, 84); g.lineTo(58, 128); g.lineTo(98, 172); g.moveTo(158, 84); g.lineTo(198, 128); g.lineTo(158, 172); g.stroke(); }
      return tex(cv);
    }
    const bodyMat = () => new THREE.MeshPhysicalMaterial({ color: 0x141b23, metalness: 0.4, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    function phone(screenKind) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(slab(1.0, 2.05, 0.17, 0.08), bodyMat()));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.95), new THREE.MeshBasicMaterial({ map: appScreen(screenKind), toneMapped: false })); scr.position.z = 0.066; g.add(scr);
      const isl = new THREE.Mesh(slab(0.26, 0.07, 0.035, 0.01), new THREE.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, 0.88, 0.072); g.add(isl);
      return g;
    }
    function browser() {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(slab(2.9, 1.86, 0.1, 0.06), bodyMat()));
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.75), new THREE.MeshBasicMaterial({ map: webScreen(), toneMapped: false })); scr.position.z = 0.056; g.add(scr);
      return g;
    }
    function icon(glyph) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(slab(0.9, 0.9, 0.24, 0.18), new THREE.MeshPhysicalMaterial({ color: 0x0fdc95, metalness: 0.1, roughness: 0.25, clearcoat: 1 }));
      g.add(m);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshBasicMaterial({ map: iconTex(glyph), transparent: true, toneMapped: false })); face.position.z = 0.12; g.add(face);
      return g;
    }
    function ring() { return new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 24, 120), new THREE.MeshStandardMaterial({ color: 0x00ff84, emissive: 0x06dea7, emissiveIntensity: 0.8, roughness: 0.3 })); }
    function orb(r = 0.25) { return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), new THREE.MeshPhysicalMaterial({ color: 0xe9eceb, roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.85 })); }
    function stage(canvas) {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100); camera.position.set(0, 0, 10);
      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(3, 5, 6); scene.add(k);
      const f = new THREE.DirectionalLight(0x00ff84, 2.0); f.position.set(-4, -3, 3); scene.add(f);
      const size = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      size(); window.addEventListener('resize', size);
      return { renderer, scene, camera, size };
    }
    return { phone, browser, icon, ring, orb, stage };
  })();

  /* ------------------------------------------------------------------
     Paper plane + liquid-green ribbon trail (shared by every page).
     createPlaneLayer({ target(time) -> {pos:[x,y], scale, opacity} | null,
                        extra(time) -> bool  (other things to render) })
     ------------------------------------------------------------------ */
  function createPlaneLayer(opts = {}) {
    const canvas = document.createElement('canvas'); canvas.className = 'plane-layer'; canvas.setAttribute('aria-hidden', 'true'); document.body.appendChild(canvas);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.set(0, 0, 10);
    let VH = 1, VW = 1;
    const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); VH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5)); VW = VH * camera.aspect; };
    resize(); window.addEventListener('resize', resize);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2, 4, 6); scene.add(key);
    const fill = new THREE.DirectionalLight(0x00ff84, 1.4); fill.position.set(-3, -4, 2); scene.add(fill);
    const N = [1.25, 0, 0], C = [-0.85, 0.02, 0], WL = [-0.95, 0.16, -0.78], WR = [-0.95, 0.16, 0.78], K = [-0.85, -0.3, 0], KL = [-0.85, -0.02, -0.06], KR = [-0.85, -0.02, 0.06];
    const tri = (a, b, c) => [...a, ...b, ...c];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([...tri(N, WL, C), ...tri(N, C, WR), ...tri(N, KL, K), ...tri(N, K, KR)], 3));
    geo.computeVertexNormals();
    const paper = new THREE.MeshStandardMaterial({ color: 0xf3f5f4, roughness: 0.55, metalness: 0, side: THREE.DoubleSide, flatShading: true, transparent: true });
    const folds = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), new THREE.LineBasicMaterial({ color: 0x141b23, transparent: true, opacity: 0.35 }));
    const model = new THREE.Group(); model.add(new THREE.Mesh(geo, paper), folds);
    const plane = new THREE.Group(); plane.add(model); scene.add(plane);
    const PTS = 70, RIB = 3, hist = [], ribbons = [];
    const ribMat = (k) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uK: { value: k } },
      vertexShader: 'attribute float aT; attribute float aS; varying float vT; varying float vS; void main(){ vT = aT; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying float vT; varying float vS; uniform float uTime; uniform float uOpacity; uniform float uK;
        void main(){
          vec3 a = vec3(0.004, 1.0, 0.502), b = vec3(0.024, 0.871, 0.655), deep = vec3(0.161, 0.518, 0.349);
          vec3 c = mix(mix(a, b, vT), deep, smoothstep(0.4, 1.0, vT) * 0.6);
          float core = 1.0 - abs(vS);
          float sheen = pow(core, 5.0) * 0.55 + 0.18 * sin(vT * 22.0 - uTime * 5.0 + uK * 2.0) * core;
          c = mix(c, vec3(0.86, 1.0, 0.93), clamp(sheen, 0.0, 1.0));
          float alpha = pow(1.0 - vT, 1.4) * smoothstep(1.0, 0.55, abs(vS)) * uOpacity * (0.92 - uK * 0.12);
          gl_FragColor = vec4(c, alpha);
        }`,
    });
    for (let k = 0; k < RIB; k++) {
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(PTS * 2 * 3), aT = new Float32Array(PTS * 2), aS = new Float32Array(PTS * 2), idx = [];
      for (let i = 0; i < PTS; i++) { aT[i * 2] = aT[i * 2 + 1] = i / (PTS - 1); aS[i * 2] = -1; aS[i * 2 + 1] = 1; if (i < PTS - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(aT, 1)); g.setAttribute('aS', new THREE.BufferAttribute(aS, 1)); g.setIndex(idx);
      const m = new THREE.Mesh(g, ribMat(k)); m.frustumCulled = false; m.renderOrder = -1; scene.add(m); ribbons.push(m);
    }
    const toWorld = (nx, ny) => [nx * VW / 2, ny * VH / 2];
    const fromPx = (px, py) => toWorld(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1);
    const layer = { canvas, renderer, scene, camera, toWorld, fromPx, target: opts.target || (() => null), extra: opts.extra || (() => false) };
    const st = { x: 0, y: 0, scale: 1, op: 0, head: 0, bank: 0, vx: 0, vy: 0 }; layer.st = st; window.__plane = layer;
    let time = 0;
    gsap.ticker.add((t, dt) => {
      const d = Math.min(dt, 50) / 1000; time += d;
      const tg = layer.target(time);
      const wasHidden = st.op < 0.02;
      st.op = lerp(st.op, tg ? tg.opacity : 0, 0.12);
      const xOn = layer.extra(time);
      plane.visible = false; ribbons.forEach((m) => m.visible = false); // paper plane + ribbons removed
      if (!tg && st.op < 0.01 && !xOn) { if (canvas.style.visibility !== 'hidden') { canvas.style.visibility = 'hidden'; hist.length = 0; } return; }
      canvas.style.visibility = 'visible';
      if (!tg && st.op < 0.01) { hist.length = 0; renderer.render(scene, camera); return; }
      if (tg) {
        if (wasHidden) { st.x = tg.pos[0]; st.y = tg.pos[1]; hist.length = 0; }
        const k = 1 - Math.pow(1 - 0.06, d * 60), kv = 1 - Math.pow(0.94, d * 60);
        const nx = lerp(st.x, tg.pos[0], k), ny = lerp(st.y, tg.pos[1], k);
        st.vx = lerp(st.vx, (nx - st.x) / Math.max(d, 0.001), kv); st.vy = lerp(st.vy, (ny - st.y) / Math.max(d, 0.001), kv);
        st.x = nx; st.y = ny; st.scale = lerp(st.scale, tg.scale, k);
        if (tg.dir) { const sv = (lenis && lenis.velocity) || 0; if (Math.abs(sv) > 0.3) st.sgn = lerp(st.sgn || 1, Math.sign(sv), 0.08); }
      }
      const speed = Math.hypot(st.vx, st.vy);
      let goalHead;
      if (tg && tg.dir && Math.hypot(tg.dir[0], tg.dir[1]) > 0.02) { const sg = (st.sgn || 1) >= 0 ? 1 : -1; goalHead = Math.atan2(tg.dir[1] * sg, tg.dir[0] * sg); st.goal = goalHead; }
      else if (tg && tg.dir && st.goal !== undefined) goalHead = st.goal;   // turning point: hold the last heading
      else goalHead = speed > 0.15 ? Math.atan2(st.vy, st.vx) : 0.12 + Math.sin(time * 0.7) * 0.08;
      let dh = goalHead - st.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      const kh = 1 - Math.pow(1 - 0.05, d * 60), maxTurn = 0.055 * d * 60;   // cap at ~3 degrees per frame
      st.head += clamp(dh * kh, -maxTurn, maxTurn); st.bank = lerp(st.bank, clamp(dh * 2.5, -0.8, 0.8), kh);
      const sc = st.scale * (innerWidth < 768 ? 0.32 : 0.42);
      plane.position.set(st.x, st.y, 0); plane.rotation.set(0, 0, st.head); plane.scale.setScalar(sc);
      model.rotation.set(0.55 + st.bank + Math.sin(time * 1.3) * 0.05, 0, 0);
      paper.opacity = st.op; folds.material.opacity = 0.35 * st.op;
      const tail = [st.x - Math.cos(st.head) * 0.8 * sc, st.y - Math.sin(st.head) * 0.8 * sc];
      const lastH = hist[0];
      if (!lastH || Math.hypot(tail[0] - lastH[0], tail[1] - lastH[1]) > 0.012) hist.unshift(tail);
      else hist.forEach((p, i) => { if (i) { p[0] -= Math.cos(st.head) * 0.004; p[1] += Math.sin(time * 2 + i * 0.2) * 0.0015; } });
      if (hist.length > PTS) hist.length = PTS;
      ribbons.forEach((m, k) => {
        const arr = m.geometry.attributes.position.array;
        for (let i = 0; i < PTS; i++) {
          const p = hist[Math.min(i, hist.length - 1)] || tail, q = hist[Math.min(i + 1, hist.length - 1)] || p;
          let dx = p[0] - q[0], dy = p[1] - q[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
          if (L === 1 && i === 0) { dx = Math.cos(st.head); dy = Math.sin(st.head); }
          const nX = -dy, nY = dx, u = i / (PTS - 1);
          const off = (k - 1) * 0.1 * sc * (1 + u * 3) + Math.sin(time * 3 + i * 0.22 + k * 2.1) * 0.12 * u * (1 + k * 0.3);
          const w = (0.07 + 0.05 * Math.sin(i * 0.15 + time * 2 + k)) * sc * 2.2 * (1 - u * 0.5);
          const cx = p[0] + nX * off, cy = p[1] + nY * off, z = -0.05 * k;
          arr.set([cx - nX * w, cy - nY * w, z, cx + nX * w, cy + nY * w, z], i * 6);
        }
        m.geometry.attributes.position.needsUpdate = true;
        m.material.uniforms.uTime.value = time; m.material.uniforms.uOpacity.value = st.op * clamp(hist.length / 8);
      });
      renderer.render(scene, camera);
    });
    return layer;
  }

  // One continuous flight path through every element marked data-plane.
  // Waypoints are tied to scroll position, so the plane never jumps between sections:
  // it weaves left-right-left down the page and faces the way it is travelling.
  function planeFromSections(toWorld) {
    const els = $$('[data-plane]');
    if (!els.length || REDUCED) return null;
    let wps = [];
    const build = () => {
      const vh = innerHeight; wps = [];
      els.forEach((el, i) => {
        const r = el.getBoundingClientRect(), top = r.top + scrollY, h = r.height;
        const yo = parseFloat(el.dataset.planeY || '0'), sc = parseFloat(el.dataset.planeScale || '1'), kind = el.dataset.plane;
        // one waypoint per section, when the section's middle reaches the middle of the screen;
        // sides alternate so the plane sweeps smoothly across between sections
        const sMid = Math.max(0, top + h / 2 - vh / 2);
        const y = kind === 'rise' ? yo + 0.2 : kind === 'dive' ? yo - 0.2 : yo;
        wps.push({ s: sMid, y: clamp(y, -0.7, 0.7), sc, loop: kind === 'loop' });
      });
      wps.sort((m, n) => m.s - n.s);
      // merge waypoints that are too close, then limit sideways travel per pixel of scroll
      const keep = [];
      wps.forEach((w) => { const last = keep[keep.length - 1]; if (!last || w.s - last.s > vh * 0.6) keep.push(w); });
      wps = keep;
      // the plane sweeps right out past the screen edge, turns while off screen, and swoops back in
      const OFF = 1.25;
      let side = -1, x = -0.7;
      wps.forEach((w, i) => {
        if (i === 0) { w.x = x; return; }
        side = -side; const gap = w.s - wps[i - 1].s;
        const swing = Math.min(OFF * 2, OFF * 2 * gap / (vh * 1.6));
        x = clamp(x + side * swing, -OFF, OFF); w.x = x;
        w.y = lerp(wps[i - 1].y, w.y, Math.min(1, gap / (vh * 1.1)));
      });
      if (wps.length) { const L = wps[wps.length - 1]; wps.push({ s: L.s + vh * 0.9, x: L.x > 0 ? -1.7 : 1.7, y: L.y + 0.35, sc: L.sc, loop: false }); }
      wps.sort((m, n) => m.s - n.s);
    };
    build(); addEventListener('resize', build); ScrollTrigger.addEventListener('refresh', build);
    const ease = (t) => t * t * (3 - 2 * t);
    const at = (sy) => {
      if (!wps.length) return [0, 0, 1];
      if (sy <= wps[0].s) return [wps[0].x, wps[0].y, wps[0].sc];
      for (let i = 0; i < wps.length - 1; i++) {
        const A = wps[i], B = wps[i + 1];
        if (sy <= B.s) {
          const t = clamp((sy - A.s) / Math.max(1, B.s - A.s)), e = ease(t);
          let x = lerp(A.x, B.x, e), y = lerp(A.y, B.y, e);
          y += Math.sin(t * Math.PI) * (A.x === B.x ? 0 : 0.12);
          if (A.loop) { const ang = t * Math.PI * 2; x += Math.sin(ang) * 0.18; y += (1 - Math.cos(ang)) * 0.16; }
          return [x, y, lerp(A.sc, B.sc, e)];
        }
      }
      const L = wps[wps.length - 1]; return [L.x, L.y, L.sc];
    };
    return (time) => {
      const sy = scrollY, pa = at(sy), pb = at(sy + 40);
      const bob = Math.sin(time * 0.9) * 0.025;
      return { pos: toWorld(pa[0], pa[1] + bob), scale: pa[2], opacity: 1, dir: [pb[0] - pa[0], pb[1] - pa[1]] };
    };
  }

  /* ------------------------------------------------------------------
     Page transitions: a green-edged curtain wipes up between pages
     ------------------------------------------------------------------ */
  let curtain = $('.page-curtain');
  if (!curtain) { curtain = document.createElement('div'); curtain.className = 'page-curtain'; curtain.setAttribute('aria-hidden', 'true'); curtain.innerHTML = '<span class="pc-word"><svg class="logo-svg" viewBox="18 46 198 50" aria-hidden="true"><path fill="currentColor" transform="translate(22 60) scale(0.17)" d="M643.2 160.0L640.4 138.7C635.4 145.9 629.3 151.6 622.1 155.9C613.6 160.9 603.9 163.4 593.0 163.4C581.9 163.4 572.1 160.9 563.6 155.8C555.1 150.7 548.4 143.6 543.7 134.5C539.0 125.4 536.6 114.8 536.6 102.8C536.6 90.5 539.0 79.8 543.7 70.7C548.4 61.6 555.1 54.5 563.6 49.5C572.1 44.5 581.9 42.0 593.0 42.0C603.9 42.0 613.6 44.5 622.1 49.4C629.3 53.6 635.4 59.3 640.4 66.5L643.2 45.4L690.8 45.4L683.2 102.6L690.8 160.0ZM859.6 6.0L905.4 6.0L905.4 62.3C910.0 56.3 915.3 51.7 921.4 48.3C929.0 44.1 937.3 42.0 946.4 42.0C957.5 42.0 966.9 44.2 974.7 48.6C982.5 53.0 988.5 59.2 992.6 67.3C996.7 75.4 998.8 84.8 998.8 95.6L998.8 160.0L953.0 160.0L953.0 102.2C953.0 94.7 951.0 89.0 947.1 85.0C943.2 81.0 937.5 79.0 930.2 79.0C925.1 79.0 920.7 80.1 917.0 82.2C913.3 84.3 910.4 87.3 908.4 91.2C906.4 95.1 905.4 99.7 905.4 105.2L905.4 160.0L859.6 160.0ZM463.2 163.4C449.1 163.4 436.5 160.9 425.4 155.8C414.3 150.7 405.6 143.6 399.2 134.4C392.8 125.2 389.6 114.5 389.6 102.2C389.6 90.2 392.7 79.7 398.9 70.6C405.1 61.5 413.6 54.5 424.3 49.5C435.0 44.5 447.1 42.0 460.4 42.0C474.4 42.0 486.3 45.0 496.2 50.9C506.1 56.8 513.6 65.3 518.9 76.3C524.2 87.3 526.8 100.3 526.8 115.2L440.1 115.2C440.2 115.4 440.4 115.6 440.5 115.8C443.5 120.5 448.1 124.0 454.2 126.5C460.3 129.0 467.9 130.2 477.0 130.2C485.3 130.2 493.5 129.2 501.6 127.2C509.7 125.2 517.1 122.3 523.8 118.4L523.8 146.8C515.7 152.1 506.6 156.2 496.5 159.1C486.4 162.0 475.3 163.4 463.2 163.4ZM846.8 110.6C845.7 121.1 841.9 130.4 835.4 138.3C828.9 146.2 820.4 152.4 809.9 156.8C799.4 161.2 787.7 163.4 774.6 163.4C760.3 163.4 747.7 160.9 736.7 155.8C725.7 150.7 717.1 143.6 711.0 134.4C704.9 125.2 701.8 114.7 701.8 102.8C701.8 90.7 704.9 80.1 711.0 71.0C717.1 61.9 725.7 54.8 736.7 49.7C747.7 44.6 760.3 42.0 774.6 42.0C787.7 42.0 799.4 44.2 809.9 48.6C820.4 53.0 828.9 59.1 835.4 67.0C841.9 74.9 845.7 84.1 846.8 94.8L801.4 94.8C800.1 88.5 797.0 83.8 792.2 80.5C787.4 77.2 781.5 75.6 774.6 75.6C769.3 75.6 764.6 76.6 760.6 78.7C756.6 80.8 753.5 83.8 751.4 87.9C749.3 92.0 748.2 96.9 748.2 102.8C748.2 108.7 749.3 113.6 751.4 117.6C753.5 121.6 756.6 124.6 760.6 126.7C764.6 128.8 769.3 129.8 774.6 129.8C781.5 129.8 787.4 128.0 792.2 124.5C797.0 121.0 800.1 116.3 801.4 110.6ZM1.2 160.0L48.9 101.9L4.2 45.4L54.6 45.4L78.6 75.1L102.4 45.4L152.6 45.4L106.8 101.6L155.6 160.0L103.6 160.0L77.8 128.3L52.2 160.0ZM151.8 79.0L151.8 59.2L174.6 48.8L194.6 14.4L220.6 14.4L220.6 45.4L267.0 45.4L267.0 79.0L220.6 79.0L220.6 107.6C220.6 115.3 222.1 120.8 225.1 124.0C228.1 127.2 234.0 128.8 242.8 128.8C248.3 128.8 253.1 128.4 257.4 127.5C261.7 126.6 265.5 125.5 269.0 124.2L269.0 158.0C264.7 159.3 259.3 160.6 252.8 161.7C246.3 162.8 239.4 163.4 232.2 163.4C219.1 163.4 208.4 161.4 199.9 157.4C191.4 153.4 185.1 147.7 180.9 140.2C176.7 132.7 174.6 123.9 174.6 113.8L174.6 79.0ZM277.4 45.4L324.2 45.4L329.2 75.1C331.0 69.9 333.3 65.1 336.0 60.7C339.6 54.9 344.1 50.3 349.5 47.0C354.9 43.7 361.5 42.0 369.4 42.0C371.5 42.0 373.7 42.1 376.0 42.3C378.3 42.5 380.7 42.8 383.2 43.2L383.2 82.2C378.9 81.4 375.0 80.8 371.5 80.5C368.0 80.2 364.7 80.0 361.8 80.0C356.3 80.0 351.3 81.0 346.6 83.1C341.9 85.2 338.2 88.7 335.3 93.7C332.4 98.7 331.0 105.6 331.0 114.4L331.0 160.0L285.2 160.0L285.2 84.6ZM582.8 102.8C582.8 107.9 583.8 112.3 585.9 116.2C588.0 120.1 590.9 123.1 594.6 125.4C598.3 127.7 602.6 128.8 607.4 128.8C612.3 128.8 617.1 127.7 621.6 125.4C626.1 123.1 630.1 120.1 633.6 116.2C637.1 112.3 639.6 107.9 641.2 102.8C639.6 97.7 637.1 93.2 633.6 89.3C630.1 85.4 626.1 82.3 621.6 80.0C617.1 77.7 612.3 76.6 607.4 76.6C602.6 76.6 598.3 77.7 594.6 80.0C590.9 82.3 588.0 85.4 585.9 89.3C583.8 93.2 582.8 97.7 582.8 102.8ZM437.6 89.0L485.0 89.0C484.4 87.5 483.8 86.0 483.0 84.7C480.9 81.0 478.0 78.3 474.5 76.4C471.0 74.5 466.8 73.6 462.0 73.6C456.5 73.6 451.9 74.7 448.0 76.8C444.1 78.9 441.2 81.9 439.1 85.7C438.5 86.8 438.0 87.9 437.6 89.0Z"/><path fill="#6FE88B" transform="rotate(4.745 195.43 65.40)" d="M191.63 54.40H206.43V69.40L197.93 76.10V62.90H184.43Z"/></svg></span>'; document.body.appendChild(curtain); }
  const isPageLink = (a) => {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || a.hasAttribute('download')) return false;
    return /^\/[a-z0-9-]*(#.*)?$/i.test(href);
  };
  function leaveTo(url) {
    if (REDUCED) { location.href = url; return; }
    gsap.timeline()
      .set(curtain, { visibility: 'visible' })
      .fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' })
      .fromTo('.pc-word', { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' }, '-=0.35')
      .add(() => { location.href = url; });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (!isPageLink(a)) return;
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    leaveTo(a.href);
  });
  function pageIn(done) {
    if (REDUCED) { gsap.set(curtain, { visibility: 'hidden' }); done(); return; }
    gsap.timeline()
      .set(curtain, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' })
      .to('.pc-word', { yPercent: -100, autoAlpha: 0, duration: 0.5, ease: 'expo.in' }, 0.15)
      .add(() => done(), 0.45)
      .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.0, ease: 'expo.inOut' }, 0.35)
      .set(curtain, { visibility: 'hidden' });
  }
  window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { visibility: 'hidden', clipPath: 'inset(0% 0% 100% 0%)' }); });

  /* ------------------------------------------------------------------
     Shared scroll effects for every page
     ------------------------------------------------------------------ */
  function initReveals(root = document) {
    // headings: SplitText line reveal (blur + rise), reversed on scroll back
    $$('.split-reveal', root).forEach((el) => {
      const tl = makeLineReveal(el); if (!tl) return;
      ScrollTrigger.create({ trigger: el, start: 'top 80%', onEnter: () => tl.play(), onLeaveBack: () => tl.reverse() });
    });
    if (REDUCED) return;
    // copy / cards: fade up out of a blur, batched so rows stagger
    ScrollTrigger.batch($$('.reveal-up', root), {
      start: 'top 88%',
      onEnter: (b) => gsap.fromTo(b, { autoAlpha: 0, y: 40, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', stagger: 0.1, overwrite: true }),
      onLeaveBack: (b) => gsap.to(b, { autoAlpha: 0, y: 40, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in', overwrite: true }),
    });
    const ups = $$('.reveal-up', root); if (ups.length) gsap.set(ups, { autoAlpha: 0 });
    // images: clip open + settle from a zoom, scrubbed to scroll
    $$('.img-reveal', root).forEach((el) => {
      const img = el.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.6 } });
      tl.fromTo(el, { clipPath: 'inset(14% 10% 14% 10% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 8px)', ease: 'none' }, 0);
      if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
    });
    // gentle parallax
    $$('[data-parallax]', root).forEach((el) => {
      const amt = parseFloat(el.dataset.parallax) || 12;
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // big type that slides sideways with scroll
    $$('[data-scrub-x]', root).forEach((el) => {
      const amt = parseFloat(el.dataset.scrubX) || -30;
      gsap.fromTo(el, { xPercent: 0 }, { xPercent: amt, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // numbers count up when they enter
    $$('.count-up', root).forEach((el) => {
      const m = el.textContent.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/); if (!m) return;
      const end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, o = { v: 0 };
      el.textContent = m[1] + (0).toFixed(dec) + m[3];
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => { el.textContent = m[1] + o.v.toFixed(dec) + m[3]; } }) });
    });
  }

  // simple +/– accordions (one open at a time inside a group)
  function initAccordions(root = document) {
    $$('.acc2', root).forEach((group) => {
      $$('.acc2-btn', group).forEach((btn) => btn.addEventListener('click', () => {
        const item = btn.closest('.acc2-item'), open = !item.classList.contains('open');
        $$('.acc2-item', group).forEach((i) => { i.classList.remove('open'); const b = $('.acc2-btn', i); b && b.setAttribute('aria-expanded', 'false'); });
        if (open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
        setTimeout(() => ScrollTrigger.refresh(), 450);
      }));
    });
  }

  // horizontal gallery pinned to vertical scroll (desktop), swipe on touch/small screens
  function initHGallery(root = document) {
    $$('[data-hgallery]', root).forEach((sec) => {
      const track = $('.hg-track', sec);
      ScrollTrigger.matchMedia({
        '(min-width: 1024px)': () => {
          const dist = () => Math.max(0, track.scrollWidth - track.clientWidth);
          const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist() * 1.1, pin: true, scrub: true, invalidateOnRefresh: true,
            onUpdate: (st) => { const bar = $('.hg-bar b', sec); if (bar) bar.style.transform = `scaleX(${st.progress})`; } } });
          return () => tw.kill();
        },
      });
    });
  }

  // testimonials, footer parallax, magnetic button fill, year
  function initShared() {
    if ($('.t-swiper')) new Swiper('.t-swiper', {
      slidesPerView: 1, spaceBetween: 24, loop: true, speed: 900, grabCursor: true, centeredSlides: true,
      autoplay: REDUCED ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { prevEl: '.t-prev', nextEl: '.t-next' },
      pagination: { el: '.t-pagination', clickable: true },
    });
    if ($('.footer-word')) gsap.fromTo('.footer-word', { yPercent: 60 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    $$('.button').forEach((b) => b.addEventListener('pointerenter', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--btn-mx', `${e.clientX - r.left}px`); b.style.setProperty('--btn-my', `${e.clientY - r.top}px`); }));
    $$('#year').forEach((y) => y.textContent = new Date().getFullYear());
    // mark the current page in the nav
    const here = (location.pathname.replace(/\/+$/, '') || '/');
    $$('.nav-links a, .menu-panel-links a').forEach((a) => { if ((a.getAttribute('href') || '').split('#')[0] === here) a.classList.add('is-current'); });
  }

  window.XT = {
    REDUCED, IS_TOUCH, DPR, $, $$, clamp, lerp, smooth, lenis,
    get scrollVel() { return scrollVel; },
    buildScramble, makeLineReveal, runPreloader, bootReady: () => bootReady(), toggleMenu, initMarquee,
    KIT, createPlaneLayer, planeFromSections, pageIn, leaveTo,
    initReveals, initAccordions, initHGallery, initShared,
  };
})();
