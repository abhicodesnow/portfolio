import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { SectionHeader } from "@/components/ui/section-header";
import { skillGroups, skills } from "@/content/skills";
import { SkillMatrix } from "./skill-matrix";

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="relative pb-[var(--section-y)] pt-[calc(var(--section-y)*0.6)]">
      <div className="shell">
        <SectionHeader index="03" label="Stack" meta={`${skills.length} tools · ${skillGroups.length} groups`} />

        <div className="site-grid mt-12 items-end gap-y-8 md:mt-16">
          <SplitText
            as="h2"
            id="stack-title"
            lines={["A working set,", "mapped to real work."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-8"
            lineClassName={["text-fg", "text-fg-muted"]}
          />
          <Reveal y={16} as="p" className="col-span-full max-w-[40ch] text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4">
            No proficiency bars. Every tool here is on my resume or in a project above, with marks showing which projects put it to work. Hover or tap a project to isolate its stack.
          </Reveal>
        </div>

        <div className="mt-16 md:mt-24">
          <SkillMatrix />
        </div>
      </div>
    </section>
  );
}
