"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { codeforcesTier, codeforcesTiers } from "@/content/achievements";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * FIG. 06 — where a rating sits on Codeforces' public rank ladder. Only the
 * tier boundaries (public) and the stated max rating are drawn.
 */

const MIN = 800;
const MAX = 2300;
const pct = (v: number) => ((Math.min(Math.max(v, MIN), MAX) - MIN) / (MAX - MIN)) * 100;
const ABBR: Record<string, string> = { "Candidate Master": "CM" };

export function RatingLadder({ rating }: { rating: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const tier = codeforcesTier(rating);
  const at = pct(rating);

  return (
    <figure ref={ref} aria-hidden="true" className="relative">
      <div className="relative pt-10">
        {/* Marker */}
        <motion.div
          className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${at}%` }}
          initial={{ opacity: 0, y: 6 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 1.3, duration: 0.6, ease: ease.outExpo }}
        >
          <span className="label whitespace-nowrap rounded-[3px] px-1.5 py-0.5 text-carbon" style={{ background: tier.color }}>
            Max {rating}
          </span>
          <span className="h-4 w-px" style={{ background: tier.color }} />
        </motion.div>

        {/* Bands */}
        <div className="relative flex h-2.5 gap-px overflow-hidden rounded-full">
          {codeforcesTiers.map((t) => {
            const from = pct(Math.max(t.min, MIN));
            const to = pct(t.max + 1);
            const on = t.name === tier.name;
            return <span key={t.name} className="h-full" style={{ width: `${to - from}%`, background: t.color, opacity: on ? 0.95 : 0.16 }} />;
          })}
          {/* Progress sweep up to the rating */}
          <motion.span
            className="absolute inset-y-0 left-0 origin-left bg-white/25 mix-blend-overlay"
            style={{ width: `${at}%` }}
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : undefined}
            transition={{ duration: 1.3, ease: ease.outExpo, delay: 0.15 }}
          />
        </div>

        {/* Tier names + boundaries */}
        <div className="relative mt-3 h-10">
          {codeforcesTiers.map((t) => {
            const from = pct(Math.max(t.min, MIN));
            const on = t.name === tier.name;
            return (
              <div key={t.name} className="absolute top-0" style={{ left: `${from}%` }}>
                <span className="block h-2 w-px bg-line-strong" />
                <span className={cn("label mt-1 block whitespace-nowrap pl-1 text-[10px]", on ? "text-fg" : "text-fg-subtle")}>
                  <span className="hidden sm:inline">{ABBR[t.name] ?? t.name}</span>
                  <span className="sm:hidden">{ABBR[t.name] ?? t.name.slice(0, 3)}</span>
                </span>
                <span className="label block pl-1 text-[10px] tabular text-fg-subtle/70">{t.min === 0 ? `< ${t.max + 1}` : t.min}</span>
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className="label mt-6 text-fg-subtle">Fig. 06 — Max rating on the public rank ladder</figcaption>
    </figure>
  );
}
