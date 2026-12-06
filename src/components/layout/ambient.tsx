"use client";

import { useEffect } from "react";

/**
 * Section ambience. Watches the same thin band across the middle of the
 * viewport as the nav and writes the zone in view to `html[data-ambient]`.
 * globals.css ("Section ambience") maps each zone to a page tone and two soft
 * lights, rendered by the fixed layer below, and crossfades between them.
 *
 * Zones are the page sections and, inside Work, each project chapter
 * (`work-presentai` → "presentai").
 */
export function Ambient() {
  useEffect(() => {
    const root = document.documentElement;
    // Document order: a chapter comes after Work itself, so the deepest zone wins.
    const zones = Array.from(document.querySelectorAll<HTMLElement>("main > section[id], #work article[id]"));
    const inBand = new Set<Element>();

    const apply = () => {
      // Between zones (in the footer, say), keep the last one that began above the middle.
      const pick = zones.findLast((z) => inBand.has(z)) ?? zones.findLast((z) => z.getBoundingClientRect().top <= window.innerHeight / 2);
      if (pick) root.dataset.ambient = pick.id.replace(/^work-/, "");
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target);
          else inBand.delete(e.target);
        }
        apply();
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    zones.forEach((z) => io.observe(z));

    return () => {
      io.disconnect();
      delete root.dataset.ambient;
    };
  }, []);

  return <div aria-hidden="true" className="ambient" />;
}
