"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { projects, type Project } from "@/content/projects";
import { backdrop } from "@/lib/backdrop";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** How far the backdrop camera strafes across the whole rail (world units). */
const STRAFE = 9;

function ProjectCard({ project, progress, still }: { project: Project; progress: MotionValue<number>; still: boolean }) {
  // The outlined index drifts against the card as the rail moves (depth cue).
  const drift = useTransform(progress, [0, 1], [16, -72]);
  const extra = project.stack.length - 6;
  return (
    <article
      aria-labelledby={`rail-${project.id}`}
      className="relative flex h-full w-[86vw] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-line bg-graphite-1/80 p-6 sm:w-[70vw] sm:p-8 lg:w-[min(64vw,880px)] lg:p-10"
      style={{ "--accent": project.accent } as CSSProperties}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,var(--accent),transparent_70%)]" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_20%,transparent),transparent)]"
      />

      <div className="relative flex items-baseline justify-between gap-6">
        <span className="label text-fg-subtle">P.{project.index}</span>
        <span className="label text-right text-[var(--accent)]">{project.category.join(" · ")}</span>
      </div>

      <ul className="relative mt-6 hidden space-y-2 sm:block" aria-label={`${project.title} highlights`}>
        {project.features.slice(0, 3).map((f) => (
          <li key={f} className="flex items-baseline gap-3 font-mono text-[12px] uppercase tracking-[0.06em] text-fg-subtle">
            <span aria-hidden="true" className="inline-block h-px w-5 shrink-0 translate-y-[-0.25em] bg-[var(--accent)]" />
            {f}
          </li>
        ))}
      </ul>

      <div className="relative mt-auto grid items-end gap-6 pt-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10">
        <motion.span
          aria-hidden="true"
          style={{ x: still ? 0 : drift }}
          className="condensed hidden text-[clamp(7rem,13vw,12.5rem)] font-semibold leading-[0.78] tracking-[-0.04em] text-transparent [-webkit-text-stroke:1px_var(--accent)] lg:block"
        >
          {project.index}
        </motion.span>
        <div>
          <h3 id={`rail-${project.id}`} className="semiwide text-display-3 font-normal tracking-[-0.03em] text-fg">
            {project.title}
          </h3>
          <p className="label mt-2 text-fg-subtle">{project.kicker}</p>
          <p className="mt-4 max-w-[48ch] text-[0.98rem] leading-relaxed text-fg-muted">{project.description}</p>
        </div>
      </div>

      <ul className="relative mt-7 flex flex-wrap gap-2" aria-label={`${project.title} stack`}>
        {project.stack.slice(0, 6).map((s) => (
          <li key={s} className="rounded-xs border border-line-strong px-2 py-1 font-mono text-[11px] text-fg-muted">
            {s}
          </li>
        ))}
        {extra > 0 ? <li className="rounded-xs px-2 py-1 font-mono text-[11px] text-fg-subtle">+{extra} more</li> : null}
      </ul>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <span className="label tabular text-fg-subtle">
          {project.stack.length} tools · {project.features.length} features
        </span>
        <div className="flex items-center gap-5 text-sm">
          <a href={`#work-${project.id}`} className="group/ch inline-flex items-center gap-1.5 text-fg transition-colors duration-300 hover:text-ice">
            Read the chapter
            <ArrowDown aria-hidden="true" className="size-[1em] transition-transform duration-500 ease-out-expo group-hover/ch:translate-y-0.5" strokeWidth={1.75} />
          </a>
          {project.links.github ? <ArrowLink href={project.links.github}>Code</ArrowLink> : null}
          {project.links.live ? <ArrowLink href={project.links.live}>Live</ArrowLink> : null}
        </div>
      </div>
    </article>
  );
}

/**
 * The three projects as a horizontal index. On wide screens the rail pins and
 * vertical scrolling moves it sideways (the backdrop camera strafes with it);
 * on touch screens and under reduced motion it is a native swipe carousel.
 */
