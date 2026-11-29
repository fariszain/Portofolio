"use client";

import { animate } from "motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { StageState } from "@/components/work/LaptopStage";

import { projects, type Project } from "@/config/projects";
import type { Dictionary } from "@/i18n/get-dictionary";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/motion";
import { SPRING } from "@/lib/spring";

// The 3D stage loads only on large screens, and only in the browser.
const LaptopStage = dynamic(() => import("@/components/work/LaptopStage"), { ssr: false });

type Props = {
  copy: Dictionary["work"];
  sceneWord: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Large screens with room to spare: the camera travels through the screens. */
const PINNED =
  "(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";
/** Everything else with motion: scenes stack and each one plays in once. */
const STACKED =
  "(max-width: 63.99rem) and (prefers-reduced-motion: no-preference), (max-height: 39.99rem) and (prefers-reduced-motion: no-preference)";
const POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

type Parts = {
  scene: HTMLElement;
  visual: Element | null;
  title: NodeListOf<Element>;
  rest: NodeListOf<Element>;
  num: Element | null;
  shot: Element | null;
  kind: string | undefined;
  lid: Element | null;
  detail: Element | null;
  dim: Element | null;
  scan: Element | null;
  zoom: Element | null;
};

const partsOf = (scene: HTMLElement): Parts => ({
  scene,
  visual: scene.querySelector(".work-visual"),
  title: scene.querySelectorAll(".work-kicker, .work-name, .work-role"),
  rest: scene.querySelectorAll(".work-foot"),
  num: scene.querySelector(".work-bgnum"),
  shot: scene.querySelector(".device-img"),
  kind: scene.dataset.device,
  lid: scene.querySelector(".device-lid"),
  detail: scene.querySelector(".device-detail"),
  dim: scene.querySelector(".device-dim"),
  scan: scene.querySelector(".device-scan"),
  zoom: scene.querySelector(".device-zoom"),
});

/**
 * Each device's own gesture, added to `tl` at `at`, lasting `span`:
 * the laptop lid opens, a detail lifts out of the window, a red scan line
 * sweeps the monitor, the tablet screen is uncovered from the top.
 */
function addGesture(tl: gsap.core.Timeline, p: Parts, at: number, span: number) {
  if (p.kind === "laptop" && p.lid) {
    tl.fromTo(
      p.lid,
      { rotationX: -96, transformPerspective: 1600, transformOrigin: "50% 100%" },
      { rotationX: 0, duration: span, ease: "power3.out" },
      at,
    );
  } else if (p.kind === "window" && p.detail) {
    tl.fromTo(p.dim, { opacity: 0 }, { opacity: 1, duration: span * 0.6, ease: "none" }, at)
      .fromTo(
        p.detail,
        { opacity: 0, scale: 1, xPercent: 0, yPercent: 0, boxShadow: "0 0 0 rgb(0 0 0 / 0)" },
        {
          opacity: 1,
          scale: 1.32,
          xPercent: 10,
          yPercent: -6,
          boxShadow: "0 40px 70px -20px rgb(0 0 0 / 0.8)",
          duration: span,
          ease: "power3.out",
        },
        at,
      );
  } else if (p.kind === "monitor" && p.scan) {
    tl.fromTo(p.scan, { yPercent: -100, opacity: 1 }, { yPercent: 100, duration: span, ease: "none" }, at)
      .to(p.scan, { opacity: 0, duration: span * 0.2, ease: "none" }, at + span * 0.85);
  } else if (p.kind === "tablet" && p.zoom) {
    tl.fromTo(
      p.zoom,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: span, ease: "power2.inOut" },
      at,
    );
  }
}

/**
 * Scene 05: the four projects, joined by one 3D laptop.
 *
 * Large screens: the section holds while the page scrolls. A laptop built
 * in three.js stands in the middle (LaptopStage). Between projects its
 * lid closes, it turns a full circle while it rises and swings aside, the
 * screen changes while it faces away, and the lid opens on the next
 * project; the words and the scene light change with it. The scroll sets
 * where the laptop should be and the laptop eases there, so it moves with
 * weight rather than sticking to the scrollbar. It also breathes and
 * leans toward the pointer. Until the 3D stage has loaded, the CSS device
 * of each scene stands in.
 *
 * Phones and short screens: the scenes stack and each plays its CSS
 * device gesture once. Reduced motion: a plain stack.
 */
