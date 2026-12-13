import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { Backdrop } from "@/components/art/backdrop/backdrop";
import { CursorFollower } from "@/components/layout/cursor-follower";
import { Grain, IntroCurtain, PageGrid } from "@/components/layout/atmosphere";
import { MotionProvider } from "@/components/layout/motion-provider";
import { SiteNav } from "@/components/layout/site-nav";
import { InlineScript } from "@/components/ui/inline-script";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const title = `${profile.name} — Building intelligence, engineering possibilities`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s — ${profile.name}`,
  },
  description: profile.summary,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: "https://github.com/abhicodesnow" }],
  creator: profile.name,
  keywords: [
    "Abhinav Kumar Jha",
    "abhicodesnow",
    "IIIT Lucknow",
    "software engineer",
    "AI engineer",
    "full-stack developer",
    "distributed systems",
    "developer tools",
    "competitive programming",
  ],
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title,
    description: profile.summary,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: profile.summary,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#1b232a",
  colorScheme: "dark",
};

/* Skip the intro curtain on repeat visits within a session (runs pre-paint). */
const introScript = `try{var k="akj:intro",s=sessionStorage;if(s.getItem(k)){document.documentElement.classList.add("intro-seen")}else{s.setItem(k,"1")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body>
        <InlineScript html={introScript} />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important}`}</style>
        </noscript>
        <MotionProvider>
          <IntroCurtain />
          <Backdrop />
          <PageGrid />
          <SiteNav />
          {children}
          <CursorFollower />
          <Grain />
        </MotionProvider>
      </body>
    </html>
  );
}
