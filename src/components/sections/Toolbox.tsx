"use client";

import { Fragment, useRef } from "react";

import type { Dictionary } from "@/i18n/get-dictionary";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MEDIA } from "@/lib/motion";

type Props = {
  copy: Dictionary["toolbox"];
};

/**
 * The stack, grouped as in the CV, as four rows of very large type that
 * run sideways in alternating directions. Scrolling speeds them up (and
 * scrolling up turns them around); the row under the pointer slows to a
 * stop and lights up while the others dim. Only technologies the CVs
 * prove. Reduced motion: the rows stand still and wrap.
 */
export function Toolbox({ copy }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const rows = Array.from(section.querySelectorAll<HTMLElement>(".tool-row"));
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const loops = rows.map((row, i) => {
          const track = row.querySelector<HTMLElement>(".tool-track");
          const dir = i % 2 === 0 ? -1 : 1;
          const tween = gsap.fromTo(
            track,
            { xPercent: dir < 0 ? 0 : -50 },
            { xPercent: dir < 0 ? -50 : 0, duration: 38 + i * 6, ease: "none", repeat: -1 },
          );
          const speed = { base: 1, hover: 1 };
          const onEnter = () => gsap.to(speed, { hover: 0, duration: 0.6, ease: "power2.out" });
          const onLeave = () => gsap.to(speed, { hover: 1, duration: 0.8, ease: "power2.inOut" });
          row.addEventListener("pointerenter", onEnter);
          row.addEventListener("pointerleave", onLeave);
          return { tween, speed, row, onEnter, onLeave };
        });

        // Scroll speed feeds the rows: faster while scrolling, reversed
        // when scrolling up, easing back to a slow drift.
        let boost = 0;
        const st = ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 260);
          },
        });
        const tick = () => {
          boost *= 0.92;
          for (const loop of loops) {
            const scale = (1 + Math.abs(boost)) * Math.sign(boost || 1);
            loop.tween.timeScale(scale * loop.speed.hover || 0.0001);
          }
        };
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          for (const loop of loops) {
            loop.row.removeEventListener("pointerenter", loop.onEnter);
            loop.row.removeEventListener("pointerleave", loop.onLeave);
          }
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="toolbox" className="toolbox">
      <h2 className="toolbox-title font-display uppercase">{copy.title}</h2>
      <dl className="tools">
        {copy.groups.map((group, i) => (
          <div key={group.name} className={`tool-row${i % 2 === 1 ? " is-outline" : ""}`}>
            <dt className="tool-group font-mono uppercase">
              <span>{String(i + 1).padStart(2, "0")}</span> {group.name}
            </dt>
            <dd className="tool-viewport">
              <span className="sr-only">{group.items.join(", ")}</span>
              <span className="tool-track" aria-hidden="true">
                {[0, 1].map((copyIndex) => (
                  <span key={copyIndex} className="tool-run">
                    {[...group.items, ...group.items].map((item, index) => {
                      // The second half only exists to make the loop long enough.
                      const dup = index >= group.items.length ? " is-dup" : "";
                      return (
                        <Fragment key={`${copyIndex}-${index}`}>
                          <span className={`tool-item font-display uppercase${dup}`}>{item}</span>
                          <span className={`tool-mark${dup}`} />
                        </Fragment>
                      );
                    })}
                  </span>
                ))}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
