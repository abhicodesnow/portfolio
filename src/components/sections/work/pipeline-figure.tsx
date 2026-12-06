"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * FIG. 05 — CodeGuard-AI. Top: the event-driven pipeline as described in the
 * resume, with packets flowing stage to stage. Bottom: why renaming doesn't
 * hide a clone — both submissions normalise to the same AST and therefore
 * the same Winnowing fingerprints. Hashes are illustrative.
 */

const STAGES = [
  { code: "S.01", title: "Ingest", tech: "GraphQL upload → Busboy stream" },
  { code: "S.02", title: "Store", tech: "MinIO object storage" },
  { code: "S.03", title: "Queue", tech: "Apache Kafka topics" },
  { code: "S.04", title: "Analyse", tech: "AST · Winnowing · LSH" },
  { code: "S.05", title: "Judge", tech: "LLM forensics · Groq" },
  { code: "S.06", title: "Stream", tech: "Redis Pub/Sub → subscriptions" },
];

type Tok = [string, "kw" | "a" | "b" | "n" | "p"];

const A: Tok[][] = [
  [["def ", "kw"], ["total", "a"], ["(", "p"], ["xs", "a"], ["):", "p"]],
  [["    ", "p"], ["s", "a"], [" = ", "p"], ["0", "n"]],
  [["    ", "p"], ["for ", "kw"], ["x", "a"], [" in ", "kw"], ["xs", "a"], [":", "p"]],
  [["        ", "p"], ["s", "a"], [" += ", "p"], ["x", "a"]],
  [["    ", "p"], ["return ", "kw"], ["s", "a"]],
];

const B: Tok[][] = [
  [["def ", "kw"], ["sum_all", "b"], ["(", "p"], ["values", "b"], ["):", "p"]],
  [["    ", "p"], ["acc", "b"], ["=", "p"], ["0", "n"]],
  [["    ", "p"], ["for ", "kw"], ["v", "b"], [" in ", "kw"], ["values", "b"], [":", "p"]],
  [["        ", "p"], ["acc", "b"], [" += ", "p"], ["v", "b"]],
  [["    ", "p"], ["return ", "kw"], ["acc", "b"]],
];

const NORM: Tok[][] = [
  [["def ", "kw"], ["F", "n"], ["(", "p"], ["V1", "n"], ["):", "p"]],
  [["    ", "p"], ["V2", "n"], [" = ", "p"], ["CONST", "n"]],
  [["    ", "p"], ["for ", "kw"], ["V3", "n"], [" in ", "kw"], ["V1", "n"], [":", "p"]],
  [["        ", "p"], ["V2", "n"], [" += ", "p"], ["V3", "n"]],
  [["    ", "p"], ["return ", "kw"], ["V2", "n"]],
];

const HASHES = ["a3f1", "7c02", "e91b", "40d6", "b25c"];

const tone: Record<Tok[1], string> = {
  kw: "text-[#7fa7d9]",
  a: "text-ice",
  b: "text-codebeacon",
  n: "text-codeguard",
  p: "text-fg-subtle",
};

