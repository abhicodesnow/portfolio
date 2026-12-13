import { SiteFooter } from "@/components/layout/site-footer";
import { About } from "@/components/sections/about/about";
import { Achievements } from "@/components/sections/achievements/achievements";
import { Contact } from "@/components/sections/contact/contact";
import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey/journey";
import { Stack } from "@/components/sections/stack/stack";
import { Work } from "@/components/sections/work/work";
import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { education, profile, socials } from "@/content/profile";
import { siteUrl } from "@/lib/site";

export const ensureStatic = "navigation";

/** schema.org Person — facts from the resume only; no phone number. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: `${siteUrl}/`,
  email: `mailto:${profile.email}`,
  description: profile.summary,
  address: {
    "@type": "PostalAddress",
    addressLocality: profile.location.city,
    addressRegion: profile.location.region,
    addressCountry: "IN",
  },
  affiliation: { "@type": "CollegeOrUniversity", name: education[0].institution },
  knowsAbout: ["Artificial intelligence", "Machine learning", "Distributed systems", "Developer tools", "Full-stack engineering", "Algorithms"],
  sameAs: socials.map((s) => s.href),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }} />
      <main id="main" className="relative z-10">
        <Hero />
        <VelocityMarquee top={profile.focus} bottom={projects.map((p) => p.title)} />
        <About />
        <Work />
        <VelocityMarquee top={skills.filter((s) => s.tier === "core").slice(0, 8).map((s) => s.name)} bottom={skills.filter((s) => s.usedIn?.length).slice(8, 16).map((s) => s.name)} />
        <Stack />
        <Achievements />
        <Journey />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
