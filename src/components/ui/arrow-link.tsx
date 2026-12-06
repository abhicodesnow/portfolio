import { ArrowUpRight } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Inline text link with an animated underline and arrow. */
export function ArrowLink({ children, className, ...rest }: ComponentProps<"a">) {
  const external = typeof rest.href === "string" && /^https?:/.test(rest.href);
  return (
    <a
      {...rest}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      className={cn("group/al inline-flex items-center gap-1.5 text-fg transition-colors duration-300 hover:text-ice", className)}
    >
      <span className="relative">
        {children}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-expo group-hover/al:origin-left group-hover/al:scale-x-100"
        />
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-[1em] shrink-0 transition-transform duration-500 ease-out-expo group-hover/al:-translate-y-0.5 group-hover/al:translate-x-0.5"
        strokeWidth={1.75}
      />
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}
