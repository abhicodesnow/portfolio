"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ease } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/hooks";

type Props = {
  value: number;
  from?: number;
  duration?: number;
  className?: string;
  /** Formats the displayed integer */
  format?: (n: number) => string;
  delay?: number;
};

const defaultFormat = (n: number) => String(n);

/**
 * Counts up to `value` when scrolled into view. The final value is rendered on
 * the server (SEO, no-JS) and for screen readers; the animation writes to the
 * DOM directly so React does not re-render per frame.
 */
export function Counter({ value, from = 0, duration = 1.8, className, format = defaultFormat, delay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = usePrefersReducedMotion();
  const started = useRef(false);

  // Before it is seen, park the number at its starting value (off-screen).
  useLayoutEffect(() => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const visible = r.top < window.innerHeight && r.bottom > 0;
    if (!visible) ref.current.textContent = format(from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!inView || started.current || !ref.current) return;
    started.current = true;
    if (reduce) {
      ref.current.textContent = format(value);
      return;
    }
    const node = ref.current;
    const controls = animate(from, value, {
      duration,
      delay,
      ease: ease.outExpo,
      onUpdate: (v) => {
        node.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, reduce, from, value, duration, delay, format]);

  return (
    <span className={className}>
      <span className="sr-only">{format(value)}</span>
      <span ref={ref} aria-hidden="true" className="tabular">
        {format(value)}
      </span>
    </span>
  );
}
