# Reference analysis

Source: ScreenRecording_11-29-2026 21-49-19_1.mp4. FFprobe reports 42.522494 seconds, 1170 × 2532, and 60000/1001 fps. This is a phone recording of a **landscape desktop website** in a social video player. The player rotates at ~4.6–4.9 seconds. Its overlays, seek bar, pointer, and rotation belong to the recording, so desktop composition drives the layout and mobile is adapted.

Reviewed 60 PNGs at 10 fps through 6 seconds and 73 at 2 fps thereafter. Rotated body frames 90° to orient the desktop viewport. Re-extracted 28.0–33.2 at 10 fps to resolve tab fades and lightbox motion. Frames and tooling are stored outside the project.

## Intro and hero

| Recording time | Observation |
| --- | --- |
| 0.0–0.4 s | Near-black full-screen intro. First icon begins to appear around 0.2–0.3. |
| 0.4–1.0 s | Three round dark tiles emerge left to right, with code, person, and globe symbols. |
| 1.0–1.7 s | First broad display line reveals from left to right. |
| 1.7–2.3 s | Second display line follows. The short site label appears beneath in a dark pill. |
| 2.4–2.9 s | Full intro is readable and holds. No percentage, counter, or progress bar in the website. |
| 3.0–3.35 s | Intro lifts upward as a horizontal edge reveals the grid underneath from the bottom. |
| 3.35–4.4 s | Main heading appears in staggered lines from low opacity, followed by copy. A photo ID drops and swings from a strap anchored above. |
| 6.5–9.0 s | Dragging the badge away from center and releasing produces visible overshoot, a swing in the other direction, and a damped settle. A monospace subtitle types in near the heading. |

Use Juno's own intro wording and label. The wide, geometric display resembles Unbounded at strong weights, with tight tracking and compact line height. Use Manrope for body and system monospace for navigation, eyebrow, typed line, chips and scroll cue. Desktop title ~60 px at a 1040 px visible site width, section headings ~38–42 px and body ~14–16 px after allowing for recording scale.

## Palette

Exact RGB samples from decoded PNGs. The grid background and text gradient naturally yield multiple values. RGBs below are selected from dominant pixels or representative detail pixels rather than estimates of the original CSS. Representative coordinates use the full 2532 × 1170 rotated frame after 6 seconds.

| Role | Hex | Sample |
| --- | --- | --- |
| Intro | #010001 | 2.4 s, clear space around intro title |
| Page and navigation | #0E0B0E | 6.0 s, between grid lines and inside navbar |
| Grid lines | #120F12 | 6.0 s, darker center grid |
| Side glow | #221F22 | 6.0 s, left edge spotlight |
| Card surface | #151215 | 11.5 s, About stat tile |
| Raised tile | #201D20 | 34.0 s, Tech Stack tile |
| Primary text | #F1EEF1 | 6.0 s, first hero title line |
| Secondary display | #807D80 | 6.0 s, second hero title line |
| Muted text | #959295 | 34.0 s, Tech Stack control region |
| Accent / solid button | #C6C3C6 | 11.5 s, Download CV fill |
| Outline and badge | #CECBCE | 6.0 s, badge frame |
| Subtle border | #231F23 | Dark panels and grid intersections, 34.0 s |

## Page sequence and interaction

- **Home**. Fixed, narrow rounded capsule with a wordmark left and Home, About, Portfolio, Contact aligned right. The active label is bright and underlined. Capsule persists through visible scroll positions and never visibly changes to a solid full-width bar. Below it, the hero is a left text/right badge composition. Small uppercase eyebrow, two oversized title lines with the second gray, typed monospace subtitle, short copy, compact chips and a centered scroll cue at the bottom. The portrait is monochrome in a pale rectangular holder. Faint square grid and soft side lighting run behind the page.
- **About** (10.5–18.0 s). Similar split, with name and copy on the left, circular monochrome portrait on the right, short callout and light/outline button pair under the copy, then three horizontal stats. Fit education and interests into the callout and nearby copy, with real counts and training hours.
- **Portfolio** (18.5–39.5 s). Centered heading/subtitle and three selections in one rounded segmented control. Projects open in a two-column detail view with low rounded panels, as seen at 21.5–26.0 s. Use a site-native project cover with verified role/results in lieu of a project screenshot. Certifications appear as image cards. Frames 29.9–30.3 s show the image scaling and fading up over a dark backdrop with a top-right close button. Frames 31.4–31.7 s show the reverse fade. At ~32.5–33.3 s, the active segment moves, the outgoing cards fade, then square icon tiles rise in with small stagger. Five tech tiles across in the observed desktop layout.
- **Contact** (39.5–41.0 s). Centered heading above two wide tinted panels, contact form on the left and a comments column on the right. Use verified contact details in that second panel, as this static portfolio has no comments backend. The heading and panels appear at different rates as the anchor scroll finishes. The recording ends before the footer. Mobile navigation and the true mobile site layout are not shown.
- **Effects**. Opening curtain, icon/line stagger, animated badge with drag and spring response, typed line, grid and soft edge light, smooth anchor scrolling, scroll-linked nav underline, content rises and fades, pill selection transition, tile stagger, hover brightness and lift, detail reveal, and certificate lightbox. No independent custom cursor, marquee, standalone scroll-progress bar, or pinned section is discernible. The exact font, hover curve, and badge spring constants cannot be measured from the recording. Compact mobile layout, hamburger disclosure and a simple footer are adaptations.

## Rebuild verification

Compared headless Chrome screenshots with the closest rotated or cropped reference frames at intro times 0, 0.5, 1, 2, and 2.4 seconds, then Home, About, Projects, project details, Certifications, the lightbox, Tech Stack, and Contact. After the first comparison, reduced the intro scale and section top spacing, corrected the badge position, enlarged the lightbox and moved its close button to the viewport corner, and changed the project detail to a full-screen split. Repeated the comparisons after those edits.

Tested with a real local HTTP server at 360, 768, and 1280 pixels, plus a 1040 × 518 desktop viewport for comparison. The intro replayed on reload, and reduced motion skipped it. Browser checks covered badge drag and settle, navigation, tab keyboard controls, dialog dismissal, the CV download, and decoding every certificate and icon. No console errors, failed requests, or horizontal overflow at tested widths.

All seven supplied icons are placed. HTML5, SQL, Figma and Canva appear in Tech Stack. The envelope, location pin and handset appear in Contact. All six JPGs in Certificates are shown and open in the lightbox. Programming (Java) NCIII is listed by title and issuer because there is no matching JPG in the supplied folder.
