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

## Role-specific CVs

Paste a job description or LinkedIn URL into Codex using the `$tailor-cv` skill. Each role uses a separate JSON file under `src/roles/`. The filename becomes the URL slug and the CV uses the site's shared layout. An optional unique `tag` adds a short link at `https://cv.kumarshantanu.com/<tag>`. The [Barclays variant](src/roles/barclays-quantitative-developer-linear-rates-4503142896.json) shows the format.

Build the site and generate the variant's A4 PDF with Chromium:

```bash
npm run generate:pdf -- <slug>
npm run preview
```

Open `/roles/<slug>/` in the preview. Commit the role JSON, PDF under `public/roles/<slug>/`, and tracked build output for deployment. On Vercel, the CV and its PDF are available at `https://cv.kumarshantanu.com/roles/<slug>/` and `https://cv.kumarshantanu.com/roles/<slug>/Kumar-Shantanu-CV.pdf`. These URLs are public and carry search indexing exclusions.

## Deploy on Vercel

Push this folder to a Git repository, then import that repository in Vercel. The included `vercel.json` uses `npm run build` and deploys `dist/`; no server-side configuration is needed. The site and `Kumar-Shantanu-CV.pdf` are both static assets.

For the editable Remotion composition, run:

```bash
npm run remotion
```
