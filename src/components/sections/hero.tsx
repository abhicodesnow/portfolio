"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { SplitText } from "@/components/motion/split-text";
import { LATTICE_GRIDS, LAYER_NAMES } from "@/components/art/lattice/geometry";
import { Crosshair, StatusDot } from "@/components/ui/marks";
import { PillLink } from "@/components/ui/pill-link";
import { primarySocials, profile } from "@/content/profile";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks";
import { introRemaining } from "@/lib/motion";
import { clamp, cn } from "@/lib/utils";

const LatticeCanvas = dynamic(() => import("@/components/art/lattice/lattice-canvas"), { ssr: false });

/** Axis labels under the unfolded diagram (wide layout = high detail). */
const AXIS_LABELS = [0, 3, 6].map((i) => ({
  index: i,
  name: LAYER_NAMES[i],
  grid: `${LATTICE_GRIDS.high[i]} × ${LATTICE_GRIDS.high[i]}`,
}));

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const waveRef = useRef(false);
  const annotationRef = useRef<HTMLDivElement>(null);

  const reduce = usePrefersReducedMotion();
  // Side-by-side composition from 80rem; stacked (sculpture above the name) below.
  const wide = useMediaQuery("(min-width: 80rem)", true);
  const high = useMediaQuery("(min-width: 48rem)", true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [startDelay, setStartDelay] = useState(0);

  useEffect(() => {
    setStartDelay(introRemaining() + 0.1);
    try {
      const c = document.createElement("canvas");
      const ok = Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
      setWebgl(ok && !saveData);
    } catch {
      setWebgl(false);
    }
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: wide ? ["start start", "end end"] : ["start start", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progressRef.current = v;
  });

  // The copy recedes while the lattice unfolds; the name settles lower.
  const copyOpacity = useTransform(scrollYProgress, [0, 0.28], [1, 0]);
  const copyVisibility = useTransform(copyOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const copyY = useTransform(scrollYProgress, [0, 0.4], [0, -48]);
  const nameY = useTransform(scrollYProgress, [0, 0.8], [0, wide ? 52 : -24]);
  const stripOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);
  const stripVisibility = useTransform(stripOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  // The figure frame follows the sculpture into its unfolded position.
  const unfold = useTransform(scrollYProgress, (v) => easeInOutCubic(clamp(v * 1.25, 0, 1)));
  const frameTop = useTransform(unfold, [0, 1], ["14%", "13.5%"]);
  const frameBottom = useTransform(unfold, [0, 1], ["14%", "38%"]);
  const frameLeft = useTransform(unfold, [0, 1], ["46%", "10%"]);
  const frameRight = useTransform(unfold, [0, 1], ["4%", "10%"]);
  const captionA = useTransform(unfold, [0.1, 0.35], [1, 0]);
  const captionB = useTransform(unfold, [0.45, 0.8], [0, 1]);

  const live = webgl === true && !reduce;
  const poster = webgl === false || (webgl !== null && reduce);

  const onPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    pointerRef.current = {
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: -((e.clientY - r.top) / r.height) * 2 + 1,
      active: true,
    };
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative xl:h-[175svh] motion-reduce:xl:h-svh"
      onPointerMove={onPointerMove}
      onPointerLeave={() => (pointerRef.current = { ...pointerRef.current, active: false })}
      onClick={(e) => {
        if ((e.target as Element).closest("a, button")) return;
        waveRef.current = true;
      }}
    >
      <div className="relative min-h-svh overflow-hidden xl:sticky xl:top-0 xl:h-svh xl:min-h-[640px]">
        {/* Atmosphere: a cold light source behind the sculpture */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(70%_42%_at_50%_30%,rgba(62,139,255,0.15),transparent_70%)] xl:bg-[radial-gradient(42%_52%_at_68%_44%,rgba(62,139,255,0.16),transparent_72%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(34%_22%_at_50%_32%,rgba(138,216,255,0.09),transparent_70%)] xl:bg-[radial-gradient(20%_26%_at_68%_45%,rgba(138,216,255,0.1),transparent_70%)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-carbon to-transparent" />
        </div>

        {/* WebGL stage */}
        <div
          ref={stageRef}
          className="absolute inset-x-0 top-0 h-[64svh] cursor-crosshair [mask-image:linear-gradient(to_bottom,#000_76%,transparent)] md:h-[66svh] xl:h-full xl:[mask-image:linear-gradient(to_bottom,#000_80%,transparent)]"
        >
          {live ? (
            <LatticeCanvas
              key={high ? "high" : "low"}
              className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
              layout={wide ? "wide" : "stacked"}
              detail={high ? "high" : "low"}
              progress={progressRef}
              pointer={pointerRef}
              wave={waveRef}
              annotation={annotationRef}
              startDelay={startDelay}
              onReady={() => setReady(true)}
            />
          ) : null}

          {/* Still render: without WebGL, with Save-Data, or under reduced motion */}
          {poster ? (
            <Image
              src="/lattice-poster.webp"
              alt=""
              aria-hidden="true"
              width={977}
              height={960}
              sizes="(min-width: 80rem) 60vw, 100vw"
              loading="eager"
              className="pointer-events-none absolute left-1/2 top-[52%] h-[80%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 select-none xl:left-[70%] xl:top-[49%] xl:h-[68%]"
            />
          ) : null}

          {/* Layer axis under the unfolded diagram, positioned every frame by the scene */}
          {live ? (
            <div ref={annotationRef} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden opacity-0 xl:block">
              <span className="absolute left-[var(--c0)] top-[var(--ay)] block h-px w-[calc(var(--c6)_-_var(--c0))] bg-gradient-to-r from-ice/70 via-line-strong to-ice/70" />
              {LATTICE_GRIDS.high.map((_, i) => (
                <span
                  key={i}
                  className="absolute top-[calc(var(--ay)_-_3px)] block h-[7px] w-px bg-fg-subtle"
                  style={{ left: `var(--c${i})` }}
                />
              ))}
              {AXIS_LABELS.map((l) => (
                <span
                  key={l.index}
                  className="label absolute top-[calc(var(--ay)_+_0.75rem)] block -translate-x-1/2 whitespace-nowrap text-center text-fg"
                  style={{ left: `var(--c${l.index})` }}
                >
                  <span className="text-ice">L{l.index}</span> {l.name}
                  <span className="block text-fg-subtle">{l.grid}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Figure frame + caption (wide layout) */}
        <motion.div
          aria-hidden="true"
          style={{ top: frameTop, bottom: frameBottom, left: frameLeft, right: frameRight }}
          className="pointer-events-none absolute hidden motion-reduce:!inset-y-[14%] motion-reduce:!left-[46%] motion-reduce:!right-[4%] xl:block"
        >
          <Crosshair className="absolute -left-1.5 -top-1.5 text-fg-subtle/60" />
          <Crosshair className="absolute -right-1.5 -top-1.5 text-fg-subtle/60" />
          <Crosshair className="absolute -bottom-1.5 -left-1.5 text-fg-subtle/60" />
          <Crosshair className="absolute -bottom-1.5 -right-1.5 text-fg-subtle/60" />
          <div className="label absolute -top-7 right-0 text-right text-fg-subtle">
            <motion.span style={{ opacity: captionA }} className="block motion-reduce:!opacity-100">
              Fig. 01 — Latent lattice · {live ? "click to run inference" : "7 plates · 348 nodes"}
            </motion.span>
            <motion.span style={{ opacity: captionB }} className="absolute right-0 top-0 block whitespace-nowrap motion-reduce:hidden">
              Fig. 01b — Unfolded · input → latent → output
            </motion.span>
          </div>
        </motion.div>

        {/* Copy. The layer itself lets pointer events through to the stage. */}
        <div className="shell pointer-events-none relative z-10 flex min-h-svh flex-col pb-6 pt-[calc(var(--nav-h)+1.75rem)] xl:h-full xl:min-h-0 xl:pb-7">
          <motion.div
            style={{ opacity: copyOpacity, y: copyY, visibility: copyVisibility }}
            className="pointer-events-auto order-2 mt-8 max-xl:!visible max-xl:!transform-none max-xl:!opacity-100 motion-reduce:!visible motion-reduce:!transform-none motion-reduce:!opacity-100 md:max-w-[40rem] xl:order-1 xl:mt-0 xl:max-w-[34rem]"
          >
            <Reveal trigger="mount" delay={0.5} y={14} className="label mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-muted">
              <span className="text-ice">(00)</span>
              {profile.focus.map((f, i) => (
                <span key={f} className="flex items-center gap-3">
                  {f}
                  {i < profile.focus.length - 1 ? (
                    <span aria-hidden="true" className="text-fg-subtle">
                      /
                    </span>
                  ) : null}
                </span>
              ))}
            </Reveal>

            <SplitText
              as="h2"
              trigger="mount"
              delay={0.38}
              lines={[...profile.headline]}
              className="semiwide text-display-3 font-normal tracking-[-0.025em]"
              lineClassName={["text-fg", "text-fg-muted"]}
            />

            <Reveal trigger="mount" delay={0.62} y={18} as="p" className="mt-6 max-w-[38ch] text-[1.0625rem] leading-relaxed text-fg-muted">
              {profile.summary}
            </Reveal>

            <Reveal trigger="mount" delay={0.74} y={18} className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <PillLink href="#work" icon="down" variant="solid">
                  Explore my work
                </PillLink>
              </Magnetic>
              <PillLink href="#contact" icon="mail" variant="ghost">
                Get in touch
              </PillLink>
            </Reveal>
          </motion.div>

          {/* Reserves the sculpture's area in the stacked composition */}
          <div aria-hidden="true" className="order-1 h-[38svh] shrink-0 md:h-[42svh] xl:hidden" />

          <motion.div style={{ y: nameY }} className="order-1 motion-reduce:!transform-none xl:order-2 xl:mt-auto">
            <SplitText
              as="h1"
              id="hero-title"
              by="char"
              trigger="mount"
              delay={0.05}
              stagger={0.028}
              duration={1.25}
              lines={["Abhinav", "Kumar", "Jha"]}
              lineClassName={["", "md:inline-block md:mr-[0.26em]", "md:inline-block"]}
              className="wide select-none text-[14.6vw] font-semibold uppercase leading-[0.84] tracking-[-0.025em] text-fg md:text-mega"
            />
          </motion.div>

          <motion.div
            style={{ opacity: stripOpacity, visibility: stripVisibility }}
            className="pointer-events-auto order-3 mt-10 grid grid-cols-2 items-end gap-y-5 border-t border-line pt-5 max-xl:!visible max-xl:!opacity-100 motion-reduce:!visible motion-reduce:!opacity-100 xl:mt-7 xl:grid-cols-12 xl:gap-x-[var(--gutter)]"
          >
            <Reveal trigger="mount" delay={0.9} y={10} className="label col-span-2 flex items-center gap-3 text-fg-muted sm:col-span-1 xl:col-span-4">
              <StatusDot />
              <span className="text-fg">{profile.status.label}</span>
              <span>{profile.status.text}</span>
            </Reveal>

            <Reveal trigger="mount" delay={1} y={10} className="hidden justify-center xl:col-span-4 xl:flex">
              <a href="#about" className="label group flex items-center gap-3 text-fg-muted transition-colors hover:text-fg">
                <span>Scroll to explore</span>
                <span aria-hidden="true" className="relative block h-px w-12 overflow-hidden bg-line-strong">
                  <span className="absolute inset-y-0 left-0 w-full bg-ice motion-safe:animate-[scroll-cue-x_2.4s_var(--ease-in-out-quint)_infinite]" />
                </span>
              </a>
            </Reveal>

            <Reveal trigger="mount" delay={1.05} y={10} className="col-span-2 sm:col-span-1 xl:col-span-4">
              <ul className="label flex flex-wrap justify-start gap-x-6 gap-y-2 sm:justify-end">
                {primarySocials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex min-h-6 items-center gap-1 text-fg-muted transition-colors hover:text-fg"
                    >
                      {s.label}
                      <ArrowUpRight aria-hidden="true" className="size-3 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${profile.email}`} className="inline-flex min-h-6 items-center text-fg-muted transition-colors hover:text-fg">
                    Email
                  </a>
                </li>
              </ul>
            </Reveal>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
