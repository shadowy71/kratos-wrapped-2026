# Kratos Wrapped 2026

A mobile-first, 18-slide scroll story built from the supplied Kratos Racing season recap and team/racing photos. Photography appears in framed moments over a Spotify-Wrapped-style **spectral flow background** — an animated WebGL shader that streams green → red → violet → blue → cyan → white heat ribbons along the top and bottom edges while keeping the centre dark for readability. The field morphs as you move between slides, pauses when the tab is hidden, renders a static frame under `prefers-reduced-motion`, and degrades to layered CSS gradients when WebGL is unavailable. The cover retains its full-bleed racing image.

Slides are laid out as flex columns (eyebrow → copy → photo → footer) with flexible gaps, so text and photos never overlap at any viewport size. Display type is bundled as **Anton** with **Archivo** for body copy (SIL OFL, see `public/fonts/LICENSE-*`), giving identical metrics on every platform instead of relying on Impact/Arial fallbacks.

## Run locally

```bash
npm start
```

Open the local URL printed by the server. The experience is designed around a centered 9:16 portrait stage, with scroll-snap navigation, animated slide transitions, a progress indicator, and keyboard/next-slide controls.

## Deploy

Vercel is configured to build and serve a static site (no serverless function). Run `npm run build` to create the `dist/` output directory; `vercel.json` sets this as the deployment output.
