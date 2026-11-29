import type { Metadata, Viewport } from "next";
import { Anton, IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import { notFound } from "next/navigation";

import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { InlineScript } from "@/components/ui/InlineScript";
import { site } from "@/config/site";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

import "../globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
});

/**
 * Runs before first paint. Marks the document so CSS can hold the hero in
 * the dark while the prologue is about to play. In production that is the
 * first visit of a session; in development it is every full page load, so
 * the prologue is easy to review. Never with reduced motion. Keep the key
 * and the rule in sync with `components/sections/Hero.tsx`.
 */
const introCondition =
  process.env.NODE_ENV === "development" ? "" : '!sessionStorage.getItem("fz-intro-seen")&&';
const introScript = `(function(){try{if(${introCondition}!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","play")}catch(e){}})()`;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dict = await getDictionary(lang);

  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    openGraph: {
      type: "website",
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${lang}`,
      siteName: site.name,
      locale: lang === "id" ? "id_ID" : "en_US",
    },
    twitter: { card: "summary_large_image" },
    alternates: {
      canonical: `/${lang}`,
      languages: {
        en: "/en",
        id: "/id",
        "x-default": "/en",
      },
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      className={`${anton.variable} ${interTight.variable} ${plexMono.variable} antialiased`}
      // The inline script adds `data-intro` before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={introScript} />
      </head>
      <body className="min-h-dvh">
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
      </body>
    </html>
  );
}
