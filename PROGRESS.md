# PROGRESS.md

Progress log for the autonomous build (phases 1-5 from Faris's "MODE OTONOM" brief).
Read this first when resuming. Screenshots live outside the repo in `~/.cache/portofolio-shots/`
(script: `~/.cache/portofolio-shots/shots.mjs`, headless Firefox over WebDriver BiDi).

Known dev quirk: `next dev` (Turbopack) often keeps serving old CSS after a stylesheet changes,
especially files imported from `globals.css` (`src/styles/*.css`). Fix: change the text of
`src/app/globals.css` itself (bump the "rev" comment under the imports) and poll the served CSS
for a new selector before taking screenshots; repeat once if needed. This is also why the intro
looked "gone" on 18 Nov: the served CSS had no prologue rules at all.

## Step 0: assets (done)

Renamed in `public/img/` with `mv` (table in `references/ARAH_KREATIF.md` section 6):
`faris-usk-jas-hijau.png`, `faris-berdiri.png`, `faris-duduk.png`, `faris-senja.png`,
`fasilkom-fest-juara1.png`, `utu-awards-juara3.png`, `tim-patchmos.png`; moved
`faris-cutout-red.png` and `faris-cutout-halftone.png` out of `faris-variants/` (folder removed).
Derived (new files, originals kept): `karya-mosqrisk.png` and `karya-phom.png` (browser chrome
cropped away), `karya-smartinsect.png` (Next.js dev badge painted out).
No video files exist; none are used.

## Phase 1: prologue + hero polish + portrait interaction (done)

- Prologue "projector spot", about 3.2 s: dark cover, a soft spot finds FARIS, crosses to ZAIN,
  then finds the figure; "lights on" = the slab rises and the cover fades. With a mouse the
  pointer becomes the spot. Skippable by click, any key, a real scroll, or a tap. Plays on every
  full load in dev, once per session in production; skipped with reduced motion. No counter, no
  spinner. The `<h1>` stays in the document and is never hidden from assistive tech.
- Credits typed after the prologue: "A PORTFOLIO BY FARIS ZAIN / 2026 / BANDA ACEH", 16-17 px.
- Portrait: with a mouse, a round soft window over the figure shows the halftone print, with a
  smaller red core that lags less. On touch, a tap on the figure flashes both prints once.
- Dim maroon glow low behind the figure so the black shoulders read.
- Letterbox bars from the old intro removed (the prologue replaces them).
- Sticky hold unchanged: 0.6 screen with a mouse, 0.4 on touch.
- Instrument Serif (italic) added through `next/font` as the accent face (`font-accent`).

Files: `src/components/sections/Hero.tsx`, `src/components/ui/Portrait.tsx`,
`src/app/[lang]/layout.tsx`, `src/app/[lang]/page.tsx`, `src/app/globals.css`,
`src/lib/motion.ts`, `src/components/motion/Cursor.tsx`, `messages/en.json`, `messages/id.json`.
Suggested commit: `feat(hero): projector-spot prologue, typed credits and portrait print window`

New text for Faris to review: `hero.credits`, `hero.prologue.*` (both languages).

## Phase 2: red bridge + cream About (done)

- `Bridge` (scene 02): continues the hero's full red screen. Holds still while one large
  sentence fills in word by word (scrubbed), then a cream circle opens from the accent word and
  covers the screen (iris done with `transform: scale`, no clip-path). The roles marquee now
  runs along the bottom of this red scene in ink colour.
- `About` (scene 03): cream `#F5F1EA`, ink text, lead with an accent word, body 19 px, four facts
  with large numbers, the standing cutout (`faris-berdiri-cutout.png`) on the bottom edge.
- New: `SceneLabel` slate ("SCENE 03 / ABOUT [03/07]"), `lib/accent.tsx` (`*word*` marks an
  accent word in the copy), RevealText understands the marks. Vignette lightened (looked dirty
  on cream). `SectionLabel` deleted (replaced).

Files: `src/components/sections/Bridge.tsx` (new), `src/components/sections/About.tsx`,
`src/components/ui/SceneLabel.tsx` (new), `src/lib/accent.tsx` (new),
`src/components/motion/RevealText.tsx`, `src/styles/scenes.css` (new), `src/app/globals.css`,
`src/app/[lang]/page.tsx`, `messages/*.json`; deleted `src/components/ui/SectionLabel.tsx`.
Suggested commit: `feat: red bridge scene with iris into a cream About scene`
New text to review: `bridge.line`, `about.lead` (accent marks), `about.facts` (value/note split),
`about.standingAlt`, `scene.*`.

## Phase 3: Process storyboard + Work scenes (done)

- `Process` (scene 04): four storyboard frames, hard cuts in sequence (`CutIn`), line drawings
  (notes -> wireframe -> components -> live page), staggered asymmetric grid.
- `Work` (scene 05): one full-screen scene per project, own colour (green, blue, ochre, cream).
  Large screens: pinned; each quarter of the scroll the next project whips in (0.62 s,
  horizontal + slight skew, time-based). Phones/short screens: stacked, each whips in once.
  Laptop mockup drawn in CSS (window frame for the CSIRT case-study image), screenshot zooms
  1.00 -> 1.06 and drifts up while the scene is active, tilt up to 6 deg toward the mouse.
  The last stretch fades through black into Achievements.
- Project links/images/colours in `src/config/projects.ts`; copy in `work.projects.*`.

Files: `src/components/sections/Process.tsx`, `src/components/sections/Work.tsx` (new),
`src/components/motion/CutIn.tsx` (new), `src/config/projects.ts` (new),
`src/styles/process-work.css` (new), `public/img/karya-*.png` (new), `messages/*.json`.
Suggested commit: `feat: storyboard process and pinned whip-pan work scenes`
New text to review: all of `process.*` (title accent, frame word) and `work.*`.

## Phase 4: Achievements, Journey, Toolbox (done)

- `Awards` (scene 06): large list, fades in after Work's fade to black. With a mouse the row
  under the pointer stays bright, the rest dim to 0.3, and a photo follows the pointer (UTU
  Awards, Fasilkom Fest). Every row with a photo has a "Show photo" button that opens it below
  the row (touch and keyboard).
- `Journey` (scene 07): horizontal film strip of numbered frames, pinned while scrolling sideways,
  red progress line. Photos: USK jacket portrait (first frame), Team PATCHMOS (last frame);
  frames without a photo show the year in outline. Reduced motion: plain horizontal scroller.
- `Toolbox` ("Insert" slate): two columns, groups exactly as in the Web CV's Skills block.
  Rows dim around the hovered one (CSS only).

Files: `src/components/sections/{Awards,Journey,Toolbox}.tsx` (new), `src/config/media.ts` (new),
`src/styles/awards-journey.css` (new), `messages/*.json`.
Suggested commit: `feat: achievements list with pointer preview, film-strip journey and toolbox`
New text to review: `awards.*`, `journey.*`, `toolbox.*`.

## Phase 5: end credits, footer, polish (done)

- `Contact` as end credits: light leak at the cut, large title with accent word, filled email
  button, WhatsApp, Download CV (Web / ML for the active language), credit roll (role left,
  name or link right), dusk photo, full-width name, footer row (year, language, back to top).
  Email and phone are assembled in the browser (`ContactLink`); 0 matches in the static HTML.
- SEO: `sitemap.ts`, `robots.ts`, `[lang]/opengraph-image.tsx` (red/black card, built-in font),
  Open Graph + Twitter metadata in the layout.
- Clean-up: unused `Curtain.tsx` deleted. Uncropped screenshots (they show Faris's browser tabs
  and bookmarks) moved out of `public/` to `assets/source/screenshots/`.
- Checks: tsc + lint clean; console clean on every run; no horizontal scroll at 360 or 1440;
  reduced motion = static page; 1920 px checked for hero and Work; production build passed
  (`/en`, `/id` static); production HTML uses the once-per-session prologue rule.

Files: `src/components/sections/Contact.tsx`, `src/components/ui/ContactLink.tsx`,
`src/components/motion/LightLeak.tsx`, `src/styles/credits.css`, `src/app/sitemap.ts`,
`src/app/robots.ts`, `src/app/[lang]/opengraph-image.tsx` (all new), `src/app/[lang]/layout.tsx`,
`src/app/[lang]/page.tsx`, `src/config/site.ts`, `messages/*.json`; deleted
`src/components/motion/Curtain.tsx`.
Suggested commit: `feat: end-credits contact, footer, SEO files and final polish`
New text to review: `contact.*`, `footer.*`.

## TODO for Faris

- Confirm "ACC 84.17%" for SmartInsect (shown in the app's own header); not quoted on the site.
- Fasilkom Fest poster (`fasilkom-fest-juara1.png`) says "UPNVJ"; CV and certificate say
  UPN "Veteran" Jawa Timur. The site follows the CV. Please confirm.
- No photos for DAC Find IT! 2026 and PIA XXVIII (rows show no preview).
- Journey "Team PATCHMOS" frame: confirm caption and that everyone in the photo agrees to it.
- Cutouts are soft on retina (540 px hero cutout, 500 px standing cutout); larger sources wanted.
- Final Vercel URL (`src/config/site.ts`), CSIRT BPMA text, and all copy marked above.
- No videos exist; Work uses still screenshots with slow zoom.

## Not tested yet

- Real touch devices and real trackpads (prologue skip, tap-to-flash, pinned scenes feel).
- Lighthouse (performance, accessibility), LCP.
- Tablet widths (768-1024), short desktop screens (< 640 px tall: Work falls back to stacked).
- Keyboard walk through every link, screen reader pass, light leak and whip timing by eye.

## Tools added on 18 Nov (Faris's request)

Installed for this project only (local scope, nothing committed):
- Claude Code plugins: `caveman`, `ui-ux-pro-max`, `impeccable` (`claude plugin ... --scope local`).
  Caveman auto-starts terse "caveman" replies each session; turn off with
  `claude plugin disable caveman@caveman --scope local`.
- MCP servers in `~/.claude.json` for this project: `21st` (API key stays out of the repo),
  `motion`, `motion-plus` (needs a Motion+ sign-in).
- Motion skill copied to `~/.claude/skills/motion` (what `npx motion-ai` would do; it refuses to
  run without a terminal).
- npm: `motion` and `animejs` added to `package.json`, not imported anywhere. GSAP already does
  everything the site needs; recommend `npm uninstall motion animejs` unless a use appears.
- Impeccable telemetry turned off (`~/.impeccable/config.json`).

Applied from them:
- Impeccable scan (source: 0 issues; rendered page: findings triaged). Kept on purpose because
  ARAH_KREATIF asks for them: scene slates above headings, Instrument Serif accent words,
  roles marquee, maroon glow, film perforations. The "1.2:1 contrast" hits are the bridge words
  in their dim pre-scroll state. Fixed: stragglers (`text-wrap: pretty` on p/dd/li).
- UI/UX Pro Max UX guidelines checked (reduced motion, motion budget, touch targets, hover vs
  tap): the site already meets them.
- KAMUS rule "will-change only while animating": removed permanent will-change from the bridge
  iris (huge GPU layer) and from every RevealText word.
- Verified the iris fix: it now opens from the accent word at 1440 and 360.

## Round 6 (18 Nov): palette, fonts, Process and credits redesign

Faris's feedback: Work colours left the palette, cream background felt too far from red/black,
too many fonts, ghost figure on the red hero frame, "How I work" and end credits looked bad.
Faris chose steel blue as the companion colour (amber #E8A84C was rejected).

- Palette (tokens in `globals.css`): black #0A0A0A, surface #141414, blood #3A0A10,
  maroon #7A0F1B, red #E11D2E, red-soft #FF4D5A, cream #F5F1EA (text only, no longer a
  background), steel #9FB3C2 (labels, frame numbers, thin rules), steel-deep #141B20 (one Work
  scene). Cream as a scene background is gone.
- Fonts: three only. Instrument Serif removed; accent words are red (`.accent`).
- Hero: the figure no longer fades; the full red frame ends as a poster.
- About: blood background, iris is blood too, secondary text tinted from the hue.
- Work: scenes in maroon / steel-deep / blood / black, each with the red monolith slab behind the
  device (echo of the hero).
- Process: rebuilt as one pinned storyboard frame that cuts hard between four shots; the line
  drawings redraw on every cut with anime.js (`svg.createDrawable`); index lights the active step;
  red meter. Reduced motion: plain grid.
- End credits: centred roll on one axis (roles in steel, names right), rolling up slightly faster
  than the page (`Drift`), CTAs centred, then a last full-red frame with the name in black and the
  figure (answers the hero). Photo of Faris at dusk no longer used here.
- Motion (`motion` package) springs for the magnetic buttons, the cursor dot and the award photo
  preview (`src/lib/spring.ts`); each element is animated by one library only.
- Scene counter (`SceneHud`) in the corner replaces the labels above headings (impeccable bans
  kickers): always on on desktop, flashes ~1.8 s on each cut on phones.
- Marquee pauses off screen; scrollbar and caret themed.
- Deleted: `SceneLabel.tsx`, `CutIn.tsx`. Kept `motion` and `animejs` (both now used).
- Impeccable scan: 4 findings left, all intentional (dim pre-scroll words, marquee, maroon glow).

Suggested commit: `feat: red-black-steel palette, storyboard process, end-credits roll, spring interactions`

## Round 7 (18 Nov): reference-led redesign of weak scenes

Faris: red hero end looked pointless, marquee band should be dark, About photo too small/far and
background weak, Process drawings meaningless, Work design disliked, Work->Achievements empty,
end credits and the last red frame ugly, steel palette not visible enough.

- Hero end: once the screen is red, FARIS/ZAIN slide off like a curtain and the figure steps
  down out of frame, leaving a clean red stage for the bridge sentence.
- Bridge: the roles marquee is a black strip (cream words, steel outlines, red marks).
- About: dark steel background (#141B20), figure ~95% of screen height in front of a red slab,
  standing on the scene's bottom edge; iris is steel.
- Process: each step backed by real evidence with its picture (MosqRisk, Fasilkom Fest 1st place,
  CSIRT BPMA, PHOM); title letters assemble on every cut (anime.js `splitText`); bottom bar is
  index + progress. New copy: `process.proof`, `process.steps[].proof`, `.alt` (review).
- Work (refs 01/02): device large in the middle, name left, role right, points along the bottom;
  scenes alternate red-light and steel-light gradients; no slab, no black fade at the end.
- Closing (refs 03/05): full red block, one large line, one large black "Email me" button that
  fills cream; black panel with email/WhatsApp/LinkedIn/GitHub, both CVs, footer line.
  Removed: centred credit roll, last red name frame, `Drift.tsx`, `LightLeak.tsx`.

Suggested commit: `feat: reference-led redesign of hero end, about, process, work and closing`

## Round 8 (18 Nov): Work motion

Faris liked the Work layout but not its motion. Replaced the whip pan (slide + skew) with a push:
the next scene slides in over the current one (1 s, expo.inOut) while the old one drifts back 30%
and dims; then the device swings in on a slight 3D turn, the kicker/name rise, role and details
follow (staggered). Entrances are pre-built paused so nothing flashes. Pointer tilt is a Motion
spring (`SPRING.tilt`, max 5 deg) with one perspective only (the old double perspective caused the
heavy distortion). The device is capped by screen height so it never runs into the details row.

## Round 9 (18 Nov): one device and one gesture per project

All four projects used the same tilted laptop. Now (`Project.device` in `src/config/projects.ts`,
`Device` in `Work.tsx`):
- MosqRisk: laptop, the lid opens from closed on entrance.
- PHOM: browser window, the camera moves in on the AI examiner's chat panel (`focus`), holds,
  pulls back.
- SmartInsect: monitor on a stand, a red scan line sweeps the screen once.
- CSIRT BPMA: tablet, the screen is uncovered from the top like a case file.
Devices are front-on (no static 3D turn); the pointer makes the device float a few pixels on a
spring instead of tilting. Scene light gradients smoothed (no visible oval edge). The corner
counter moved to the top right and hides over Work (Work has its own slate and counter).

## Round 10 (18 Nov): Work as one continuous take

Faris: switching felt like "scrolling while nothing moves", PHOM gesture weak, wanted one
connecting animation across the four projects instead of slide changes.
- Large screens: the four scenes stand side by side on a reel (`.work-reel`, 400% wide). One
  scrubbed timeline (scrub 0.6) moves the camera along it: power2.inOut between projects, so it
  slows at each one but never stops. Track shortened to 380svh.
- A red thread runs the length of the reel with a node per project ("01 / MOSQRISK ANALYTICS"),
  drawn as the camera travels; nodes light up when reached.
- Parallax depth per scene: huge faint project number behind (±38vw), device (±16vw), name and
  role (±7vw); copy fades in on arrival and out on leaving.
- Gestures are scrubbed with the scroll: laptop lid opens, PHOM's chat panel lifts out of the
  dimmed screen (same screenshot cropped to that region, so it lines up exactly), monitor scan
  line, tablet uncover.
- Phones: stacked scenes, same gestures time-based on arrival.

## Round 11 (18 Nov): through the screens

Faris chose option 1 (camera through the screen). Pinned Work (large screens) is now one scrubbed
timeline (track 400svh): each scene holds (gesture plays: laptop lid opens, PHOM chat panel lifts
out and settles back, monitor scan line), then the camera dives into the device screen until the
screenshot fills the frame (`.work-inner` scaled from offsets, so measurements ignore transforms),
hard-cuts at full frame to the next screenshot, and pulls back out of the next device while it
turns from -22deg to face the viewer (the light 3D touch Faris asked about; no 3D library). Copy
fades out before each dive and back in after. Red thread at the top marks progress; nodes light up
on arrival. Phones keep the stacked version. A real 3D laptop (three.js + model) was declined:
heavy for the Lighthouse target, and spinning devices make screenshots hard to read.

## Round 12 (18 Nov): 3D laptop stage

Faris: the screen dive felt stiff ("just zoom in/out"); asked to drop any rule that stands in the
way of a better portfolio. Added three.js (pinned 0.182.0: 0.183 logs a THREE.Clock deprecation
from R3F), @react-three/fiber 9, @react-three/drei 10.
- `src/components/work/LaptopStage.tsx`: a laptop built from shapes (base, keyboard well,
  trackpad, hinged lid, screen showing the project screenshot), key + fill light, red and steel
  rim lights, contact shadow. Loaded with next/dynamic (ssr false) only on large screens, renders
  only while Work is near the viewport.
- Work (pinned): GSAP scrubs a target state (spin, tilt, lid, x, y, screen index); the laptop
  eases toward it every frame (exponential damping), breathes a little, and leans to the pointer.
  Between projects: lid closes, full turn while rising and swinging aside, screen swaps while it
  faces away, lid opens; copy and scene light crossfade with it. Track 400svh.
- The CSS devices stay as fallback until the 3D stage is ready, and on phones/reduced motion.

## Round 13 (18 Nov): no empty red between hero and bridge

Faris approved Work (scene 05). Fixed the empty red screen after the hero:
- The bridge now starts at the top of the page under the hero (`margin-top: -hero height`,
  z-index below the hero; hero pin has an opaque background). When the name splits and the figure
  steps out, the hero pin fades (`autoAlpha` at 0.84-1.0 of its timeline) onto the bridge
  sentence, already in place in its dim state. The bridge's own scrub starts only after the hero
  (`start: top+=heroScroll`).
- Bug fixed: with `invalidateOnRefresh`, only the first bridge word started dim; now all start at
  0.18 and fill left to right, also when scrolling back.
- Bridge removed from the corner counter (it has its own slate).

## Round 14 (18 Nov): clean handover, About in one screen

- Hero exit sequenced: name halves and figure leave completely (0.64-0.84 of the hero timeline),
  then the plain red frame fades (0.88-1.0) onto the bridge's dim sentence. No more name or head
  showing through the sentence.
- About (desktop): exactly one screen (`min-height: 100svh`), text centred on the left (lead
  smaller: up to 3.75rem), figure absolutely positioned on the bottom edge on the right at
  `100svh - 4.5rem` tall in front of its red slab. Checked at 1440x900 and 1920x1080. Phones keep
  the stacked layout.

## Round 15 (18 Nov): standing cutout halo

The standing cutout (`faris-berdiri-cutout.png`, About) kept opaque grey/white chunks of the old
white background around the hair, plus a white gap between arm and body. Cleaned with a NumPy pass
(`~/.cache/portofolio-shots/defringe2.py`): only rows above the eyes, only within ~30 px of the
edge, only neutral grey pixels brighter than the hair become transparent; floating islands and the
faint old contour removed; the arm gap made transparent. Eyes, skin and shirt untouched. Original
kept at `assets/source/cutouts/faris-berdiri-cutout.original.png`. Cleared `.next/*/cache/images`
so next/image serves the new file. Hero cutout was already clean.
Open question to Faris: keep or remove the Process ("How I work") section.

## Round 16 (19 Nov): Process removed; Achievements, Journey, Toolbox, Contact rebuilt

- Process ("How I work") deleted (component, copy, evidence photos, styles). Scenes renumbered:
  Work 04, Achievements 05, Journey/Toolbox 06. `process-work.css` became `work.css`.
- Achievements: rank in very large outline type (`awards.items[].rank`, new copy to review),
  category as the heading (full result kept for screen readers), row fills red from the left on
  hover, photo follows the pointer in WebGL and bends with its speed plus a small RGB split
  (`src/components/three/PhotoTrail.tsx`, fine pointers only). Touch keeps "Show photo".
- Journey: a 3D film reel in CSS 3D. Frames stand on a large cylinder; scrolling (pinned) turns
  it; the front frame is bright, side frames dim; `[0X/07]` counter follows.
- Toolbox: four rows of very large type running in alternating directions; scroll velocity
  speeds them up and reverses them; the hovered row slows to a stop and lights up.
- Contact: red velvet curtain in WebGL behind the closing line (`CurtainStage.tsx`,
  `CurtainLayer.tsx`): folds sway, pointer pushes the cloth. Channels as large rows that fill red;
  two CV cards; footer line. `ContactLink` got `rowLabel` (no function props across the
  server/client boundary).

## Round 17 (19 Nov): photo crop and contact sizes

- Journey photos now carry a focus point (`journeyPhotos[].focus` in `src/config/media.ts`);
  PATCHMOS uses `50% 60%` so all five people, heads included, fit the 4:3 frame.
- Contact rows were too large: values now max 2rem (were 3rem), slimmer rows, CV cards 6.5rem.

## Round 18 (19 Nov): film ribbon (Journey) and compact contact panel

- Journey (motion allowed): WebGL film strip (`src/components/three/FilmRibbon.tsx`). One long
  strip winds in gentle swings through depth with a light twist; each frame is a patch of the
  same strip (bends with it), spaced by arc length; frame textures are drawn on canvases (photo
  with its focus point or month/year, perforations, period, role, org, detail) using the page's
  own fonts. The camera flies along the strip with the pinned scroll (eased), leans with the
  pointer, fog fades the far end. CSS reel stays as fallback (reduced motion, before WebGL is
  ready) and in the accessibility tree.
- Contact panel under the curtain made small: four compact columns (label over value) and two
  small CV buttons; footer line unchanged. If Faris dislikes the ribbon, next try: tunnel.

## Round 19 (19 Nov): fuller film frames

- Frames without a photo now carry a title card: the place's short name huge (USK, LAB, KKN, PKM,
  HMIF, BPMA, PATCHMOS; new copy `journey.items[].mark`), red fill with an offset cream outline
  like a misregistered print, date above, faint scan lines. The BPMA frame shows the CSIRT
  screenshot (`journeyPhotos[5]`). Frames shortened (texture 1024x1240) so captions fill them.
- Huge outlined year behind the strip, top right, changes with the frame in front.
- Canvas text: wait for `document.fonts.ready` and add generic fallbacks; IBM Plex Mono drew as
  serif before.
- Corner counter now picks the scene from real section positions on every scroll (it said
  TOOLBOX while Journey was pinned).

## Round 20: Journey, tunnel take (for comparison)

- `src/components/three/FilmTunnel.tsx`: the camera flies down a tunnel lined with film strips (the frames' own pictures in miniature, grey with a steel wash). Red and steel light rings pass by, dust drifts in the light, and a projector glow sits at the far end. Each frame hangs across the tunnel and opens like double doors as the scroll moves on; the camera banks with the travel speed, and the walls turn slowly.
- `src/components/three/film-frame.ts`: the item type and `drawFrame` are now shared by both takes (moved out of `FilmRibbon.tsx`).
- `Journey.tsx`: `?reel=tunnel` shows the tunnel, otherwise the ribbon (`TODO(faris)`: keep one and delete the other). CSS: `.journey.is-tunnel` hides the background year and adds dark bands at the top and bottom.
- Verified at 1920x1080 and 360x740 (touch). Console clean, lint and tsc clean.
- Round 20b, after Faris's feedback ("jangan petak, kaku"): replaced the straight cylinder and its light rings with a vortex. There are two layers of helical film strips (inner steel, 4 strips; outer red, 6 strips) that turn in opposite directions, and their radius swells and narrows along the tunnel. Thin red and steel light streaks run along them toward the camera, faster while scrolling. The strip text now reads the right way round.
- Round 20c ("lebih bergerak"): the tunnel now snakes along a path (`BEND`, applied in the vertex shader to the walls, streaks and dust, and in JS to the frames, camera and glow). The camera follows the bends, rolls through each move between frames, banks into the bends and widens its FOV with speed (warp). The frames float, sway and turn toward the pointer. The vortex spins faster.
- Round 20d: the "livelier ribbon" try (flutter, reels in the background, a swinging camera, dust) was too dramatic for Faris, so `FilmRibbon.tsx` is back to the calm version from Round 19. The only change kept is that it imports from `film-frame.ts`.

## Round 21: hero portrait lens removed

- Faris found the round red and halftone "lens" over the portrait ugly. Removed it from `Hero.tsx` (the mouse window and the touch tap-flash), from `Portrait.tsx` (the `layers` prop and `LAYERS`), from `page.tsx` and from `globals.css` (`.portrait-lens*`). The mouse parallax and the red light across the name stay.
- `public/img/faris-cutout-halftone.png` and `faris-cutout-red.png` are no longer referenced; Faris decides whether to delete them.

## Round 22: Achievements hover simplified, smaller type

- Awards, option A: the WebGL photo trail is removed (`src/components/three/PhotoTrail.tsx` deleted). On hover the row fills red and the rank turns solid black. Photos open only through the "Show photo" button, under the row.
- Sizes: the award rank goes from max 11rem to 7rem, the award title from max 3.4rem to 2.6rem, and the row padding on desktop from 2rem to 1.5rem. Toolbox items go from max 8.5rem to 5.5rem. At 1920x1080 the four awards and the four toolbox rows each fit on one screen.

## Round 23: closing scene as a film end card

- Layout (`Contact.tsx`, `credits.css`): a top bar with the slate (`Scene 07` / `Adegan 07`), "FIN" and the live local time (`LocalTime.tsx`, Asia/Jakarta, WIB). The closing line is a left-aligned poster across the width with no text shadow, and the accented word is drawn in cream outline. A bottom bar holds the email CTA (smaller) and the place. `page.tsx` passes `slate`.
- Curtain shader (`CurtainStage.tsx`): darker, with velvet pleats (rounded ridges and creases in shadow), a stage spot from above that falls off to the wings, and fine vertical threads plus grain.
- Verified at 1920x1080 and 360x740. Console clean.
- Round 23b: Faris wanted the old layout back and only the background changed. The end-card layout is reverted (`LocalTime.tsx` deleted, `slate` prop removed). The curtain keeps the new pleated velvet (crisp folds, creases in shadow, threads and grain) at the original bright red. The title text shadow stays off, because the reveal's line masks clipped it into dark boxes.
- Round 23c: Faris chose "credits roll" for the closing background. `CreditsRoll.tsx` (CSS only) rolls film credits up behind the line, built from the existing copy (`rollFrom(dict)`): projects and roles, journey, awards, toolbox. They sit in faint two-column rows on a centre gutter and thin out behind the title; under reduced motion they stand still. The red block also gets film grain and a dark vignette. `CurtainLayer.tsx` and `CurtainStage.tsx` are no longer used (kept until Faris decides).
- Round 23d: Faris disliked the credits roll, so the curtain is back. `CreditsRoll.tsx` is deleted and its CSS (grain, vignette, roll) removed; `CurtainLayer` is used again with the pleated velvet from 23b.
- Round 23e: the curtain looked blurry. The cloth normal is now worked out per pixel in the fragment shader (the shared `foldsGlsl`), so the creases stay sharp. The thread noise, which read as blur streaks, is removed, and the DPR cap goes from 1.5 to 2.
- Round 23f ("kaku"): the cloth is more natural now. Pleats are uneven (warped x) and lean as they fall. The top is held and the hem hangs freer. A breeze moves across in slow travelling waves, and the pleat depth swells with it. The pointer push is a little wider.
- Round 23g ("kayak cuma png"): the curtain is lit by a moving stage spotlight (`uLight`). It follows the pointer over the cloth and otherwise sweeps slowly from side to side, with a light pool and a velvet glint on the ridges. The breeze is quicker and a little larger.
- Round 23h: no motion of its own any more (breeze, light sweep and `uTime` removed). The curtain hangs still and moves only with the pointer. The pleats near it are dragged by its sideways speed (`uDrag`, easing back), the cloth dents under it, and the spotlight follows it, resting above centre without a pointer. Verified: two idle frames 2 s apart are pixel-identical, and hovering shifts the pleats and the light.

## Round 24: live at https://fariszain.vercel.app; refresh behaviour

- The site URL was already `https://fariszain.vercel.app` in `site.ts`; the TODO is removed.
- The prologue now plays on every full load, in production too (the per-session `sessionStorage` flag is removed). It still does not replay on client navigation (language switch) or with reduced motion.
- A refresh always starts at the top. The inline head script sets `history.scrollRestoration = "manual"`, drops a leftover `#section` from the URL and scrolls to 0.
- Verified on a production build (`next start`). `/id#work`, scrolled to 2500 and reloaded, comes back at scrollY 0 with the URL `/id`, and `data-intro` is "play". `npm run build` passes.
- Round 24b: during the prologue, moving the mouse took the projector spot over entirely (k → 1), so the scripted path was hidden and the intro looked stuck at the cursor. Now the pointer only pulls the spot 20% of the way toward it (k → 0.2), and the name → face → lights path always plays.
- Round 24c: Faris wants the mouse to have no effect during the prologue. The torch handler is removed (`onTorch`, `hx/hy/k`), so the spot follows only the timeline. The skip inputs (click, key, wheel, touch) stay.

## Round 25: Bridge sentence tidied

- `.bridge-line` gets `text-wrap: balance`. EN now reads "From the first sketch to / the live server, I build / the whole web product." with no short last line and no line ending on "the".
- `.bridge-pin` padding: 4.5rem at the top (the slate), and at the bottom the black strip's own height. The sentence is centred in the red between the two.
- Verified on a production build at 1920x932 (EN, ID) and at 360x740.
- Round 25b: Faris preferred the original, so the bridge changes are reverted (no `text-wrap: balance`, padding back to `0 var(--gutter) 6rem`).

## Round 26: phone pass

- Hero on phones and tablets (`globals.css`, below 64rem) is now a poster. The name is a little smaller (`min(34vw, 18svh)`) with the tagline and button under it across the width. The figure is large and centred at the bottom, in front of a centred slab (40vw by 44svh) that starts below the button; the figure is nudged right so the head lines up with the slab. The typed credits are hidden here, since the header names Faris. Checked at 390x844, 360x740 and 768x1024.
- No blank screen after the iris (all widths, motion only). The bridge is one screen taller (`+300svh`) and its timeline ends one screen before the pin does (`end: bottom-=innerHeight`). About (`z-index: 2; margin-top: -100svh`) slides up over that last screen, which the iris has just filled with the same colour.
- Journey ribbon on phones (aspect < 0.8): the frame fits 90% of the width instead of 70%.
