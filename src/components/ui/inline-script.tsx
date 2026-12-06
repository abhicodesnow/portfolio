"use client";

/**
 * Inline script that runs during HTML parsing (before first paint) on hard
 * navigations, and is inert on the client. Pattern from the Next.js guide
 * "How to prevent flash before hydration".
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
