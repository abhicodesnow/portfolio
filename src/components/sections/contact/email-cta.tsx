"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { PillLink } from "@/components/ui/pill-link";
import { cn } from "@/lib/utils";

/** The address as the focal type, a mailto action, and copy-to-clipboard with a spoken confirmation. */
export function EmailCta({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard can be blocked (permissions, insecure context): the mailto link still works.
      setCopied(false);
    }
  };

  return (
    <div>
      <a
        href={`mailto:${email}`}
        className="group/mail semiwide relative inline-block max-w-full text-[clamp(1.35rem,3.3vw,3.5rem)] leading-[1.05] tracking-[-0.03em] text-fg [overflow-wrap:anywhere] transition-colors duration-300 hover:text-ice"
      >
        {email}
        <span
          aria-hidden="true"
          className="absolute -bottom-1 left-0 h-px w-full origin-left bg-line-strong transition-colors duration-300 group-hover/mail:bg-ice"
        />
      </a>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Magnetic>
          <PillLink href={`mailto:${email}`} variant="accent" icon="mail" size="lg">
            Write to me
          </PillLink>
        </Magnetic>
        <button
          type="button"
          onClick={copy}
          className={cn(
            "inline-flex h-14 items-center gap-2.5 rounded-full border px-6 text-[0.9375rem] font-medium transition-colors duration-300",
            copied ? "border-lime/50 text-lime" : "border-line-strong text-fg hover:border-fg/40 hover:bg-white/[0.04]",
          )}
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" strokeWidth={1.75} />}
          {copied ? "Copied" : "Copy address"}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? "Email address copied to the clipboard" : ""}
        </span>
      </div>
    </div>
  );
}
