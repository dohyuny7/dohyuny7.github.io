# Portfolio site — how it works

Static GitHub Pages site (`.nojekyll`, no build step). Push to `main` = deploy to https://dohyuny7.github.io/.

## Layout

- `index.html` — landing page:
  - interactive smoke-rake hero (`_site-assets/smoke.js`, images in `_site-assets/hero/`)
  - Work tiles (`#work`), each a photo plus a CFD image, linking to `project.html?p=<project>`
  - About section, with the headshot at `_site-assets/thumbs/headshot.jpg` (original: `_site-assets/headshot.jpg`)
- `project.html?p=<project>` — the project page used by the landing page. It renders `<project>/<project>.md` in the
  new style. The project list and the prev/next titles are `PROJECTS` and `TITLES` in that file.
- `404.html` is the not-found page; `_site-assets/drawing.css` (title-block footer, type polish, page transitions) is shared by it, the landing page and the project page. The footer's REV is set by hand.
- `dohyun-yang-resume.pdf` is the résumé linked from the nav, contact section and footer. Replace the file in place to update it.
- `projects.html` redirects to `/#work`. `<project>/index.html` is the short, shareable link for a project: it carries that project's link-preview tags (image in `_site-assets/og/<project>.jpg`, 1200×630) and redirects to `/project.html?p=<project>`, which shows `/<project>/` in the address bar. `sitemap.xml` lists the project pages.
- `_mock/` is local-only (git-ignored): the staging copy of the landing page, the hero design notes and `HANDOFF.md`.
  Edit the mock, preview it at `/_mock/index.html`, then run `sh _mock/publish.sh`. That writes `index.html`, `project.html`,
  `_site-assets/smoke.js` and `_site-assets/hero/` with the paths rewritten. It does not commit.
- `<project>/<project>.md` — the writeup. `_site-assets/site.js` fetches it and renders it with `marked`.
- `<project>/figures/` — images and video for that project.
- `site-manifest.md` — project order and status (source of truth). `README.md` is a short overview plus writing conventions and open questions.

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
2. New project: copy `hpc-pipeline/index.html` to `<project>/index.html` and change the title, description, slug and og image. Make the og image from the tile photo (1200×630 crop). Add the page to `sitemap.xml`.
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
4. Add or update its tile in `_mock/index.html` `#work`. Tile images over ~300 KB get a ≤1400 px copy in `_site-assets/thumbs/` (`sips -Z 1400`), and every tile `<img>` gets `loading="lazy"`. Add the slug to `PROJECTS`, `TITLES`, `HERO` (its first image) and `SPEC` (the spec block's cells and three headline numbers) in `_mock/project.html`, then run `_mock/publish.sh`. Update `site-manifest.md` status.
5. Preview: `preview_start` with the `site` config in `.claude/launch.json` (port 8780; 8765 is taken by another app). Markdown is fetched, so `file://` won't work.

## Writing voice

Run any new or rewritten prose through `/humanizer:humanizer`. It must not read as AI-generated; keep a semi-professional tone matched to the existing writeups.

First person, plain and technical, figure-led, 600–1000 words. State numbers with units, half-car vs full-car, reference conditions on CFD pages. Say what was owned vs contributed. State limitations and open questions honestly instead of overclaiming. No marketing language.
