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

## Headless CV generation

The host runs `tailor-cv.service`, which calls Codex App Server with the `tailor-cv` skill. On the Tailscale network, send an authenticated JSON request to `http://100.94.98.84:18764/v1/tailor`. The bearer token is stored on the host in `~/.local/state/tailor-cv/token`.

```bash
jq -n --rawfile job_description job.txt '{job_description: $job_description}' |
  curl --fail-with-body --max-time 600 \
    -H "Authorization: Bearer $CV_API_TOKEN" \
    -H 'Content-Type: application/json' --data-binary @- \
    http://100.94.98.84:18764/v1/tailor
```

Send `linkedin_url` in place of `job_description` to use an accessible public LinkedIn posting. Send `"publish": false` to check a draft privately. Publishing creates or updates the role on Vercel and returns `url` and `pdf_url`. A response with `status: deployment_pending` means the commit was pushed and the links are still awaiting verification.

The service uses the host's Codex login and GitHub credentials. Check its status with `systemctl --user status tailor-cv.service` and its log at `~/.local/state/tailor-cv/server.log`.

## Deploy the CV API with Jenkins

Use the `tailor-cv-deploy` Jenkins Pipeline job loaded from `Jenkinsfile` on `deploy/tailor-cv`. The pipeline runs on the built-in executor on `archmachine`. It pulls `docker.io/piperofthedawn/tailor-cv` directly from Docker Hub, deploys it with Compose, verifies a private A4 draft, and checks the public HTTPS route. Pass `CV_IMAGE` with a Docker Hub digest to deploy a specific build.

Configure these job credentials at folder or job scope where possible:

| Credential ID | Jenkins kind | Value |
| --- | --- | --- |
| `github-token` | Secret text | GitHub token with Contents write access to `piper-of-dawn/cv` |
| `cv-api-token` | Secret text | Random bearer token of at least 32 characters |

The named Docker volume `tailor-cv-state` stores credentials and keeps the Codex session across image updates. On first deployment, complete the one-time Codex sign-in shown in the Jenkins console. The pipeline retains that login across deployments and updates the GitHub and API tokens from Jenkins credentials on each build.

The container publishes port `18764` only on the Docker host's loopback interface. The public route uses [Tailscale Funnel](https://tailscale.com/docs/features/tailscale-funnel) on HTTPS port `10000`. If the agent cannot configure Funnel, an authorized Tailscale operator can configure the loopback proxy on `archmachine`:

```bash
sudo tailscale funnel --bg --https=10000 http://127.0.0.1:18764
```

After the Pipeline verifies `/health`, call `https://archmachine.tail52f8da.ts.net:10000/v1/tailor` with the same JSON API and bearer header described above.

## Deploy on Vercel

Push this folder to a Git repository, then import that repository in Vercel. The included `vercel.json` uses `npm run build` and deploys `dist/`; no server-side configuration is needed. The site and `Kumar-Shantanu-CV.pdf` are both static assets.

For the editable Remotion composition, run:

```bash
npm run remotion
```
