/**
 * Spring settings for Motion (`motion` package). Springs keep their
 * velocity when the target moves mid-flight, which suits anything that
 * follows the pointer. Each element is animated by one library only:
 * Motion owns the elements that use these, GSAP owns the rest.
 */
export const SPRING = {
  /** Magnetic pull: quick, a touch of overshoot when it lets go. */
  magnet: { type: "spring", stiffness: 260, damping: 17, mass: 0.6 },
  /** Cursor dot: tight follow, no wobble. */
  cursor: { type: "spring", stiffness: 520, damping: 42, mass: 0.5 },
  /** Device tilt: slow and heavy, settles without wobble. */
  tilt: { type: "spring", stiffness: 90, damping: 20, mass: 1.1 },
  /** Floating preview: heavier, trails the pointer a little. */
  preview: { type: "spring", stiffness: 170, damping: 22, mass: 0.9 },
} as const;
