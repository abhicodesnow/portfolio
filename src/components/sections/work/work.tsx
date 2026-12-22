import Image from "next/image";
import { SplitText } from "@/components/motion/split-text";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { projectById, projects } from "@/content/projects";
import { Chapter } from "./chapter";
import { Pipeline, type Stage } from "./pipeline";
import { Screenshots, type Shot } from "./screenshots";
import { SystemsRail } from "./systems-rail";

/** Taken from each project running locally; stages follow each repository's README. */
const presentai: { shots: Shot[]; stages: Stage[] } = {
  shots: [
    {
      src: "/work/presentai-prompt.webp",
      alt: "PresentAI's home page, “Ideas that speak for themselves.”, with the topic “How transformers work, for first-year students” typed in.",
      width: 2000,
      height: 1250,
      caption: "Type a topic. No account needed.",
    },
    {
      src: "/work/presentai-deck.webp",
      alt: "The generated deck, “How Transformers Work”: five slides, private, with Share, Preview and Present buttons.",
      width: 1600,
      height: 1000,
      caption: "The model writes a five-slide deck, private until you share it.",
    },
    {
      src: "/work/presentai-slide.webp",
      alt: "Slide 3 in present mode, “Transformer Architecture”: encoder and decoder compared in two columns, three points each.",
      width: 1600,
      height: 1000,
      caption: "Present it. Here the model chose a side-by-side layout.",
    },
  ],
  stages: [
    { title: "Ask", tech: "Next.js · Clerk or guest" },
    { title: "Check", tech: "Express API · Zod · rate limits" },
    { title: "Write", tech: "Groq · bad replies repaired or retried" },
    { title: "Save", tech: "PostgreSQL via Drizzle" },
    { title: "Present", tech: "Full screen or a shared link" },
  ],
};

const codebeacon: { shots: Shot[]; stages: Stage[] } = {
  shots: [
    {
      src: "/work/codebeacon-ide.webp",
      alt: "CodeBeacon after analysing closest_gap.cpp: line 6 underlined in red, and a report card showing 91.9% bug probability, maintainability 49.2, complexity 5 and O(N^2).",
      width: 2000,
      height: 1500,
      caption: "Run Diagnostics marks problems in the editor and scores the file.",
    },
    {
      src: "/work/codebeacon-report.webp",
      alt: "The report's findings: line 6 sets a 32-bit int above INT_MAX, lines 15 and 18 use slow I/O, followed by a three-point GPT-OSS review.",
      width: 1600,
      height: 1000,
      caption: "It explains line 6 (a 32-bit int can't hold 1e18), then an LLM reviews the code.",
    },
    {
      src: "/work/codebeacon-run.webp",
      alt: "The same program run in the sandbox on five numbers; the output is -2147483648.",
      width: 1600,
      height: 1000,
      caption: "Run in the sandbox, the bug is real: the answer comes out as -2147483648.",
    },
  ],
  stages: [
    { title: "Edit", tech: "Next.js · Monaco" },
    { title: "Proxy", tech: "Server-side, adds the API key" },
    { title: "Scan", tech: "FastAPI · Lizard · AST" },
    { title: "Score", tech: "Random Forest · Big-O" },
    { title: "Review", tech: "LLM, or an offline fallback" },
  ],
};

const codeguard: { shots: Shot[]; stages: Stage[] } = {
  shots: [
    {
      src: "/work/codeguard-graph.webp",
      alt: "A finished CodeGuard job: 7 submissions, 3 flagged pairs. A triangle links s01, s06 and s07 at 83%, 55% and 47% similarity, all marked likely plagiarism.",
      width: 2000,
      height: 1250,
      caption: "A sample class of seven: s06 copied s01, then s07 copied s06. All three pairs are caught.",
    },
    {
      src: "/work/codeguard-report.webp",
      alt: "The report for s01 and s06: both files side by side with seven matching passages highlighted in matching colours.",
      width: 2000,
      height: 1250,
      caption: "One pair's report. Methods reordered, parameters renamed, and the passages still match.",
    },
  ],
  stages: [
    { title: "Ingest", tech: "GraphQL upload → Busboy stream" },
    { title: "Store", tech: "MinIO object storage" },
    { title: "Queue", tech: "Apache Kafka topics" },
    { title: "Analyse", tech: "AST · Winnowing · LSH" },
    { title: "Judge", tech: "LLM forensics · Groq" },
    { title: "Stream", tech: "Redis Pub/Sub → subscriptions" },
  ],
};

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
            <Chapter
              project={projectById.presentai}
              layout="figure-right"
              figure={
                <div className="space-y-6">
                  <Screenshots shots={presentai.shots} lead />
                  <Pipeline stages={presentai.stages} />
                </div>
              }
            />
          </li>
          <li>
            <Chapter
              project={projectById.codebeacon}
              layout="figure-left"
              figure={
                <div className="space-y-6">
                  <Screenshots shots={codebeacon.shots} lead />
                  <Pipeline stages={codebeacon.stages} />
                </div>
              }
            />
          </li>
          <li>
            <Chapter
              project={projectById.codeguard}
              layout="figure-wide"
              figure={
                <div className="space-y-6">
                  <Pipeline stages={codeguard.stages} />
                  <Screenshots shots={codeguard.shots} />
                </div>
              }
            />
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
