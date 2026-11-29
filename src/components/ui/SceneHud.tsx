"use client";

import { useRef } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export type HudItem = { id: string; num: string; name: string };

type Props = { items: HudItem[]; total?: number };

/**
 * Frame counter in the corner: "[03/07] ABOUT", following the scene in
 * view. It is the scene slate for the whole page, so sections carry no
 * label above their headings. Hidden over the hero, which has its own
 * counter, and over the closing scene. Decorative; every section has its
 * own heading.
 */
export function SceneHud({ items, total = 7 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const num = el?.querySelector<HTMLElement>(".hud-num");
      const name = el?.querySelector<HTMLElement>(".hud-name");
      if (!el || !num || !name) return;

      const mm = gsap.matchMedia();
      mm.add("all", () => {
        // Phones: the counter flashes in on each cut and leaves, so it never
        // sits on top of a button. Larger screens: it stays.
        const brief = window.matchMedia("(max-width: 63.99rem)");
        let hideTimer: number | undefined;
        const show = (item: HudItem | null) => {
          window.clearTimeout(hideTimer);
          if (!item) {
            el.classList.remove("is-on");
            return;
          }
          if (num.textContent !== item.num || name.textContent !== item.name) {
            num.textContent = item.num;
            name.textContent = item.name;
            gsap.fromTo(el, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" });
          }
          el.classList.add("is-on");
          if (brief.matches) {
            hideTimer = window.setTimeout(() => el.classList.remove("is-on"), 1800);
          }
        };

        // The scene in view is the one under a line at 55% of the screen,
        // read from each section's real position on every scroll. This
        // stays right while other sections are pinned (their spacers move
        // everything below them after the triggers are measured).
        const scenes: { el: HTMLElement; item: HudItem | null }[] = [];
        const add = (id: string, item: HudItem | null) => {
          const target = document.getElementById(id);
          if (target) scenes.push({ el: target, item });
        };
        add("top", null);
        for (const item of items) add(item.id, item);
        // Work carries its own slate and counter in every scene.
        add("work", null);
        add("contact", null);

        let last: HudItem | null | undefined;
        const update = () => {
          const line = window.innerHeight * 0.55;
          let found: HudItem | null = null;
          for (const scene of scenes) {
            const box = scene.el.getBoundingClientRect();
            if (box.top <= line && box.bottom > line) {
              found = scene.item;
              break;
            }
          }
          if (found !== last) {
            last = found;
            show(found);
          }
        };
        const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
        update();

        return () => {
          st.kill();
          window.clearTimeout(hideTimer);
          show(null);
        };
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [items] },
  );

  return (
    <div ref={ref} className="hud font-mono uppercase" aria-hidden="true">
      <span className="hud-count">
        [<span className="hud-num">02</span>/{String(total).padStart(2, "0")}]
      </span>
      <span className="hud-name" />
    </div>
  );
}
