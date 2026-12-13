"use client";

import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { Fragment, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

type RowProps = {
  items: readonly string[];
  /** Percent of one copy per second; the sign sets the direction. */
  speed: number;
  outline?: boolean;
};

/**
 * One row of kinetic type. It drifts sideways on its own; scrolling speeds it
 * up, scrolling up reverses it, and fast scrolls skew the letters. Under
 * reduced motion the row stands still.
 */
function Row({ items, speed, outline }: RowProps) {
  const reduce = usePrefersReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const skew = useTransform(smooth, [-2500, 0, 2500], [7, 0, -7]);
  const dir = useRef(1);
  // Four copies; the track loops over the second quarter so the seam never shows.
  const x = useTransform(base, (v) => `${wrap(-25, -50, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    base.set(base.get() + dir.current * speed * (delta / 1000) * (1 + Math.abs(b)));
  });

  return (
    <div className="flex overflow-hidden whitespace-nowrap">
      <motion.div className="flex shrink-0 will-change-transform" style={{ x: reduce ? "-25%" : x, skewX: reduce ? 0 : skew }}>
        {Array.from({ length: 4 }, (_, copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {items.map((item, i) => (
              <Fragment key={i}>
                <span
                  className={cn(
                    "semiwide px-[0.35em] text-[clamp(2.3rem,6.2vw,6.6rem)] font-medium uppercase leading-[1.05] tracking-[-0.035em]",
                    outline ? "text-transparent [-webkit-text-stroke:1px_rgb(236_238_241/0.5)]" : "text-fg",
                  )}
                >
                  {item}
                </span>
                <span className="mx-[0.4em] inline-block size-[0.55rem] rotate-45 bg-ice/80 sm:size-3" />
              </Fragment>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Two counter-drifting rows of kinetic type — a horizontal beat between
 * vertical chapters. Decorative: everything it says is stated elsewhere.
 */
export function VelocityMarquee({ top, bottom, className }: { top: readonly string[]; bottom: readonly string[]; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative select-none border-y border-line py-6 md:py-9", className)}>
      <Row items={top} speed={-1.6} />
      <Row items={bottom} speed={1.2} outline />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[var(--margin)] bg-gradient-to-r from-carbon/80 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[var(--margin)] bg-gradient-to-l from-carbon/80 to-transparent" />
    </div>
  );
}
