import { ArrowUpRight, ArrowDown, Mail } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "ghost" | "accent";

const variants: Record<Variant, string> = {
  solid: "bg-fg text-carbon hover:bg-white",
  ghost: "border border-line-strong text-fg hover:border-fg/40 hover:bg-white/[0.04]",
  accent: "bg-ice text-carbon hover:bg-white",
};

const icons = {
  external: ArrowUpRight,
  down: ArrowDown,
  mail: Mail,
} as const;

type Props = Omit<ComponentProps<"a">, "children"> & {
  children: string;
  variant?: Variant;
  icon?: keyof typeof icons;
  size?: "md" | "lg";
  trailing?: ReactNode;
};

/**
 * Pill call-to-action with a vertical text roll on hover. Pure CSS — works as a
 * Server Component. External links open in a new tab with a visible cue.
 */
export function PillLink({ children, variant = "solid", icon = "external", size = "md", className, trailing, ...rest }: Props) {
  const Icon = icons[icon];
  const external = typeof rest.href === "string" && /^https?:/.test(rest.href);
  return (
    <a
      {...rest}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      className={cn(
        "group/pill relative inline-flex items-center gap-3 rounded-full font-medium tracking-tight transition-[background-color,border-color,color] duration-300 ease-out-quart",
        size === "lg" ? "h-14 pl-7 pr-2 text-base" : "h-12 pl-6 pr-1.5 text-[0.9375rem]",
        variants[variant],
        className,
      )}
    >
      <span className="relative block h-[1.25em] overflow-hidden">
        <span className="block transition-transform duration-500 ease-out-expo group-hover/pill:-translate-y-full">{children}</span>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/pill:translate-y-0">
          {children}
        </span>
      </span>
      {trailing}
      <span
        className={cn(
          "grid place-items-center rounded-full transition-transform duration-500 ease-out-expo group-hover/pill:rotate-45",
          size === "lg" ? "size-11" : "size-9",
          variant === "ghost" ? "bg-white/[0.06]" : "bg-carbon/10",
          icon !== "external" && "group-hover/pill:rotate-0 group-hover/pill:translate-y-0.5",
        )}
      >
        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}
