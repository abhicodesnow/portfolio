import { About } from "@/components/sections/about/about";
import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work/work";

export const ensureStatic = "navigation";

export default function Page() {
  return (
    <main id="main" className="relative z-10">
      <Hero />
      <About />
      <Work />
      <section id="stack" className="shell h-[60svh] border-t border-line pt-40">
        <p className="label">Stack placeholder</p>
      </section>
    </main>
  );
}
