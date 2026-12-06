import { Reveal } from "@/components/motion/reveal";
import { ScrollWordReveal } from "@/components/motion/scroll-word-reveal";
import { SplitText } from "@/components/motion/split-text";
import { SectionHeader } from "@/components/ui/section-header";
import { ArrowLink } from "@/components/ui/arrow-link";
import { LocalTime } from "@/components/ui/local-time";
import { education, primarySocials, profile } from "@/content/profile";
import { formatDate } from "@/content/achievements";
import { DegreeProgress } from "./degree-progress";
import { InterestGraph } from "./interest-graph";

const manifesto =
  "I like understanding systems from the inside — how a model arrives at an answer, how a request survives a distributed pipeline, how an algorithm earns its complexity. So I build: intelligent tools, developer infrastructure, and software meant to be used, not just demonstrated.";

const month = (iso: string) => formatDate(iso, { month: "short", year: "numeric" });

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative scroll-mt-0 pt-[calc(var(--section-y)*0.8)] pb-[var(--section-y)]">
      <div className="shell">
        <SectionHeader index="01" label="About" meta="Profile · Education · Interests" />

        <div className="site-grid mt-12 gap-y-12 md:mt-16">
          <SplitText
            as="h2"
            id="about-title"
            lines={["Curious by nature.", "An engineer by choice."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-11"
            lineClassName={["text-fg", "text-fg-muted"]}
          />

          <div className="col-span-full lg:col-span-6 lg:col-start-1">
            <ScrollWordReveal
              text={manifesto}
              accentWords={["inside", "build"]}
              className="text-[clamp(1.35rem,1rem+1.1vw,2.05rem)] leading-[1.32] tracking-[-0.012em] text-fg"
            />

            <Reveal y={16} className="mt-12 md:mt-16">
              <dl className="grid grid-cols-[7.5rem_1fr] gap-y-3 border-t border-line pt-6 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
                <dt className="label self-center text-fg-subtle">Based in</dt>
                <dd className="flex flex-wrap items-baseline gap-x-3 text-fg">
                  {profile.location.city}, {profile.location.country}
                  <LocalTime className="label text-fg-subtle" />
                </dd>
                <dt className="label self-center text-fg-subtle">Practice</dt>
                <dd className="text-fg">500+ DSA problems · rated rounds on Codeforces &amp; CodeChef</dd>
                <dt className="label self-center text-fg-subtle">Elsewhere</dt>
                <dd className="flex flex-wrap gap-x-5 gap-y-1">
                  {primarySocials.map((s) => (
                    <ArrowLink key={s.label} href={s.href}>
                      {s.label}
                    </ArrowLink>
                  ))}
                </dd>
              </dl>
            </Reveal>
          </div>

          {/* Education as spec sheets */}
          <div className="col-span-full grid gap-5 md:grid-cols-2 lg:col-span-5 lg:col-start-8 lg:grid-cols-1">
            {education.map((rec, i) => (
              <Reveal key={rec.id} as="article" delay={i * 0.08} className="relative rounded-md border border-line bg-graphite-1/60 p-5 sm:p-6">
                <header className="label flex items-center justify-between gap-4 text-fg-subtle">
                  <span>
                    <span className="text-ice">EDU.{String(i + 1).padStart(2, "0")}</span> · {rec.place}
                  </span>
                  <span className="tabular hidden sm:inline">{rec.coordinates}</span>
                </header>
                <h3 className="semiwide mt-6 text-[1.6rem] leading-tight tracking-[-0.02em] text-fg">{rec.shortName}</h3>
                {rec.shortName !== rec.institution ? <p className="mt-1 text-[0.95rem] text-fg-muted">{rec.institution}</p> : null}
                <dl className="mt-6 grid grid-cols-[7.5rem_1fr] gap-y-2.5 text-[0.95rem]">
                  <dt className="label self-center text-fg-subtle">Credential</dt>
                  <dd className="text-fg">
                    {rec.credential}
                    {rec.field ? <span className="text-fg-muted"> — {rec.field}</span> : null}
                  </dd>
                  <dt className="label self-center text-fg-subtle">Period</dt>
                  <dd className="tabular text-fg">
                    {month(rec.start)} — {month(rec.end)}
                  </dd>
                  <dt className="label self-center text-fg-subtle">{rec.metric.label}</dt>
                  <dd className="wide tabular text-[1.35rem] leading-none text-fg">{rec.metric.value}</dd>
                </dl>
                <div className="mt-7">
                  <DegreeProgress start={rec.start} end={rec.end} startLabel={rec.start.slice(0, 4)} endLabel={rec.end.slice(0, 4)} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Interests */}
        <div className="mt-24 md:mt-32">
          <Reveal y={16} className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
            <h3 className="semiwide max-w-[18ch] text-display-3 tracking-[-0.025em] text-fg">
              Interests that feed each other<span className="text-ice">.</span>
            </h3>
            <p className="label max-w-[34ch] text-fg-subtle">Seven interests, and the projects where they meet. Hover or focus an interest to trace its links.</p>
          </Reveal>
          <InterestGraph />
        </div>
      </div>
    </section>
  );
}
