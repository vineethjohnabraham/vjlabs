// Copy your Medium posts (and their images) into the site.
//   node scripts/import-medium.js            → reads https://medium.com/feed/@veejeah
//   node scripts/import-medium.js feed.xml   → reads a saved copy of the feed
// Safe to run again: new posts are added, edited ones refreshed, older ones kept.
const fs = require("fs");
const blog = require("../lib/blog");

const file = process.argv[2];
blog.sync(file ? { feedXml: fs.readFileSync(file, "utf8") } : {})
  .then((r) => console.log(`Done: ${r.added} added, ${r.updated} updated, ${r.total} posts saved.`))
  .catch((e) => { console.error("Import failed:", e.message); process.exit(1); });
