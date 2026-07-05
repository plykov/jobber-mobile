# jobber-mobile

Smartphone front-end for the [jobber](https://github.com/plykov/jobber) job
pipeline — an installable PWA that lets you review the daily digest, shortlist,
mark applied, and draft cover letters from your phone.

**This repo is a build output. Do not edit it by hand.** Its source of truth is
the `mobile/` folder in the `jobber` repo; changes are pushed here by
`export_mobile.py --shell`. Editing files here directly will be overwritten on
the next export.

## How it works

- **This repo** hosts only the generic app shell (`index.html`, `sw.js`,
  `manifest.webmanifest`, `icon.svg`) — no personal data — served free via
  **GitHub Pages**.
- Your **digest, profile, cover-letter templates and tracker state** live in a
  **private GitHub Gist**. The app fetches them at runtime using a fine-grained
  token you paste once, in the app's Set-up tab (stored only in your browser).
- The `jobber` pipeline (local run or daily GitHub Actions cron) writes
  `digest.json` + `bundle.json` into that gist. The phone reads them; your
  Tracker actions write `state.json` back, so phone and laptop stay in sync.

## One-time setup

1. **Enable Pages:** repo Settings → Pages → Source = "GitHub Actions". The
   `deploy-pages` workflow publishes on every push to `main`.
2. **Create the private data gist:** at <https://gist.github.com> create a
   *secret* gist with two files, `digest.json` and `bundle.json`, each
   containing `{}` for now. Save and copy the gist ID from its URL
   (`https://gist.github.com/<you>/<THIS_IS_THE_ID>`).
3. **Create a token:** GitHub → Settings → Developer settings → Fine-grained
   tokens → *Account permissions → Gists: Read and write*. Copy it.
4. **Populate the gist** by running the pipeline once with publishing enabled
   (see the jobber repo's README → "Smartphone app").
5. **Open the Pages URL on your phone**, go to Set-up, paste the **Gist ID**,
   the **token**, and optionally your **Anthropic key**, then tap
   *Connect / Refresh*. Add to Home Screen to install it.

## Updating the app

From the `jobber` repo:

```bash
python export_mobile.py --shell ../jobber-mobile
cd ../jobber-mobile && git add -A && git commit -m "update app" && git push
```

Pages redeploys automatically; the service-worker cache version was bumped by
the export, so phones pick up the new shell on next open.
