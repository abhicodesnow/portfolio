"use client";

import { motion, type Variants } from "motion/react";
import { Fragment, useState } from "react";
import { dur, ease, introRemaining, stagger as staggerTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tag = "h1" | "h2" | "h3" | "p" | "span" | "div";

type Props = {
  /** One entry per visual line. Lines always break where given. */
  lines: string[];
  as?: Tag;
  className?: string;
  /** One class string for every line, or one per line (serialisable, so
   *  Server Components can pass it). */
  lineClassName?: string | string[];
  by?: "word" | "char";
  /** "mount" waits for the intro curtain; "view" waits for scroll. */
  trigger?: "mount" | "view";
  delay?: number;
  stagger?: number;
  duration?: number;
  id?: string;
};

const unit: Variants = {
  hidden: { y: "108%", rotate: 4 },
  show: { y: "0%", rotate: 0 },
};

/**
 * Masked typographic reveal. Each word (or character) rises out of a clipping
 * line. Screen readers get the plain text once; the animated copy is hidden.
 */
export function SplitText({
  lines,
  as = "div",
  className,
  lineClassName,
  by = "word",
  trigger = "view",
  delay = 0,
  stagger,
  duration = dur.reveal + 0.2,
  id,
}: Props) {
  const Tag = as;
  const step = stagger ?? (by === "char" ? staggerTokens.char : staggerTokens.word);
  // For mount reveals: wait out the intro curtain, measured once at hydration
  // (null while prerendering, so the server markup stays in its hidden state).
  const [mountDelay] = useState<number | null>(() => (trigger === "mount" && typeof document !== "undefined" ? introRemaining() + delay : null));

  const start = trigger === "mount" ? (mountDelay ?? 0) : delay;

  const container: Variants = {
    hidden: {},
    show: { transition: { delayChildren: start, staggerChildren: step } },
  };

  const animateProps =
    trigger === "mount"
      ? { initial: "hidden" as const, animate: mountDelay === null ? ("hidden" as const) : ("show" as const) }
      : { initial: "hidden" as const, whileInView: "show" as const, viewport: { once: true, amount: 0.4 } };

  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{lines.join(" ")}</span>
      <motion.span aria-hidden="true" className="block" variants={container} {...animateProps}>
        {lines.map((line, li) => {
          const words = line.split(" ");
          return (
            <span key={li} className={cn("mask-line", Array.isArray(lineClassName) ? lineClassName[li] : lineClassName)}>
              {words.map((word, wi) => (
                <Fragment key={wi}>
                  {by === "word" ? (
                    <motion.span
                      data-reveal=""
                      className="inline-block origin-[0%_100%] will-change-transform"
                      variants={unit}
                      transition={{ duration, ease: ease.outExpo }}
                    >
                      {word}
                    </motion.span>
                  ) : (
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(word).map((ch, ci) => (
                        <motion.span
                          key={ci}
                          data-reveal=""
                          className="inline-block origin-[0%_100%] will-change-transform"
                          variants={unit}
                          transition={{ duration, ease: ease.outExpo }}
                        >
                          {ch}
                        </motion.span>
                      ))}
                    </span>
                  )}
                  {wi < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}