function Code({ lines, title, note, delay, inView }: { lines: Tok[][]; title: string; note: string; delay: number; inView: boolean }) {
  return (
    <div className="min-w-0 rounded-md border border-line bg-[#12151b]">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="font-mono text-[11px] text-fg">{title}</span>
        <span className="label text-[10px] text-fg-subtle">{note}</span>
      </div>
      <pre className="overflow-x-auto px-3 py-3 font-mono text-[11px] leading-[1.8] sm:text-[12px]">
        <code>
          {lines.map((line, li) => (
            <motion.span
              key={li}
              className="block whitespace-pre"
              initial={{ opacity: 0, x: -6 }}
              animate={inView ? { opacity: 1, x: 0 } : undefined}
              transition={{ delay: delay + li * 0.08, duration: 0.5, ease: ease.outExpo }}
            >
              {line.map(([t, k], ti) => (
                <span key={ti} className={tone[k]}>
                  {t}
                </span>
              ))}
            </motion.span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function PipelineFigure() {
  const pipeRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const pipeIn = useInView(pipeRef, { once: true, amount: 0.5 });
  const printIn = useInView(printRef, { once: true, amount: 0.35 });

  return (
    <figure className="relative">
      {/* Pipeline */}
      <div
        ref={pipeRef}
        className="relative overflow-hidden rounded-lg border border-line bg-[radial-gradient(70%_120%_at_50%_0%,rgba(201,242,77,0.07),transparent_70%),var(--color-graphite-1)] px-4 py-6 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="relative">
          {/* Bus: horizontal on large screens, vertical below */}
          <div aria-hidden="true" className="absolute bottom-6 left-[1.1rem] top-6 w-px bg-line-strong lg:bottom-auto lg:left-[4%] lg:right-[4%] lg:top-[1.1rem] lg:h-px lg:w-auto">
            <motion.div
              className="absolute inset-0 origin-top bg-codeguard/60 lg:origin-left"
              initial={{ scale: 0 }}
              animate={pipeIn ? { scale: 1 } : undefined}
              transition={{ duration: 1.6, ease: ease.inOutQuint }}
            />
            {pipeIn
              ? [0, 1, 2, 3].map((k) => (
                  <span key={k} className="packet-track absolute inset-0 motion-reduce:hidden" style={{ animationDelay: `${1.6 + k * 1.15}s` }}>
                    <span className="absolute left-0 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-[1px] bg-codeguard shadow-[0_0_10px_rgba(201,242,77,0.9)]" />
                  </span>
                ))
              : null}
          </div>

          <ol className="relative grid gap-5 lg:grid-cols-6 lg:gap-4">
            {STAGES.map((s, i) => (
              <motion.li
                key={s.code}
                className="relative grid grid-cols-[2.25rem_1fr] items-start gap-3 lg:block"
                initial={{ opacity: 0, y: 10 }}
                animate={pipeIn ? { opacity: 1, y: 0 } : undefined}
                transition={{ delay: 0.25 + i * 0.16, duration: 0.6, ease: ease.outExpo }}
              >
                <span className="relative z-10 grid size-[2.25rem] place-items-center rounded-full border border-codeguard/40 bg-graphite-1 font-mono text-[10px] text-codeguard">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="lg:mt-5">
                  <p className="label text-fg-subtle">{s.code}</p>
                  <p className="semiwide mt-1 text-[1.15rem] leading-tight text-fg">{s.title}</p>
                  <p className="mt-1 text-[0.875rem] leading-snug text-fg-muted">{s.tech}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>

      {/* Fingerprints */}
      <div ref={printRef} className="mt-4 rounded-lg border border-line bg-graphite-1/50 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="label text-fg">Why renaming doesn&apos;t hide a clone</p>
          <p className="label text-fg-subtle">Illustrative example</p>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          <Code lines={A} title="submission_a.py" note="Author A" delay={0.1} inView={printIn} />
          <span aria-hidden="true" className="hidden font-mono text-fg-subtle lg:block">→</span>
          <div className="rounded-md ring-1 ring-codeguard/25">
            <Code lines={NORM} title="normalised AST" note="Both reduce to" delay={0.55} inView={printIn} />
          </div>
          <span aria-hidden="true" className="hidden font-mono text-fg-subtle lg:block">←</span>
          <Code lines={B} title="submission_b.py" note="Author B" delay={0.1} inView={printIn} />
        </div>

        <div className="mt-5 flex flex-col gap-4 border-t border-line pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label mr-2 text-fg-subtle">Winnowed fingerprints</span>
            {HASHES.map((h, i) => (
              <motion.span
                key={h}
                className="rounded-[3px] border px-2 py-1 font-mono text-[11px]"
                initial={{ borderColor: "rgba(214,228,255,0.12)", color: "var(--color-fg-muted)" }}
                animate={printIn ? { borderColor: "rgba(201,242,77,0.55)", color: "var(--color-codeguard)" } : undefined}
                transition={{ delay: 1.3 + i * 0.12, duration: 0.4 }}
              >
                {h}
              </motion.span>
            ))}
          </div>
          <motion.div
            className="flex items-center gap-4"
            initial={{ opacity: 0 }}
            animate={printIn ? { opacity: 1 } : undefined}
            transition={{ delay: 2.0, duration: 0.6 }}
          >
            <span className="label text-fg-muted">
              Shared <span className="tabular text-fg">5 / 5</span>
            </span>
            <span className={cn("label rounded-full bg-codeguard px-3 py-1.5 text-carbon")}>Structural clone</span>
          </motion.div>
        </div>
      </div>

      <figcaption className="label mt-3 flex justify-between gap-4 text-fg-subtle">
        <span>Fig. 05 — Six stages, one verdict</span>
        <span>Architecture per the project; hashes illustrative</span>
      </figcaption>
    </figure>
  );
}
