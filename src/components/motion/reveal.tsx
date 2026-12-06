"use client";

import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { dur, ease, introRemaining } from "@/lib/motion";

const tags = {
  div: motion.div,
  li: motion.li,
  p: motion.p,
  span: motion.span,
  header: motion.header,
  figure: motion.figure,
  article: motion.article,
} as const;

type Props = {
  children: ReactNode;
  as?: keyof typeof tags;
  className?: string;
  delay?: number;
  /** Vertical travel in px */
  y?: number;
  /** Fraction of the element that must be visible before revealing */
  amount?: number;
  blur?: boolean;
  duration?: number;
  /** "view" reveals on scroll; "mount" reveals after the intro curtain lifts */
  trigger?: "view" | "mount";
};

/** Fades and lifts its content into place the first time it is shown. */
export function Reveal({ children, as = "div", className, delay = 0, y = 28, amount = 0.25, blur = false, duration = dur.reveal, trigger = "view" }: Props) {
  const Comp = tags[as];
  // For mount reveals: wait out the intro curtain, measured once at hydration
  // (null while prerendering, so the server markup stays in its hidden state).
  const [mountDelay] = useState<number | null>(() => (trigger === "mount" && typeof document !== "undefined" ? introRemaining() + delay : null));

  const hidden = { opacity: 0, y, filter: blur ? "blur(10px)" : "blur(0px)" };
  const shown = { opacity: 1, y: 0, filter: "blur(0px)" };

  if (trigger === "mount") {
    return (
      <Comp
        data-reveal=""
        className={className}
        initial={hidden}
        animate={mountDelay === null ? hidden : shown}
        transition={{ duration, ease: ease.outExpo, delay: mountDelay ?? 0 }}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      data-reveal=""
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, amount }}
      transition={{ duration, ease: ease.outExpo, delay }}
    >
      {children}
    </Comp>
  );
}
