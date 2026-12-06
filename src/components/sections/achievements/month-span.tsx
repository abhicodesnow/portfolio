"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { ease } from "@/lib/motion";

/** A run of months drawn as ticks with a bar that fills across them. */
export function MonthSpan({ start, end }: { start: string; end: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  const count = (ey - sy) * 12 + (em - sm) + 1;
  const months = Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(sy, sm - 1 + i, 1));
    return new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(d);
  });

  return (
    <div ref={ref} aria-hidden="true">
      <div className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-lime/50 to-lime"
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.6, ease: ease.outExpo, delay: 0.2 }}
        />
      </div>
      <div className="mt-3 grid" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {months.map((m, i) => (
          <motion.span
            key={i}
            className="label text-[10px] text-fg-subtle"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : undefined}
            transition={{ delay: 0.3 + i * 0.07, duration: 0.4 }}
          >
            {m}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
