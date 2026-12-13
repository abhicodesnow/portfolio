# Abhinav Kumar Jha — portfolio

An editorial, technology-inspired personal site: a single static page built
like a technical monograph — numbered chapters, figure captions and original
computational artwork, led by a WebGL “latent lattice” that unfolds into a
diagram as you scroll.

**Live:** https://portfolio-nine-xi-xsebrob4cw.vercel.app/

Design rationale, tokens and motion rules live in [`DESIGN.md`](./DESIGN.md).

## Stack

- **Next.js 16** (App Router, Turbopack, Cache Components) — the page is fully
  prerendered (`ensureStatic = "navigation"`)
- **React 19**, **TypeScript**
- **Tailwind CSS 4** — design tokens in `src/app/globals.css` (`@theme`)
- **Motion** (`motion/react`) — reveals, scroll-linked motion, layout animation
- **three** + **@react-three/fiber** — the hero sculpture only, lazy-loaded
- **lucide-react** — icons

No other runtime dependencies, no analytics, no cookies.

## Run it

Requires Node.js 20.9 or later.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

Production build and server:

```bash
npm run build
```

```bash
npm run start
```

Lint:

```bash
npm run lint
```

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. `https://portfolio-nine-xi-xsebrob4cw.vercel.app` — used for metadata, Open Graph URLs, `robots.txt` and `sitemap.xml`. On Vercel the project's production domain is used automatically when this is unset; elsewhere it falls back to `http://localhost:3000`. |

## Deployment

The site is live on Vercel at
**https://portfolio-nine-xi-xsebrob4cw.vercel.app/**.

Vercel detects Next.js on its own, so no build settings are needed: the
build command is `next build` and the whole page is served as static
content. If you add a custom domain, set `NEXT_PUBLIC_SITE_URL` to it in the
project's environment variables (Settings → Environment Variables) and
redeploy, so link previews and the sitemap point at the new address.

## Editing content

Every fact on the page comes from one place: `src/content/`.

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, headline, summary, email, location, social links, education, interests |
| `projects.ts` | The three projects: copy, stack, engineering notes, links |
| `skills.ts` | Tools, their groups, and which projects used them (drives the Stack matrix) |
| `achievements.ts` | Codeforces, CodeChef, TakeUForward, LeetCode — static figures and profile links |
| `journey.ts` | Timeline events and dates |
| `nav.ts` | Section index shared by the navigation and the footer |

Missing links stay `undefined` and their buttons are hidden — nothing is
invented. Contest figures are a fixed record at the dates shown; the site
never claims live numbers.

## Notes

- **Codeforces rating — please confirm.** The brief says a max rating of
  **1412**; the resume PDF says **1212** (same contest, same date). The site
  uses 1412. Change `maxRating` in `src/content/achievements.ts` and the
  counter, rank tier, ladder and timeline all update.
- **Privacy.** The phone number on the resume is deliberately not published
  anywhere on the site or in its metadata.
- **Hero fallback.** Visitors with reduced motion, without WebGL, or with
  Save-Data see `public/lattice-poster.webp`, a still render of the live
  scene. If you change the lattice geometry or materials, re-capture it so the
  two stay identical.
- **Social image.** `src/app/opengraph-image.jpg` is a capture of the live
  hero (1200 × 630). Re-capture it if the hero changes.
- **Reduced motion.** Everything renders in its final, readable state: no
  pinning, parallax, counters or travelling packets.
- **Backdrop.** A fixed WebGL "data corridor" behind the page
  (`src/components/art/backdrop/`: the shader is `shader.ts`). Scroll moves
  its camera; the Work index rail strafes it through `src/lib/backdrop.ts`.
  The CSS fallback and fade-in are in `globals.css` under "Backdrop".
- **Horizontal motion.** Kinetic type bands (`motion/velocity-marquee.tsx`)
  and the pinned "At a glance" project rail (`sections/work/systems-rail.tsx`),
  which falls back to a swipe carousel on small screens and reduced motion.

## Structure

```
src/
  app/                 layout, page, metadata files (icons, OG image, robots, sitemap)
  components/
    art/lattice/       WebGL hero: geometry, scene, canvas
    art/backdrop/      WebGL page backdrop: shader + canvas
    layout/            navigation, footer, atmosphere (grid, grain, intro), cursor
    motion/            reveal, split text, scroll word reveal, counter, magnetic, parallax, velocity marquee
    sections/          hero, about, work, stack, achievements, journey, contact
    ui/                links, section header, marks, local time
  content/             all copy and data
  lib/                 hooks, motion tokens, utilities, site URL
```

## Credits

- Floating navigation adapted from the 21st.dev component
  [Floating navbar with morphing pill indicator](https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator),
  rebuilt on Motion in this site's design language.
- Manifesto reveal adapted from Motion's
  [scroll word reveal](https://21st.dev/@motiondotdev/components/motion-scroll-word-reveal) example.
- Typefaces: Archivo (Omnibus-Type), Geist and Geist Mono (Vercel), via `next/font`.
