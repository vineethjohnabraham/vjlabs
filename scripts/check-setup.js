// Checks the database and email settings. Run from cPanel → Setup Node.js App → Run JS script → "check".
// The result is printed and also saved to data/check.log so you can read it in File Manager.
const fs = require("fs");
const path = require("path");
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const lines = [];
const out = (s) => { lines.push(s); console.log(s); };

(async () => {
  out(`Check run ${new Date().toISOString()} · node ${process.version}`);
  out(`APP_URL: ${process.env.APP_URL || "(not set — links use the address people visit)"}`);
  out(`Superadmin notifications: ${process.env.SUPERADMIN_EMAIL ? "SUPERADMIN_EMAIL is set" : "SUPERADMIN_EMAIL is NOT set — approval emails can't be sent"}`);

  const users = require("../lib/users");
  if (users.kind === "mysql") {
    try {
      await users.init();
      const list = await users.all();
      out(`Database OK: ${process.env.DB_NAME} as ${process.env.DB_USER} — users table ready, ${list.length} account(s).`);
    } catch (e) { out(`Database FAILED: ${e.code || ""} ${e.message}`); }
    finally { await users.pool.end().catch(() => {}); }
  } else out("Database: DB_NAME not set — using data/users.json (file mode).");

  const mailer = require("../lib/mailer");
  try { out("Email: " + (await mailer.verify())); }
  catch (e) { out(`Email FAILED: ${e.code || ""} ${e.message}`); }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, "check.log"), lines.join("\n") + "\n");
})();
