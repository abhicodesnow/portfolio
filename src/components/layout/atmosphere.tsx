import { cn } from "@/lib/utils";

/** Faint page-wide column grid aligned to the layout grid. */
export function PageGrid() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div className="shell site-grid h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "h-full border-l border-white/[0.035]",
              i >= 4 && "hidden md:block",
              i >= 8 && "md:hidden lg:block",
              (i === 3 && "border-r md:border-r-0") || (i === 7 && "md:border-r lg:border-r-0") || (i === 11 && "lg:border-r"),
            )}
          />
        ))}
      </div>
    </div>
  );
}

/** Film grain over everything. */
export function Grain() {
  return <div aria-hidden="true" className="grain" />;
}

/**
 * First-visit intro curtain. Pure CSS (see globals.css): it lifts itself even
 * if JavaScript never loads, skips under reduced motion, and is skipped on
 * repeat visits in the same session via an inline script in the layout.
 */
export function IntroCurtain() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="shell flex h-full flex-col justify-between py-7">
        <div className="label flex justify-between text-fg-muted">
          <span>Abhinav Kumar Jha</span>
          <span>Index — 2026</span>
        </div>
        <div className="overflow-hidden">
          <div className="intro-word wide text-[clamp(4rem,16vw,15rem)] font-semibold leading-[0.85] tracking-[-0.03em] text-fg">
            AKJ<span className="text-ice">.</span>
          </div>
        </div>
        <div>
          <div className="label flex justify-between text-fg-muted">
            <span>Assembling the lattice</span>
            <span>
              <span className="intro-count tabular" />%
            </span>
          </div>
          <div className="mt-3 h-px bg-line">
            <div className="intro-bar h-px bg-ice" />
          </div>
        </div>
      </div>
    </div>
  );
}
