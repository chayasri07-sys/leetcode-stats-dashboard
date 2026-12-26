# LeetCode Stats Dashboard

A responsive dark dashboard for **[Chayasri07](https://leetcode.com/u/Chayasri07/)** on LeetCode, plus a GitHub Action that keeps stat images fresh so they can be embedded in a GitHub profile README.

Built with React, Vite and TypeScript. Everything shown comes from LeetCode; if a value can't be fetched, the dashboard says **Unavailable**. No numbers are invented or hard-coded.

## Live stats (auto-updated)

<!-- LEETCODE-STATS:START -->
| Metric | Value |
| --- | --- |
| Solved | **56** (Easy 34 · Medium 22 · Hard 0) |
| Submissions | 81 |
| Acceptance rate | 88.9% |
| Ranking | #2,655,423 |
| Contest rating | Unavailable |
| Current / max streak | 12 days / 12 days |

_Last updated: 2026-12-26 05:51 UTC_
<!-- LEETCODE-STATS:END -->

![LeetCode stats](assets/leetcode-card.svg)
![LeetCode heatmap](assets/leetcode-heatmap.svg)

## What it shows

Problems solved (total, Easy, Medium, Hard, with progress bars and a ring chart) · total submissions · acceptance rate · site ranking · contest rating and global contest rank · current and longest streak · a 12-month submission heatmap with month and weekday labels, hover details and a legend.

Also: refresh button (10 s cooldown), last-updated time, links to your LeetCode and GitHub profiles, loading, empty and error states, keyboard focus styles and reduced-motion support.

## Data source and limits (please read)

| Item | Detail |
| --- | --- |
| Source | LeetCode's public GraphQL endpoint, `https://leetcode.com/graphql`. It is **undocumented and unofficial**; LeetCode can change it at any time. |
| Why a server step? | Browsers can't call that endpoint directly (CORS), so the request is made server-side by `api/leetcode.ts` (Vercel) or by the GitHub Action. |
| Secrets | None. Only public profile data is read. No keys exist anywhere in the code. |
| Request volume | One request per fetch. Vercel caches the response for 10 minutes; the Action runs every 6 hours; the Refresh button has a 10 s cooldown. |
| Streaks | **Calculated by this project** from the last 12 months of submission days (UTC), not read from LeetCode. A streak longer than a year would be cut off. |
| Acceptance rate | Accepted submissions ÷ total submissions. |
| Contest data | Only exists if you've attended a contest; otherwise shown as Unavailable. |
| Time zone | LeetCode's calendar uses UTC days, so a late-night submission can land on the neighbouring day for you. |
| Tested? | Parsing, streak maths, heatmap grid and error handling have offline tests (`npm test`). The live endpoint could not be called from the environment this project was generated in, so **your first real run is the live test**. If the shape ever changes, the dashboard shows an error instead of fake data. |

## Project structure

```
api/leetcode.ts            Vercel serverless function -> GET /api/leetcode
shared/                    Code used everywhere: config, types, LeetCode fetching, heatmap maths
scripts/                   update-stats.ts (used by the Action) + svg.ts (README images)
src/                       React app: components, hooks, API client, styles
tests/                     Offline tests (fake responses, no network)
.github/workflows/         update-stats.yml (scheduled refresh)
assets/                    Generated README images (created by the Action)
public/stats.json          Generated snapshot (fallback when live data is unavailable)
PROFILE_README_SNIPPET.md  Text to paste into your GitHub profile README
```

## Step 1 - Run locally on your Mac

1. Install **Node.js 20 or newer** from <https://nodejs.org> (choose the LTS installer). Check in Terminal: `node -v`.
2. Open this folder in VS Code (`File > Open Folder`), then open the built-in terminal (`Terminal > New Terminal`).
3. Install packages and start the app:
   ```bash
   npm install
   npm run dev
   ```
4. Open the address shown (usually <http://localhost:5173>). In dev mode the app fetches live data through a small built-in proxy.
5. Generate your README images and snapshot once:
   ```bash
   npm run update-stats
   ```
   If this prints your solved count, the data source works from your machine.

Other commands: `npm test` (offline tests), `npm run build` (production build).

## Step 2 - Create the GitHub repository

1. Go to <https://github.com/new>. Name it `leetcode-stats-dashboard` (the config assumes this; change `repoName` in `shared/config.ts` if you pick another). Choose **Public**. Don't add a README or .gitignore. Click **Create repository**.

## Step 3 - Push the project

In the VS Code terminal, inside the project folder:

```bash
git init
git add .
git commit -m "Initial commit: LeetCode stats dashboard"
git branch -M main
git remote add origin https://github.com/chayasri07-sys/leetcode-stats-dashboard.git
git push -u origin main
```

GitHub will ask you to sign in (use a Personal Access Token as the password, or sign in through the browser prompt / GitHub Desktop).

## Step 4 - Deploy the dashboard

### Option A: Vercel (recommended, gives live data)

1. Sign in at <https://vercel.com> with GitHub.
2. **Add New > Project**, pick `leetcode-stats-dashboard`, keep the detected Vite settings, click **Deploy**.
3. Copy your URL (for example `https://leetcode-stats-dashboard.vercel.app`) and put it in `dashboardUrl` in `shared/config.ts` and in `PROFILE_README_SNIPPET.md`. Commit and push; Vercel redeploys on every push.

### Option B: GitHub Pages (shows the saved snapshot)

Pages only hosts static files, so there is no `/api/leetcode`; the dashboard automatically shows `stats.json`, refreshed by the Action (it will be labelled "Saved snapshot").

1. In the repo: **Settings > Pages > Source: GitHub Actions**.
2. Add `.github/workflows/pages.yml`:
   ```yaml
   name: Deploy to Pages
   on:
     push: { branches: [main] }
     workflow_run: { workflows: ["Update LeetCode stats"], types: [completed] }
     workflow_dispatch:
   permissions: { contents: read, pages: write, id-token: write }
   jobs:
     deploy:
       runs-on: ubuntu-latest
       environment: { name: github-pages, url: ${{ steps.d.outputs.page_url }} }
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with: { node-version: 20, cache: npm }
         - run: npm ci && npm run build
           env: { VITE_BASE: /leetcode-stats-dashboard/ }
         - uses: actions/upload-pages-artifact@v3
           with: { path: dist }
         - id: d
           uses: actions/deploy-pages@v4
   ```
3. Your site will be at `https://chayasri07-sys.github.io/leetcode-stats-dashboard/`.

## Step 5 - Turn on automatic updates

1. Open the repo's **Actions** tab. If asked, click **Enable workflows**.
2. Select **Update LeetCode stats > Run workflow** once. It fetches your data, then commits `public/stats.json`, `assets/*.svg` and the table in this README.
3. After that it runs every 6 hours by itself (change the `cron` line in `.github/workflows/update-stats.yml` to adjust).
4. If a run fails (for example LeetCode is down), nothing is overwritten; the previous good data stays.

If the push step fails with a permissions error: **Settings > Actions > General > Workflow permissions > Read and write permissions**.

## Step 6 - Add the section to your GitHub profile README

1. Your profile README lives in a repo named exactly `chayasri07-sys` (create it as Public if it doesn't exist, and tick "Add a README").
2. Open `PROFILE_README_SNIPPET.md` from this project, copy everything below the comment, and paste it into that repo's `README.md`.
3. Visit <https://github.com/chayasri07-sys>. The images update whenever the Action in the dashboard repo runs (GitHub may cache images for a few minutes).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Dashboard says "No saved snapshot" | Run `npm run update-stats` (and commit `public/stats.json`) or trigger the workflow once. |
| README images are broken | The workflow hasn't run yet, or the repo is private. |
| `LeetCode is rate limiting` | Wait a few minutes. Don't lower the cron interval. |
| `No LeetCode user named ...` | Check `leetcodeUsername` in `shared/config.ts` (case matters little, spelling does) and that the profile is public. |
| Values show Unavailable | LeetCode didn't return them (e.g. no contests attended). |

## Notes

Uses only public profile data, one lightweight request at a time, with caching. Please keep it that way and respect [LeetCode's Terms of Service](https://leetcode.com/terms/).
