# The Hard Part — website

Landing page for *The Hard Part* podcast, deployed as a Cloudflare Worker with static assets.

- `public/` — the site: `index.html` (brand, searchable episode list, host) and `bill.jpg`.
- `src/worker.js` — serves `/episodes.json` from the podcast RSS feed (cached 30 min at the edge); everything else is served from `public/`. New episodes appear automatically, no redeploy needed.
- `wrangler.jsonc` — Worker config.

## Deploy

Connected to Cloudflare Workers Builds: every push to `main` runs `npx wrangler deploy`.

## Local preview

```
npx wrangler dev
```
