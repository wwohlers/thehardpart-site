// Cloudflare Worker for The Hard Part site.
// Static files in /public are served by the assets binding.
// GET /episodes.json reads the podcast RSS feed and returns a compact JSON list,
// cached at the edge for 30 minutes, so new episodes appear without a redeploy.

const FEED = "https://anchor.fm/s/119e301b0/podcast/rss";
const TTL = 1800;

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&amp;/g, "&");

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]).trim() : "";
};

const attr = (xml, name, a) => {
  const m = xml.match(new RegExp(`<${name}\\s[^>]*${a}="([^"]*)"`, "i"));
  return m ? decode(m[1]) : "";
};

// Plain-text description: first paragraph only, tags stripped, link lists dropped.
const summarize = (html) => {
  const firstPara = html.split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>|\n\s*\n/i).map((p) =>
    p.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  ).find((p) => p.length > 40) || "";
  return firstPara.length > 320 ? firstPara.slice(0, 317).replace(/\s+\S*$/, "") + "…" : firstPara;
};

async function episodesJson() {
  try {
    const res = await fetch(FEED, { cf: { cacheTtl: TTL, cacheEverything: true } });
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const xml = await res.text();
    const items = xml.split(/<item[\s>]/i).slice(1).map((chunk) => chunk.split(/<\/item>/i)[0]);

    const episodes = items.map((it, i) => {
      const title = tag(it, "title");
      const n = parseInt(tag(it, "itunes:episode"), 10) ||
        parseInt((title.match(/EP\s*(\d+)/i) || [])[1], 10) ||
        items.length - i;
      return {
        n,
        title,
        date: new Date(tag(it, "pubDate")).toISOString(),
        duration: tag(it, "itunes:duration"),
        link: tag(it, "link"),
        audio: attr(it, "enclosure", "url"),
        description: summarize(tag(it, "description")),
      };
    });

    return new Response(JSON.stringify(episodes), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": `public, max-age=300, s-maxage=${TTL}`,
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.thehardpart.io") {
      url.hostname = "thehardpart.io";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/episodes.json" && request.method === "GET") {
      return episodesJson();
    }
    return env.ASSETS.fetch(request);
  },
};
