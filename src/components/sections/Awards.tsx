"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { awardPhotos } from "@/config/media";
import type { Dictionary } from "@/i18n/get-dictionary";
import { gsap, useGSAP } from "@/lib/gsap";
import { MEDIA } from "@/lib/motion";

type Props = {
  copy: Dictionary["awards"];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Scene 05: four results, each led by its rank in large type. With a mouse,
 * the row under the pointer fills red from the left and the others dim.
 * Rows with a photo have a button that opens it under the row.
 */
export function Awards({ copy }: Props) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const list = section.querySelector<HTMLElement>(".awards-list");
      const rows = Array.from(section.querySelectorAll<HTMLElement>(".award"));
      if (!list) return;

      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        // Rows rise in one after another; the rank slides in from the left.
        rows.forEach((row) => {
          gsap.fromTo(
            row.querySelectorAll(".award-rank, .award-main, .award-side"),
            { y: 50, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1,
              ease: "expo.out",
              stagger: 0.08,
              scrollTrigger: { trigger: row, start: "top 85%", once: true },
            },
          );
        });
      });

      mm.add(MEDIA.pointerMotion, () => {
        let current = -1;
        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const row = (event.target as Element).closest<HTMLElement>(".award");
          const index = row ? rows.indexOf(row) : -1;
          if (index !== current) {
            current = index;
            list.classList.toggle("is-focused", index >= 0);
            rows.forEach((r, i) => r.classList.toggle("is-active", i === index));
          }
        };
        const onLeave = () => {
          current = -1;
          list.classList.remove("is-focused");
          rows.forEach((r) => r.classList.remove("is-active"));
        };
        list.addEventListener("pointermove", onMove);
        list.addEventListener("pointerleave", onLeave);
        return () => {
          list.removeEventListener("pointermove", onMove);
          list.removeEventListener("pointerleave", onLeave);
          onLeave();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="awards" className="awards">
      <h2 className="awards-title font-display uppercase">{copy.title}</h2>

      <ol className="awards-list">
        {copy.items.map((item, index) => {
          const photo = awardPhotos[index];
          const isOpen = open === index;
          return (
            <li key={item.title} className="award">
              <div className="award-row">
                <p className="award-rank font-display uppercase" aria-hidden="true">
                  {item.rank}
                </p>
                <div className="award-main">
                  <p className="award-index font-mono" aria-hidden="true">
                    {pad(index + 1)}
                  </p>
                  {/* The rank is already shown large; the heading names the
                      category, with the full result for screen readers. */}
                  <h3 className="award-title font-display uppercase">
                    <span className="sr-only">{item.title}: </span>
                    {item.category}
                  </h3>
                  <p className="award-event">
                    {item.event}
                    {item.note ? <span className="award-note"> / {item.note}</span> : null}
                  </p>
                </div>
                <div className="award-side">
                  <p className="award-date font-mono uppercase">{item.date}</p>
                  {photo ? (
                    <button
                      type="button"
                      className="award-toggle font-mono uppercase"
                      aria-expanded={isOpen}
                      aria-controls={`award-photo-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      {isOpen ? copy.hidePhoto : copy.showPhoto}
                    </button>
                  ) : null}
                </div>
              </div>
              {photo ? (
                <div id={`award-photo-${index}`} className="award-photo" hidden={!isOpen}>
                  <Image
                    src={photo}
                    alt={item.alt}
                    width={720}
                    height={960}
                    sizes="(min-width: 40rem) 24rem, 80vw"
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
