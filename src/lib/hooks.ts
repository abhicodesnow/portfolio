"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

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

/** True once mounted on the client. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
