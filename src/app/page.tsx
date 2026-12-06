import { SiteFooter } from "@/components/layout/site-footer";
import { About } from "@/components/sections/about/about";
import { Achievements } from "@/components/sections/achievements/achievements";
import { Contact } from "@/components/sections/contact/contact";
import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey/journey";
import { Stack } from "@/components/sections/stack/stack";
import { Work } from "@/components/sections/work/work";

export const ensureStatic = "navigation";

export default function Page() {
  return (
    <>
      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Work />
        <Stack />
        <Achievements />
        <Journey />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
