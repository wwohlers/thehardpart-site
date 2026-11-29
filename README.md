# The Hard Part — website

Landing page for *The Hard Part* podcast, deployed as a Cloudflare Worker with static assets.

- `public/` — the site: `index.html` (brand, searchable episode list, host), `bill.jpg`, and `og.png` (link-preview image).
- `src/worker.js` — serves `/episodes.json` from the podcast RSS feed (cached 30 min at the edge); everything else is served from `public/`. New episodes appear automatically, no redeploy needed.
- `wrangler.jsonc` — Worker config, including the thehardpart.io custom domains (www redirects to the bare domain).

## Deploy

Connected to Cloudflare Workers Builds: every push to `main` runs `npx wrangler deploy`.

## Local preview

```
npx wrangler dev
```