export function Work({ copy, sceneWord }: Props) {
  const root = useRef<HTMLElement>(null);
  const pinned = useMediaQuery(PINNED);
  const stage = useRef<StageState>({ spin: -1.1, tilt: 0.18, lid: 0, x: 0, y: -0.25, tex: 0, px: 0, py: 0 });
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // Render the 3D stage only while the section is near the viewport.
  useEffect(() => {
    const el = root.current;
    if (!el || !pinned) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "50% 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [pinned]);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const track = section.querySelector<HTMLElement>(".work-track");

      const thread = section.querySelector<HTMLElement>(".work-thread-fill");
      const nodes = Array.from(section.querySelectorAll<HTMLElement>(".work-node"));
      const scenes = Array.from(section.querySelectorAll<HTMLElement>(".work-scene"));
      if (!track || scenes.length === 0) return;
      const parts = scenes.map(partsOf);
      const last = scenes.length - 1;

      const mm = gsap.matchMedia();

      mm.add(PINNED, () => {
        const st = stage.current;
        const HOLD = 0.6;
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        gsap.set(scenes, { autoAlpha: (i) => (i === 0 ? 1 : 0) });

        // Opening: the laptop turns toward us and the lid opens.
        tl.to(st, { lid: 1, spin: -0.4, tilt: 0.06, y: 0, duration: HOLD * 0.8, ease: "power2.out" }, 0);

        let t = HOLD;
        const stops = [0];
        for (let i = 0; i < last; i++) {
          const p = parts[i];
          const next = parts[i + 1];
          const side = i % 2 === 0 ? 1 : -1;
          tl
            // The lid closes and the laptop leans in...
            .to(st, { lid: 0, tilt: 0.28, duration: 0.3, ease: "power2.in" }, t)
            // ...turns a full circle while it rises and swings to one side...
            .to(st, { spin: `+=${Math.PI * 2}`, duration: 0.78, ease: "power2.inOut" }, t + 0.1)
            .to(st, { y: 0.55, x: 0.6 * side, duration: 0.4, ease: "power2.out" }, t + 0.1)
            .to(st, { y: 0, x: 0, duration: 0.4, ease: "power2.in" }, t + 0.5)
            // ...the screen changes while it faces away...
            .set(st, { tex: i + 1 }, t + 0.48)
            // ...and the lid opens on the next project.
            .to(st, { lid: 1, tilt: 0.06, duration: 0.35, ease: "power2.out" }, t + 0.65)
            // The words and the light change with it.
            .to([...p.title, ...p.rest], { opacity: 0, y: -24, duration: 0.22, stagger: 0.03 }, t)
            .to(p.scene, { autoAlpha: 0, duration: 0.35 }, t + 0.3)
            .fromTo(next.scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, t + 0.3)
            .fromTo(
              [...next.title, ...next.rest],
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, duration: 0.25, stagger: 0.04 },
              t + 0.72,
            );
          t += 1;
          stops.push(t);
          // While the project is on screen, the laptop keeps turning a little.
          tl.to(st, { spin: "+=0.32", duration: HOLD }, t);
          t += HOLD;
        }
        tl.fromTo(thread, { scaleX: 0 }, { scaleX: 1, duration: stops[last] }, 0);
        tl.set({}, {}, t);

        const range = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          animation: tl,
          onUpdate: () => {
            const now = tl.time();
            nodes.forEach((node, i) => node.classList.toggle("is-on", now >= stops[i] - 0.05));
          },
        });

        // The laptop leans toward the pointer.
        const onPointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          st.px = (event.clientX / window.innerWidth) * 2 - 1;
          st.py = (event.clientY / window.innerHeight) * 2 - 1;
        };
        section.addEventListener("pointermove", onPointer);

        // A link that receives keyboard focus brings its scene on screen.
        const onFocus = (event: FocusEvent) => {
          const index = scenes.findIndex((scene) => scene.contains(event.target as Node));
          if (index < 0) return;
          const at = (stops[index] + HOLD / 2) / tl.duration();
          window.scrollTo({ top: range.start + (range.end - range.start) * at });
        };
        section.addEventListener("focusin", onFocus);

        return () => {
          section.removeEventListener("pointermove", onPointer);
          section.removeEventListener("focusin", onFocus);
          gsap.set(scenes, { clearProps: "opacity,visibility" });
        };
      });

      mm.add(STACKED, () => {
        parts.forEach((p) => {
          const tl = gsap
            .timeline({ paused: true })
            .fromTo(p.visual, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out" }, 0)
            .fromTo(
              p.title,
              { yPercent: 40, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.08 },
              0.15,
            )
            .fromTo(p.rest, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out" }, 0.3);
          addGesture(tl, p, 0.25, 1.1);
          tl.fromTo(p.shot, { scale: 1 }, { scale: 1.06, duration: 9 }, 0);
          ScrollTrigger.create({
            trigger: p.scene,
            start: "top 70%",
            once: true,
            onEnter: () => tl.play(),
          });
        });
      });

      // The device floats a few pixels toward the pointer, on a spring.
      mm.add(POINTER, () => {
        const cleanups = scenes.map((scene) => {
          const device = scene.querySelector<HTMLElement>(".device-tilt");
          if (!device) return () => {};
          const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const box = scene.getBoundingClientRect();
            const nx = ((event.clientX - box.left) / box.width) * 2 - 1;
            const ny = ((event.clientY - box.top) / box.height) * 2 - 1;
            animate(device, { x: nx * 14, y: ny * 10 }, SPRING.tilt);
          };
          const onLeave = () => {
            animate(device, { x: 0, y: 0 }, SPRING.tilt);
          };
          scene.addEventListener("pointermove", onMove);
          scene.addEventListener("pointerleave", onLeave);
          return () => {
            scene.removeEventListener("pointermove", onMove);
            scene.removeEventListener("pointerleave", onLeave);
            animate(device, { x: 0, y: 0 }, { duration: 0 });
          };
        });
        return () => cleanups.forEach((cleanup) => cleanup());
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const total = projects.length;

  return (
    <section
      ref={root}
      id="work"
      className={ready && pinned ? "work has-stage" : "work"}
      aria-labelledby="work-title"
    >
      <h2 id="work-title" className="sr-only">
        {sceneWord} 04 / {copy.label}
      </h2>
      <div className="work-track">
        <div className="work-pin">
          {pinned ? (
            <LaptopStage
              images={projects.map((project) => project.image)}
              state={stage}
              active={near}
              onReady={onReady}
            />
          ) : null}
          <div className="work-reel">
            {projects.map((project, index) => (
              <Scene
                key={project.id}
                project={project}
                text={copy.projects[project.id]}
                copy={copy}
                slate={`${sceneWord} 04 / ${copy.label}`}
                index={index}
                count={`[${pad(index + 1)}/${pad(total)}]`}
              />
            ))}
            {/* The thread that ties the four projects together. */}
            <div className="work-thread" aria-hidden="true">
              <span className="work-thread-fill" />
              {projects.map((project, index) => (
                <span
                  key={project.id}
                  className="work-node font-mono uppercase"
                  style={{ left: `${(index / (total - 1)) * 100}%` }}
                >
                  {pad(index + 1)} / {copy.projects[project.id].name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type SceneProps = {
  project: Project;
  text: Dictionary["work"]["projects"][Project["id"]];
  copy: Dictionary["work"];
  slate: string;
  index: number;
  count: string;
};

function Scene({ project, text, copy, slate, index, count }: SceneProps) {
  const titleId = `work-${project.id}`;
  return (
    <article
      className={`work-scene tone-${project.tone}`}
      aria-labelledby={titleId}
      data-device={project.device}
    >
      <span className="work-bgnum font-display" aria-hidden="true">
        {pad(index + 1)}
      </span>
      <div className="work-inner">
        <p className="work-head font-mono uppercase" aria-hidden="true">
          <span>{slate}</span>
          <span className="work-count">{count}</span>
        </p>

        <div className="work-stage">
          <div className="work-title">
            <p className="work-kicker font-mono uppercase">{text.kicker}</p>
            <h3 id={titleId} className="work-name font-display uppercase">
              {text.name}
            </h3>
          </div>

          <div className="work-visual">
            <div className="device-tilt">
              <Device project={project} alt={text.alt} />
            </div>
          </div>

          <p className="work-role">
            <span className="work-role-label font-mono uppercase">{copy.role}</span>
            {text.role}
          </p>
        </div>

        <div className="work-foot">
          <ul className="work-points">
            {text.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="work-links">
            {project.links.length > 0 ? (
              project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="work-link">
                  {copy.links[link.kind]}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ))
            ) : (
              <span className="work-note font-mono uppercase">{copy.notPublic}</span>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

/** The device frame for a project, drawn in CSS around its screenshot. */
function Device({ project, alt }: { project: Project; alt: string }) {
  const d = project.detail;
  // The detail is the same screenshot, cropped to one region, so it lines
  // up exactly with the picture underneath before it lifts out.
  const detailStyle: CSSProperties | undefined = d
    ? {
        left: `${d.x * 100}%`,
        top: `${d.y * 100}%`,
        width: `${d.w * 100}%`,
        height: `${d.h * 100}%`,
        backgroundImage: `url(${project.image})`,
        backgroundSize: `${100 / d.w}% ${100 / d.h}%`,
        backgroundPosition: `${(d.x / (1 - d.w)) * 100}% ${(d.y / (1 - d.h)) * 100}%`,
      }
    : undefined;

  // The detail sits outside the clipped screen, so it can lift out of it.
  const screen = (
    <div className="device-screen-wrap">
      <div className="device-screen">
        <div className="device-img">
          <div className="device-zoom">
            <Image
              src={project.image}
              alt={alt}
              fill
              sizes="(min-width: 64rem) 50vw, 92vw"
              className="object-cover object-top"
            />
          </div>
        </div>
        {d ? <div className="device-dim" aria-hidden="true" /> : null}
        {project.device === "monitor" ? <div className="device-scan" aria-hidden="true" /> : null}
      </div>
      {d ? <div className="device-detail" aria-hidden="true" style={detailStyle} /> : null}
    </div>
  );

  if (project.device === "laptop") {
    return (
      <div className="device device-laptop">
        <div className="device-lid">{screen}</div>
        <div className="device-base" aria-hidden="true" />
      </div>
    );
  }
  if (project.device === "window") {
    return (
      <div className="device device-window">
        <div className="device-bar" aria-hidden="true">
          <span />
        </div>
        {screen}
      </div>
    );
  }
  if (project.device === "monitor") {
    return (
      <div className="device device-monitor">
        {screen}
        <div className="device-stand" aria-hidden="true" />
        <div className="device-foot" aria-hidden="true" />
      </div>
    );
  }
  return <div className="device device-tablet">{screen}</div>;
}
