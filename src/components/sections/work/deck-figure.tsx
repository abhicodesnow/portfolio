"use client";

import { motion, useInView, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * FIG. 03 — PresentAI, prompt to deck. An illustrative composition (not a
 * screenshot): one prompt, five generated slides that fan out as the figure
 * scrolls into view.
 */

const PROMPT = "Explain how transformers work, for first-year students";
const INK = "#15171c";
const ACCENT = "#4767e6";

function Slide({ i, children, progress }: { i: number; children: React.ReactNode; progress: MotionValue<number> }) {
  const offset = i - 2;
  const x = useTransform(progress, [0, 1], ["0%", `${offset * 50}%`]);
  const y = useTransform(progress, [0, 1], ["0%", `${Math.abs(offset) * 8 - 3}%`]);
  const rotate = useTransform(progress, [0, 1], [offset * 1.5, offset * 7]);
  const scale = useTransform(progress, [0, 1], [1 - Math.abs(offset) * 0.03, 1 - Math.abs(offset) * 0.07]);
  return (
    <motion.div
      style={{ x, y, rotate, scale, zIndex: 10 - Math.abs(offset) }}
      className="absolute left-1/2 top-1/2 aspect-[16/9] w-[50%] origin-[50%_120%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[4px] bg-paper shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.06)]"
    >
      <div className="absolute inset-0 p-[6%]" style={{ color: INK }}>
        {children}
      </div>
      <span className="absolute bottom-[5%] right-[5%] font-mono text-[clamp(5px,0.55vw,8px)] opacity-50" style={{ color: INK }}>
        0{i + 1} / 05
      </span>
    </motion.div>
  );
}

const fs = (min: number, vw: number, max: number) => `clamp(${min}px, ${vw}vw, ${max}px)`;

export function DeckFigure() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "center 0.55"] });
  const smooth = useSpring(scrollYProgress, spring.soft);
  const fanned = useTransform(smooth, (v) => (reduce ? 1 : v));
  const typed = inView || reduce;

  return (
    <figure className="relative">
      <div
        ref={ref}
        aria-hidden="true"
        className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-[radial-gradient(80%_70%_at_50%_100%,rgba(122,162,255,0.16),transparent_70%),linear-gradient(to_bottom,var(--color-graphite-1),var(--color-carbon))] sm:aspect-[16/11]"
      >
        {/* Fine grid */}
        <div className="absolute inset-0 bg-[linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] bg-[size:32px_32px] opacity-50 [mask-image:radial-gradient(80%_70%_at_50%_60%,#000,transparent)]" />

        {/* Prompt bar */}
        <div className="absolute inset-x-[7%] top-[7%] z-20 rounded-md border border-white/10 bg-graphite-2/80 p-2.5 backdrop-blur-md sm:p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-[4px] bg-presentai/15 text-presentai sm:size-7">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
                <path d="M8 0l1.6 5.2L15 6.9 9.6 8.6 8 14 6.4 8.6 1 6.9l5.4-1.7z" />
              </svg>
            </span>
            <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-fg sm:text-[13px]">
              <span
                className={cn("inline-block max-w-full overflow-hidden whitespace-nowrap align-bottom", typed && !reduce && "animate-[typing_2.4s_steps(54,end)_0.3s_both]")}
                style={reduce ? undefined : { width: typed ? `${PROMPT.length}ch` : 0 }}
              >
                {PROMPT}
              </span>
              <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-presentai motion-safe:animate-[caret-blink_1s_steps(1)_infinite]" />
            </p>
            <span className="hidden shrink-0 rounded-[4px] bg-presentai px-2.5 py-1.5 font-mono text-[11px] font-medium text-carbon sm:inline">Generate ↵</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-white/[0.06] pt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-fg-subtle sm:text-[11px]">
            <span>llama-3.3-70b · groq</span>
            <span className="flex items-center gap-3">
              {["Outline", "Slides", "Saved"].map((s, i) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span
                    className={cn("size-1.5 rounded-full bg-presentai transition-opacity duration-500", typed ? "opacity-100" : "opacity-20")}
                    style={{ transitionDelay: `${2.6 + i * 0.35}s` }}
                  />
                  {s}
                </span>
              ))}
            </span>
          </div>
        </div>

        {/* Generated deck */}
        <div className="absolute inset-x-0 bottom-[2%] top-[29%]">
          <Slide i={0} progress={fanned}>
            <div className="flex h-full flex-col justify-between">
              <span className="font-mono uppercase tracking-[0.08em] opacity-60" style={{ fontSize: fs(4, 0.5, 7) }}>
                CS101 · Week 9
              </span>
              <div>
                <p className="font-display font-semibold leading-[0.95] tracking-[-0.03em]" style={{ fontSize: fs(9, 1.45, 22), fontVariationSettings: '"wdth" 110' }}>
                  How Transformers Work
                </p>
                <p className="mt-[4%] opacity-60" style={{ fontSize: fs(5, 0.62, 9) }}>
                  A first-year primer
                </p>
              </div>
              <span className="block h-[3px] w-[22%] rounded-full" style={{ background: ACCENT }} />
            </div>
          </Slide>

          <Slide i={1} progress={fanned}>
            <p className="font-semibold tracking-[-0.02em]" style={{ fontSize: fs(6, 0.85, 12) }}>
              Agenda
            </p>
            <ol className="mt-[6%] space-y-[4%]" style={{ fontSize: fs(4.5, 0.58, 8.5) }}>
              {["Tokens & embeddings", "Self-attention", "Feed-forward layers", "Putting it together"].map((t, k) => (
                <li key={t} className="flex items-baseline gap-[6%] border-t pt-[3%]" style={{ borderColor: "rgba(21,23,28,0.12)" }}>
                  <span className="font-mono" style={{ color: ACCENT }}>
                    0{k + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </Slide>

          <Slide i={2} progress={fanned}>
            <div className="flex h-full gap-[6%]">
              <div className="w-[42%]">
                <p className="font-semibold leading-tight tracking-[-0.02em]" style={{ fontSize: fs(6, 0.85, 12) }}>
                  Self-attention
                </p>
                <p className="mt-[8%] leading-snug opacity-65" style={{ fontSize: fs(4.5, 0.56, 8) }}>
                  Every token weighs every other token, then mixes their meaning.
                </p>
              </div>
              <div className="grid flex-1 grid-cols-6 gap-[3%] self-center">
                {Array.from({ length: 36 }, (_, k) => {
                  const r = Math.floor(k / 6);
                  const c = k % 6;
                  const w = r === c ? 1 : Math.max(0.08, 0.75 - Math.abs(r - c) * 0.22 + ((r * 7 + c * 3) % 5) * 0.05);
                  return <span key={k} className="aspect-square rounded-[1px]" style={{ background: ACCENT, opacity: w }} />;
                })}
              </div>
            </div>
          </Slide>

          <Slide i={3} progress={fanned}>
            <p className="font-semibold tracking-[-0.02em]" style={{ fontSize: fs(6, 0.85, 12) }}>
              The stack
            </p>
            <div className="mt-[5%] flex flex-col items-center gap-[5%]" style={{ fontSize: fs(4, 0.5, 7.5) }}>
              {["Output", "Feed-forward", "Attention", "Embedding"].map((t, k) => (
                <span
                  key={t}
                  className="w-[58%] rounded-[2px] border py-[2.5%] text-center font-mono uppercase tracking-[0.06em]"
                  style={{ borderColor: k === 2 ? ACCENT : "rgba(21,23,28,0.25)", color: k === 2 ? ACCENT : INK }}
                >
                  {t}
                </span>
              ))}
            </div>
          </Slide>

          <Slide i={4} progress={fanned}>
            <p className="font-semibold tracking-[-0.02em]" style={{ fontSize: fs(6, 0.85, 12) }}>
              Takeaways
            </p>
            <ul className="mt-[6%] space-y-[5%]" style={{ fontSize: fs(4.5, 0.58, 8.5) }}>
              {["Attention replaces recurrence", "Layers refine meaning", "Scale changes behaviour"].map((t) => (
                <li key={t} className="flex items-baseline gap-[5%]">
                  <span className="inline-block size-[0.6em] shrink-0 rounded-full" style={{ background: ACCENT }} />
                  {t}
                </li>
              ))}
            </ul>
          </Slide>
        </div>
      </div>
      <figcaption className="label mt-3 flex justify-between gap-4 text-fg-subtle">
        <span>Fig. 03 — One prompt, one deck</span>
        <span>Illustrative output</span>
      </figcaption>
    </figure>
  );
}