export function SystemsRail() {
  const outerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const wide = useMediaQuery("(min-width: 64rem)", true);
  const pinned = wide && !reduce;
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(0);
  const distanceRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const d = pinned ? Math.max(0, track.scrollWidth - window.innerWidth) : 0;
      distanceRef.current = d;
      setDistance(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      backdrop.lateral = 0;
    };
  }, [pinned]);

  // Pinned: vertical progress through the tall wrapper. Native: horizontal scroll.
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ["start start", "end end"] });
  const { scrollXProgress } = useScroll({ container: scrollerRef });
  const progress = pinned ? scrollYProgress : scrollXProgress;

  const raw = useTransform(scrollYProgress, (v) => -v * distanceRef.current);
  const x = useSpring(raw, { stiffness: 160, damping: 30, mass: 0.35 });

  const onProgress = (v: number) => {
    backdrop.lateral = v * STRAFE;
    // Items on the rail: intro, the projects, outro. The one nearest centre wins.
    setActive(Math.min(projects.length - 1, Math.max(0, Math.round(v * (projects.length + 1)) - 1)));
  };
  useMotionValueEvent(scrollYProgress, "change", (v) => pinned && onProgress(v));
  useMotionValueEvent(scrollXProgress, "change", (v) => !pinned && onProgress(v));

  return (
    <div
      ref={outerRef}
      className="relative mt-20 md:mt-28"
      style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects at a glance"
    >
      <div className={cn(pinned && "sticky top-0 flex h-svh flex-col justify-center overflow-hidden")}>
        {/* running head */}
        <div className="shell mb-6 flex items-center justify-between gap-6 md:mb-8">
          <div className="flex items-baseline gap-4">
            <span className="label text-ice">(02.0)</span>
            <span className="label text-fg">At a glance</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="label tabular text-fg-subtle" aria-live="polite">
              {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
            <span className="label hidden text-fg-subtle sm:inline">{pinned ? "Scroll →" : "Swipe →"}</span>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className={cn(
            pinned ? "overflow-visible" : "snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
        >
          <motion.div
            ref={trackRef}
            style={pinned ? { x } : undefined}
            className="flex w-max gap-[var(--gutter)] px-[var(--margin)] lg:h-[min(62svh,560px)]"
          >
            {/* intro card */}
            <div className="flex w-[70vw] shrink-0 snap-start flex-col justify-between rounded-lg border border-dashed border-line-strong p-6 sm:w-[46vw] sm:p-8 lg:w-[min(30vw,420px)] lg:p-10">
              <span className="label text-fg-subtle">Index</span>
              <div className="mt-16 lg:mt-0">
                <p className="semiwide text-display-3 font-normal tracking-[-0.03em] text-fg">
                  Three builds,
                  <br />
                  <span className="text-fg-muted">side by side.</span>
                </p>
                <p className="mt-4 max-w-[34ch] text-[0.98rem] leading-relaxed text-fg-muted">
                  {pinned ? "Keep scrolling to move through them" : "Swipe to move through them"} — every card opens its full chapter below.
                </p>
              </div>
            </div>

            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} progress={progress} still={reduce} />
            ))}

            {/* outro card */}
            <a
              href={`#work-${projects[0].id}`}
              className="group/out flex w-[60vw] shrink-0 snap-start flex-col justify-between rounded-lg border border-line p-6 transition-colors duration-500 hover:border-ice/50 sm:w-[40vw] sm:p-8 lg:w-[min(26vw,360px)] lg:p-10"
            >
              <span className="label text-fg-subtle">Next</span>
              <span className="mt-16 lg:mt-0">
                <span className="semiwide block text-display-3 font-normal tracking-[-0.03em] text-fg">The chapters</span>
                <span className="mt-4 inline-flex items-center gap-2 text-fg-muted transition-colors duration-300 group-hover/out:text-ice">
                  Read them in depth
                  <ArrowDown aria-hidden="true" className="size-4 transition-transform duration-500 ease-out-expo group-hover/out:translate-y-1" strokeWidth={1.75} />
                </span>
              </span>
            </a>
          </motion.div>
        </div>

        {/* progress */}
        <div className="shell mt-8 md:mt-10">
          <div className="relative h-px bg-line">
            <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-ice" style={{ scaleX: progress }} />
          </div>
        </div>
      </div>
    </div>
  );
}
