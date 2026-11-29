/**
 * Non-text data for the Work scenes. All copy lives in `messages/*.json`
 * under `work.projects.<id>`, in the same order as this list.
 */
export type ProjectId = "mosqrisk" | "phom" | "smartinsect" | "csirt";

export type Project = {
  id: ProjectId;
  /** Screenshot in `public/img/`, 16:10, browser chrome already cropped. */
  image: string;
  /** Scene light, from the palette: a red scene or a steel scene. */
  tone: "red" | "steel";
  /**
   * Each project gets its own device and its own entrance:
   * laptop (the lid opens), window (a detail lifts out of the screen),
   * monitor (a red scan line sweeps the screen), tablet (the screen is
   * uncovered from the top, like opening a case file).
   */
  device: "laptop" | "window" | "monitor" | "tablet";
  /**
   * Window only: the detail that lifts out of the screenshot, as fractions
   * of the screenshot (left, top, width, height).
   */
  detail?: { x: number; y: number; w: number; h: number };
  links: { kind: "demo" | "repo" | "teamRepo"; href: string }[];
};

export const projects: Project[] = [
  {
    id: "mosqrisk",
    image: "/img/karya-mosqrisk.png",
    tone: "red",
    device: "laptop",
    links: [{ kind: "demo", href: "https://mosqrisk-app.vercel.app/" }],
  },
  {
    id: "phom",
    image: "/img/karya-phom.png",
    tone: "steel",
    device: "window",
    // The AI examiner's chat panel, on the right of the PHOM homepage.
    detail: { x: 0.56, y: 0.13, w: 0.4, h: 0.64 },
    links: [
      { kind: "demo", href: "https://phom-thesis.vercel.app/" },
      { kind: "teamRepo", href: "https://github.com/mfaruqi35/Phom" },
    ],
  },
  {
    // TODO(faris): the app's own header shows "ACC 84.17%". Confirm where the
    // number comes from before it is quoted as a metric anywhere on the site.
    id: "smartinsect",
    image: "/img/karya-smartinsect.png",
    tone: "red",
    device: "monitor",
    links: [{ kind: "repo", href: "https://github.com/fariszain/SmartInsect" }],
  },
  {
    id: "csirt",
    image: "/img/csirt-bpma.jpg",
    tone: "steel",
    device: "tablet",
    links: [],
  },
];
