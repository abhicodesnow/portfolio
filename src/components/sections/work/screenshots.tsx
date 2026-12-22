import Image from "next/image";
import { cn } from "@/lib/utils";

export type Shot = { src: string; alt: string; width: number; height: number; caption: string };

/**
 * Real screenshots of a running project, numbered in the order you would use
 * it. Each opens full size. `lead` gives the first the whole width; the rest
 * sit in pairs.
 */
export function Screenshots({ shots, lead = false }: { shots: Shot[]; lead?: boolean }) {
  return (
    <ol className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
      {shots.map((s, i) => {
        const full = lead && i === 0;
        return (
          <li key={s.src} className={cn(full && "sm:col-span-2")}>
            <figure>
              <a href={s.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-lg border border-line transition-colors hover:border-[var(--accent)]">
                <Image
                  src={s.src}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  sizes={full ? "(min-width: 64rem) 58vw, 100vw" : "(min-width: 40rem) 50vw, 100vw"}
                  className="h-auto w-full"
                />
                <span className="sr-only">(opens full size in a new tab)</span>
              </a>
              <figcaption className="mt-3 flex gap-3 text-[0.875rem] leading-snug text-fg-muted">
                <span className="label tabular pt-0.5 text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span>
                {s.caption}
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
  );
}
