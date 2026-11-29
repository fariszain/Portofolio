/**
 * Photos for Achievements and Journey, by item position in the copy
 * (`awards.items`, `journey.items`). `null` means no photo exists yet.
 */
export const awardPhotos: (string | null)[] = [
  "/img/utu-awards-juara3.png",
  // TODO(faris): no photo for DAC Find IT! 2026.
  null,
  "/img/fasilkom-fest-juara1.png",
  // TODO(faris): no photo for PIA XXVIII.
  null,
];

/**
 * Journey photos by item position. `focus` is the CSS object-position that
 * keeps the people in the 4:3 frame.
 */
export const journeyPhotos: ({ src: string; focus: string } | null)[] = [
  { src: "/img/faris-usk-jas-hijau.png", focus: "50% 18%" },
  null,
  null,
  null,
  null,
  // The internship's deliverable: the CSIRT website.
  { src: "/img/csirt-bpma.jpg", focus: "50% 0%" },
  // All five people, heads included, sit around 60% down the photo.
  { src: "/img/tim-patchmos.png", focus: "50% 60%" },
];
