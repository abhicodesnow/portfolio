export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mapRange = (v: number, inMin: number, inMax: number, outMin = 0, outMax = 1) =>
  outMin + ((clamp(v, inMin, inMax) - inMin) / (inMax - inMin)) * (outMax - outMin);

/** Deterministic PRNG (mulberry32) — identical output on server and client. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Month index (fractional) between two ISO yyyy-mm[-dd] strings. */
export function monthsBetween(fromIso: string, toIso: string) {
  const parse = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return y * 12 + (m - 1) + ((d ?? 1) - 1) / 30;
  };
  return parse(toIso) - parse(fromIso);
}
