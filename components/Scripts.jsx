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
    let i = 0;
    const next = () => {
      if (i >= SRC.length) return;
      const s = document.createElement('script');
      s.src = SRC[i++];
      s.async = false;
      s.onload = next;
      document.body.appendChild(s);
    };
    next();
  }, []);
  return null;
}
