import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { PillLink } from "@/components/ui/pill-link";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

/**
 * One project chapter: a running head, the case text, and an art-directed
 * figure. `figure` decides the composition — beside the text (left/right,
 * sticky on desktop) or spanning the full measure above it.
 */
export function Chapter({ project, figure, layout }: { project: Project; figure: ReactNode; layout: "figure-right" | "figure-left" | "figure-wide" }) {
  const wide = layout === "figure-wide";
  return (
    <article
      id={`work-${project.id}`}
      aria-labelledby={`work-${project.id}-title`}
      className="relative scroll-mt-[calc(var(--nav-h)+3rem)] border-t border-line-strong pt-6"
      style={{ "--accent": project.accent } as CSSProperties}
    >
      {/* Running head */}
      <Reveal y={10} className="label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-fg-subtle">
        <span className="flex items-baseline gap-4">
          <span className="text-[var(--accent)]">P.{project.index}</span>
          <span className="text-fg">{project.kicker}</span>
        </span>
        <span>{project.category.join(" · ")}</span>
      </Reveal>

      <div className={cn("site-grid mt-10 gap-y-12 md:mt-14", wide && "lg:gap-y-16")}>
        <div
          className={cn(
            "col-span-full",
            layout === "figure-right" && "lg:order-2 lg:col-span-7 lg:col-start-6",
            layout === "figure-left" && "lg:col-span-7 lg:col-start-1",
          )}
        >
          <div className={cn(!wide && "lg:sticky lg:top-24")}>{figure}</div>
        </div>

        <div
          className={cn(
            "col-span-full",
            layout === "figure-right" && "lg:order-1 lg:col-span-4 lg:col-start-1",
            layout === "figure-left" && "lg:col-span-4 lg:col-start-9",
            wide && "lg:grid lg:grid-cols-12 lg:gap-x-[var(--gutter)]",
          )}
        >
          <div className={cn(wide && "lg:sticky lg:top-28 lg:col-span-5 lg:self-start")}>
            <Reveal as="header" y={18}>
              <h3
                id={`work-${project.id}-title`}
                className={cn("wide font-medium tracking-[-0.04em] text-fg", wide ? "text-display-2" : "text-[clamp(2.1rem,3.5vw,4.6rem)] leading-[0.95]")}
              >
                {project.title}
              </h3>
              <p className="mt-5 max-w-[44ch] text-[1.0625rem] leading-relaxed text-fg-muted">{project.description}</p>
            </Reveal>

            <Reveal y={14} delay={0.05} className="mt-8 flex flex-wrap gap-3">
              {project.links.live ? (
                <PillLink href={project.links.live} variant="solid">
                  Open live app
                </PillLink>
              ) : null}
              {project.links.github ? (
                <PillLink href={project.links.github} variant="ghost">
                  Source on GitHub
                </PillLink>
              ) : null}
            </Reveal>
          </div>

          <div className={cn("mt-12", wide && "lg:col-span-6 lg:col-start-7 lg:mt-0")}>
            <Reveal y={12}>
              <h4 className="label text-fg-subtle">Engineering notes</h4>
            </Reveal>
            <ol className="mt-4">
              {project.contributions.map((c, i) => (
                <Reveal as="li" key={c.title} y={14} delay={i * 0.04} amount={0.6} className="grid grid-cols-[3rem_1fr] gap-x-3 border-t border-line py-4">
                  <span className="label tabular pt-1 text-[var(--accent)]">N.{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="font-medium text-fg">{c.title}</p>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-fg-muted">{c.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>

            <Reveal y={12} className="mt-8 border-t border-line pt-4">
              <h4 className="label text-fg-subtle">Stack</h4>
              <p className="mt-3 font-mono text-[0.8125rem] leading-[1.9] text-fg-muted">
                {project.stack.map((s, i) => (
                  <Fragment key={s}>
                    <span className="whitespace-nowrap text-fg">{s}</span>
                    {i < project.stack.length - 1 ? <span className="text-fg-subtle"> / </span> : null}
                  </Fragment>
                ))}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </article>
  );
}
