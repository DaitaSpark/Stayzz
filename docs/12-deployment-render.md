# 12 — Deploying the Demo to Render

Goal: a public link (e.g. `https://stayzz-demo.onrender.com`) your friend can open on any phone or laptop, with no dependency on your computer.

## How it works
- Stayzz (demo) is a **static site**: Vite builds HTML/CSS/JS into `dist/`. No server, no database.
- Render watches a **GitHub repo** and redeploys automatically on every push to `main`.
- Render static sites are **free** and don't "sleep" like free web services do.

## One-time setup
1. **GitHub:** create a repo (private is fine), e.g. `stayzz`. In the project folder:
   ```bash
   git init
   git add .
   git commit -m "Stayzz spec pack"
   git branch -M main
   git remote add origin https://github.com/<you>/stayzz.git
   git push -u origin main
   ```
2. **Render:** Dashboard → **New → Blueprint** → connect the GitHub repo. Render reads `render.yaml` (below) and creates the static site.
   *(Alternative: New → Static Site, and enter the same settings by hand.)*
3. Wait for the first deploy, then share the `onrender.com` URL.

## `render.yaml` (Claude Code creates this in Phase 0, at the project root)
```yaml
services:
  - type: web
    name: stayzz-demo
    runtime: static
    buildCommand: npm ci && npm run build
    staticPublishPath: ./dist
    pullRequestPreviewsEnabled: false
    routes:
      - type: rewrite
        source: /*
        destination: /index.html
    headers:
      - path: /*
        name: X-Frame-Options
        value: DENY
```

**The rewrite rule is required.** Without it, refreshing or opening a deep link like `/room/las-vegas-the-meridian-tower-2214` returns a 404, because React Router handles routes in the browser.

## Manual settings (if not using the Blueprint)
| Setting | Value |
|---|---|
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| Redirects/Rewrites | Source `/*` → Destination `/index.html`, Action **Rewrite** |
| Node version | add env var `NODE_VERSION` = `20` |

## Optional
- **Custom domain:** e.g. `demo.stayzz.app` → Render → Settings → Custom Domains.
- **Keep it semi-private:** Render static sites have no password option. Use an unlisted URL, or add a simple "enter demo code" screen in the app (cosmetic only — not real security).

## Important demo limitation
In this phase, everything a visitor does (reports, saved rooms, points) is stored **in their own browser** (localStorage). Your friend will see the same seeded world as you, but **he won't see reports you submit, and vice versa.** Shared, live data across users comes with the real backend (e.g. Supabase) — see `11-future-roadmap.md`.
