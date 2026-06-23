# Kumar Shantanu CV

A static browser CV authored as a Remotion composition and bundled with Vite.

## Use

```bash
npm install
npm run dev
```

Build the distributable browser files:

```bash
npm run build
```

The deployable site is written to `dist/`. Serve that directory through any static HTTP server; it includes `index.html`, compiled CSS/JavaScript, fonts, and visual assets.

Regenerate the downloadable PDF after changing CV content:

```bash
npm run generate:pdf
```

## Deploy on Vercel

Push this folder to a Git repository, then import that repository in Vercel. The included `vercel.json` uses `npm run build` and deploys `dist/`; no server-side configuration is needed. The site and `Kumar-Shantanu-CV.pdf` are both static assets.

For the editable Remotion composition, run:

```bash
npm run remotion
```
