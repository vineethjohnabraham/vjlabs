// Short links ("aka" names): vjlabs.xyz/aka/<slug>
// - MySQL table `aka_links` when the accounts store is MySQL (created automatically), else data/shortlinks.json.
// Each record: { slug, uid, linkId, url, clicks, createdAt, lastClickAt }
const fs = require("fs");
const path = require("path");
const users = require("./users");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const FILE = path.join(DATA_DIR, "shortlinks.json");
const readFile = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return {}; } };
const writeFile = (v) => { fs.mkdirSync(DATA_DIR, { recursive: true }); const t = FILE + ".tmp"; fs.writeFileSync(t, JSON.stringify(v, null, 2)); fs.renameSync(t, FILE); };
// older file entries were { uid, id }
const fromFile = (slug, r) => r && ({ slug, uid: r.uid, linkId: r.linkId || r.id, url: r.url || "", clicks: r.clicks || 0, createdAt: r.createdAt || null, lastClickAt: r.lastClickAt || null });

function fileStore() {
  return {
    kind: "file",
    async init() {},
    async get(slug) { return fromFile(slug, readFile()[slug]); },
    async taken(slug) { return !!readFile()[slug]; },
    async set(rec) {
      const all = readFile();
      if (all[rec.slug]) return false;
      all[rec.slug] = { uid: rec.uid, linkId: rec.linkId, url: rec.url, clicks: 0, createdAt: new Date().toISOString() };
      writeFile(all); return true;
    },
    async updateUrl(slug, url) { const all = readFile(); if (all[slug]) { all[slug].url = url; writeFile(all); } },
    async remove(slug, uid) { const all = readFile(); if (all[slug] && (!uid || all[slug].uid === uid)) { delete all[slug]; writeFile(all); } },
    async removeUser(uid) { const all = readFile(); for (const k of Object.keys(all)) if (all[k].uid === uid) delete all[k]; writeFile(all); },
    async hit(slug) { const all = readFile(); if (all[slug]) { all[slug].clicks = (all[slug].clicks || 0) + 1; all[slug].lastClickAt = new Date().toISOString(); writeFile(all); } },
    async all() { return Object.entries(readFile()).map(([s, r]) => fromFile(s, r)); },
  };
}

function mysqlStore(pool) {
  const row = (r) => r && ({ slug: r.slug, uid: r.user_id, linkId: r.link_id, url: r.url, clicks: r.clicks, createdAt: r.created_at && new Date(r.created_at).toISOString(), lastClickAt: r.last_click_at && new Date(r.last_click_at).toISOString() });
  return {
    kind: "mysql",
    async init() {
      await pool.query(`CREATE TABLE IF NOT EXISTS aka_links (
        slug VARCHAR(40) NOT NULL PRIMARY KEY,
        user_id CHAR(36) NOT NULL,
        link_id CHAR(36) NOT NULL,
        url TEXT NOT NULL,
        clicks INT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL,
        last_click_at DATETIME NULL,
        KEY ix_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
      // One-time import of short links saved before the table existed
      const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM aka_links");
      if (n === 0 && fs.existsSync(FILE)) {
        const linksDir = path.join(DATA_DIR, "links");
        for (const [slug, r] of Object.entries(readFile())) {
          const rec = fromFile(slug, r);
          let url = rec.url, clicks = rec.clicks;
          if (!url) {   // look the URL up in the owner's saved links
            try { const l = JSON.parse(fs.readFileSync(path.join(linksDir, rec.uid + ".json"), "utf8")).find((x) => x.id === rec.linkId); if (l) { url = l.url; clicks = l.clicks || 0; } } catch {}
          }
          if (url) await pool.query("INSERT IGNORE INTO aka_links SET ?", [{ slug, user_id: rec.uid, link_id: rec.linkId, url, clicks, created_at: new Date(rec.createdAt || Date.now()) }]);
        }
      }
    },
    async get(slug) { return row((await pool.query("SELECT * FROM aka_links WHERE slug = ?", [slug]))[0][0]); },
    async taken(slug) { return (await pool.query("SELECT 1 FROM aka_links WHERE slug = ?", [slug]))[0].length > 0; },
    async set(rec) {
      try { await pool.query("INSERT INTO aka_links SET ?", [{ slug: rec.slug, user_id: rec.uid, link_id: rec.linkId, url: rec.url, clicks: 0, created_at: new Date() }]); return true; }
      catch (e) { if (e.code === "ER_DUP_ENTRY") return false; throw e; }
    },
    async updateUrl(slug, url) { await pool.query("UPDATE aka_links SET url = ? WHERE slug = ?", [url, slug]); },
    async remove(slug, uid) { await pool.query(uid ? "DELETE FROM aka_links WHERE slug = ? AND user_id = ?" : "DELETE FROM aka_links WHERE slug = ?", uid ? [slug, uid] : [slug]); },
    async removeUser(uid) { await pool.query("DELETE FROM aka_links WHERE user_id = ?", [uid]); },
    async hit(slug) { await pool.query("UPDATE aka_links SET clicks = clicks + 1, last_click_at = ? WHERE slug = ?", [new Date(), slug]); },
    async all() { return (await pool.query("SELECT * FROM aka_links ORDER BY created_at DESC"))[0].map(row); },
  };
}

module.exports = users.kind === "mysql" ? mysqlStore(users.pool) : fileStore();
