"use client";

import { animate } from "motion";
import { useEffect, useRef } from "react";

import { MEDIA } from "@/lib/motion";
import { SPRING } from "@/lib/spring";

const INTERACTIVE = "a, button, [data-cursor='grow']";

/**
 * A small red dot that follows the pointer on a spring and swells over
 * links and buttons. Decorative only: the native cursor stays, and the dot
 * does nothing on touch devices or with reduced motion.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    const query = window.matchMedia(MEDIA.pointerMotion);
    let visible = false;
    let grown = false;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !query.matches) return;
      if (!visible) {
        visible = true;
        animate(el, { x: event.clientX, y: event.clientY }, { duration: 0 });
        animate(el, { opacity: 1 }, { duration: 0.2 });
      }
      animate(el, { x: event.clientX, y: event.clientY }, SPRING.cursor);
    };

    const onOver = (event: PointerEvent) => {
      if (!query.matches) return;
      const target = event.target instanceof Element ? event.target : null;
      const grow = Boolean(target?.closest(INTERACTIVE));
      if (grow === grown) return;
      grown = grow;
      animate(el, { scale: grow ? 2.6 : 1, opacity: grow ? 0.55 : 1 }, SPRING.magnet);
    };

    const onLeave = () => {
      visible = false;
      animate(el, { opacity: 0 }, { duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      style={{ opacity: 0, translate: "-50% -50%" }}
      className="site-cursor pointer-events-none fixed left-0 top-0 z-[100] size-2.5 rounded-full bg-red"
    />
  );
}
