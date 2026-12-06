import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { ArrowLink } from "@/components/ui/arrow-link";
import { SectionHeader } from "@/components/ui/section-header";
import { codechef, codeforces, codeforcesTier, formatDate, leetcode, takeuforward } from "@/content/achievements";
import { MonthSpan } from "./month-span";
import { RatingLadder } from "./rating-ladder";

const month = (iso: string) => formatDate(iso, { month: "short", year: "numeric" });

const profiles = [
  { label: "Codeforces", href: codeforces.href },
  { label: "CodeChef", href: codechef.href },
  { label: "LeetCode", href: leetcode.href },
];

export function Achievements() {
  const tier = codeforcesTier(codeforces.maxRating);

  return (
    <section id="achievements" aria-labelledby="achievements-title" className="relative pb-[var(--section-y)] pt-[calc(var(--section-y)*0.6)]">
      <div className="shell">
        <SectionHeader index="04" label="Achievements" meta="Competitive programming · fixed record" />

        <div className="site-grid mt-12 items-end gap-y-8 md:mt-16">
          <SplitText
            as="h2"
            id="achievements-title"
            lines={["Practice, measured", "under a timer."]}
            className="semiwide col-span-full text-display-1 font-normal tracking-[-0.035em] lg:col-span-8"
            lineClassName={["text-fg", "text-fg-muted"]}
          />
          <Reveal y={16} as="p" className="col-span-full max-w-[40ch] text-[1.0625rem] leading-relaxed text-fg-muted lg:col-span-4">
            Contest results and a long run of deliberate practice. Each figure is fixed at the date shown — the live numbers live on the profiles.
          </Reveal>
        </div>

        <div className="site-grid mt-16 gap-y-[var(--gutter)] md:mt-24">
          {/* Codeforces */}
          <Reveal as="article" className="col-span-full flex flex-col rounded-lg border border-line bg-graphite-1/60 p-6 sm:p-8 lg:col-span-7 lg:row-span-2">
            <header className="label flex flex-wrap items-baseline justify-between gap-3 text-fg-subtle">
              <span>
                <span className="text-ice">A.01</span> · {codeforces.platform}
              </span>
              <time dateTime={codeforces.date} className="tabular">
                {formatDate(codeforces.date)}
              </time>
            </header>

            <div className="mt-10 flex flex-wrap items-end gap-x-8 gap-y-4 sm:mt-14">
              <p className="wide text-[clamp(4.5rem,11vw,9.5rem)] font-medium leading-[0.8] tracking-[-0.05em] text-fg">
                <Counter value={codeforces.maxRating} from={800} duration={2} />
              </p>
              <div className="pb-1">
                <p className="label text-fg-subtle">Max rating</p>
                <p className="semiwide mt-1.5 text-[1.35rem] leading-none" style={{ color: tier.color }}>
                  {tier.name}
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-fg-muted">
              Peak rating, reached at <span className="text-fg">{codeforces.contest}</span>.
            </p>

            <div className="mt-auto pt-12">
              <RatingLadder rating={codeforces.maxRating} />
            </div>
          </Reveal>

          {/* CodeChef */}
          <Reveal as="article" delay={0.06} className="col-span-full flex flex-col rounded-lg border border-line bg-graphite-1/60 p-6 sm:p-8 md:col-span-4 lg:col-span-5">
            <header className="label flex flex-wrap items-baseline justify-between gap-3 text-fg-subtle">
              <span>
                <span className="text-ice">A.02</span> · {codechef.platform}
              </span>
              <time dateTime={codechef.date} className="tabular">
                {formatDate(codechef.date)}
              </time>
            </header>
            <div className="mt-10 flex items-end gap-6">
              <p className="wide text-[clamp(3.5rem,7vw,6rem)] font-medium leading-[0.8] tracking-[-0.05em] text-fg">
                <span className="text-fg-subtle">#</span>
                <span className="tabular">{codechef.globalRank}</span>
              </p>
              <p className="label pb-1 text-fg-subtle">Global rank</p>
            </div>
            <p className="mt-6 text-[1rem] leading-relaxed text-fg-muted">
              Best global finish, in <span className="text-fg">{codechef.contest}</span>.
            </p>
          </Reveal>

          {/* TakeUForward */}
          <Reveal as="article" delay={0.12} className="col-span-full flex flex-col rounded-lg border border-line bg-graphite-1/60 p-6 sm:p-8 md:col-span-4 lg:col-span-5">
            <header className="label flex flex-wrap items-baseline justify-between gap-3 text-fg-subtle">
              <span>
                <span className="text-ice">A.03</span> · {takeuforward.platform}
              </span>
              <span className="tabular">
                {month(takeuforward.start)} — {month(takeuforward.end)}
              </span>
            </header>
            <div className="mt-10 flex items-end gap-6">
              <p className="wide text-[clamp(3.5rem,7vw,6rem)] font-medium leading-[0.8] tracking-[-0.05em] text-fg">
                <Counter value={takeuforward.solved} duration={2} />
                <span className="text-lime">+</span>
              </p>
              <p className="label pb-1 text-fg-subtle">
                DSA problems
                <br />
                solved
              </p>
            </div>
            <div className="mt-auto pt-10">
              <MonthSpan start={takeuforward.start} end={takeuforward.end} />
            </div>
          </Reveal>
        </div>

        {/* Profiles */}
        <Reveal y={12} className="mt-[var(--gutter)] flex flex-col gap-4 rounded-lg border border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="label text-fg-subtle">Profiles · @abhicodesnow</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {profiles.map((p) => (
              <li key={p.label}>
                <ArrowLink href={p.href}>{p.label}</ArrowLink>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
