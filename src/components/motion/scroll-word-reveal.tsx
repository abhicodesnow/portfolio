"use client";

/**
 * Scroll-linked word reveal.
 * Adapted from Motion's official "Scroll word reveal" example (via 21st.dev,
 * https://21st.dev/@motiondotdev/components/motion-scroll-word-reveal):
 * each word owns a slice of the scroll progress and brightens through it.
 */

import { Fragment, useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

// Unlit words rest at APCA Lc ~30 — the floor for text that should still be
// readable — so the paragraph can be read before it is lit.
const REST = 0.44;
const SPAN = 0.86;
const WINDOW = 0.14;

function Word({ children, progress, index, count, accent }: { children: string; progress: MotionValue<number>; index: number; count: number; accent: boolean }) {
  const start = count <= 1 ? 0 : (index / (count - 1)) * SPAN;
  const end = Math.min(1, start + WINDOW);
  const opacity = useTransform(progress, [start, end], [REST, 1]);
  return (
    <motion.span style={{ opacity }} className={accent ? "text-ice" : undefined}>
      {children}
    </motion.span>
  );
}

export function ScrollWordReveal({ text, accentWords = [], className }: { text: string; accentWords?: string[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  const accents = new Set(accentWords.map((w) => w.toLowerCase()));

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const accent = accents.has(word.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase());
          return (
            <Fragment key={i}>
              {reduce ? (
                <span className={accent ? "text-ice" : undefined}>{word}</span>
              ) : (
                <Word progress={scrollYProgress} index={i} count={words.length} accent={accent}>
                  {word}
                </Word>
              )}
              {i < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </p>
  );
}
