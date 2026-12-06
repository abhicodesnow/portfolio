"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { codechef, codeforces, formatDate, takeuforward } from "@/content/achievements";
import { builtDuringBtech, journeyEnd, journeyStart } from "@/content/journey";
import { useToday } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { cn, monthsBetween } from "@/lib/utils";

/**
 * FIG. 07 — the journey on a proportional time axis. Everything is placed by
 * its stated date; the projects carry no dates on the resume, so they are a
 * span across the B.Tech years rather than pins. "Now" is read in the
 * visitor's browser after hydration.
 */

const TOTAL = monthsBetween(journeyStart, journeyEnd);
const x = (iso: string) => Math.min(100, Math.max(0, (monthsBetween(journeyStart, iso) / TOTAL) * 100));
const years = Array.from({ length: 6 }, (_, i) => 2023 + i);

type Lane = { id: string; label: string };
const lanes: Lane[] = [
  { id: "edu", label: "Education" },
  { id: "build", label: "Building" },
  { id: "practice", label: "Practice" },
  { id: "contest", label: "Contests" },
];

function Bar({
  from,
  to,
  inView,
  delay,
  className,
  children,
}: {
  from: string;
  to: string;
  inView: boolean;
  delay: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const left = x(from);
  const width = Math.max(0.6, x(to) - left);
  return (
    <motion.div
      className={cn("absolute top-1/2 h-7 -translate-y-1/2 origin-left overflow-hidden rounded-[4px]", className)}
      style={{ left: `${left}%`, width: `${width}%` }}
      initial={{ scaleX: 0 }}
      animate={inView ? { scaleX: 1 } : undefined}
      transition={{ duration: 1.2, ease: ease.outExpo, delay }}
    >
      {children}
    </motion.div>
  );
}

export function JourneyChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const now = useToday();

  const btechEnd = "2028-08";
  const nowX = now ? x(now) : null;
  const nowInRange = now !== null && monthsBetween(now, journeyEnd) > 0;
  const builtUntil = now && monthsBetween(now, btechEnd) > 0 ? now : btechEnd;

  return (
    <figure aria-hidden="true" className="relative">
      <div ref={ref} className="grid grid-cols-[7.5rem_1fr]">
        {/* Year axis */}
        <div />
        <div className="relative h-[4.25rem] border-b border-line-strong">
          {years.map((y) => (
            <span key={y} className="label absolute bottom-2.5 -translate-x-1/2 tabular text-fg-subtle" style={{ left: `${x(`${y}-01`)}%` }}>
              {y}
            </span>
          ))}
          {now && nowInRange ? (
            <motion.span
              className="label absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-ice px-2 py-0.5 text-carbon"
              style={{ left: `${nowX}%` }}
              initial={{ opacity: 0, y: 4 }}
              animate={inView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 1.4, duration: 0.5 }}
            >
              Now · {formatDate(now, { month: "short", year: "numeric" })}
            </motion.span>
          ) : null}
        </div>

        {/* Lane labels */}
        <div>
          {lanes.map((l) => (
            <div key={l.id} className="label flex h-16 items-center border-b border-line text-fg-subtle">
              {l.label}
            </div>
          ))}
        </div>

        {/* Lanes */}
        <div className="relative">
          {/* Year grid */}
          {years.map((y) => (
            <span key={y} className="absolute inset-y-0 w-px bg-line" style={{ left: `${x(`${y}-01`)}%` }} />
          ))}

          {/* Education */}
          <div className="relative h-16 border-b border-line">
            <Bar from="2022-08" to="2024-08" inView={inView} delay={0.1} className="border border-line-strong bg-graphite-2">
              <span className="label flex h-full items-center whitespace-nowrap px-3 text-fg-muted">St. Michael&apos;s · 91%</span>
            </Bar>
            <Bar from="2024-08" to={btechEnd} inView={inView} delay={0.25} className="border border-dashed border-ice/40 bg-transparent">
              {nowX !== null ? (
                <span
                  className="absolute inset-y-0 left-0 bg-ice/[0.16]"
                  style={{ width: `${Math.min(100, ((nowX - x("2024-08")) / (x(btechEnd) - x("2024-08"))) * 100)}%` }}
                />
              ) : null}
              <span className="label relative flex h-full items-center whitespace-nowrap px-3 text-fg">IIIT Lucknow · B.Tech CSB</span>
            </Bar>
            {/* Graduation */}
            <motion.span
              className="absolute top-1/2 grid size-3 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ice bg-carbon"
              style={{ left: `${x(btechEnd)}%` }}
              initial={{ scale: 0 }}
              animate={inView ? { scale: 1 } : undefined}
              transition={{ delay: 1.3, type: "spring", stiffness: 400, damping: 20 }}
            />
          </div>

          {/* Building — undated, so a span, not pins */}
          <div className="relative h-16 border-b border-line">
            <Bar
              from={builtDuringBtech.from}
              to={builtUntil}
              inView={inView}
              delay={0.4}
              className="bg-[repeating-linear-gradient(135deg,rgba(138,216,255,0.16)_0_6px,transparent_6px_12px)] ring-1 ring-ice/25 ring-inset"
            >
              <span className="label flex h-full items-center whitespace-nowrap px-3 text-fg">{builtDuringBtech.projects.join(" · ")}</span>
            </Bar>
          </div>

          {/* Practice */}
          <div className="relative h-16 border-b border-line">
            <Bar from={takeuforward.start} to={`${takeuforward.end}-28`} inView={inView} delay={0.55} className="bg-lime/80" />
            <motion.span
              className="label absolute top-1/2 z-10 ml-2 -translate-y-1/2 whitespace-nowrap rounded-[3px] bg-carbon px-1.5 py-0.5 text-fg-muted"
              style={{ left: `${x(`${takeuforward.end}-28`)}%` }}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : undefined}
              transition={{ delay: 1.1, duration: 0.5 }}
            >
              {takeuforward.solved}+ problems
            </motion.span>
          </div>

          {/* Contests */}
          <div className="relative h-16 border-b border-line">
            {[
              { at: codechef.date, text: `CodeChef #${codechef.globalRank}`, side: "left" as const },
              { at: codeforces.date, text: `Codeforces ${codeforces.maxRating}`, side: "right" as const },
            ].map((m, i) => (
              <motion.span
                key={m.at}
                className="absolute top-1/2 z-10 flex -translate-y-1/2 items-center"
                style={{ left: `${x(m.at)}%` }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={inView ? { opacity: 1, scale: 1 } : undefined}
                transition={{ delay: 0.9 + i * 0.15, duration: 0.5, ease: ease.outExpo }}
              >
                <span className="block size-2.5 -translate-x-1/2 rotate-45 bg-ice" />
                <span className={cn("label absolute whitespace-nowrap rounded-[3px] bg-carbon px-1.5 py-0.5 text-fg", m.side === "left" ? "right-3" : "left-1.5")}>
                  {m.text}
                </span>
              </motion.span>
            ))}
          </div>

          {/* Now line */}
          {now && nowInRange ? (
            <motion.span
              className="absolute inset-y-0 w-px origin-top bg-ice/70"
              style={{ left: `${nowX}%` }}
              initial={{ scaleY: 0 }}
              animate={inView ? { scaleY: 1 } : undefined}
              transition={{ delay: 1.2, duration: 0.9, ease: ease.outExpo }}
            />
          ) : null}
        </div>
      </div>
      <figcaption className="label mt-4 flex flex-wrap justify-between gap-4 text-fg-subtle">
        <span>Fig. 07 — Journey, to scale · {formatDate(journeyStart, { year: "numeric" })} — {formatDate(journeyEnd, { year: "numeric" })}</span>
        <span>Projects carry no dates on the resume — drawn as a span, not pins</span>
      </figcaption>
    </figure>
  );
}
