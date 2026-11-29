"use client";

import { useRef, type ReactNode } from "react";

import { Magnetic } from "@/components/motion/Magnetic";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MEDIA } from "@/lib/motion";

/** Session flag: in production the prologue plays once per browser session. */
const INTRO_KEY = "fz-intro-seen";
/** In development it plays on every full page load, so it is easy to review. */
const DEV = process.env.NODE_ENV === "development";
/** Survives client-side navigation (language switch), resets on a full load. */
let playedThisLoad = false;

type Props = {
  name: string;
  tagline: string;
  /** Film-style credit lines, typed out after the prologue. */
  credits: readonly string[];
  scrollLabel: string;
  ctaLabel: string;
  prologue: { mark: string; skip: string; skipTouch: string };
  /** The cutout <Portrait />, rendered on the server and passed in. */
  portrait: ReactNode;
};

/**
 * Scene 01, "Monolit" title card. Three layers on one axis: a red slab at
 * the back, the name in the middle with one word on each side of the slab,
 * and the cutout figure in front.
 *
 * Prologue (about 3.2 s, any input skips it): the screen is dark and a
 * projector spot finds the name, then the figure. With a mouse the pointer
 * is the spot. Then the lights come on: the slab rises, the dark lifts, the
 * small items arrive and the credits type themselves out. The name and the
 * tagline stay in the document the whole time; only a cover hides them.
 *
 * Scroll: the section holds still for part of a screen (0.6 with a mouse,
 * 0.4 on touch) while the slab widens into a full red screen.
 *
 * Pointer (mouse only): the layers shift by a few pixels and a red light
 * follows the pointer across the name.
 */
