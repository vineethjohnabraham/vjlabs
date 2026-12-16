// Create (or reset the password of) a superadmin account — in MySQL when DB_NAME is set, else data/users.json.
//   node scripts/create-superadmin.js [login] [name] [password]
// login: a username (default "superadmin") or an email address.
// password: taken from the argument or SUPERADMIN_PASSWORD; if neither is set,
// a random one is generated and written to data/superadmin-credentials.txt (git-ignored).
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const users = require("../lib/users");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const CRED_FILE = path.join(DATA_DIR, "superadmin-credentials.txt");

(async () => {
  const login = String(process.argv[2] || "superadmin").trim().toLowerCase();
  const name = process.argv[3] || "Superadmin";
  const given = process.argv[4] || process.env.SUPERADMIN_PASSWORD;
  const password = given || "Vj-" + crypto.randomBytes(9).toString("base64url") + "!9";
  if (password.length < 8) throw new Error("Password must be at least 8 characters.");
  const isEmail = login.includes("@");

  await users.init();
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  const fields = { salt, hash, role: "superadmin", status: "approved", emailVerified: true };

  const existing = await users.byLogin(login);
  if (existing) await users.update(existing.id, fields);
  else await users.create({
    id: crypto.randomUUID(), name, email: isEmail ? login : null, username: isEmail ? null : login,
    ...fields, createdAt: new Date().toISOString(),
  });

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (given) {
    fs.rmSync(CRED_FILE, { force: true });
    console.log(`Superadmin ready (${users.kind}): ${login} (password you supplied)`);
  } else {
    fs.writeFileSync(CRED_FILE, `VJ Labs superadmin\nLogin:    ${login}\nPassword: ${password}\n`, { mode: 0o600 });
    console.log(`Superadmin ready (${users.kind}): ${login} — generated password saved to data/superadmin-credentials.txt`);
  }
  if (users.pool) await users.pool.end();
})().catch((e) => { console.error("create-admin failed:", e.message); process.exit(1); });
