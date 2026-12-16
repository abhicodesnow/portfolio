import Image from "next/image";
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
            lines={["Four systems,", "built end to end."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-8"
            lineClassName={["text-fg", "text-fg-muted"]}
          />
          <Reveal y={16} as="p" className="col-span-full max-w-[40ch] text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4">
            A deck generator, a code-forensics workbench, a distributed plagiarism engine and a microkernel with its own desktop — each designed and built from storage to interface.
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
          <li>
            <Chapter
              project={projectById.aetheros}
              layout="figure-right"
              figure={
                <Image
                  src="/aetheros-desktop.webp"
                  alt="The AetherOS desktop running in QEMU: app icons, a dock, and clock, CPU, RAM and Time Travel checkpoint widgets over a mountain-lake wallpaper."
                  width={1280}
                  height={800}
                  sizes="(min-width: 64rem) 58vw, 100vw"
                  className="h-auto w-full rounded-lg border border-line"
                />
              }
            />
          </li>
        </ol>
      </div>
    </section>
  );
}
