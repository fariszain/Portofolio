import { ImageResponse } from "next/og";

import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export const alt = "Faris Zain As-Shadiq, full-stack web developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Red and black title card for link previews. Built-in font, no network. */
export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = await getDictionary(hasLocale(lang) ? lang : "en");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0a0a0a",
          color: "#f5f1ea",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 760,
            top: 0,
            width: 300,
            height: 630,
            background: "#e11d2e",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 72,
            width: "100%",
          }}
        >
          <div style={{ fontSize: 24, letterSpacing: 4, color: "#c9c4bc" }}>[01 / 07]</div>
          <div style={{ fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -4 }}>
            FARIS ZAIN
          </div>
          <div style={{ fontSize: 40, marginTop: 28, color: "#f5f1ea" }}>{dict.hero.tagline}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
