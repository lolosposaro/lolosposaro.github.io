# lolosposaro.github.io

Personal portfolio site for Lorenzo Sposaro — Senior DevOps Engineer, carpenter and qualified welder.

Live at: **[lolosposaro.github.io](https://lolosposaro.github.io)**

---

## What it is

A single-page portfolio built around a vertical-scroll timeline mixing Globant career history with personal projects (homelab, rodada, hace-tu-parrilla) and a dark-default theme with a manual toggle.

See `docs/superpowers/specs/2026-12-31-portfolio-v3-design.md` for the full design, and `CLAUDE.md` for how the codebase is organized and how content gets sourced.

## Stack

Next.js (App Router, static export), React, TypeScript, Tailwind CSS v4, Motion, Vitest.

## Running locally

```bash
npm install
npm run dev       # dev server at http://localhost:3000
npm test          # Vitest
npm run build     # static export to out/
```

### Docker

```bash
docker build -t portfolio .
docker run -p 8080:80 portfolio
```

Builds the Next app and serves the static export (`out/`) via `nginx:alpine`.

## Deployment

GitHub Pages serves `main`'s root via its legacy (Jekyll) build. `v3` is the active development branch; at cutover, `out/`'s contents replace `main`'s root, and nothing in the GitHub Pages configuration itself changes.
