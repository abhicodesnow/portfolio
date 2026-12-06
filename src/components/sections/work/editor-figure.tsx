"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Fragment, useRef, useState } from "react";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * FIG. 04 — CodeBeacon, an analysis session. Illustrative, not a running
 * sandbox: nothing here executes code. The figure shows what the platform
 * reports for a small C++ function with an off-by-one bug — and the
 * one-click fix is a real toggle you can try.
 */

const SOURCE = [
  "#include <vector>",
  "using namespace std;",
  "",
  "// Indices of two values that sum to target",
  "vector<int> twoSum(vector<int>& a, int target) {",
  "  int n = a.size();",
  "  for (int i = 0; i <= n; i++) {",
  "    for (int j = i + 1; j < n; j++) {",
  "      if (a[i] + a[j] == target)",
  "        return {i, j};",
  "    }",
  "  }",
  "  return {};",
  "}",
];
const BUG_LINE = 6; // zero-based → line 7

const KW = new Set(["using", "namespace", "for", "if", "return"]);
const TY = new Set(["int", "vector", "std"]);

type Tok = { t: string; c?: string };

function tokenize(line: string): Tok[] {
  if (line.trimStart().startsWith("//")) return [{ t: line, c: "text-[#858e9a] italic" }];
  if (line.startsWith("#include")) return [{ t: "#include", c: "text-[#c9f24d]" }, { t: line.slice(8), c: "text-[#9fd3a8]" }];
  const out: Tok[] = [];
  for (const m of line.matchAll(/(\s+|[A-Za-z_]\w*|\d+|<=|==|\+\+|[^\sA-Za-z_\d])/g)) {
    const t = m[0];
    if (KW.has(t)) out.push({ t, c: "text-[#7fa7d9]" });
    else if (TY.has(t)) out.push({ t, c: "text-ice" });
    else if (/^\d+$/.test(t)) out.push({ t, c: "text-codebeacon" });
    else if (t === "twoSum") out.push({ t, c: "text-paper" });
    else if (/^[A-Za-z_]/.test(t)) out.push({ t, c: "text-[#d9dde3]" });
    else out.push({ t, c: "text-fg-subtle" });
  }
  return out;
}

const panelRow = {
  hidden: { opacity: 0, x: 12 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { delay: 1.5 + i * 0.12, duration: 0.6, ease: ease.outExpo } }),
};

