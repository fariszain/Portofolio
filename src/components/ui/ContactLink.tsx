"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { buildEmail, buildPhoneDisplay, buildWhatsAppUrl } from "@/config/site";

type Props = {
  kind: "email" | "whatsapp";
  /** What to show. "value" prints the address or number itself. */
  label?: ReactNode | "value";
  /** Shown in the static HTML, before the browser assembles the link. */
  fallback: string;
  className?: string;
  /** Render as a large contact row with this label (see .channel). */
  rowLabel?: string;
};

/** Label, value and arrow of one large contact row. */
export function ChannelRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="channel-label font-mono uppercase">{label}</span>
      <span className="channel-value">{value}</span>
      <span className="channel-arrow" aria-hidden="true">
        ↗
      </span>
    </>
  );
}

const subscribe = () => () => {};

/**
 * Email or WhatsApp link, assembled in the browser from the pieces in
 * `config/site.ts`, so the address and number never appear as plain text
 * in the static HTML.
 */
export function ContactLink({ kind, label = "value", fallback, className, rowLabel }: Props) {
  const render = rowLabel
    ? (value: string) => <ChannelRow label={rowLabel} value={value} />
    : null;
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!ready) {
    return (
      <span className={className}>
        {render ? render(fallback) : label === "value" ? fallback : label}
      </span>
    );
  }

  const href = kind === "email" ? `mailto:${buildEmail()}` : buildWhatsAppUrl();
  const value = kind === "email" ? buildEmail() : buildPhoneDisplay();

  return (
    <a
      href={href}
      className={className}
      {...(kind === "whatsapp" ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {render ? render(value) : label === "value" ? value : label}
    </a>
  );
}
