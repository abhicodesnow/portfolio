# Abhinav Kumar Jha — Digital Identity · Design Direction

> Working document for the portfolio. Records the research inputs, the creative
> concept and every token decision so that later changes stay coherent.

---

## 1. Research inputs

| Source | What we took | What we rejected |
| --- | --- | --- |
| **UI/UX Pro Max** (`--design-system`, `--domain style/typography/color/ux`, `--stack threejs`) | Patterns *Immersive/Interactive Experience* + *Scroll-Triggered Storytelling*; style blend *Editorial Grid* × *Dark Mode*; rules: one WebGL renderer per page, ≤3k particles baseline on mobile, touch parity for 3D, skip/fallback paths for 3D, final readable state under reduced motion, 1–2 animated focal elements per view, magnetic effect on ≤2 elements per screen, reserve space for fonts (no CLS) | Its generic picks (Brutalism, Exo/Roboto Mono, Orbitron, AI-purple palettes) — wrong mood for this brief |
| **21st.dev** (MCP) | *Floating navbar with morphing pill indicator* (structure: shared-layout indicator, IntersectionObserver band for active section, accessible mobile panel); Motion's official *Scroll word reveal* (scroll-linked per-word opacity ranges) — both rebuilt in our tokens | Glassmorphic styling, colourful magnetic buttons, novelty preloaders that block content |
| **Unseen Studio** (unseen.co — direct fetch blocked from this environment; studied via Awwwards write-ups and prior knowledge) | Craft principles: one renderer with multiple scenes, cinematic restraint, small corner UI chrome, big quiet typography, long eased transitions | Its pastel dream-world aesthetic, page-transition architecture, sound |

## 2. Concept — *“An index of an engineer”*

The site is structured like a technical monograph: numbered chapters, figure
captions (`FIG. 01`), registration marks, coordinates and annotations. Inside
that editorial frame sit **original computational artworks** — each one is an
honest explanation of the thing it illustrates, not decoration.

* **Backdrop — FIG.00 “Night city”.** A fixed full-screen WebGL scene
  behind every section: a real 3D city around the camera, endless along the
  avenue. Blocks with setbacks, three window styles with rooms behind the glass
  (icy light, about one in five warm), shop fronts, neon edges and screens
  running code; a glossy circuit-board avenue with pulses, light columns, cars
  and wet reflections; lights in the air, a far skyline, stars and a moon.
  Scrolling flies the camera down the avenue (scroll speed stretches the
  streaks), the Work index strafes it sideways, the pointer adds parallax.
  **Hold and drag** turns the view in any direction, all the way round; the page
  fades back meanwhile, and the view eases home about two seconds after release
  or at once on scroll. Mouse only (touch keeps scrolling); links and controls
  keep their normal press; a double click still selects text. It
  replaces the per-section colour ambience; the page tone is one graphite.
* **Hero — FIG.01 “Latent Lattice”.** A WebGL sculpture: seven node-plates
  narrowing into a latent bottleneck and widening again (an autoencoder built
  as architecture), wired by filaments that carry pulses of light. The pointer
  tilts it; click/tap sends an *inference wave* through it. On wide screens the
  section pins and scrolling **unfolds** the sculpture into a horizontal
  input → latent → output diagram with a measured layer axis (FIG.01b). Below
  80rem it stacks above the name; under reduced motion, without WebGL or with
  Save-Data, a still render of the same scene stands in.
* **About — FIG.02 “Interest graph”.** Seven interests on a ring; the chords a
  shipped project exercises carry its name. List and graph share one highlight
  state (hover/focus previews, click pins).
* **Kinetic type bands.** Two counter-drifting rows of display type between
  chapters (focus areas · project names after the hero, the toolchain before
  Stack). They drift on their own, speed up and reverse with scroll velocity,
  and skew on fast scrolls. Decorative and `aria-hidden`: every word is stated
  elsewhere.
* **Work — “At a glance” index (02.0).** The projects as a horizontal
  rail of cards. From 64rem it pins and vertical scroll moves it sideways;
  below that, and under reduced motion, it is a native swipe carousel with
  snap points. Each card links to its chapter.
