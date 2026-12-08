'use client';
import { useEffect } from 'react';

// The animation layer (GSAP, ScrollTrigger, SplitText, Lenis, Three.js, Swiper)
// is plain browser JS that works on the rendered DOM, so it loads after hydration.
const SRC = [
  '/vendor/gsap.min.js',
  '/vendor/ScrollTrigger.min.js',
  '/vendor/SplitText.min.js',
  '/vendor/lenis.min.js',
  '/vendor/three.min.js',
  '/vendor/swiper-bundle.min.js',
  '/js/core.js',
  '/js/site.js',
];

export default function Scripts() {
  useEffect(() => {
    if (window.__xtreachBoot) return;
    window.__xtreachBoot = true;

    // Silence two harmless notices while the animation scripts boot: Three.js's
    // "build/three.min.js is deprecated" line and SplitText's "called before fonts loaded".
    const warn = console.warn;
    console.warn = (...args) => {
      const m = typeof args[0] === 'string' ? args[0] : '';
      if (m.includes('build/three.min.js') || m.includes('SplitText called before fonts loaded')) return;
      warn.apply(console, args);
    };

    const load = () => {
      let i = 0;
      const next = () => {
        if (i >= SRC.length) {
          // site.js starts its animations after fonts are ready; restore console.warn a bit later
          setTimeout(() => { console.warn = warn; }, 4000);
          return;
        }
        const s = document.createElement('script');
        s.src = SRC[i++];
        s.async = false;
        s.onload = next;
        document.body.appendChild(s);
      };
      next();
    };

    // SplitText measures text, so wait for the web fonts first (max 2.5s).
    const fonts = document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load('300 1em Geist'),
          document.fonts.load('400 1em Geist'),
          document.fonts.load('500 1em Geist'),
          document.fonts.load('400 1em "Geist Mono"'),
        ]).then(() => document.fonts.ready)
      : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(load);
  }, []);
  return null;
}
