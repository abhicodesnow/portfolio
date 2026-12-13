import { SplitText } from "@/components/motion/split-text";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { projectById, projects } from "@/content/projects";
import { Chapter } from "./chapter";
import { DeckFigure } from "./deck-figure";
import { EditorFigure } from "./editor-figure";
import { PipelineFigure } from "./pipeline-figure";
import { SystemsRail } from "./systems-rail";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative pb-[var(--section-y)] pt-[calc(var(--section-y)*0.6)]">
      <div className="shell">
        <SectionHeader index="02" label="Selected work" meta={`${projects.length} projects · built during B.Tech`} />

        <div className="site-grid mt-12 items-end gap-y-8 md:mt-16">
          <SplitText
            as="h2"
            id="work-title"
            lines={["Three systems,", "built end to end."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-8"
            lineClassName={["text-fg", "text-fg-muted"]}
          />
          <Reveal y={16} as="p" className="col-span-full max-w-[40ch] text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4">
            A deck generator, a code-forensics workbench and a distributed plagiarism engine — each designed and built across the full stack, from storage to interface.
          </Reveal>
        </div>
      </div>

      <SystemsRail />

      <div className="shell">
        <ol className="mt-20 space-y-28 md:mt-28 md:space-y-40">
          <li>
            <Chapter project={projectById.presentai} layout="figure-right" figure={<DeckFigure />} />
          </li>
          <li>
            <Chapter project={projectById.codebeacon} layout="figure-left" figure={<EditorFigure />} />
          </li>
          <li>
            <Chapter project={projectById.codeguard} layout="figure-wide" figure={<PipelineFigure />} />
          </li>
        </ol>
      </div>
    </section>
  );
}
