import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { SectionHeader } from "@/components/ui/section-header";
import { builtDuringBtech, journey, type JourneyEvent } from "@/content/journey";
import { cn } from "@/lib/utils";
import { JourneyChart } from "./journey-chart";

type Entry = Pick<JourneyEvent, "id" | "label" | "title" | "body" | "kind">;

// The chronology, with the undated project work slotted in after the degree begins.
const entries: Entry[] = journey.flatMap((e): Entry[] =>
  e.id === "iiitl"
    ? [
        e,
        {
          id: "built",
          label: "During B.Tech",
          title: "Three systems, built end to end",
          body: `${builtDuringBtech.projects.slice(0, -1).join(", ")} and ${builtDuringBtech.projects.at(-1)} — from storage to interface.`,
          kind: "milestone",
        },
      ]
    : [e],
);

const kindLabel: Record<JourneyEvent["kind"], string> = {
  education: "Study",
  milestone: "Milestone",
  practice: "Practice",
  future: "Ahead",
};

const dot: Record<JourneyEvent["kind"], string> = {
  education: "border-ice bg-ice/30",
  milestone: "border-ice bg-ice",
  practice: "border-lime bg-lime",
  future: "border-ice bg-carbon",
};

export function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="relative pb-[var(--section-y)] pt-[calc(var(--section-y)*0.6)]">
      <div className="shell">
        <SectionHeader index="05" label="Journey" meta="2022 — 2028 · to scale" />

        <div className="site-grid mt-12 items-end gap-y-8 md:mt-16">
          <SplitText
            as="h2"
            id="journey-title"
            lines={["Short so far,", "and compounding."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-8"
            lineClassName={["text-fg", "text-fg-muted"]}
          />
          <Reveal y={16} as="p" className="col-span-full max-w-[40ch] text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4">
            School in Patna, a degree in Lucknow, and the practice and projects in between — each placed by the date it actually happened.
          </Reveal>
        </div>

        {/* Proportional chart — desktop */}
        <Reveal y={20} className="mt-16 hidden md:mt-24 lg:block">
          <JourneyChart />
        </Reveal>

        {/* Chronology — the readable record on every screen */}
        <ol className="mt-14 lg:mt-16">
          {entries.map((e, i) => (
            <Reveal
              as="li"
              key={e.id}
              y={14}
              delay={Math.min(i, 3) * 0.05}
              amount={0.5}
              className="relative grid grid-cols-[1.5rem_1fr] gap-x-3 pb-10 before:absolute before:-bottom-1 before:left-[5px] before:top-4 before:w-px before:bg-line-strong last:pb-0 last:before:hidden lg:grid-cols-12 lg:items-baseline lg:gap-x-[var(--gutter)] lg:border-t lg:border-line lg:py-5 lg:before:hidden lg:last:border-b lg:last:pb-5"
            >
              <span aria-hidden="true" className={cn("relative z-10 mt-1 block size-[11px] rounded-full border lg:hidden", dot[e.kind])} />
              <div className="lg:contents">
                <p className={cn("label tabular lg:col-span-2", e.kind === "future" ? "text-fg-subtle" : "text-ice")}>{e.label}</p>
                <h3 className="semiwide mt-2 text-[1.3rem] leading-tight tracking-[-0.015em] text-fg lg:col-span-4 lg:mt-0">{e.title}</h3>
                <p className="mt-2 max-w-[48ch] text-[0.95rem] leading-relaxed text-fg-muted lg:col-span-5 lg:mt-0">{e.body}</p>
                <p className="label hidden text-right text-fg-subtle lg:col-span-1 lg:block">{kindLabel[e.kind]}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