export function Hero({
  name,
  tagline,
  credits,
  scrollLabel,
  ctaLabel,
  prologue,
  portrait,
}: Props) {
  const root = useRef<HTMLElement>(null);

  // One <h1>; the two words are spans only so they can be laid out apart.
  const [firstWord, ...rest] = name.trim().split(/\s+/);
  const secondWord = rest.join(" ");

  useGSAP(
    () => {
      const track = root.current;
      if (!track) return;

      const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
        Array.from(track.querySelectorAll<T>(selector));

      const pin = find(".hero-pin")[0];
      const title = find(".hero-name")[0];
      const words = find(".hero-name > span");
      const slabWrap = find(".hero-slab-wrap")[0];
      const slab = find(".hero-slab")[0];
      const figure = find(".hero-figure")[0];
      const figureShift = find(".hero-figure-shift")[0];
      const figureInner = find(".hero-figure-inner")[0];
      const smalls = find("[data-hero-small]");
      const cover = find(".prolog")[0];
      const coverText = find(".prolog p");
      const chars = find(".hero-credits [data-char]");
      const caret = find(".hero-caret")[0];
      if (!pin || !title || words.length < 2 || !slabWrap || !slab || !figure) {
        return;
      }

      const html = document.documentElement;
      // The header lives outside this section, so query the whole document.
      const items = Array.from(document.querySelectorAll<HTMLElement>("[data-intro-item]"));

      // Where each word starts inside the name, for the shared red light.
      const measure = () => {
        for (const word of words) {
          word.style.setProperty("--ox", `${word.offsetLeft}px`);
          word.style.setProperty("--oy", `${word.offsetTop}px`);
        }
      };
      measure();
      ScrollTrigger.addEventListener("refresh", measure);

      // --- Scroll: the slab grows into a full red screen ---------------------
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motionOk, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: track,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to(smalls, { autoAlpha: 0, duration: 0.3 }, 0)
          .to(words[0], { xPercent: -7, duration: 0.66 }, 0)
          .to(words[1], { xPercent: 7, duration: 0.66 }, 0)
          // Scaled from the floor (see CSS): the cutout's flat bottom cut
          // stays on the bottom edge.
          .to(figure, { scale: 1.06, duration: 0.66 }, 0)
          // Once the screen is red, the name opens like a curtain and the
          // figure steps down out of frame: the red becomes the stage for
          // the next scene's sentence.
          .to(words[0], { xPercent: -140, duration: 0.2, ease: "power2.in" }, 0.64)
          .to(words[1], { xPercent: 140, duration: 0.2, ease: "power2.in" }, 0.64)
          .to(figure, { yPercent: 110, duration: 0.2, ease: "power2.in" }, 0.64)
          // Only once the frame is plain red does the hero fade off the
          // bridge's sentence, waiting underneath.
          .to(pin, { autoAlpha: 0, duration: 0.12 }, 0.88)
          .to(
            slab,
            {
              // Grows from its own centre until it covers the farther side.
              scaleX: () => {
                const centre = slabWrap.offsetLeft + slabWrap.offsetWidth / 2;
                const reach = Math.max(centre, pin.clientWidth - centre);
                return ((reach * 2) / slabWrap.offsetWidth) * 1.02;
              },
              scaleY: () => (pin.clientHeight / slabWrap.offsetHeight) * 1.02,
              duration: 0.56,
              ease: "power1.in",
            },
            0.1,
          );
        // The figure stays: the full red screen ends as a poster (name,
        // figure, red), not as a half-faded ghost.
      });

      // --- Prologue: projector spot, then the lights come on -----------------
      let seen = true;
      try {
        seen = !DEV && sessionStorage.getItem(INTRO_KEY) === "1";
      } catch {
        // Storage blocked: skip the prologue rather than replay it every load.
      }
      const reduced = window.matchMedia(MEDIA.reduced).matches;
      const play = Boolean(cover) && !reduced && !seen && !playedThisLoad;

      let intro: gsap.core.Timeline | null = null;
      const skip = (event: Event) => {
        // A resting finger on a trackpad sends tiny wheel events; only a
        // real scroll counts as "skip".
        if (event instanceof WheelEvent && Math.abs(event.deltaY) < 4) return;
        intro?.progress(1);
      };
      const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      let onTorch: ((event: PointerEvent) => void) | null = null;
      const releaseInput = () => {
        skipEvents.forEach((type) => window.removeEventListener(type, skip));
        if (onTorch) window.removeEventListener("pointermove", onTorch);
      };
      const introTargets = [slabWrap, cover, caret, ...coverText, ...chars].filter(Boolean);

      if (!play) {
        html.setAttribute("data-intro", "done");
      } else {
        // Re-apply the attribute the inline script set: React's dev-mode
        // remount strips attributes it does not manage from <html>.
        html.setAttribute("data-intro", "play");

        const at = (el: Element, fx: number, fy: number) => {
          const box = el.getBoundingClientRect();
          return { x: box.left + box.width * fx, y: box.top + box.height * fy };
        };
        const from = at(words[0], 0.18, 0.5);
        const to = at(words[1], 0.82, 0.5);
        const face = at(figureInner, 0.36, 0.3);
        const radius = gsap.utils.clamp(120, 240, Math.min(innerWidth, innerHeight) * 0.3);
        const flood = Math.hypot(innerWidth, innerHeight);

        // x/y/r follow the timeline. hx/hy follow the pointer, and k blends
        // from the automatic path (0) to the pointer (1) once it moves.
        const spot = { x: from.x, y: from.y, r: 0, hx: from.x, hy: from.y, k: 0 };
        const paint = () => {
          cover.style.setProperty("--sx", `${spot.x + (spot.hx - spot.x) * spot.k}px`);
          cover.style.setProperty("--sy", `${spot.y + (spot.hy - spot.y) * spot.k}px`);
          cover.style.setProperty("--sr", `${spot.r}px`);
        };

        const finish = () => {
          playedThisLoad = true;
          try {
            sessionStorage.setItem(INTRO_KEY, "1");
          } catch {
            // Nothing to do: the prologue simply replays next time.
          }
          html.setAttribute("data-intro", "done");
          gsap.killTweensOf(spot);
          gsap.set(items, { clearProps: "opacity,transform" });
          gsap.set(introTargets, { clearProps: "opacity,transform" });
          releaseInput();
        };

        intro = gsap.timeline({ onUpdate: paint, onComplete: finish });

        intro
          .set(items, { opacity: 0, y: 12 })
          .fromTo(coverText, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.05)
          // 0.25–1.70  the spot comes on over the first word and crosses the name
          .fromTo(spot, { r: 0 }, { r: radius, duration: 0.5, ease: "power2.out" }, 0.25)
          .fromTo(
            spot,
            { x: from.x, y: from.y },
            { x: to.x, y: to.y, duration: 1.15, ease: "power1.inOut" },
            0.55,
          )
          // 1.75–2.35  it finds the figure
          .to(
            spot,
            { x: face.x, y: face.y, r: radius * 1.15, duration: 0.6, ease: "power2.inOut" },
            1.75,
          )
          // 2.50–3.20  lights on: the slab rises and the dark lifts
          .fromTo(slabWrap, { scaleY: 0 }, { scaleY: 1, duration: 0.75, ease: "power4.out" }, 2.5)
          .to(spot, { r: flood, duration: 0.7, ease: "power2.in" }, 2.5)
          .to(cover, { opacity: 0, duration: 0.45, ease: "none" }, 2.75)
          // The cover is gone: hand the pointer back before the credits type.
          .call(() => html.setAttribute("data-intro", "done"), [], 3.2)
          .to(items, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.05 }, 2.9)
          // 3.00–  credits type themselves out, then the caret blinks away
          .fromTo(
            chars,
            { opacity: 0 },
            { opacity: 1, duration: 0.01, ease: "none", stagger: 0.026 },
            3,
          );

        if (caret) {
          intro
            .set(caret, { opacity: 1 }, 3)
            .to(caret, { opacity: 0, duration: 0.01, repeat: 5, yoyo: true, repeatDelay: 0.26 }, ">")
            .set(caret, { opacity: 0 });
        }

        // Any input ends the prologue at once: it never holds the visitor.
        skipEvents.forEach((type) =>
          window.addEventListener(type, skip, { passive: true }),
        );

        // With a mouse, the pointer is the projector spot.
        if (window.matchMedia(MEDIA.finePointer).matches) {
          let taken = false;
          onTorch = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            if (!taken) {
              taken = true;
              spot.hx = event.clientX;
              spot.hy = event.clientY;
              gsap.to(spot, { k: 1, duration: 0.4, ease: "power2.out", onUpdate: paint });
            }
            gsap.to(spot, {
              hx: event.clientX,
              hy: event.clientY,
              duration: 0.25,
              ease: "power3.out",
              overwrite: "auto",
              onUpdate: paint,
            });
          };
          window.addEventListener("pointermove", onTorch, { passive: true });
        }
      }

      const playing = () => html.getAttribute("data-intro") === "play";

      // --- Pointer: layered shift and the red light ----------------------------
      mm.add(MEDIA.pointerMotion, () => {
        const move = (target: Element | undefined, prop: string) =>
          target ? gsap.quickTo(target, prop, { duration: 0.8, ease: "power3.out" }) : null;

        const figureX = move(figureShift, "x");
        const figureY = move(figureShift, "y");
        const slabX = move(slabWrap, "x");
        const titleX = move(title, "x");

        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse" || playing()) return;

          const frame = pin.getBoundingClientRect();
          const nx = ((event.clientX - frame.left) / frame.width) * 2 - 1;
          const ny = ((event.clientY - frame.top) / frame.height) * 2 - 1;

          figureX?.(nx * 6);
          figureY?.(ny * 4);
          slabX?.(nx * -3);
          titleX?.(nx * 10);

          const rect = title.getBoundingClientRect();
          gsap.to(title, {
            "--lx": `${event.clientX - rect.left}px`,
            "--ly": `${event.clientY - rect.top}px`,
            "--lo": 1,
            duration: 0.6,
            ease: "power3.out",
            overwrite: "auto",
          });
        };

        const onLeave = () => {
          if (playing()) return;
          figureX?.(0);
          figureY?.(0);
          slabX?.(0);
          titleX?.(0);
          gsap.to(title, { "--lo": 0, duration: 0.5, overwrite: "auto" });
        };

        pin.addEventListener("pointermove", onMove);
        pin.addEventListener("pointerleave", onLeave);
        return () => {
          pin.removeEventListener("pointermove", onMove);
          pin.removeEventListener("pointerleave", onLeave);
          gsap.set([figureShift, slabWrap, title], { clearProps: "transform" });
        };
      });

      return () => {
        releaseInput();
        ScrollTrigger.removeEventListener("refresh", measure);
        mm.revert();
        gsap.set(items, { clearProps: "opacity,transform" });
        gsap.set(introTargets, { clearProps: "opacity,transform" });
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="hero-track">
      <div className="hero-pin">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-slab-wrap" aria-hidden="true">
          <div className="hero-slab" />
        </div>

        <div data-hero-small className="hero-counter" aria-hidden="true">
          <p data-intro-item className="font-mono">
            [01 / 07]
          </p>
        </div>

        <h1 className="hero-name font-display uppercase">
          <span data-text={firstWord}>{firstWord}</span>{" "}
          <span data-text={secondWord}>{secondWord}</span>
        </h1>

        <div className="hero-figure">
          <div className="hero-figure-shift">
            <div className="hero-figure-inner">{portrait}</div>
          </div>
        </div>

        <div data-hero-small className="hero-copy">
          <p className="hero-credits font-mono uppercase">
            <span className="sr-only">{credits.join(". ")}</span>
            {credits.map((line, lineIndex) => (
              <span key={line} aria-hidden="true" className="hero-credit-line">
                {Array.from(line).map((char, index) => (
                  <span key={index} data-char>
                    {char}
                  </span>
                ))}
                {lineIndex === credits.length - 1 ? <span className="hero-caret" /> : null}
              </span>
            ))}
          </p>
          <p className="hero-tagline">{tagline}</p>
          <div data-intro-item className="hero-action">
            <Magnetic>
              <a href="#work" className="hero-cta">
                {ctaLabel}
              </a>
            </Magnetic>
          </div>
        </div>

        <div data-hero-small className="hero-cue">
          <p data-intro-item className="scroll-cue font-mono text-sm text-soft">
            [{scrollLabel}]
          </p>
        </div>
      </div>

      {/* Prologue cover. Fixed and above the header; shown only while
          `html[data-intro="play"]`, and never in the accessibility tree. */}
      <div className="prolog" aria-hidden="true">
        <div className="prolog-dark" />
        <p className="prolog-mark font-mono uppercase">[ {prologue.mark} ]</p>
        <p className="prolog-skip font-mono">
          <span className="prolog-skip-mouse">{prologue.skip}</span>
          <span className="prolog-skip-touch">{prologue.skipTouch}</span>
        </p>
      </div>
    </section>
  );
}
