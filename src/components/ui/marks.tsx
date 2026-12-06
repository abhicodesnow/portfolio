import { cn } from "@/lib/utils";

/** Registration / crosshair mark used at layout corners. Decorative. */
export function Crosshair({ className, size = 13 }: { className?: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 13 13" className={cn("text-fg-subtle", className)}>
      <path d="M6.5 0v13M0 6.5h13" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Pulsing status dot. */
export function StatusDot({ className, color = "var(--color-lime)" }: { className?: string; color?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative inline-flex size-2", className)}>
      <span className="absolute inset-0 rounded-full motion-safe:animate-[ping-ring_2.2s_var(--ease-out-quart)_infinite]" style={{ background: color }} />
      <span className="relative inline-flex size-2 rounded-full" style={{ background: color }} />
    </span>
  );
}

/** Wordmark — AKJ in extended Archivo with a light-source dot. */
export function Monogram({ className }: { className?: string }) {
  return (
    <span className={cn("wide inline-flex items-start gap-[0.18em] font-semibold tracking-[-0.02em]", className)}>
      AKJ
      <span aria-hidden="true" className="mt-[0.12em] inline-block size-[0.28em] rounded-full bg-ice" />
    </span>
  );
}
