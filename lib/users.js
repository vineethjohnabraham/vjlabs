// User accounts store.
// - MySQL when DB_NAME is set (production on cPanel): table `users`, created automatically.
// - Otherwise a JSON file at data/users.json (local development).
// Every function is async and works with plain camelCase objects:
//   { id, name, email, username, salt, hash, role, status, emailVerified,
//     verifyTokenHash, verifyExpires, createdAt, approvedAt, approvedBy, lastLoginAt,
//     requestedTools: [toolId…] (asked for at sign-up), tools: [toolId…] granted, or null = every tool }
// status: "pending" (waiting for superadmin) | "approved" | "rejected"
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

const FIELDS = {
  id: "id", name: "name", email: "email", username: "username", salt: "salt", hash: "hash",
  role: "role", status: "status", emailVerified: "email_verified",
  verifyTokenHash: "verify_token_hash", verifyExpires: "verify_expires",
  createdAt: "created_at", approvedAt: "approved_at", approvedBy: "approved_by", lastLoginAt: "last_login_at",
  requestedTools: "requested_tools", tools: "tools",
};
const JSON_FIELDS = new Set(["requestedTools", "tools"]);
const DATE_FIELDS = new Set(["verifyExpires", "createdAt", "approvedAt", "lastLoginAt"]);

// Older records (before verification existed) count as verified + approved.
function normalise(u) {
  if (!u) return null;
  return {
    ...u,
    email: u.email || null,
    username: u.username || null,
    role: u.role || "user",
    status: u.status || "approved",
    emailVerified: u.emailVerified === undefined ? true : !!u.emailVerified,
    requestedTools: Array.isArray(u.requestedTools) ? u.requestedTools : [],
    // Accounts from before tool access existed keep access to every tool (null = all)
    tools: Array.isArray(u.tools) ? u.tools : null,
  };
}

// ---------------- JSON file backend ----------------
function fileStore() {
  const read = () => { try { return JSON.parse(fs.readFileSync(USERS_FILE, "utf8")); } catch { return []; } };
  const write = (list) => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = USERS_FILE + "." + process.pid + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
    fs.renameSync(tmp, USERS_FILE);
  };
  return {
    kind: "file",
    async init() {},
    async all() { return read().map(normalise); },
    async byId(id) { return normalise(read().find((u) => u.id === id)); },
    async byLogin(login) { return normalise(read().find((u) => u.email === login || (u.username && u.username === login))); },
    async byVerifyHash(h) { return normalise(read().find((u) => u.verifyTokenHash === h)); },
    async create(u) { const list = read(); list.push(u); write(list); return normalise(u); },
    async update(id, fields) {
      const list = read(); const u = list.find((x) => x.id === id);
      if (!u) return null;
      Object.assign(u, fields); write(list); return normalise(u);
    },
    async remove(id) { const list = read(); const next = list.filter((u) => u.id !== id); write(next); return next.length !== list.length; },
  };
}

// ---------------- MySQL backend ----------------
function mysqlStore() {
  const mysql = require("mysql2/promise");
  const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    charset: "utf8mb4",
    timezone: "Z",
    dateStrings: false,
  });
  const toRow = (u) => {
    const row = {};
    for (const [k, col] of Object.entries(FIELDS)) {
      if (!(k in u)) continue;
      let v = u[k];
      if (DATE_FIELDS.has(k) && v) v = new Date(v);
      if (k === "emailVerified") v = v ? 1 : 0;
      if (JSON_FIELDS.has(k)) v = v == null ? null : JSON.stringify(v);
      row[col] = v === undefined ? null : v;
    }
    return row;
  };
  const fromRow = (r) => {
    if (!r) return null;
    const u = {};
    for (const [k, col] of Object.entries(FIELDS)) {
      let v = r[col];
      if (DATE_FIELDS.has(k) && v) v = new Date(v).toISOString();
      if (JSON_FIELDS.has(k)) { try { v = v == null ? null : JSON.parse(v); } catch { v = null; } }
      u[k] = v;
    }
    u.emailVerified = !!r.email_verified;
    return normalise(u);
  };
  const one = async (sql, args) => fromRow((await pool.query(sql, args))[0][0]);

  return {
    kind: "mysql",
    pool,
    async init() {
      await pool.query(`CREATE TABLE IF NOT EXISTS users (
        id CHAR(36) NOT NULL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(254) NULL,
        username VARCHAR(60) NULL,
        salt CHAR(32) NOT NULL,
        hash CHAR(128) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'user',
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        email_verified TINYINT(1) NOT NULL DEFAULT 0,
        verify_token_hash CHAR(64) NULL,
        verify_expires DATETIME NULL,
        created_at DATETIME NOT NULL,
        approved_at DATETIME NULL,
        approved_by CHAR(36) NULL,
        last_login_at DATETIME NULL,
        requested_tools TEXT NULL,
        tools TEXT NULL,
        UNIQUE KEY uq_email (email),
        UNIQUE KEY uq_username (username),
        KEY ix_verify (verify_token_hash)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
      // Add columns introduced after the table was first created
      const [cols] = await pool.query("SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'");
      const have = new Set(cols.map((r) => r.c));
      for (const [col, def] of [["requested_tools", "TEXT NULL"], ["tools", "TEXT NULL"]]) {
        if (!have.has(col)) await pool.query(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
      }
      // One-time import of accounts from data/users.json, if the table is empty
      const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM users");
      if (n === 0 && fs.existsSync(USERS_FILE)) {
        const old = fileStore();
        for (const u of await old.all()) await this.create(u).catch(() => {});
        console.log("Imported existing accounts from data/users.json into MySQL.");
      }
    },
    async all() { return (await pool.query("SELECT * FROM users ORDER BY created_at DESC"))[0].map(fromRow); },
    async byId(id) { return one("SELECT * FROM users WHERE id = ?", [id]); },
    async byLogin(login) { return one("SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1", [login, login]); },
    async byVerifyHash(h) { return one("SELECT * FROM users WHERE verify_token_hash = ? LIMIT 1", [h]); },
    async create(u) { await pool.query("INSERT INTO users SET ?", [toRow(u)]); return this.byId(u.id); },
    async update(id, fields) {
      const row = toRow(fields); delete row.id;
      if (Object.keys(row).length) await pool.query("UPDATE users SET ? WHERE id = ?", [row, id]);
      return this.byId(id);
    },
    async remove(id) { const [r] = await pool.query("DELETE FROM users WHERE id = ?", [id]); return r.affectedRows > 0; },
  };
}

module.exports = process.env.DB_NAME ? mysqlStore() : fileStore();
