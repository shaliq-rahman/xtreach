# xtreach (Next.js)

Next.js 16 (App Router) version of the xtreach site. Pages are React components, and the
GSAP / Lenis / Three.js / Swiper animation layer loads from `public/` after the page hydrates.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure
- `app/(home)`, `app/(work)`, `app/(about)`, `app/(case)`, `app/(contact)`, `app/(agencies)`: one route group per page, each with its own layout that sets the body class.
- `components/`: Header, MenuPanel, Footer, Curtain (page loader), Shell (html/head/body) and Scripts (loads the animation libraries).
- `public/`: css, js (core.js, site.js), vendor libraries, images, fonts, favicons. Served at the site root.

## Deploy
Push to GitHub and import the repo in Vercel. The framework is detected automatically, so no settings are needed.

## Notes
- Links between pages are normal anchors, so each page change is a full load and the curtain transition plays as before.
- The contact form is not connected to an inbox yet.
# website
