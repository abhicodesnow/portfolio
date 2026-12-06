/**
 * Motion tokens — mirror the CSS custom properties in globals.css.
 */

export const ease = {
  outExpo: [0.16, 1, 0.3, 1],
  outQuart: [0.25, 1, 0.5, 1],
  inOutQuint: [0.83, 0, 0.17, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const dur = {
  micro: 0.16,
  ui: 0.32,
  reveal: 0.9,
  cinematic: 1.4,
} as const;

export const stagger = {
  char: 0.022,
  word: 0.045,
  line: 0.09,
  item: 0.07,
} as const;

export const spring = {
  soft: { type: "spring", stiffness: 120, damping: 20, mass: 0.6 },
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.8 },
  magnetic: { type: "spring", stiffness: 180, damping: 14, mass: 0.2 },
  follow: { stiffness: 520, damping: 42, mass: 0.35 },
} as const;

/** Seconds into the intro curtain's timeline at which it begins to lift. */
const INTRO_LIFT_AT = 1.1;

/**
 * How long until the intro curtain starts lifting, read from the running CSS
 * animation itself (Web Animations API), so the hero choreography stays in
 * sync however late hydration happens. Returns 0 when there is no curtain
 * (repeat visit, reduced motion) or it has already lifted.
 */
export function introRemaining(): number {
  if (typeof document === "undefined") return 0;
  const el = document.querySelector<HTMLElement>(".intro");
  if (!el || getComputedStyle(el).display === "none") return 0;
  const anim = el
    .getAnimations()
    .find((a) => (a as CSSAnimation).animationName === "intro-lift");
  if (!anim || anim.currentTime == null) return 0;
  const t = Number(anim.currentTime) / 1000;
  return Math.max(0, INTRO_LIFT_AT - t);
}