export function EditorFigure() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [fixed, setFixed] = useState(false);
  const [touched, setTouched] = useState(false);
  const shown = inView ? "show" : "hidden";

  const renderLine = (li: number) => {
    const line = SOURCE[li];
    const bug = li === BUG_LINE;
    const text = bug && fixed ? line.replace("<=", "<") : line;
    return (
      <span key={li} className={cn("relative grid grid-cols-[2.75rem_1fr] pr-4", bug && !fixed && inView && "bg-coral/[0.07]", bug && fixed && "bg-codeguard/[0.06]")}>
        <span className="relative select-none pr-3 text-right text-fg-subtle/70">
          {bug ? (
            <motion.span
              aria-hidden="true"
              className={cn("absolute left-1.5 top-1/2 size-1.5 -translate-y-1/2 rounded-full", fixed ? "bg-codeguard" : "bg-coral")}
              initial={{ scale: 0 }}
              animate={{ scale: inView ? 1 : 0 }}
              transition={{ delay: touched ? 0 : 1.2, type: "spring", stiffness: 500, damping: 20 }}
            />
          ) : null}
          {li + 1}
        </span>
        <span className="whitespace-pre">
          {bug ? (
            <BugLine text={text} fixed={fixed} armed={inView} />
          ) : (
            tokenize(text).map((tk, k) => (
              <span key={k} className={tk.c}>
                {tk.t}
              </span>
            ))
          )}
          {text === "" ? " " : null}
        </span>
      </span>
    );
  };

  return (
    <figure className="relative">
      <div
        ref={ref}
        className="relative overflow-hidden rounded-lg border border-line bg-[#12151b] shadow-[0_40px_80px_-40px_rgba(255,181,71,0.18)]"
      >
        {/* Title bar */}
        <div className="flex items-center justify-between gap-4 border-b border-line bg-graphite-1 px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className="hidden gap-1.5 sm:flex">
              {[0, 1, 2].map((k) => (
                <span key={k} className="size-2.5 rounded-full bg-white/10" />
              ))}
            </span>
            <span className="truncate rounded-[4px] border border-white/10 bg-graphite-2 px-2.5 py-1 font-mono text-[11px] text-fg sm:text-xs">two_sum.cpp</span>
          </div>
          <span className="label hidden shrink-0 text-fg-subtle md:inline">Sandbox: C++ · Python · Java · JS · Rust</span>
        </div>

        <div className="grid md:grid-cols-[1fr_15rem]">
          {/* Code */}
          <div className="relative overflow-x-auto py-3 font-mono text-[11px] leading-[1.75] sm:text-[12.5px]">
            {/* Scan line */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 z-10 h-10 bg-gradient-to-b from-transparent via-codebeacon/15 to-transparent motion-reduce:hidden"
              initial={{ top: "-15%", opacity: 0 }}
              animate={inView ? { top: "105%", opacity: [0, 1, 1, 0] } : undefined}
              transition={{ duration: 1.3, ease: "linear" }}
            />
            <pre className="min-w-max">
              <code>{SOURCE.slice(0, BUG_LINE + 1).map((_, li) => renderLine(li))}</code>
            </pre>

            {/* Inline diagnostic under line 7. Its space is reserved from the
                start, so revealing it never shifts the code below. */}
            <AnimatePresence initial={false}>
              {!fixed ? (
                <motion.div
                  key="diag"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: ease.outExpo }}
                  className="overflow-hidden"
                >
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={inView ? { opacity: 1, x: 0 } : undefined}
                    transition={{ delay: touched ? 0.15 : 1.35, duration: 0.5, ease: ease.outExpo }}
                    className="my-1.5 ml-[2.75rem] mr-4 max-w-[27rem] rounded-r-[4px] border-l-2 border-coral bg-coral/[0.07] px-3 py-2.5 font-sans text-[12px] leading-snug sm:text-[13px]"
                  >
                    <p className="label text-coral">Hazard · out-of-bounds read</p>
                    <p className="mt-1.5 text-fg-muted">
                      On the last pass <code className="font-mono text-fg">i == n</code>, so <code className="font-mono text-fg">a[i]</code> reads one past the end. Fix:{" "}
                      <code className="font-mono text-codeguard">i &lt; n</code>
                    </p>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <pre className="min-w-max">
              <code>{SOURCE.slice(BUG_LINE + 1).map((_, k) => renderLine(BUG_LINE + 1 + k))}</code>
            </pre>
          </div>

          {/* Analysis panel */}
          <aside className="border-t border-line bg-graphite-1/60 p-4 md:border-l md:border-t-0">
            <motion.p custom={0} variants={panelRow} initial="hidden" animate={shown} className="label text-fg-subtle">
              Analysis
            </motion.p>
            <dl className="mt-3 space-y-2.5 text-[13px]">
              {[
                ["Time", "O(n²)"],
                ["Cyclomatic", "4"],
              ].map(([k, v], i) => (
                <motion.div key={k} custom={i + 1} variants={panelRow} initial="hidden" animate={shown} className="flex items-baseline justify-between border-b border-line pb-2">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="font-mono text-fg">{v}</dd>
                </motion.div>
              ))}
              <motion.div custom={3} variants={panelRow} initial="hidden" animate={shown} className="border-b border-line pb-2.5">
                <div className="flex items-baseline justify-between">
                  <dt className="text-fg-muted">Bug risk</dt>
                  <dd className={cn("font-mono", fixed ? "text-codeguard" : "text-codebeacon")}>{fixed ? "low" : "elevated"}</dd>
                </div>
                <div aria-hidden="true" className="mt-2 grid grid-cols-5 gap-1">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <span
                      key={k}
                      className={cn(
                        "h-1 rounded-full transition-colors duration-500",
                        k < (fixed ? 1 : 3) ? (fixed ? "bg-codeguard" : "bg-codebeacon") : "bg-white/10",
                      )}
                    />
                  ))}
                </div>
              </motion.div>
              <motion.div custom={4} variants={panelRow} initial="hidden" animate={shown} className="flex items-baseline justify-between border-b border-line pb-2">
                <dt className="text-fg-muted">Hazards</dt>
                <dd className={cn("font-mono", fixed ? "text-codeguard" : "text-coral")}>{fixed ? "0" : "1"}</dd>
              </motion.div>
            </dl>

            <motion.div custom={5} variants={panelRow} initial="hidden" animate={shown} className="mt-4">
              <p className="label text-fg-subtle">LLM review</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-fg-muted">
                {fixed
                  ? "Bounds are safe now. For large inputs, a hash map brings this to O(n)."
                  : "The inner loop is sound; the outer bound reads one element too far."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTouched(true);
                  setFixed((f) => !f);
                }}
                className={cn(
                  "mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-colors duration-300",
                  fixed ? "border border-line-strong text-fg hover:bg-white/[0.04]" : "bg-codebeacon text-carbon hover:bg-[#ffc56e]",
                )}
              >
                {fixed ? "Undo fix" : "Apply one-click fix"}
              </button>
            </motion.div>
          </aside>
        </div>

        {/* Vim status line */}
        <div className="flex items-center justify-between gap-3 border-t border-line bg-graphite-1 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-fg-subtle sm:px-4 sm:text-[11px]">
          <span className="flex items-center gap-3">
            <span className="rounded-[3px] bg-codebeacon/90 px-1.5 py-px text-carbon">Normal</span>
            <span className="hidden sm:inline">vim</span>
          </span>
          <span className="tabular">Ln 7, Col 21 · utf-8</span>
          <span className={cn(fixed ? "text-codeguard" : "text-coral")} aria-live="polite">
            {fixed ? "✓ 0 hazards" : "1 hazard"}
          </span>
        </div>
      </div>
      <figcaption className="label mt-3 flex justify-between gap-4 text-fg-subtle">
        <span>Fig. 04 — An analysis session</span>
        <span>Illustrative · try the fix</span>
      </figcaption>
    </figure>
  );
}

function BugLine({ text, fixed, armed }: { text: string; fixed: boolean; armed: boolean }) {
  const op = fixed ? "<" : "<=";
  const [before, after] = text.split(`i ${op} n`);
  return (
    <>
      {tokenize(before).map((tk, k) => (
        <span key={`b${k}`} className={tk.c}>
          {tk.t}
        </span>
      ))}
      <span
        className={cn(
          "transition-[text-decoration-color] duration-500",
          !fixed && armed ? "underline decoration-coral decoration-wavy decoration-1 underline-offset-[5px]" : "no-underline",
          fixed && "rounded-[2px] bg-codeguard/15",
        )}
      >
        {tokenize(`i ${op} n`).map((tk, k) => (
          <Fragment key={`m${k}`}>
            <span className={tk.t.trim() === op ? (fixed ? "text-codeguard" : "text-coral") : tk.c}>{tk.t}</span>
          </Fragment>
        ))}
      </span>
      {tokenize(after).map((tk, k) => (
        <span key={`a${k}`} className={tk.c}>
          {tk.t}
        </span>
      ))}
    </>
  );
}
