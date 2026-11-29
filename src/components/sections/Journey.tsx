"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type { RibbonItem } from "@/components/three/FilmRibbon";

import { journeyPhotos } from "@/config/media";
import type { Dictionary } from "@/i18n/get-dictionary";
import { gsap, useGSAP } from "@/lib/gsap";
import { MEDIA, useMediaQuery } from "@/lib/motion";

const FilmRibbon = dynamic(() => import("@/components/three/FilmRibbon"), { ssr: false });
const FilmTunnel = dynamic(() => import("@/components/three/FilmTunnel"), { ssr: false });

// TODO(faris): two takes of this scene to compare; `?reel=tunnel` shows the
// tunnel, otherwise the ribbon. Keep the one you like and delete the other.
const noop = () => () => {};
const wantsTunnel = () => new URLSearchParams(window.location.search).get("reel") === "tunnel";

type Props = {
  copy: Dictionary["journey"];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Scene 06: a reel of film in space. The frames stand on the curve of a
 * large cylinder; while the section is pinned, scrolling turns the reel so
 * each frame comes round to face the viewer. The frame in front is bright,
 * the ones curving away dim, and the counter follows. CSS 3D only.
 * Reduced motion: a flat strip that scrolls sideways.
 */
export function Journey({ copy }: Props) {
  const root = useRef<HTMLElement>(null);
  const total = copy.items.length;
  const motion = useMediaQuery(MEDIA.motionOk);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const tunnel = useSyncExternalStore(noop, wantsTunnel, () => false);
  const Reel = tunnel ? FilmTunnel : FilmRibbon;

  // The WebGL film strip, built from the same copy as the frames below.
  const ribbonItems = useMemo<RibbonItem[]>(
    () =>
      copy.items.map((item, index) => {
        const year = item.period.match(/\d{4}/)?.[0] ?? "";
        return {
          index: `${pad(index + 1)}A`,
          period: item.period,
          role: item.role,
          org: item.org,
          detail: item.detail,
          month: year ? item.period.split(" ")[0] : "",
          year: year || pad(index + 1),
          mark: item.mark,
          photo: journeyPhotos[index],
        };
      }),
    [copy.items],
  );

  useEffect(() => {
    const el = root.current;
    if (!el || !motion) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "50% 0px",
    });
    observer.observe(el);
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      observer.disconnect();
      el.removeEventListener("pointermove", onMove);
    };
  }, [motion]);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const ring = section.querySelector<HTMLElement>(".journey-ring");
      const frames = Array.from(section.querySelectorAll<HTMLElement>(".frame"));
      const count = section.querySelector<HTMLElement>(".journey-count-num");
      const backYear = section.querySelector<HTMLElement>(".journey-backyear");
      const years = copy.items.map((item) => item.period.match(/\d{4}/)?.[0] ?? "");
      const line = section.querySelector<HTMLElement>(".journey-progress span");
      if (!ring || frames.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        const geo = { radius: 1, step: 0 };
        const state = { turn: 0 };

        const layout = () => {
          const w = frames[0].offsetWidth;
          const gap = w * 0.12;
          geo.radius = Math.max(w * 2.2, window.innerWidth * 0.9);
          geo.step = (w + gap) / geo.radius; // radians between frames
          frames.forEach((frame, i) => {
            frame.style.transform = `rotateY(${(i * geo.step * 180) / Math.PI}deg) translateZ(${geo.radius}px)`;
          });
          render();
        };

        let shown = -1;
        const render = () => {
          progress.current = state.turn;
          const angle = state.turn * geo.step;
          ring.style.transform = `translateZ(${-geo.radius}px) rotateY(${(-angle * 180) / Math.PI}deg)`;
          frames.forEach((frame, i) => {
            const rel = i * geo.step - angle;
            const facing = Math.max(0, Math.cos(rel * 2.4));
            frame.style.opacity = String(0.18 + 0.82 * facing);
          });
          const index = Math.round(state.turn);
          if (count && index !== shown) {
            shown = index;
            count.textContent = pad(index + 1);
            // The year behind the strip changes with the frame in front.
            const year = years[index];
            if (backYear && year && backYear.textContent !== year) {
              gsap.fromTo(
                backYear,
                { yPercent: 12, opacity: 0 },
                { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", overwrite: true },
              );
              backYear.textContent = year;
            }
          }
        };

        layout();
        window.addEventListener("resize", layout);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${(frames.length - 1) * window.innerHeight * 0.6}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .to(state, { turn: frames.length - 1, duration: 1, onUpdate: render }, 0)
          .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

        return () => {
          window.removeEventListener("resize", layout);
          ring.style.removeProperty("transform");
          frames.forEach((frame) => {
            frame.style.removeProperty("transform");
            frame.style.removeProperty("opacity");
          });
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="journey" className={["journey", ready && motion && "has-ribbon", tunnel && "is-tunnel"].filter(Boolean).join(" ")}>
      <div className="journey-head">
        <h2 className="journey-title font-display uppercase">{copy.title}</h2>
        <p className="journey-count font-mono" aria-hidden="true">
          [<span className="journey-count-num">01</span>/{pad(total)}]
        </p>
      </div>

      <p className="journey-backyear font-display" aria-hidden="true">
        {copy.items[0]?.period.match(/\d{4}/)?.[0]}
      </p>

      {motion ? (
        <div className="journey-ribbon" aria-hidden="true">
          <Reel
            key={tunnel ? "tunnel" : "ribbon"}
            items={ribbonItems}
            progress={progress}
            pointer={pointer}
            active={near}
            onReady={onReady}
          />
        </div>
      ) : null}

      <div className="journey-stage" tabIndex={0} role="region" aria-label={copy.title}>
        <ol className="journey-ring">
          {copy.items.map((item, index) => {
            const photo = journeyPhotos[index];
            const year = item.period.match(/\d{4}/)?.[0];
            const month = item.period.split(" ")[0];
            return (
              <li key={item.role} className="frame">
                <div className="frame-film" aria-hidden="true" />
                <div className="frame-shot">
                  {photo ? (
                    <Image
                      src={photo.src}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 64rem) 30vw, 72vw"
                      className="object-cover"
                      style={{ objectPosition: photo.focus }}
                    />
                  ) : (
                    <span className="frame-date" aria-hidden="true">
                      <span className="frame-date-month font-mono uppercase">{year ? month : ""}</span>
                      <span className="frame-date-year font-display">{year ?? pad(index + 1)}</span>
                    </span>
                  )}
                  <span className="frame-index font-mono" aria-hidden="true">
                    {pad(index + 1)}A
                  </span>
                </div>
                <div className="frame-caption">
                  {item.period ? <p className="frame-period font-mono uppercase">{item.period}</p> : null}
                  <h3 className="frame-role font-display uppercase">{item.role}</h3>
                  <p className="frame-org">{item.org}</p>
                  {item.detail ? <p className="frame-detail">{item.detail}</p> : null}
                </div>
                <div className="frame-film" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </div>

      <div className="journey-progress" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