* **Work** — real screenshots of each project running, numbered in the order
  you would use it (`public/work/`), plus its architecture as one line of
  stages with flowing packets. The packets take the chapter's accent colour.
  * *PresentAI* (FIG.03) → a topic, the deck it became, one slide presented.
  * *CodeBeacon* (FIG.04) → a real overflow bug: marked in the editor,
    explained in the report, then shown to be real in the sandbox.
  * *CodeGuard-AI* (FIG.05) → the six-stage pipeline, then a sample class from
    the repo's calibration corpus: the graph of copies and one pair's report.
  * *AetherOS* → a real screenshot of its desktop running in QEMU
    (`public/aetheros-desktop.webp`, from the AetherOS repo's `docs/media`).
* **Stack — Tab.01.** Tools × projects matrix instead of a badge wall: filled
  mark = built with, ring = runs in the sandbox; no self-rating.
* **Achievements — FIG.06.** Codeforces max rating placed on the public rank
  ladder; CodeChef global rank; the 500-problem run as a month span.
* **Journey — FIG.07.** A proportional timeline 2022 → 2028 with a client-side
  “now” marker; undated projects drawn as a span, never as invented pins.
* **Contact — FIG.08 “Blueprint”.** The hero lattice returns as an exploded
  axonometric engineering drawing computed from the same geometry at build
  time: every system starts as a drawing.

## 3. Colour

Dark, graphite, cold light. Accents are light sources, not paint.

| Token | Value | Use |
| --- | --- | --- |
| `--color-void` | `#060708` | deepest surfaces, canvas backdrop, footer |
| `--color-carbon` | `#1B232A` | page background — the hero's tone; each section shifts it (see below) |
| `--color-graphite-1` | carbon + 5% `#DFE6F5` (oklab) | raised sections — lifts of the page tone, so cards take each section's tint |
| `--color-graphite-2` | carbon + 8.5% `#DFE6F5` | panels, windows |
| `--color-graphite-3` | carbon + 12% `#DFE6F5` | hover, strong separators |
| `--color-line` | `rgb(214 228 255 / 0.08)` | technical grid lines, borders |
| `--color-line-strong` | `rgb(214 228 255 / 0.16)` | emphasised borders |
| `--color-fg` | `#ECEEF1` | primary text — APCA Lc ≈ 94 on the page tone |
| `--color-fg-muted` | fg at 88% (`rgb(236 238 241 / 0.88)`) | body copy, secondary text — Lc ≈ 79, never below 75 |
| `--color-fg-subtle` | fg at 75% (`rgb(236 238 241 / 0.75)`) | labels, meta, captions — Lc ≈ 63, never below 60 |
| `--color-ice` | `#8AD8FF` | primary accent — icy cyan light |
| `--color-volt` | `#3E8BFF` | electric blue — depth, lighting |
| `--color-lime` | `#D2FF4C` | acid lime — status/verified, used sparingly |
| `--color-amber` | `#FFB547` | warnings, CodeBeacon |
| `--color-coral` | `#FF6B5E` | errors, flagged pairs |
| `--color-paper` | `#F2EFE8` | PresentAI slide surfaces |

Project accents: PresentAI `#7AA2FF`, CodeBeacon `#FFB547`, CodeGuard `#C9F24D`,
AetherOS `#6FE7D2`.
No purple gradient fills, no neon text-shadows, glass only on the floating nav;
violet and orchid appear only as soft ambient light.

**Backdrop light.** The page tone is a single graphite (`--color-carbon`);
light comes from the backdrop scene (FIG.00) in the same cold palette — volt
and ice columns, rare lime pulses — plus the city's few warm windows and
red tail lights. Text in
`main` and `footer` carries a soft shadow in the page tone, which dims the
city lights right behind each letter; dark-on-light text opts out. The city
glow and the horizon haze are kept edge-free so they never read as a highlighted row.
Until the first frame, without WebGL, or with Save-Data, a static gradient
in the same tone stands in. (This replaces the earlier per-section colour
ambience.)

**Text tiers.** One ink at three emphasis levels, sized by perceived
contrast rather than WCAG 2 ratios, which overstate how well light text
reads on dark grounds: the greys passed 4.5:1 and still looked dim. Measured
with APCA (the WCAG 3 draft model), the tiers sit at Lc ≈ 94 / 79 / 63,
evenly spaced so each step reads as one step: body copy clears APCA's Lc 75
floor for body text, labels clear Lc 60 for other readable text. The two
lower tiers are translucent, so on an amber section they turn faintly warm
and on a cyan one faintly cool, instead of sitting on top as a fixed
blue-grey. Words waiting to be lit by the About reveal rest at Lc ≈ 30, the
floor for text that should still be readable. Syntax colours in the code
figures follow the same idea: comments are the dimmest token at Lc ≈ 40.

## 4. Typography

| Role | Family | Settings |
| --- | --- | --- |
| Display | **Archivo** (variable, `wdth` 62–125) | Name & statements: `wdth 112–125`, weight 500–600, uppercase for the name; condensed `wdth 62–75` for big numerals |
| Body / UI | **Geist** | 16px base, line-height 1.6, `text-wrap: pretty` |
| Technical | **Geist Mono** | labels, metadata, code; 12px uppercase, tracking 0.06em |

Fluid scale (`clamp`): mega (hero name) → display-1 (section statements) →
display-2 (project titles) → display-3 → lead → body → small → label.
Specimen comparison (Archivo vs Sora, Space Grotesk, Geist, Unbounded,
Bricolage, Schibsted) chose extended Archivo for its architectural voice.

## 5. Space, grid, shape

* 4px base unit. Scale 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 192.
* Grid: 12 columns ≥1024px, 8 ≥768px, 4 below. Gutter `clamp(16px,1.6vw,28px)`,
  margin `clamp(20px,4vw,72px)`, content max 1760px. A faint page-wide column
  grid is drawn behind everything.
* Section rhythm: `clamp(6rem,12vw,11rem)` vertical padding.
* Radius: 2px marks/tags · 6px small panels · 10px windows · 16px media · pill for
  buttons and nav. Panels are near-square; only interactive pills are round.
* Depth through 1px borders, top-edge highlights and light, not drop shadows.

## 6. Motion language

| Token | Value |
| --- | --- |
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` — reveals, entrances |
| `ease-out-quart` | `cubic-bezier(0.25, 1, 0.5, 1)` — UI feedback |
| `ease-in-out-quint` | `cubic-bezier(0.83, 0, 0.17, 1)` — wipes, curtains |
| durations | micro 160ms · ui 320ms · reveal 900ms · cinematic 1400ms |
| stagger | char 22ms · word 45ms · line 90ms · item 70ms |
| springs | soft (120/20) · snappy (420/34) · magnetic (180/14, mass .2) |

Rules: enter slow, exit fast. Reveal once. Scroll-linked motion transforms
artwork, never text legibility (one exception: the manifesto word-reveal,
which renders at full opacity under reduced motion). No bounce. Under
`prefers-reduced-motion` every element renders in its final state, parallax
and pinning are disabled, the 3D scene is replaced by its still render.

## 7. Interaction

* Floating pill navigation with a sliding active indicator tracking sections.
* Magnetic pull on at most two focal CTAs per view.
* Desktop-only cursor follower that augments (never hides) the native cursor
  and shows contextual labels; off for touch and reduced motion.
* Every control is a real `<a>`/`<button>` with visible focus.

## 8. Performance & accessibility guardrails

* Two WebGL contexts: the hero lattice (R3F, lazy-loaded with `next/dynamic`,
  paused off-screen, DPR clamped, lighter on mobile, still-image fallback) and
  the backdrop (one raw fragment shader, no three.js; rendered at ~0.6× CSS
  resolution and stepped down automatically when frames run long; paused when
  the tab is hidden; one still frame under reduced motion; CSS gradient
  without WebGL or with Save-Data).
* All other art is SVG / DOM / Canvas2D.
* Route is fully static (`ensureStatic = 'navigation'`).
* Semantic landmarks, one `h1`, skip link, `aria` labels on icon links,
  contrast ≥ 4.5:1 for text (WCAG 2) and the APCA tier targets above, 44px
  touch targets.

## 9. Data integrity

* Every fact comes from the resume or the brief. No invented metrics, roles,
  dates or URLs. Illustrative datasets inside artworks are labelled as such.
* Open question: Codeforces max rating — brief says **1412**, resume says
  **1212**. Single source of truth in `src/content/achievements.ts`.
