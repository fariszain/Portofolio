"use client";

import { animate } from "motion";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { MEDIA } from "@/lib/motion";
import { SPRING } from "@/lib/spring";

type Props = {
  children: ReactNode;
  className?: string;
  /** Maximum pull toward the pointer, in pixels. */
  strength?: number;
};

/**
 * Wraps a button or link so it leans toward the pointer on a spring and
 * springs back when the pointer leaves. Mouse only, never with reduced
 * motion.
 */
export function Magnetic({ children, className, strength = 8 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query = window.matchMedia(MEDIA.pointerMotion);
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !query.matches) return;
      const rect = el.getBoundingClientRect();
      const nx = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2));
      const ny = clamp((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2));
      animate(el, { x: nx * strength, y: ny * strength }, SPRING.magnet);
    };
    const onLeave = () => {
      animate(el, { x: 0, y: 0 }, SPRING.magnet);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      animate(el, { x: 0, y: 0 }, { duration: 0 });
    };
  }, [strength]);

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
