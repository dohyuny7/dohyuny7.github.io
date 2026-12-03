# Portfolio site — how it works

Static GitHub Pages site (`.nojekyll`, no build step). Push to `main` = deploy to https://dohyuny7.github.io/.

## Layout

- `index.html` — landing page (bio, headshot at `_site-assets/headshot.jpg`).
- `projects.html` — card grid. Each card is hand-written HTML: image, tag, title, 1–2 sentence blurb. Unfinished projects use `card card-pending`.
- `<project>/index.html` — identical shell for every project; only `<title>`, `<meta name="description">` and `data-md="./<project>.md"` differ.
- `<project>/<project>.md` — the writeup. `_site-assets/site.js` fetches it and renders it with `marked`.
- `<project>/figures/` — images and video for that project.
- `site-manifest.md` — project order and status (source of truth). `README.md` is an older working-notes file and partly stale (old `writeup.md` naming).

## Rendering rules (site.js)

- Two image lines with no blank line between them (or back to back) render side by side (`.img-pair`). Separate with a paragraph to stack full-width.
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
