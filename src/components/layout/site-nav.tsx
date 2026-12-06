"use client";

/**
 * Floating navigation.
 * Structure adapted from 21st.dev "Floating Navbar with Morphing Pill
 * Indicator" (https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator):
 * shared-layout indicator, IntersectionObserver band for the active section,
 * accessible small-screen menu. Rebuilt on Motion 15 in this site's language.
 */

import { AnimatePresence, motion, preloadFeatures, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Monogram, StatusDot } from "@/components/ui/marks";
import { LocalTime } from "@/components/ui/local-time";
import { navItems, type SectionId } from "@/content/nav";
import { profile, socials } from "@/content/profile";
import { ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";


export function SiteNav() {
  const [active, setActive] = useState<SectionId | null>(null);
  const [hovered, setHovered] = useState<SectionId | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = usePrefersReducedMotion();
  const pillId = useId();
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 80));

  // Layout animations load lazily in Motion 15 — fetch them up front so the
  // first indicator slide is not skipped.
  useEffect(() => {
    void preloadFeatures();
  }, []);

  // Highlight the section crossing a thin band in the middle of the viewport.
  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const hero = document.getElementById("top");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setActive(id === "top" ? null : (id as SectionId));
        }
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Full-screen menu: Escape closes, scroll locks, focus returns to toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const mql = window.matchMedia("(min-width: 64rem)");
    const onWide = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mql.addEventListener("change", onWide);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      mql.removeEventListener("change", onWide);
      document.documentElement.style.overflow = prev;
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);
  const highlighted = hovered ?? active;

  return (
    <>
      <a
        href="#main"
        className="label fixed left-4 top-4 z-[110] -translate-y-24 rounded-full bg-fg px-4 py-3 text-carbon transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-50"
        initial={reduce ? false : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: ease.outExpo, delay: 0.2 }}
      >
        {/* Scrim: keeps the monogram and pill legible over scrolling content */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 top-0 -z-10 h-[calc(var(--nav-h)+2.5rem)] bg-gradient-to-b from-carbon via-carbon/75 to-transparent transition-opacity duration-500",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
          {/* Monogram */}
          <a
            href="#top"
            className="pointer-events-auto relative z-10 flex items-center gap-3 rounded-full py-2 text-[1.05rem] text-fg"
            aria-label={`${profile.name} — back to top`}
            onClick={close}
          >
            <Monogram />
          </a>

          {/* Desktop pill */}
          <nav aria-label="Primary" className="pointer-events-auto absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <div
              className={cn(
                "relative flex items-center gap-0.5 overflow-hidden rounded-full border p-1 backdrop-blur-xl transition-[background-color,border-color] duration-500",
                scrolled ? "border-line-strong bg-graphite-1/80" : "border-line bg-graphite-1/40",
              )}
            >
              <ul className="flex items-center gap-0.5" onPointerLeave={() => setHovered(null)}>
                {navItems.map((item) => {
                  const isActive = active === item.id;
                  const isHighlighted = highlighted === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={isActive ? "location" : undefined}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(item.id)}
                        onFocus={() => setHovered(item.id)}
                        onBlur={() => setHovered(null)}
                        className={cn(
                          "relative isolate flex items-center gap-2 rounded-full px-4 py-2 text-[0.8125rem] font-medium transition-colors duration-300",
                          isHighlighted || isActive ? "text-fg" : "text-fg-muted hover:text-fg",
                        )}
                      >
                        {isHighlighted ? (
                          <motion.span
                            layoutId={`pill-${pillId}`}
                            aria-hidden="true"
                            className="absolute inset-0 -z-10 rounded-full bg-white/[0.08] ring-1 ring-white/[0.06] ring-inset"
                            transition={reduce ? { duration: 0 } : spring.snappy}
                          />
                        ) : null}
                        <span className="font-mono text-[0.625rem] text-fg-subtle">{item.n}</span>
                        {item.label}
                        {isActive ? <span aria-hidden="true" className="size-1 rounded-full bg-ice" /> : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
              {/* Page progress along the pill's lower edge */}
              <motion.span
                aria-hidden="true"
                className="absolute inset-x-5 bottom-0 h-px origin-left bg-gradient-to-r from-ice/0 via-ice to-ice/0"
                style={{ scaleX: progress }}
              />
            </div>
          </nav>

          {/* Right cluster */}
          <div className="pointer-events-auto flex items-center gap-5">
            <div
              className={cn(
                "label hidden items-center gap-3 text-fg-muted transition-opacity duration-500 xl:flex",
                scrolled && "opacity-0",
              )}
            >
              <StatusDot />
              <span>{profile.location.city}</span>
              <span className="text-fg-subtle">/</span>
              <LocalTime />
            </div>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((o) => !o)}
              className="label relative z-10 flex h-11 items-center gap-3 rounded-full border border-line-strong bg-graphite-1/70 pl-5 pr-4 text-fg backdrop-blur-xl lg:hidden"
            >
              <span>{open ? "Close" : "Menu"}</span>
              <span aria-hidden="true" className="relative block h-2.5 w-4">
                <span className={cn("absolute left-0 h-px w-4 bg-current transition-all duration-500 ease-out-expo", open ? "top-1 rotate-45" : "top-0")} />
                <span className={cn("absolute left-0 h-px w-4 bg-current transition-all duration-500 ease-out-expo", open ? "top-1 -rotate-45" : "top-2")} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Small-screen menu */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-void/95 backdrop-blur-2xl lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: ease.inOutQuint }}
          >
            <nav aria-label="Primary" className="shell flex flex-1 flex-col justify-center pt-[var(--nav-h)]">
              <ul className="flex flex-col">
                {navItems.map((item, i) => (
                  <li key={item.id} className="overflow-hidden border-b border-line">
                    <motion.a
                      href={`#${item.id}`}
                      onClick={close}
                      className="semiwide flex items-baseline justify-between py-4 text-[clamp(2rem,9vw,3.5rem)] font-medium uppercase leading-none tracking-[-0.02em]"
                      initial={reduce ? false : { y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.8, ease: ease.outExpo, delay: 0.25 + i * 0.05 }}
                    >
                      <span>{item.label}</span>
                      <span className="label text-ice">{item.n}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="shell flex flex-wrap items-center justify-between gap-4 pb-8 pt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <a href={`mailto:${profile.email}`} className="label text-fg-muted hover:text-fg">
                {profile.email}
              </a>
              <ul className="flex gap-4">
                {socials.slice(0, 3).map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer noopener" className="label inline-flex items-center gap-1 text-fg-muted hover:text-fg">
                      {s.label}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
