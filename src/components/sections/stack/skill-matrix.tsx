"use client";

import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/content/projects";
import { skillGroups, skills, type Skill, type SkillGroupId } from "@/content/skills";
import { cn } from "@/lib/utils";

/**
 * Tools × projects. Each row is a tool from the resume; each column is a
 * project; a mark says how the project used it. Hover or focus a project
 * column to isolate its stack (click pins it). A sticky group index on the
 * left tracks where you are on desktop.
 */

type ProjectId = Project["id"];

const SHORT: Record<ProjectId, string> = { presentai: "PAI", codebeacon: "CB", codeguard: "CG" };

const relation = (s: Skill, p: ProjectId) => s.usedIn?.find((u) => u.project === p)?.relation ?? null;
const grouped = skillGroups.map((g) => ({ ...g, items: skills.filter((s) => s.group === g.id) }));
const perProject = Object.fromEntries(projects.map((p) => [p.id, skills.filter((s) => relation(s, p.id) !== null).length])) as Record<ProjectId, number>;

export function SkillMatrix() {
  const [hovered, setHovered] = useState<ProjectId | null>(null);
  const [pinned, setPinned] = useState<ProjectId | null>(null);
  const [group, setGroup] = useState<SkillGroupId>(skillGroups[0].id);
  const focus = hovered ?? pinned;
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  // Once the header sticks below the nav, extend its backdrop up to the top
  // edge so rows never show between the nav and the header. Measured on
  // scroll rather than with an IntersectionObserver: an instant jump (an
  // index link under reduced motion) can carry the sentinel straight past
  // the viewport without it ever intersecting, so no observer would fire.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const root = getComputedStyle(document.documentElement);
    const navH = (parseFloat(root.getPropertyValue("--nav-h")) || 4.5) * (parseFloat(root.fontSize) || 16);
    let frame = 0;
    const measure = () => {
      frame = 0;
      setStuck(el.getBoundingClientRect().top < navH + 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Scrollspy for the group index.
  useEffect(() => {
    const bodies = skillGroups.map((g) => document.getElementById(`stack-${g.id}`)).filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setGroup(e.target.id.replace("stack-", "") as SkillGroupId);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    bodies.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <div className="site-grid gap-y-10">
      {/* Index + legend */}
      <aside className="col-span-full lg:col-span-3">
        <div className="lg:sticky lg:top-28">
          <nav aria-label="Stack groups">
            <p className="label mb-4 hidden text-fg-subtle lg:block">Index</p>
            <ol className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
              {grouped.map((g) => {
                const on = group === g.id;
                return (
                  <li key={g.id} className="lg:border-t lg:border-line lg:last:border-b">
                    <a
                      href={`#stack-${g.id}`}
                      aria-current={on ? "true" : undefined}
                      className={cn(
                        "group flex items-baseline gap-3 rounded-full border border-line px-3.5 py-2 text-[0.875rem] transition-colors duration-300 lg:rounded-none lg:border-0 lg:px-0 lg:py-3",
                        on ? "text-fg" : "text-fg-muted hover:text-fg",
                      )}
                    >
                      <span className={cn("label hidden w-10 transition-colors lg:inline", on ? "text-ice" : "text-fg-subtle")}>{g.code}</span>
                      <span className="flex-1">{g.label}</span>
                      <span className="label tabular text-fg-subtle">{String(g.items.length).padStart(2, "0")}</span>
                      <span
                        aria-hidden="true"
                        className={cn("hidden h-px bg-ice transition-[width] duration-500 ease-out-expo lg:block", on ? "w-6" : "w-0")}
                      />
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          <dl className="label mt-8 hidden grid-cols-[2.75rem_1fr] items-center gap-x-3 gap-y-3 text-fg-subtle lg:grid">
            <dt>
              <Mark kind="built" accent="var(--color-fg)" />
            </dt>
            <dd>Built with</dd>
            <dt>
              <Mark kind="sandbox" accent="var(--color-fg)" />
            </dt>
            <dd>Runs in the sandbox</dd>
            <dt className="text-fg">Core</dt>
            <dd>On the skills list</dd>
            <dt className="text-fg-muted">Proj</dt>
            <dd>Used in a project</dd>
          </dl>
        </div>
      </aside>

      {/* Matrix */}
      <div className="col-span-full lg:col-span-9">
        {/* Zero-height sentinel at the table's top edge */}
        <div ref={sentinel} aria-hidden="true" className="h-0" />
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            Tools and the projects they were used in. Filled mark: the project is built with the tool. Ring: the project&apos;s code sandbox runs the
            language.
          </caption>
          <thead className={cn("sticky top-[var(--nav-h)] z-10 bg-carbon", stuck && "[&_th]:relative [&_th]:before:absolute [&_th]:before:inset-x-0 [&_th]:before:bottom-full [&_th]:before:h-[var(--nav-h)] [&_th]:before:bg-carbon")}>
            <tr className="border-b border-line-strong">
              <th scope="col" className="label py-3 pr-4 font-normal text-fg-subtle">
                Tool
              </th>
              <th scope="col" className="label hidden w-20 py-3 pr-4 font-normal text-fg-subtle md:table-cell">
                Tier
              </th>
              {projects.map((p) => {
                const on = focus === p.id;
                const dim = focus !== null && !on;
                return (
                  <th key={p.id} scope="col" className="w-14 py-1.5 text-center font-normal sm:w-24 md:w-32" style={{ ["--accent" as string]: p.accent }}>
                    <button
                      type="button"
                      aria-pressed={pinned === p.id}
                      onMouseEnter={() => setHovered(p.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(p.id)}
                      onBlur={() => setHovered(null)}
                      onClick={() => setPinned((x) => (x === p.id ? null : p.id))}
                      className={cn(
                        "group mx-auto flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-md px-1 transition-[color,opacity,background-color] duration-300",
                        on ? "bg-white/[0.04] text-[var(--accent)]" : "text-fg hover:text-[var(--accent)]",
                        dim && "opacity-40",
                      )}
                    >
                      <span className="label hidden md:inline">{p.title}</span>
                      <span className="label md:hidden" aria-hidden="true">
                        {SHORT[p.id]}
                      </span>
                      <span className="sr-only md:hidden">{p.title}</span>
                      <span className="label tabular text-[10px] text-fg-subtle">{String(perProject[p.id]).padStart(2, "0")} tools</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          {grouped.map((g) => (
            <tbody key={g.id} id={`stack-${g.id}`} className="scroll-mt-[calc(var(--nav-h)+7rem)]">
              <tr>
                <th scope="rowgroup" colSpan={5} className="pb-2 pt-8 text-left font-normal">
                  <span className="label text-ice">{g.code}</span>
                  <span className="label ml-3 text-fg">{g.label}</span>
                </th>
              </tr>
              {g.items.map((s) => {
                const dim = focus !== null && relation(s, focus) === null;
                return (
                  <tr key={s.id} className={cn("border-t border-line transition-opacity duration-300 hover:bg-white/[0.015]", dim && "opacity-25")}>
                    <th scope="row" className="py-3 pr-4 align-top font-normal">
                      <span className="semiwide block text-[1.02rem] leading-tight text-fg sm:text-[1.1rem]">{s.name}</span>
                      <span className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[0.8125rem] leading-snug text-fg-subtle">
                        <span className={cn("label md:hidden", s.tier === "core" ? "text-fg-muted" : "text-fg-subtle")}>{s.tier === "core" ? "Core" : "Proj"}</span>
                        {s.note ? <span>{s.note}</span> : null}
                      </span>
                    </th>
                    <td className="hidden py-3 pr-4 align-top md:table-cell">
                      <span className={cn("label", s.tier === "core" ? "text-fg" : "text-fg-muted")}>{s.tier === "core" ? "Core" : "Proj"}</span>
                    </td>
                    {projects.map((p) => {
                      const r = relation(s, p.id);
                      const lit = focus === p.id && r !== null;
                      return (
                        <td key={p.id} className={cn("py-3 text-center align-top transition-colors duration-300", lit && "bg-white/[0.03]")}>
                          <span className="inline-flex h-[1.3rem] items-center">
                            {r ? <Mark kind={r} accent={p.accent} /> : <span aria-hidden="true" className="block h-px w-2.5 bg-line-strong" />}
                          </span>
                          <span className="sr-only">{r === "built" ? `${p.title}: built with` : r === "sandbox" ? `${p.title}: runs in sandbox` : `${p.title}: not used`}</span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>

        {/* Legend for small screens */}
        <div className="label mt-6 flex flex-wrap gap-x-6 gap-y-2 text-fg-subtle lg:hidden">
          <span className="inline-flex items-center gap-2">
            <Mark kind="built" accent="var(--color-fg)" /> Built with
          </span>
          <span className="inline-flex items-center gap-2">
            <Mark kind="sandbox" accent="var(--color-fg)" /> Runs in the sandbox
          </span>
          <span>Core · on the skills list</span>
          <span>Proj · used in a project</span>
        </div>
        <p className="label mt-6 text-fg-subtle">Tab. 01 — The working set · marks follow the resume, nothing is self-rated</p>
      </div>
    </div>
  );
}

function Mark({ kind, accent }: { kind: "built" | "sandbox"; accent: string }) {
  return kind === "built" ? (
    <span aria-hidden="true" className="block size-2.5 rounded-full" style={{ background: accent, boxShadow: `0 0 10px color-mix(in oklab, ${accent} 60%, transparent)` }} />
  ) : (
    <span aria-hidden="true" className="block size-2.5 rounded-full border-[1.5px]" style={{ borderColor: accent }} />
  );
}
