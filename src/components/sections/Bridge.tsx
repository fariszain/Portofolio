"use client";

import { useRef } from "react";

import { Marquee } from "@/components/ui/Marquee";
import { splitAccent } from "@/lib/accent";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MEDIA } from "@/lib/motion";

type Props = {
  /** Small slate in the corner, e.g. "Scene 02". */
  slate: string;
  /** One large sentence. Words marked with asterisks use the accent face. */
  line: string;
  roles: readonly string[];
};

/**
 * Scene 02: the bridge from the hero to About.
 *
 * The hero ends on a full red screen; this scene continues it. While it
 * holds still, the sentence fills in word by word (scrubbed), then a cream
 * circle opens from the accent word and covers the screen: an iris into the
 * cream About scene that follows. Transform and opacity only.
 *
 * Without motion it is a plain red screen with the sentence fully shown.
 */
export function Bridge({ slate, line, roles }: Props) {
  const root = useRef<HTMLElement>(null);
  const words = splitAccent(line);

  useGSAP(
    () => {
      const track = root.current;
      if (!track) return;
      const pin = track.querySelector<HTMLElement>(".bridge-pin");
      const iris = track.querySelector<HTMLElement>(".bridge-iris");
      const units = Array.from(track.querySelectorAll<HTMLElement>(".bridge-word"));
      if (!pin || !iris || units.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        // The iris opens from the accent word (or the sentence's centre) and
        // must reach the farthest corner of the screen.
        const placeIris = () => {
          const anchor = units.find((unit) => unit.classList.contains("accent")) ?? units[0];
          // Layout boxes, not transformed ones: measured against the pin.
          const a = anchor.getBoundingClientRect();
          const p = pin.getBoundingClientRect();
          const x = a.left - p.left + a.width / 2;
          const y = a.top - p.top + a.height / 2;
          const w = pin.clientWidth;
          const h = pin.clientHeight;
          const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
          gsap.set(iris, { left: x, top: y, width: radius * 2, height: radius * 2 });
        };
        placeIris();
        ScrollTrigger.addEventListener("refresh", placeIris);
        // Every word starts dim, not only the first one the timeline reaches.
        gsap.set(units, { opacity: 0.18 });

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: track,
              // The bridge sits under the hero (see CSS); its own motion
              // starts only when the hero is done.
              start: () => {
                const hero = document.querySelector<HTMLElement>(".hero-track");
                const offset = hero ? Math.max(0, hero.offsetHeight - window.innerHeight) : 0;
                return `top+=${offset} top`;
              },
              // Done one screen before the pin ends: About slides over that
              // last screen (see .about in scenes.css).
              end: () => `bottom-=${window.innerHeight} bottom`,
              scrub: true,
            },
          })
          .fromTo(units, { opacity: 0.18 }, { opacity: 1, duration: 0.12, stagger: 0.04 }, 0)
          .fromTo(
            iris,
            { xPercent: -50, yPercent: -50, scale: 0 },
            { xPercent: -50, yPercent: -50, scale: 1, duration: 0.5, ease: "power2.in" },
            ">0.12",
          );

        return () => ScrollTrigger.removeEventListener("refresh", placeIris);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="bridge" className="bridge" aria-label={slate}>
      <div className="bridge-pin">
        <p className="bridge-slate font-mono uppercase">{slate}</p>
        <p className="bridge-line">
          {words.map((word, index) => (
            <span key={index}>
              <span className={word.accent ? "bridge-word accent" : "bridge-word"}>
                {word.text}
              </span>
              {index < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>
        <Marquee items={roles} className="bridge-marquee" />
        <div className="bridge-iris" aria-hidden="true" />
      </div>
    </section>
  );
}
