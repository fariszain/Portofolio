import { existsSync } from "node:fs";
import path from "node:path";

import Image from "next/image";

import { cn } from "@/lib/cn";

import placeholder from "../../../assets/source/faris-original.png";

/**
 * Final portrait: a transparent PNG with the background removed.
 * Drop the file at `public/img/faris-cutout.png` and this component picks it
 * up on the next build (or dev reload). No code change needed.
 */
const CUTOUT_SRC = "/img/faris-cutout.png";

type Props = {
  alt: string;
  className?: string;
  /**
   * Draw the red block behind the figure. Turn it off where the parent
   * supplies its own backdrop, as the hero does with its slab.
   */
  block?: boolean;
  /** Set on the one portrait that is visible on first load. */
  preload?: boolean;
  sizes?: string;
};

/**
 * Black-and-white cutout figure, by default in front of a red block.
 *
 * The component creates no stacking context of its own, so a parent can
 * slide other content between its layers.
 *
 * The cutout file ends in a thin stray strip at the bottom; the frame is a
 * little shorter than the image and anchors it to the top, which crops the
 * strip away.
 *
 * Until the cutout exists, the original studio photo is multiplied onto a
 * red block instead: a temporary slot, not the final look.
 */
export function Portrait({
  alt,
  className,
  block = true,
  preload = false,
  sizes = "(min-width: 64rem) 40vw, 70vw",
}: Props) {
  const hasCutout = existsSync(path.join(process.cwd(), "public", CUTOUT_SRC));

  if (!hasCutout) {
    return (
      // TODO(faris): temporary slot. Uses the original studio photo until
      // public/img/faris-cutout.png exists. Cropped to hide the chairs.
      <figure className={cn("relative aspect-[4/5]", className)}>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[14%] bg-red" />
        <span className="absolute inset-x-0 bottom-0 top-[14%] overflow-hidden">
          <Image
            src={placeholder}
            alt={alt}
            fill
            sizes={sizes}
            preload={preload}
            className="origin-[43%_50%] scale-[1.75] object-cover object-top mix-blend-multiply brightness-125 contrast-110 grayscale"
          />
        </span>
      </figure>
    );
  }

  return (
    <figure className={cn("relative aspect-[775/770]", className)}>
      {block ? (
        <span
          aria-hidden="true"
          className="portrait-block absolute inset-x-[10%] bottom-0 top-[14%] bg-red"
        />
      ) : null}
      <span className="portrait-figure absolute inset-0">
        <Image
          src={CUTOUT_SRC}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover object-top contrast-110 grayscale"
        />
      </span>
    </figure>
  );
}
