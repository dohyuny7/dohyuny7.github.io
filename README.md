# Portfolio — Dohyun Yang

Source for https://dohyuny7.github.io/. Static GitHub Pages site with no build step; pushing to `main` deploys it.

- `index.html` is the landing page. `_site-assets/smoke.js` draws the smoke-rake hero.
- `project.html?p=<project>` renders `<project>/<project>.md` with figures from `<project>/figures/`.
- `<project>/index.html` and `projects.html` redirect old links to the new pages.
- `site-manifest.md` has project order and status. `CLAUDE.md` has the rendering rules and how to add a project.

## Conventions

- Downforce positive throughout; note where solver output differs
- State reference velocity and area on every CFD page
- Half-car vs full-car labeled explicitly on every force number
- Attribution: state per project what was owned vs contributed to
- No claim below the stated numerical noise floor

## Open questions (working notes)

- [ ] Reference velocity and frontal area for Cl/Cd normalization
- [ ] What the ~15 N Total_Aero_DF vs Total_DF difference represents (wheel lift?)
- [ ] Confirm final B27 downforce delta figure and reference speed (38% vs 48%)
- [ ] Shoot/collect oil-flow images off phone, straight-on, wide + crops
- [ ] Add force monitor CSV export to team post-processing macro (prevents §2 gap recurring)
