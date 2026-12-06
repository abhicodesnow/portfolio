import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

/**
 * Editorial running head: chapter index, chapter name, optional meta, and a
 * hairline. Sits above every section's statement.
 */
export function SectionHeader({ index, label, meta, className }: { index: string; label: string; meta?: string; className?: string }) {
  return (
    <Reveal y={12} className={cn("relative", className)}>
      <div className="flex items-baseline justify-between gap-6 pb-4">
        <div className="flex items-baseline gap-4">
          <span className="label text-ice">({index})</span>
          <span className="label text-fg">{label}</span>
        </div>
        {meta ? <span className="label hidden text-fg-subtle sm:block">{meta}</span> : null}
      </div>
      <div className="h-px w-full bg-line-strong" />
    </Reveal>
  );
}
