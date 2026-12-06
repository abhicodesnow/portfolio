"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { interests, type InterestId } from "@/content/profile";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Interests as an ecosystem: seven nodes on a ring, chords where the
 * interests feed each other. Chords that a project actually exercises carry
 * that project's name. The list and the graph share one highlight state.
 */

const CX = 320;
const CY = 236;
const R = 178;

const order: InterestId[] = ["products", "ai", "ml", "algorithms", "distributed", "infra", "fullstack"];
const pos = Object.fromEntries(
  order.map((id, i) => {
    const a = -Math.PI / 2 + (i / order.length) * Math.PI * 2;
    return [id, { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), a }];
  }),
) as Record<InterestId, { x: number; y: number; a: number }>;

const edges: { a: InterestId; b: InterestId; via?: string }[] = [
  { a: "ai", b: "ml" },
  { a: "ml", b: "algorithms" },
  { a: "ai", b: "products", via: "PresentAI" },
  { a: "ai", b: "infra", via: "CodeBeacon" },
  { a: "ai", b: "distributed", via: "CodeGuard-AI" },
  { a: "infra", b: "distributed" },
  { a: "infra", b: "fullstack" },
  { a: "fullstack", b: "products" },
  { a: "algorithms", b: "distributed" },
  { a: "ml", b: "infra" },
];

/** Gentle inward bow so chords read as a woven structure, not a star. */
function chord(a: InterestId, b: InterestId) {
  const p = pos[a];
  const q = pos[b];
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const k = 0.18;
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${(mx + (CX - mx) * k).toFixed(1)} ${(my + (CY - my) * k).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

export function InterestGraph() {
  const [active, setActive] = useState<InterestId | null>(null);
  const related = (id: InterestId) => !active || id === active || edges.some((e) => (e.a === active && e.b === id) || (e.b === active && e.a === id));

  return (
    <div className="grid gap-y-10 md:grid-cols-12 md:gap-x-[var(--gutter)]">
      {/* Graph */}
      <figure className="relative md:col-span-6 xl:col-span-6" aria-hidden="true">
        <svg viewBox="0 0 640 480" className="h-auto w-full overflow-visible">
          <defs>
            <radialGradient id="ig-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(138,216,255,0.16)" />
              <stop offset="100%" stopColor="rgba(138,216,255,0)" />
            </radialGradient>
          </defs>
          <circle cx={CX} cy={CY} r={R + 40} fill="url(#ig-core)" />
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--color-line-strong)" strokeDasharray="2 6" />
          <circle cx={CX} cy={CY} r={R * 0.42} fill="none" stroke="var(--color-line)" />

          {edges.map((e, i) => {
            const on = !active || e.a === active || e.b === active;
            const d = chord(e.a, e.b);
            return (
              <g key={i}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke={e.via ? "var(--color-ice)" : "var(--color-fg-muted)"}
                  strokeWidth={e.via ? 1.1 : 0.8}
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.6, ease: ease.outExpo, delay: 0.2 + i * 0.06 }}
                  style={{ opacity: on ? (e.via ? 0.75 : 0.35) : 0.06, transition: "opacity 300ms" }}
                />
                {e.via ? (
                  <circle
                    r="2.2"
                    fill="var(--color-ice)"
                    className="motion-reduce:hidden"
                    style={{
                      offsetPath: `path("${d}")`,
                      animation: `travel ${5 + i * 0.7}s linear ${i * 0.9}s infinite`,
                      opacity: on ? 1 : 0.1,
                      transition: "opacity 300ms",
                    }}
                  />
                ) : null}
              </g>
            );
          })}

          {/* Project annotations on the chords they exercise */}
          {edges
            .filter((e) => e.via)
            .map((e) => {
              const p = pos[e.a];
              const q = pos[e.b];
              const mx = (p.x + q.x) / 2;
              const my = (p.y + q.y) / 2;
              const x = mx + (CX - mx) * 0.09;
              const y = my + (CY - my) * 0.09;
              const on = !active || e.a === active || e.b === active;
              return (
                <text
                  key={e.via}
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  className="font-mono text-[11px] uppercase tracking-[0.06em]"
                  fill="var(--color-ice)"
                  style={{ opacity: on ? 0.9 : 0.12, transition: "opacity 300ms" }}
                >
                  {e.via}
                </text>
              );
            })}

          {/* Centre mark */}
          <path d={`M${CX - 6} ${CY}h12M${CX} ${CY - 6}v12`} stroke="var(--color-fg-subtle)" />
          <text x={CX} y={CY + 24} textAnchor="middle" className="font-mono text-[10px] uppercase tracking-[0.08em]" fill="var(--color-fg-subtle)">
            7 nodes · {edges.length} edges
          </text>

          {/* Nodes */}
          {order.map((id) => {
            const p = pos[id];
            const item = interests.find((x) => x.id === id)!;
            const on = related(id);
            const isActive = active === id;
            const right = Math.cos(p.a) > 0.2;
            const left = Math.cos(p.a) < -0.2;
            const below = Math.sin(p.a) > 0.5;
            const lx = p.x + (right ? 16 : left ? -16 : 0);
            const ly = p.y + (below ? 26 : Math.sin(p.a) < -0.5 ? -16 : 4);
            return (
              <g key={id} style={{ opacity: on ? 1 : 0.25, transition: "opacity 300ms" }}>
                <circle cx={p.x} cy={p.y} r={isActive ? 14 : 9} fill="none" stroke="var(--color-ice)" strokeOpacity={isActive ? 0.8 : 0.25} style={{ transition: "r 300ms, stroke-opacity 300ms" }} />
                <circle cx={p.x} cy={p.y} r={4} fill={isActive ? "var(--color-ice)" : "var(--color-fg)"} />
                <text
                  x={lx}
                  y={ly}
                  textAnchor={right ? "start" : left ? "end" : "middle"}
                  className="font-mono text-[12px] uppercase tracking-[0.06em]"
                  fill={isActive ? "var(--color-ice)" : "var(--color-fg)"}
                >
                  {item.title.replace("Artificial Intelligence", "AI").replace(" & Problem Solving", "").replace("Practical Software ", "").replace(" Engineering", "")}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className="label mt-2 text-fg-subtle">Fig. 02 — Interest graph · highlighted chords mark shipped projects</figcaption>
      </figure>

      {/* List */}
      <ol className="md:col-span-6 xl:col-span-5 xl:col-start-8" onMouseLeave={() => setActive(null)}>
        {interests.map((item, i) => {
          const isActive = active === item.id;
          return (
            <li key={item.id} className="border-t border-line last:border-b">
              <button
                type="button"
                onMouseEnter={() => setActive(item.id)}
                onFocus={() => setActive(item.id)}
                onBlur={() => setActive(null)}
                aria-pressed={isActive}
                className="group grid w-full grid-cols-[3.25rem_1fr] items-baseline gap-x-3 py-4 text-left outline-offset-[-2px] sm:py-5"
              >
                <span className={cn("label tabular transition-colors", isActive ? "text-ice" : "text-fg-subtle")}>I.{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className={cn("semiwide block text-[1.25rem] leading-tight tracking-[-0.015em] transition-colors sm:text-[1.4rem]", isActive ? "text-ice" : "text-fg")}>
                    {item.title}
                  </span>
                  <span className="mt-1.5 block max-w-[52ch] text-[0.95rem] leading-relaxed text-fg-muted">{item.note}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
