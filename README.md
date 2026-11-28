# The Hard Part — website

Static landing page for *The Hard Part* podcast, hosted on Cloudflare Pages.

- `index.html` — the whole site (brand, searchable episode list, host).
- `bill.jpg` — host photo.
- `functions/episodes.json.js` — Pages Function that reads the RSS feed and serves `/episodes.json`, cached for 30 minutes. New episodes appear automatically; no redeploy needed.

## Deploy (one time)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
2. Build settings: framework preset **None**, build command empty, output directory `/`.
3. Optional: Custom domains → add your domain.

Every push to `main` redeploys.

## Local preview

```
npx wrangler pages dev .
```
