import { ArrowUp } from "lucide-react";
import { navItems } from "@/content/nav";
import { ArrowLink } from "@/components/ui/arrow-link";
import { LocalTime } from "@/components/ui/local-time";
import { Monogram } from "@/components/ui/marks";
import { profile, socials } from "@/content/profile";

const YEAR = "2026";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-line-strong">
      <div className="shell pb-8 pt-14 md:pt-20">
        <div className="site-grid gap-y-12">
          <div className="col-span-full flex flex-col justify-between gap-8 lg:col-span-5">
            <a href="#top" className="w-fit text-[2.25rem] text-fg" aria-label={`${profile.name} — back to top`}>
              <Monogram />
            </a>
            <p className="max-w-[34ch] text-[0.95rem] leading-relaxed text-fg-muted">{profile.summary}</p>
          </div>

          <nav aria-label="Footer" className="col-span-6 md:col-span-4 lg:col-span-2 lg:col-start-7">
            <p className="label text-fg-subtle">Index</p>
            <ul className="mt-4 space-y-2.5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="group inline-flex items-baseline gap-2.5 text-[0.95rem] text-fg-muted transition-colors hover:text-fg">
                    <span className="label text-[10px] text-fg-subtle transition-colors group-hover:text-ice">{item.n}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-6 md:col-span-4 lg:col-span-2">
            <p className="label text-fg-subtle">Elsewhere</p>
            <ul className="mt-4 space-y-2.5">
              {socials.map((s) => (
                <li key={s.label}>
                  <ArrowLink href={s.href} className="text-[0.95rem] text-fg-muted">
                    {s.label}
                  </ArrowLink>
                </li>
              ))}
              <li>
                <ArrowLink href={`mailto:${profile.email}`} className="text-[0.95rem] text-fg-muted">
                  Email
                </ArrowLink>
              </li>
            </ul>
          </div>

          <div className="col-span-full md:col-span-4 lg:col-span-2">
            <p className="label text-fg-subtle">Colophon</p>
            <p className="mt-4 text-[0.875rem] leading-relaxed text-fg-muted">
              Set in Archivo and Geist. Built with Next.js, React Three Fiber and Motion. No trackers, no cookies.
            </p>
          </div>
        </div>

        <div className="label mt-16 flex flex-col gap-4 border-t border-line pt-6 text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {YEAR} {profile.name}
          </p>
          <p className="hidden items-center gap-2 md:flex">
            {profile.location.city}, {profile.location.country} <span className="text-fg-subtle/60">/</span> <LocalTime />
          </p>
          <a href="#top" className="group inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-fg">
            Back to top
            <span className="grid size-8 place-items-center rounded-full border border-line-strong transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5">
              <ArrowUp className="size-3.5" aria-hidden="true" strokeWidth={1.75} />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
