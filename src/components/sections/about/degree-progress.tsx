"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ease } from "@/lib/motion";
import { clamp, monthsBetween } from "@/lib/utils";

/**
 * Elapsed share of a programme, computed in the visitor's browser so it stays
 * correct after the static build. Renders an empty track until mounted.
 */
export function DegreeProgress({ start, end, startLabel, endLabel }: { start: string; end: string; startLabel: string; endLabel: string }) {
  // Read the clock after hydration only: the page is prerendered once.
  const [nowIso, setNowIso] = useState<string | null>(null);
  useEffect(() => {
    const now = new Date();
    setNowIso(`${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`);
  }, []);
  const mounted = nowIso !== null;
  const total = monthsBetween(start, end);
  const done = nowIso ? clamp(monthsBetween(start, nowIso) / total, 0, 1) : 0;
  const complete = done >= 1;
  const status = !mounted ? " " : complete ? "Completed" : done <= 0 ? "Upcoming" : `In progress · ${Math.round(done * 100)}%`;

  return (
    <div>
      <div className="relative h-px bg-line-strong">
        <motion.div
          className="absolute inset-y-0 left-0 origin-left bg-ice"
          style={{ width: "100%" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: mounted ? done : 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 1.4, ease: ease.outExpo, delay: 0.2 }}
        />
        {mounted && !complete && done > 0 ? (
          <motion.span
            aria-hidden="true"
            className="absolute top-1/2 block size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ice shadow-[0_0_12px_rgba(138,216,255,0.8)]"
            style={{ left: `${done * 100}%` }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.2, duration: 0.4 }}
          />
        ) : null}
      </div>
      <div className="label mt-3 flex justify-between text-fg-subtle">
        <span>{startLabel}</span>
        <span className="text-fg-muted">{status}</span>
        <span>{endLabel}</span>
      </div>
    </div>
  );
}
