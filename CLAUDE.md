# Portfolio site — how it works

Static GitHub Pages site (`.nojekyll`, no build step). Push to `main` = deploy to https://dohyuny7.github.io/.

## Layout

- `index.html` — landing page (bio, headshot at `_site-assets/headshot.jpg`).
- `projects.html` — card grid. Each card is hand-written HTML: image, tag, title, 1–2 sentence blurb. Card images are cropped to 4:3 to fill the card, so point them at an unpadded figure (no baked-in margins). Unfinished projects use `card card-pending`.
- `<project>/index.html` — identical shell for every project; only `<title>`, `<meta name="description">` and `data-md="./<project>.md"` differ.
- `<project>/<project>.md` — the writeup. `_site-assets/site.js` fetches it and renders it with `marked`.
- `<project>/figures/` — images and video for that project.
- `site-manifest.md` — project order and status (source of truth). `README.md` is an older working-notes file and partly stale (old `writeup.md` naming).

## Rendering rules (site.js)

- Figures are capped at 460px tall and centered; click any figure to enlarge.
- 2–3 image lines back to back render as one row (`.img-pair`). Use for comparisons (photo vs CFD, before/after).
- `![alt](src "right")` or `"left"` floats a figure beside the text that follows it; add `narrow` for portrait photos (`"right narrow"`). To make a tall photo match short text, crop it inline with `crop` (4:3 window) or `square`, and shift the window with `y60` (60% down); the lightbox still shows the full photo. Example: `"right crop y60"`. Use when the next paragraph(s) discuss that figure and are long enough to fill its height; keep wide plots and detailed CFD renders centered. A float stacks under an earlier float on the same side, so don't float two figures close together. On phones floats become full width.
- Video: `<video class="fig-video-right" ...>` floats a clip beside text.
- Raw HTML works in the markdown (used for `<video autoplay loop muted playsinline>`).
- Page `<title>` is taken from the markdown's `# H1`.
- Tables via GFM.

## Adding or updating a project (photos + summary from Dohyun)

1. Copy figures into `<project>/figures/`, renamed per `site-manifest.md`: lowercase, hyphenated, descriptive; sequential steps get `01-`, `02-`; `.jpg` not `.jpeg`; video `.mp4`. Downscale large photos (`sips -Z 2400 file.jpg`) — phone JPGs are 4–7 MB.
2. New project: copy `hpc-pipeline/index.html` to `<project>/index.html`, change title, description, `data-md`.
3. Write `<project>/<project>.md` in this shape:
   ```
   ![hero alt](figures/hero.jpg)

   # Title

   **Berkeley Formula Racing - B27 - tools/software**
   One line of setup detail (mesh size, method, etc.)

   Intro paragraph: the problem, constraints, what I did.

   ## Findings / process sections, figures inline

   ## Result   (the decision or outcome it drove)
   ```
4. Add or update the card in `projects.html` (move it out of `card-pending` when done); update `site-manifest.md` status.
5. Preview: `preview_start` with the `site` config in `.claude/launch.json` (port 8780; 8765 is taken by another app). Markdown is fetched, so `file://` won't work.

## Writing voice

Run any new or rewritten prose through `/humanizer:humanizer`. It must not read as AI-generated; keep a semi-professional tone matched to the existing writeups.

First person, plain and technical, figure-led, 600–1000 words. State numbers with units, half-car vs full-car, reference conditions on CFD pages. Say what was owned vs contributed. State limitations and open questions honestly instead of overclaiming. No marketing language.
