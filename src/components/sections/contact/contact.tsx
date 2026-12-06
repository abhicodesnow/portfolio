import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { ArrowLink } from "@/components/ui/arrow-link";
import { SectionHeader } from "@/components/ui/section-header";
import { primarySocials, profile } from "@/content/profile";
import { Blueprint } from "./blueprint";
import { EmailCta } from "./email-cta";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative pb-[calc(var(--section-y)*0.7)] pt-[calc(var(--section-y)*0.6)]">
      {/* Closing light source */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(55%_60%_at_70%_100%,rgba(62,139,255,0.12),transparent_70%)]"
      />
      <div className="shell">
        <SectionHeader index="06" label="Contact" meta={`${profile.location.city}, ${profile.location.country} · ${profile.location.timeZoneLabel}`} />

        <div className="site-grid mt-12 gap-y-16 md:mt-16">
          <div className="col-span-full flex flex-col lg:col-span-7">
            <SplitText
              as="h2"
              id="contact-title"
              lines={["Have something", "interesting", "in mind?"]}
              className="semiwide text-display-1 font-normal tracking-[-0.035em]"
              lineClassName={["text-fg", "text-fg-muted", "text-fg-muted"]}
            />
            <Reveal y={16} as="p" className="mt-8 max-w-[44ch] text-lead text-fg-muted">
              A system worth building, a problem worth untangling, or simply a good conversation about AI and developer tools — my inbox is open.
            </Reveal>

            <Reveal y={16} delay={0.08} className="mt-12 md:mt-16">
              <EmailCta email={profile.email} />
            </Reveal>

            <Reveal y={12} delay={0.12} className="mt-12 border-t border-line pt-6">
              <ul className="flex flex-wrap gap-x-10 gap-y-4">
                {primarySocials.map((s) => (
                  <li key={s.label} className="flex flex-col gap-1">
                    <span className="label text-fg-subtle">{s.label}</span>
                    <ArrowLink href={s.href} className="text-[1.0625rem]">
                      {s.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </ArrowLink>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal y={24} className="col-span-full md:col-span-8 md:col-start-3 lg:col-span-5 lg:col-start-8">
            <Blueprint />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
