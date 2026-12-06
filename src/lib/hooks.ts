"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Media query hook. Returns `serverValue` during SSR and hydration, then the
 * real value — no hydration mismatch.
 */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/**
 * prefers-reduced-motion, hydration-safe: unlike Motion's useReducedMotion it
 * reports `false` until hydration completes, so server and client markup match.
 * Animations themselves are still governed by <MotionConfig reducedMotion="user">.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** True on devices with a fine pointer that can hover (desktop). */
export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

const noSubscribe = () => () => {};

/** True once hydrated on the client (false during prerender and hydration). */
export function useMounted() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

function todayIso() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/**
 * Today's date (UTC, yyyy-mm-dd), read in the visitor's browser. `null` while
 * prerendering and hydrating — the page is built once, so the clock must
 * never be baked into the HTML.
 */
export function useToday() {
  return useSyncExternalStore(noSubscribe, todayIso, () => null);
}

let webglSupport: boolean | undefined;
function detectWebgl() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") ?? c.getContext("webgl");
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
      webglSupport = Boolean(gl) && !saveData;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

/** Whether to run WebGL art: supported and not in Save-Data mode. `null` until hydrated. */
export function useWebglSupport() {
  return useSyncExternalStore(noSubscribe, detectWebgl, () => null);
}
