"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { ease } from "@/lib/motion";

export type Stage = { title: string; tech: string };

/**
 * A project's architecture as one line of numbered stages with packets
 * flowing along it: a row where there is room, a column where there isn't.
 * Coloured by the chapter's `--accent`.
 */
export function Pipeline({ stages }: { stages: Stage[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div
      ref={ref}
      className="@container relative overflow-hidden rounded-lg border border-line bg-[radial-gradient(70%_120%_at_50%_0%,color-mix(in_srgb,var(--accent)_7%,transparent),transparent_70%)] bg-graphite-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <div className="relative">
        {/* Bus: horizontal on large screens, vertical below */}
        <div aria-hidden="true" className="absolute bottom-6 left-[1.1rem] top-6 w-px bg-line-strong @2xl:bottom-auto @2xl:left-[4%] @2xl:right-[4%] @2xl:top-[1.1rem] @2xl:h-px @2xl:w-auto">
          <motion.div
            className="absolute inset-0 origin-top bg-[var(--accent)]/60 @2xl:origin-left"
            initial={{ scale: 0 }}
            animate={inView ? { scale: 1 } : undefined}
            transition={{ duration: 1.6, ease: ease.inOutQuint }}
          />
          {inView
            ? [0, 1, 2, 3].map((k) => (
                <span key={k} className="packet-track absolute inset-0 motion-reduce:hidden" style={{ animationDelay: `${1.6 + k * 1.15}s` }}>
                  <span className="absolute left-0 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[1px] bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
                </span>
              ))
            : null}
        </div>

        <ol className="relative grid gap-5 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:gap-4">
          {stages.map((s, i) => (
            <motion.li
              key={s.title}
              className="relative grid grid-cols-[2.25rem_1fr] items-start gap-3 @2xl:block"
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.25 + i * 0.16, duration: 0.6, ease: ease.outExpo }}
            >
              <span className="relative z-10 grid size-[2.25rem] place-items-center rounded-full border border-[var(--accent)]/40 bg-graphite-1 font-mono text-[10px] text-[var(--accent)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="@2xl:mt-5">
                <p className="semiwide text-[1.15rem] leading-tight text-fg">{s.title}</p>
                <p className="mt-1 text-[0.875rem] leading-snug text-fg-muted">{s.tech}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
