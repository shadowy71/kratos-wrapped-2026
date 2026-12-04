# Kratos Wrapped 2026

A mobile-first, 18-slide scroll story built from the supplied Kratos Racing season recap and team/racing photos. Photography appears in framed moments over the neon gradient design, with the cover retaining its full-bleed racing image. The class-attendance and late-assignments slides have been removed; the story typography, graphic treatments, and motion are implemented in HTML/CSS.

## Run locally

```bash
npm start
```

Open the local URL printed by the server. The experience is designed around a centered 9:16 portrait stage, with scroll-snap navigation, animated slide transitions, a progress indicator, and keyboard/next-slide controls.

## Deploy

Vercel is configured to build and serve a static site (no serverless function). Run `npm run build` to create the `dist/` output directory; `vercel.json` sets this as the deployment output.
