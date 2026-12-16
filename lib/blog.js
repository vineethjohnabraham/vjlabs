// Your Medium posts, copied into the site so readers stay on vjlabs.xyz.
// - sync(): reads the Medium RSS feed, cleans each post's HTML, downloads its images to
//   public/blog/img/, and saves it under content/blog/. Posts already saved are kept, so the
//   archive grows over time even though Medium's feed only ever lists the latest 10.
// - list() / get(slug): read what's saved.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, "content", "blog");
const IMG_DIR = path.join(ROOT, "public", "blog", "img");
const INDEX = path.join(DIR, "posts.json");

const readIndex = () => { try { return JSON.parse(fs.readFileSync(INDEX, "utf8")); } catch { return []; } };
const list = () => readIndex().sort((a, b) => String(b.date).localeCompare(String(a.date)));
const safeSlug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 120);
function get(slug) {
  slug = safeSlug(slug);
  const meta = readIndex().find((p) => p.slug === slug);
  if (!meta) return null;
  try { return { ...meta, html: fs.readFileSync(path.join(DIR, slug + ".html"), "utf8") }; } catch { return null; }
}

// ---- feed parsing ----
const decode = (s) => String(s || "").replace(/^<!\[CDATA\[|\]\]>$/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1].trim()) : ""; };
const tags = (xml, name) => [...xml.matchAll(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "g"))].map((m) => decode(m[1].trim()));
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

// "https://medium.com/@veejeah/the-new-world-of-reactions-612abbdd3361?source=…" → "the-new-world-of-reactions"
function slugFrom(link, title) {
  const last = (String(link).split("?")[0].split("/").pop() || "").replace(/-[0-9a-f]{8,16}$/, "");
  return safeSlug(last) || safeSlug(title.replace(/\s+/g, "-"));
}

// ---- images: download once, serve locally ----
async function localImage(url, slug, n) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !/(^|\.)medium\.com$|(^|\.)miro\.medium\.com$/.test(u.hostname)) return null;
    if (/\/_\/stat/.test(u.pathname)) return null; // tracking pixel
    const r = await fetch(url, { headers: { "User-Agent": "VJLabsBlogSync/1.0" }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const type = r.headers.get("content-type") || "";
    const ext = { "image/png": "png", "image/gif": "gif", "image/webp": "webp", "image/jpeg": "jpg", "image/svg+xml": null }[type.split(";")[0]];
    if (!ext) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 8 * 1024 * 1024) return null;
    const name = `${slug}-${n}-${crypto.createHash("sha1").update(url).digest("hex").slice(0, 8)}.${ext}`;
    fs.mkdirSync(IMG_DIR, { recursive: true });
    fs.writeFileSync(path.join(IMG_DIR, name), buf);
    return "/blog/img/" + name;
  } catch { return null; }
}

function clean(html) {
  const sanitize = require("sanitize-html");
  return sanitize(html, {
    allowedTags: ["p", "br", "h2", "h3", "h4", "blockquote", "pre", "code", "strong", "b", "em", "i", "u", "s",
      "ul", "ol", "li", "a", "img", "figure", "figcaption", "hr", "table", "thead", "tbody", "tr", "th", "td", "sup", "sub"],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt", "title"] },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, rel: "noopener", target: "_blank" } }),
    },
    allowedSchemesAppliedToAttributes: ["href", "src"],
    exclusiveFilter: (frame) => frame.tag === "img" && /\/_\/stat|[?&]event=/.test(frame.attribs.src || ""),
  });
}

async function sync({ feedUrl = "https://medium.com/feed/@veejeah", feedXml = null, log = console.log } = {}) {
  const xml = feedXml || await (await fetch(feedUrl, { headers: { "User-Agent": "VJLabsBlogSync/1.0" }, signal: AbortSignal.timeout(15000) })).text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  if (!items.length) throw new Error("No posts found in the feed.");
  fs.mkdirSync(DIR, { recursive: true });
  const index = readIndex();
  let added = 0, updated = 0;

  for (const it of items) {
    const title = tag(it, "title");
    const link = tag(it, "link");
    const slug = slugFrom(link, title);
    const updatedAt = tag(it, "atom:updated") || tag(it, "pubDate");
    const existing = index.find((p) => p.slug === slug);
    if (existing && existing.updatedAt === updatedAt && fs.existsSync(path.join(DIR, slug + ".html"))) continue;

    let html = tag(it, "content:encoded");
    // Copy every image locally and point the post at the copy
    const srcs = [...new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]))];
    let n = 0, cover = "";
    for (const src of srcs) {
      const local = await localImage(src, slug, ++n);
      if (local) { html = html.split(src).join(local); if (!cover) cover = local; }
    }
    html = clean(html);
    const plain = text(html);
    const meta = {
      slug, title,
      date: new Date(tag(it, "pubDate")).toISOString().slice(0, 10),
      updatedAt,
      excerpt: plain.length > 220 ? plain.slice(0, 217).replace(/\s+\S*$/, "") + "…" : plain,
      cover,
      tags: tags(it, "category").slice(0, 6),
      minutes: Math.max(1, Math.round(plain.split(/\s+/).length / 230)),
      source: "medium",
    };
    fs.writeFileSync(path.join(DIR, slug + ".html"), html);
    if (existing) { Object.assign(existing, meta); updated++; } else { index.push(meta); added++; }
    log(`${existing ? "updated" : "added  "} ${slug}`);
  }
  const tmp = INDEX + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(index, null, 2));
  fs.renameSync(tmp, INDEX);
  return { added, updated, total: index.length };
}

module.exports = { sync, list, get };
