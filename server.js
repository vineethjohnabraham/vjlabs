// VJ Labs — portfolio + Microtools server
// Run: npm install && npm start  → http://localhost:3000
const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const users = require("./lib/users");
const mailer = require("./lib/mailer");
const blog = require("./lib/blog");
const aka = require("./lib/aka");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const CONTACTS_DIR = path.join(DATA_DIR, "contacts");
const SECRET_FILE = path.join(DATA_DIR, ".secret");
const COOKIE = "vjl_session";
let dbStatus = "starting"; // "ok" once the accounts store is ready
let markDbReady; const dbReady = new Promise((r) => (markDbReady = r));   // resolves on first successful connect
const SESSION_DAYS = 14;

fs.mkdirSync(CONTACTS_DIR, { recursive: true });

// ---------- helpers ----------
function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJson(file, value) {
  const tmp = file + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}
const config = (name) => readJson(path.join(ROOT, "config", name), {});

const SECRET = process.env.SESSION_SECRET || (() => {
  if (fs.existsSync(SECRET_FILE)) return fs.readFileSync(SECRET_FILE, "utf8").trim();
  const s = crypto.randomBytes(48).toString("hex");
  fs.writeFileSync(SECRET_FILE, s, { mode: 0o600 });
  return s;
})();

// ---------- passwords + sessions ----------
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPassword(password, user) {
  const { hash } = hashPassword(password, user.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(user.hash, "hex"));
}
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + mac;
}
function unsign(token) {
  const [body, mac] = String(token || "").split(".");
  if (!body || !mac) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    return payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}
function parseCookies(header) {
  const out = {};
  String(header || "").split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
function setSession(req, res, user) {
  const token = sign({ uid: user.id, exp: Date.now() + SESSION_DAYS * 864e5 });
  res.cookie(COOKIE, token, {
    // Secure (HTTPS-only) whenever the visit itself is over HTTPS, so sign-in still works on plain
    // http while a certificate is being set up. Set FORCE_SECURE_COOKIE=1 to always require HTTPS.
    httpOnly: true, sameSite: "lax", secure: req.secure || process.env.FORCE_SECURE_COOKIE === "1",
    maxAge: SESSION_DAYS * 864e5, path: "/",
  });
}
// Only approved, verified accounts (or superadmins) have a working session
async function currentUser(req) {
  const session = unsign(parseCookies(req.headers.cookie)[COOKIE]);
  if (!session || !session.uid) return null;
  let u;
  try { u = await users.byId(session.uid); } catch (e) { console.error("currentUser:", e.code || e.message); return null; }
  if (!u) return null;
  return u.role === "superadmin" || (u.emailVerified && u.status === "approved") ? u : null;
}
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email || u.username || "", role: u.role || "user", tools: userTools(u) });
const isSuperadmin = (u) => u && u.role === "superadmin";

// ---- per-user Microtools access ----
// Tools anyone can be granted (role-restricted ones such as Admin are excluded)
const grantableTools = () => { const t = config("microtools.json"); return (Array.isArray(t) ? t : []).filter((x) => !x.role && !x.public); };
const cleanToolIds = (ids) => {
  const valid = new Set(grantableTools().map((t) => t.id));
  return [...new Set((Array.isArray(ids) ? ids : ids ? [ids] : []).map(String))].filter((id) => valid.has(id));
};
// tools === null means "every tool" (accounts from before access control, and superadmins)
const hasTool = (u, id) => !!u && (isSuperadmin(u) || u.tools === null || (u.tools || []).includes(id));
const userTools = (u) => grantableTools().filter((t) => hasTool(u, t.id)).map((t) => t.id);
const toolNames = (ids) => grantableTools().filter((t) => ids.includes(t.id)).map((t) => t.name);
function toolForPath(p) {           // "/contacts/..." -> tool whose url is /microtools/contacts/
  const seg = p.split("/")[1];
  return seg ? grantableTools().find((t) => t.url === `/microtools/${seg}/`) : null;
}
const requireTool = (id) => (req, res, next) =>
  hasTool(req.user, id) ? next() : res.status(403).json({ error: "You don't have access to this tool yet. Ask VJ from the Microtools page.", code: "no-access" });

// Simple in-memory throttle for auth endpoints
const attempts = new Map();
function throttle(req, res, next) {
  const key = req.ip;
  const now = Date.now();
  const rec = attempts.get(key) || { n: 0, t: now };
  if (now - rec.t > 15 * 60e3) { rec.n = 0; rec.t = now; }
  rec.n++;
  attempts.set(key, rec);
  if (rec.n > 30) return res.status(429).json({ error: "Too many attempts. Try again in a few minutes." });
  next();
}

// ---------- app ----------
const app = express();
app.disable("x-powered-by");
// Behind Apache/Passenger (cPanel) or any reverse proxy: use the real client IP for rate limiting
app.set("trust proxy", process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : 1);
const smallJson = express.json({ limit: "200kb" });
// QR uploads carry an image, so that one route has its own larger limit
app.use((req, res, next) => ((req.path === "/api/qr" && req.method === "POST") || req.path.startsWith("/api/admin/blog") ? next() : smallJson(req, res, next)));

async function requireApi(req, res, next) {
  try {
    const user = await currentUser(req);
    if (!user) return res.status(401).json({ error: "Please sign in." });
    req.user = user;
    next();
  } catch (e) { next(e); }
}

// Microtools pages: anyone can open a tool to see what it does (preview mode — /js/tool-gate.js
// locks its buttons in the browser). Using a tool is enforced on the server: every data API needs
// sign-in plus access to that tool. Admin needs a superadmin.
app.use("/microtools", async (req, res, next) => {
  let user;
  try { user = await currentUser(req); } catch (e) { return next(e); }
  if (req.path.startsWith("/admin")) {
    if (!user) return res.redirect("/login.html?next=" + encodeURIComponent(req.originalUrl));
    if (!isSuperadmin(user)) return res.redirect("/microtools/");
  }
  // Embedded tool apps (e.g. Prompt Builder's /app/) may only be opened directly by people with
  // access; everyone else sees them inside the tool page, where preview mode locks the buttons.
  const tool = toolForPath(req.path);
  const embedded = tool && /^\/[^/]+\/app(\/|$)/.test(req.path);
  const dest = req.get("sec-fetch-dest");
  const openedAsPage = dest ? dest === "document" : /(\/|\.html?)$/.test(req.path);
  if (embedded && openedAsPage && !hasTool(user, tool.id)) {
    return res.redirect(tool.url);
  }
  next();
});

// While the database is unavailable, account features answer clearly instead of crashing
app.use(["/api/auth", "/api/admin", "/api/contacts", "/api/links", "/api/drafts", "/api/access", "/verify", "/review"], async (req, res, next) => {
  if (dbStatus === "ok" || users.kind === "file") return next();
  // Just after a restart the database is still connecting: wait a moment instead of failing
  if (dbStatus === "starting") {
    await Promise.race([dbReady, new Promise((r) => setTimeout(r, 10000))]);
    if (dbStatus === "ok") return next();
  }
  if (req.path === "/me" && req.baseUrl === "/api/auth") return res.json({ user: null });
  res.status(503).json({ error: "Sign-in is temporarily unavailable — the database isn't connected yet. Please try again shortly." });
});

// ---- auth API ----
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERIFY_HOURS = 48;
const REVIEW_DAYS = 7;
// Where approval requests and Microtool requests are emailed (set in the hosting environment)
const SUPERADMIN_EMAIL = process.env.SUPERADMIN_EMAIL || "";
const sha256 = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const baseUrl = (req) => (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function sendVerification(req, user) {
  const token = crypto.randomBytes(32).toString("base64url");
  await users.update(user.id, { verifyTokenHash: sha256(token), verifyExpires: new Date(Date.now() + VERIFY_HOURS * 36e5).toISOString() });
  const link = `${baseUrl(req)}/verify?token=${token}`;
  await mailer.send({
    to: user.email,
    subject: "Verify your email for VJ Labs Microtools",
    text: `Hi ${user.name},\n\nPlease verify your email by opening this link (valid for ${VERIFY_HOURS} hours):\n${link}\n\nIf you didn't sign up, ignore this email.`,
    html: mailer.layout("Verify your email", `
      <p>Hi ${mailer.esc(user.name)},</p>
      <p>Thanks for signing up for VJ Labs Microtools. Please confirm this is your email address:</p>
      <p>${mailer.button(link, "Verify my email")}</p>
      <p style="font-size:13px;color:#7a6f66">This link works for ${VERIFY_HOURS} hours. If you didn't sign up, you can ignore this email.</p>`),
  });
}

function reviewLink(req, user, action) {
  const t = sign({ rv: user.id, exp: Date.now() + REVIEW_DAYS * 864e5 });
  return `${baseUrl(req)}/review?t=${encodeURIComponent(t)}&a=${action}`;
}
// Two emails to the superadmin: a heads-up at sign-up, then the approval request once the
// user has verified their email (accounts can only be approved after verification).
async function notifySuperadmin(req, user) {
  if (!SUPERADMIN_EMAIL) return console.error("[mail] SUPERADMIN_EMAIL is not set — can't email the superadmin.");
  const verified = user.emailVerified;
  const wants = toolNames(user.requestedTools).join(", ") || "—";
  const e = mailer.esc;
  const details = `<table style="font-size:14px;margin:8px 0 16px">
        <tr><td style="color:#7a6f66;padding-right:12px">Email</td><td>${e(user.email)}</td></tr>
        <tr><td style="color:#7a6f66;padding-right:12px">Email verified</td><td>${verified ? "✓ Yes" : "Not yet — they've been sent a verification link"}</td></tr>
        <tr><td style="color:#7a6f66;padding-right:12px">Signed up</td><td>${e(new Date(user.createdAt).toUTCString())}</td></tr>
        <tr><td style="color:#7a6f66;padding-right:12px;vertical-align:top">Wants</td><td>${e(wants)}</td></tr>
      </table>`;
  if (!verified) {
    return mailer.send({
      to: SUPERADMIN_EMAIL,
      subject: `New VJ Labs sign-up: ${user.name} (waiting for email verification)`,
      text: `${user.name} (${user.email}) signed up. They need to verify their email first; you'll get an approval email once they do.\nWants: ${wants}`,
      html: mailer.layout("New sign-up", `<p><b>${e(user.name)}</b> has signed up for VJ Labs Microtools.</p>${details}
        <p style="font-size:13px;color:#7a6f66">Nothing to do yet. Once they verify their email, you'll get a second email with Approve and Reject buttons.</p>`),
    });
  }
  return mailer.send({
    to: SUPERADMIN_EMAIL,
    subject: `Ready to approve: ${user.name} verified their email`,
    text: `${user.name} (${user.email}) verified their email and is waiting for approval.\nWants: ${wants}\nApprove: ${reviewLink(req, user, "approve")}\nReject: ${reviewLink(req, user, "reject")}`,
    html: mailer.layout("Sign-up ready for approval", `<p><b>${e(user.name)}</b> has verified their email and is waiting for your approval.</p>${details}
      <p>${mailer.button(reviewLink(req, user, "approve"), "Approve")} ${mailer.button(reviewLink(req, user, "reject"), "Reject")}</p>
      <p style="font-size:13px;color:#7a6f66">Each button opens a confirmation page first, where you can tick exactly which tools they get. Links work for ${REVIEW_DAYS} days, and you can also manage everyone in Microtools → Admin.</p>`),
  });
}
async function notifyDecision(req, user, status) {
  const approved = status === "approved";
  await mailer.send({
    to: user.email,
    subject: approved ? "You're in — your VJ Labs account is approved" : "About your VJ Labs account",
    text: approved ? `Hi ${user.name}, your account is approved. Sign in: ${baseUrl(req)}/login.html` : `Hi ${user.name}, your VJ Labs Microtools account request was not approved.`,
    html: approved
      ? mailer.layout("Your account is approved 🎉", `<p>Hi ${mailer.esc(user.name)},</p><p>Your VJ Labs Microtools account is ready. You have access to: <b>${mailer.esc(toolNames(userTools(user)).join(", "))}</b>.</p><p>Sign in any time:</p><p>${mailer.button(baseUrl(req) + "/login.html", "Sign in")}</p>`)
      : mailer.layout("About your account", `<p>Hi ${mailer.esc(user.name)},</p><p>Your VJ Labs Microtools account request was not approved this time. If you think this is a mistake, just reply to this email.</p>`),
  });
}
async function setStatus(req, user, status, byId, grant) {
  if (status === "approved" && !user.emailVerified && !isSuperadmin(user)) {
    throw Object.assign(new Error(`${user.name} hasn't verified their email yet. You can approve them once they do.`), { status: 409 });
  }
  const fields = { status, approvedAt: new Date().toISOString(), approvedBy: byId || null };
  if (status === "approved") {
    // Grant what the superadmin ticked; otherwise keep existing access, or give what they asked for
    if (grant) fields.tools = cleanToolIds(grant);
    else if (Array.isArray(user.tools) && !user.tools.length) fields.tools = user.requestedTools;
  }
  const updated = await users.update(user.id, fields);
  if (user.email) await notifyDecision(req, updated, status).catch((e) => console.error("[mail] decision email failed:", e.message));
  return updated;
}

app.post("/api/auth/signup", throttle, wrap(async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!name) return res.status(400).json({ error: "Please enter your name." });
  if (!EMAIL_RE.test(email) || email.length > 254) return res.status(400).json({ error: "Please enter a valid email." });
  if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
  const requestedTools = cleanToolIds(req.body.tools);
  if (!requestedTools.length) return res.status(400).json({ error: "Pick at least one Microtool you'd like to use." });
  if (await users.byLogin(email)) return res.status(409).json({ error: "An account with this email already exists. Sign in instead." });
  const user = await users.create({
    id: crypto.randomUUID(), name, email, username: null, ...hashPassword(password), role: "user",
    status: "pending", emailVerified: false, createdAt: new Date().toISOString(),
    requestedTools, tools: [],
  });
  // Heads-up to the superadmin now; the approval email follows once they verify
  notifySuperadmin(req, user).catch((e) => console.error("[mail] superadmin email failed:", e.message));
  try { await sendVerification(req, user); }
  catch (e) {
    console.error("[mail] verification email failed:", e.message);
    return res.json({ pending: true, message: "Account created, but we couldn't send the verification email just now. Use “Resend verification email” in a few minutes." });
  }
  res.json({ pending: true, message: `Almost there! We've sent a verification link to ${email}. Open it to verify your email. After that, VJ reviews new accounts and you'll get an email when yours is approved.` });
}));

app.post("/api/auth/resend", throttle, wrap(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = EMAIL_RE.test(email) && (await users.byLogin(email));
  if (user && user.email && !user.emailVerified) await sendVerification(req, user).catch((e) => console.error("[mail] resend failed:", e.message));
  res.json({ ok: true, message: "If that account is waiting for verification, a new link is on its way." });
}));

app.get("/verify", wrap(async (req, res) => {
  const token = String(req.query.token || "");
  const user = token && (await users.byVerifyHash(sha256(token)));
  if (!user) return res.redirect("/login.html?notice=badlink");
  if (new Date(user.verifyExpires) < new Date()) return res.redirect("/login.html?notice=expired&email=" + encodeURIComponent(user.email));
  const updated = await users.update(user.id, { emailVerified: true, verifyTokenHash: null, verifyExpires: null });
  if (updated.status === "pending") await notifySuperadmin(req, updated).catch((e) => console.error("[mail] superadmin email failed:", e.message));
  res.redirect("/login.html?notice=" + (updated.status === "approved" ? "verified-approved" : "verified"));
}));

app.post("/api/auth/login", throttle, wrap(async (req, res) => {
  // Accepts an email address or a username (e.g. "superadmin")
  const login = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = login && (await users.byLogin(login));
  if (!user || !verifyPassword(password, user)) return res.status(401).json({ error: "Username/email or password is incorrect." });
  if (!isSuperadmin(user)) {
    if (!user.emailVerified) return res.status(403).json({ code: "unverified", error: "Please verify your email first — open the link we emailed you." });
    if (user.status === "pending") return res.status(403).json({ code: "pending", error: "Thanks for verifying! Your account is waiting for approval — you'll get an email as soon as it's approved." });
    if (user.status !== "approved") return res.status(403).json({ code: "rejected", error: "This account wasn't approved." });
  }
  await users.update(user.id, { lastLoginAt: new Date().toISOString() });
  setSession(req, res, user);
  res.json({ user: publicUser(user) });
}));

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie(COOKIE, { path: "/" });
  res.json({ ok: true });
});

app.get("/api/auth/me", wrap(async (req, res) => {
  const user = await currentUser(req);
  res.json({ user: user ? publicUser(user) : null });
}));

// ---- one-click approval from the superadmin email (confirmation page, then POST) ----
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${mailer.esc(title)} — VJ Labs</title><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/css/theme.css"><script src="/js/site.js"></script></head>
<body><main class="wrap" style="padding:72px 0;max-width:620px"><div class="card" style="padding:36px">${body}</div></main></body></html>`;
async function reviewTarget(t) {
  const p = unsign(t);
  return p && p.rv ? users.byId(p.rv) : null;
}
app.get("/review", wrap(async (req, res) => {
  const t = String(req.query.t || "");
  const action = req.query.a === "reject" ? "reject" : "approve";
  const user = await reviewTarget(t);
  if (!user) return res.status(400).send(page("Link expired", `<h1 style="font-size:1.6rem">This link has expired</h1><p class="lead">Manage sign-ups in <a href="/microtools/admin/">Microtools → Admin</a> instead.</p>`));
  const e = mailer.esc;
  const current = user.status === "approved" ? "approved" : user.status === "rejected" ? "rejected" : "waiting for approval";
  res.send(page("Review sign-up", `
    <span class="eyebrow">Superadmin</span>
    <h1 style="font-size:1.8rem">${action === "approve" ? "Approve" : "Reject"} <span class="hl">${e(user.name)}</span>?</h1>
    <p class="lead">${e(user.email)} · email ${user.emailVerified ? "verified ✓" : "not verified yet"} · currently <b>${current}</b></p>
    <form method="post" action="/review" style="margin-top:22px">
      <input type="hidden" name="t" value="${e(t)}">
      <p style="font-weight:700;margin:0 0 8px">Tools they can use <small style="font-weight:400;color:var(--muted)">(★ = they asked for it)</small></p>
      <div style="display:grid;gap:8px;margin-bottom:22px">${grantableTools().map((tool) => {
        const asked = user.requestedTools.includes(tool.id);
        const on = Array.isArray(user.tools) && user.tools.length ? user.tools.includes(tool.id) : user.tools === null || asked;
        return `<label style="display:flex;gap:10px;align-items:center;font-weight:600;cursor:pointer;margin:0"><input type="checkbox" name="tools" value="${e(tool.id)}" ${on ? "checked" : ""} style="width:auto"> ${e(tool.icon || "")} ${e(tool.name)} ${asked ? "★" : ""}</label>`;
      }).join("")}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${user.emailVerified ? '<button class="btn" name="a" value="approve" type="submit">Approve with these tools</button>' : '<span class="pill">Approve unlocks after they verify their email</span>'}
      <button class="btn danger" name="a" value="reject" type="submit">Reject</button>
      </div>
    </form>`));
}));
app.post("/review", express.urlencoded({ extended: false }), wrap(async (req, res) => {
  const user = await reviewTarget(String(req.body.t || ""));
  if (!user) return res.status(400).send(page("Link expired", `<h1 style="font-size:1.6rem">This link has expired</h1><p class="lead">Manage sign-ups in <a href="/microtools/admin/">Microtools → Admin</a> instead.</p>`));
  if (isSuperadmin(user)) return res.status(400).send(page("Not allowed", `<h1 style="font-size:1.6rem">Superadmin accounts can't be changed here.</h1>`));
  const status = req.body.a === "reject" ? "rejected" : "approved";
  let updated;
  try { updated = await setStatus(req, user, status, null, status === "approved" ? [].concat(req.body.tools || []) : undefined); }
  catch (err) {
    if (err.status !== 409) throw err;
    return res.status(409).send(page("Not verified yet", `<span class="eyebrow">Superadmin</span><h1 style="font-size:1.6rem">${mailer.esc(user.name)} hasn't verified their email yet</h1>
      <p class="lead">You'll get another email with Approve and Reject buttons as soon as they do.</p><p><a class="btn ghost" href="/microtools/admin/">Open Admin</a></p>`));
  }
  const granted = toolNames(userTools(updated)).join(", ");
  res.send(page("Done", `<span class="eyebrow">Superadmin</span><h1 style="font-size:1.8rem">${mailer.esc(user.name)} is <span class="hl">${status}</span></h1>
    <p class="lead">${status === "approved" ? `They can use: ${mailer.esc(granted || "no tools yet")}. They've been emailed that they can sign in now.` : "They've been emailed that their request wasn't approved."}</p>
    <p><a class="btn ghost" href="/microtools/admin/">Open Admin</a></p>`));
}));

// ---- site + tools config ----
app.get("/api/site", (req, res) => res.json(config("site.json")));
// Public: anyone can see which tools exist; role-restricted tools only show to that role
app.get("/api/tools", wrap(async (req, res) => {
  const user = await currentUser(req);
  const tools = config("microtools.json");
  res.json((Array.isArray(tools) ? tools : [])
    .filter((t) => !t.role || (user && t.role === user.role))
    .map((t) => ({ ...t, access: t.public ? true : user ? t.role ? true : hasTool(user, t.id) : false, requested: !!user && (user.requestedTools || []).includes(t.id) })));
}));
// A signed-in user asks for another tool: remember it and tell the superadmin
app.post("/api/access/request", requireApi, throttle, wrap(async (req, res) => {
  const [id] = cleanToolIds(req.body.tool);
  if (!id) return res.status(400).json({ error: "Unknown tool." });
  if (hasTool(req.user, id)) return res.json({ ok: true, message: "You already have access." });
  const requestedTools = [...new Set([...(req.user.requestedTools || []), id])];
  await users.update(req.user.id, { requestedTools });
  const [name] = toolNames([id]);
  await mailer.send({
    to: SUPERADMIN_EMAIL,
    subject: `Access request: ${req.user.name} wants ${name}`,
    text: `${req.user.name} (${req.user.email}) asked for access to ${name}. Manage access: ${baseUrl(req)}/microtools/admin/`,
    html: mailer.layout("Tool access request", `<p><b>${mailer.esc(req.user.name)}</b> (${mailer.esc(req.user.email)}) would like access to <b>${mailer.esc(name)}</b>.</p>
      <p>${mailer.button(baseUrl(req) + "/microtools/admin/", "Open Admin")}</p>`),
  }).catch((e) => console.error("[mail] access request email failed:", e.message));
  res.json({ ok: true, message: "Request sent — you'll be able to open it once VJ grants access." });
}));

// ---- "Build a tool for me" requests (anyone can send one) ----
const REQUESTS_FILE = path.join(DATA_DIR, "tool-requests.json");
const OFTEN = { daily: "Every day", weekly: "Every week", monthly: "Every month", sometimes: "Now and then" };
app.post("/api/tool-requests", throttle, wrap(async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot: bots fill hidden fields
  const r = {
    id: crypto.randomUUID(),
    name: String(b.name || "").trim().slice(0, 120),
    email: String(b.email || "").trim().toLowerCase().slice(0, 254),
    title: String(b.title || "").trim().slice(0, 140),
    details: String(b.details || "").trim().slice(0, 4000),
    often: OFTEN[b.often] ? b.often : "sometimes",
    extra: String(b.extra || "").trim().slice(0, 1500),
    createdAt: new Date().toISOString(),
    status: "new",
  };
  if (!r.name) return res.status(400).json({ error: "Please tell us your name." });
  if (!EMAIL_RE.test(r.email)) return res.status(400).json({ error: "Please enter a valid email so VJ can reply." });
  if (r.title.length < 3) return res.status(400).json({ error: "Give your tool idea a short name." });
  if (r.details.length < 10) return res.status(400).json({ error: "Describe what the tool should do (a sentence or two is fine)." });
  const me = await currentUser(req).catch(() => null);
  if (me) r.userId = me.id;
  const list = readJson(REQUESTS_FILE, []);
  if (list.length >= 5000) list.pop();
  list.unshift(r);
  writeJson(REQUESTS_FILE, list);
  const e = mailer.esc;
  const row = (k, v) => `<tr><td style="color:#7a6f66;padding:4px 12px 4px 0;vertical-align:top">${k}</td><td style="padding:4px 0">${v}</td></tr>`;
  await mailer.send({
    to: SUPERADMIN_EMAIL, replyTo: r.email,
    subject: `Microtool request: ${r.title} — from ${r.name}`,
    text: `${r.name} <${r.email}> requested a Microtool.\n\n${r.title}\n\n${r.details}\n\nHow often: ${OFTEN[r.often]}\n${r.extra ? "Also: " + r.extra : ""}`,
    html: mailer.layout("New Microtool request 🛠️", `<table style="font-size:14px;margin-bottom:14px">
      ${row("From", `${e(r.name)} &lt;${e(r.email)}&gt;`)}${row("Tool", `<b>${e(r.title)}</b>`)}${row("How often", e(OFTEN[r.often]))}</table>
      <p style="white-space:pre-wrap">${e(r.details)}</p>${r.extra ? `<p style="white-space:pre-wrap;color:#7a6f66">${e(r.extra)}</p>` : ""}
      <p style="font-size:13px;color:#7a6f66">Reply to this email to answer ${e(r.name)} directly. All ideas are also listed in Microtools → Admin.</p>`),
  }).catch((err) => console.error("[mail] tool request email failed:", err.message));
  await mailer.send({
    to: r.email,
    subject: "Thanks for your tool idea — VJ Labs",
    text: `Hi ${r.name}, thanks for suggesting "${r.title}". VJ reads every idea and will get back to you if it's a fit.`,
    html: mailer.layout("Thanks for your idea!", `<p>Hi ${e(r.name)},</p><p>Thanks for suggesting <b>${e(r.title)}</b>. VJ reads every idea and will reply if it's a good fit for VJ Labs Microtools.</p>
      <p>${mailer.button(baseUrl(req) + "/microtools/", "See the Microtools")}</p>`),
  }).catch((err) => console.error("[mail] tool request thank-you failed:", err.message));
  res.json({ ok: true, message: `Thanks, ${r.name}! VJ has your idea and you'll get a confirmation email shortly.` });
}));

// ---- superadmin ----
function requireSuperadmin(req, res, next) {
  if (!isSuperadmin(req.user)) return res.status(403).json({ error: "Superadmin access only." });
  next();
}
app.get("/api/admin/users", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const list = (await users.all()).map((u) => ({
    ...publicUser(u),
    status: u.status,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt || null,
    requestedTools: u.requestedTools,
    allTools: isSuperadmin(u) || u.tools === null,
    contacts: readJson(contactsFile(u.id), []).length,
  }));
  res.json({ users: list });
}));
app.put("/api/admin/users/:id/role", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const role = req.body.role === "superadmin" ? "superadmin" : "user";
  if (req.params.id === req.user.id) return res.status(400).json({ error: "You can't change your own role." });
  const u = await users.byId(req.params.id);
  if (!u) return res.status(404).json({ error: "User not found." });
  res.json({ user: publicUser(await users.update(u.id, { role })) });
}));
app.put("/api/admin/users/:id/tools", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const u = await users.byId(req.params.id);
  if (!u) return res.status(404).json({ error: "User not found." });
  if (isSuperadmin(u)) return res.status(400).json({ error: "Superadmins always have every tool." });
  res.json({ user: publicUser(await users.update(u.id, { tools: cleanToolIds(req.body.tools) })) });
}));
app.get("/api/admin/tool-requests", requireApi, requireSuperadmin, (req, res) => res.json({ requests: readJson(REQUESTS_FILE, []) }));
app.put("/api/admin/tool-requests/:id", requireApi, requireSuperadmin, (req, res) => {
  const list = readJson(REQUESTS_FILE, []);
  const r = list.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: "Request not found." });
  r.status = ["new", "planned", "built", "declined"].includes(req.body.status) ? req.body.status : r.status;
  writeJson(REQUESTS_FILE, list);
  res.json({ request: r });
});
app.delete("/api/admin/tool-requests/:id", requireApi, requireSuperadmin, (req, res) => {
  const list = readJson(REQUESTS_FILE, []);
  writeJson(REQUESTS_FILE, list.filter((x) => x.id !== req.params.id));
  res.json({ ok: true });
});
// ---- admin dashboard: numbers from every app ----
app.get("/api/admin/stats", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const [list, akas] = await Promise.all([users.all(), aka.all()]);
  const akaBy = {};
  for (const k of akas) { const b = (akaBy[k.uid] ||= { akas: 0, clicks: 0 }); b.akas++; b.clicks += k.clicks || 0; }
  const per = list.map((u) => {
    const links = readJson(linksFile(u.id), []);
    return {
      id: u.id, name: u.name, email: u.email || u.username || "", role: u.role, status: u.status,
      emailVerified: u.emailVerified, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt || null,
      tools: isSuperadmin(u) || u.tools === null ? "all" : (u.tools || []).length,
      contacts: readJson(contactsFile(u.id), []).length,
      links: links.length,
      akas: (akaBy[u.id] || {}).akas || 0,
      akaClicks: (akaBy[u.id] || {}).clicks || 0,
      qr: readJson(qrIndexFile(u.id), []).length,
      drafts: readJson(draftsFile(u.id), []).length,
    };
  });
  const sum = (k) => per.reduce((n, u) => n + (u[k] || 0), 0);
  const posts = blog.all();
  const since = Date.now() - 7 * 864e5;
  res.json({
    totals: {
      users: per.length,
      pending: per.filter((u) => u.status === "pending").length,
      waitingVerification: per.filter((u) => u.status === "pending" && !u.emailVerified).length,
      newThisWeek: per.filter((u) => new Date(u.createdAt).getTime() > since).length,
      activeThisWeek: per.filter((u) => u.lastLoginAt && new Date(u.lastLoginAt).getTime() > since).length,
      contacts: sum("contacts"), links: sum("links"), akas: akas.length, akaClicks: akas.reduce((n, k) => n + (k.clicks || 0), 0),
      qr: sum("qr"), drafts: sum("drafts"),
      blogPublished: posts.filter((p) => p.status === "published").length,
      blogDrafts: posts.filter((p) => p.status === "draft").length,
      requests: readJson(REQUESTS_FILE, []).length,
      requestsNew: readJson(REQUESTS_FILE, []).filter((r) => r.status === "new").length,
    },
    users: per,
  });
}));
// Every aka name, with its owner
app.get("/api/admin/aka", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const owners = Object.fromEntries((await users.all()).map((u) => [u.id, { name: u.name, email: u.email || u.username || "" }]));
  res.json({ store: aka.kind, akas: (await aka.all()).map((k) => ({ ...k, owner: owners[k.uid] || { name: "(deleted user)", email: "" } })) });
}));
app.delete("/api/admin/aka/:slug", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const rec = await aka.get(String(req.params.slug).toLowerCase());
  if (!rec) return res.status(404).json({ error: "Not found." });
  await aka.remove(rec.slug);
  const list = readJson(linksFile(rec.uid), []);
  const l = list.find((x) => x.id === rec.linkId);
  if (l) { l.slug = ""; writeJson(linksFile(rec.uid), list); }
  res.json({ ok: true });
}));

// ---- blog editor (superadmin) ----
const bigJson = express.json({ limit: "12mb" });
app.get("/api/admin/blog", requireApi, requireSuperadmin, (req, res) => {
  res.json({ posts: blog.all().sort((a, b) => String(b.updatedAt || b.date).localeCompare(String(a.updatedAt || a.date))) });
});
app.get("/api/admin/blog/:slug", requireApi, requireSuperadmin, (req, res) => {
  const p = blog.get(req.params.slug, { drafts: true });
  if (!p) return res.status(404).json({ error: "Post not found." });
  res.json({ post: p });
});
const blogSave = (req, res, slug) => {
  try { res.json({ post: blog.save(req.body || {}, { slug }) }); }
  catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    console.error("Blog save failed:", e);
    // Superadmin-only route, so it's safe to say what actually went wrong
    const why = e.code === "MODULE_NOT_FOUND"
      ? "A required package is missing on the server. In cPanel → Setup Node.js App, click “Run NPM Install”, then Restart."
      : e.code === "EACCES" || e.code === "EPERM"
        ? "The server can't write to the data/blog folder. Check its permissions in File Manager (755)."
        : `Couldn't save the post: ${e.code || ""} ${e.message || e}`.trim();
    res.status(500).json({ error: why });
  }
};
app.post("/api/admin/blog", bigJson, requireApi, requireSuperadmin, (req, res) => blogSave(req, res));
app.put("/api/admin/blog/:slug", bigJson, requireApi, requireSuperadmin, (req, res) => blogSave(req, res, String(req.params.slug)));
app.delete("/api/admin/blog/:slug", requireApi, requireSuperadmin, (req, res) => {
  if (!blog.remove(req.params.slug)) return res.status(404).json({ error: "Only posts written or edited here can be deleted. Imported posts can be hidden instead." });
  res.json({ ok: true });
});
app.post("/api/admin/blog/media", bigJson, requireApi, requireSuperadmin, (req, res) => {
  const m = /^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body.image || ""));
  if (!m) return res.status(400).json({ error: "Upload a PNG, JPG, GIF or WebP image." });
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 8 * 1024 * 1024) return res.status(400).json({ error: "Images must be under 8 MB." });
  const sig = buf.slice(0, 12).toString("hex");
  const ok = { png: sig.startsWith("89504e47"), jpeg: sig.startsWith("ffd8ff"), gif: sig.startsWith("47494638"), webp: sig.startsWith("52494646") && sig.slice(16, 24) === "57454250" }[m[1]];
  if (!ok) return res.status(400).json({ error: "That file isn't a valid image." });
  try { res.json({ url: blog.saveMedia(buf, m[1] === "jpeg" ? "jpg" : m[1]) }); }
  catch (e) { console.error("Blog image save failed:", e); res.status(500).json({ error: e.code === "EACCES" || e.code === "EPERM" ? "The server can't write to data/blog/media. Check folder permissions (755)." : `Couldn't save the image: ${e.code || ""} ${e.message}`.trim() }); }
});
app.get("/api/admin/tools", requireApi, requireSuperadmin, (req, res) => res.json({ tools: grantableTools() }));
app.put("/api/admin/users/:id/status", requireApi, requireSuperadmin, wrap(async (req, res) => {
  const status = { approved: "approved", rejected: "rejected" }[req.body.status];
  if (!status) return res.status(400).json({ error: "Status must be approved or rejected." });
  if (req.params.id === req.user.id) return res.status(400).json({ error: "You can't change your own status." });
  const u = await users.byId(req.params.id);
  if (!u) return res.status(404).json({ error: "User not found." });
  try { res.json({ user: publicUser(await setStatus(req, u, status, req.user.id)) }); }
  catch (err) { if (err.status === 409) return res.status(409).json({ error: err.message }); throw err; }
}));
app.delete("/api/admin/users/:id", requireApi, requireSuperadmin, wrap(async (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: "You can't delete your own account." });
  if (!(await users.remove(req.params.id))) return res.status(404).json({ error: "User not found." });
  fs.rmSync(contactsFile(req.params.id), { force: true });
  fs.rmSync(linksFile(req.params.id), { force: true });
  fs.rmSync(draftsFile(req.params.id), { force: true });
  await dropUserSlugs(req.params.id);
  dropUserQr(req.params.id);
  res.json({ ok: true });
}));

// ---- contacts (one file per user) ----
const CONTACT_FIELDS = ["name", "email", "phone", "linkedin", "company", "family", "notes"];
const contactsFile = (uid) => path.join(CONTACTS_DIR, uid.replace(/[^a-f0-9-]/gi, "") + ".json");
function cleanContact(body) {
  const c = {};
  CONTACT_FIELDS.forEach((f) => { c[f] = String(body[f] || "").trim().slice(0, f === "notes" ? 5000 : 300); });
  return c;
}

app.get("/api/contacts", requireApi, requireTool("contacts"), (req, res) => {
  res.json({ contacts: readJson(contactsFile(req.user.id), []) });
});
app.post("/api/contacts", requireApi, requireTool("contacts"), (req, res) => {
  const c = cleanContact(req.body);
  if (!c.name) return res.status(400).json({ error: "Name is required." });
  const list = readJson(contactsFile(req.user.id), []);
  const now = new Date().toISOString();
  const contact = { id: crypto.randomUUID(), ...c, createdAt: now, updatedAt: now };
  list.push(contact);
  writeJson(contactsFile(req.user.id), list);
  res.json({ contact });
});
app.put("/api/contacts/:id", requireApi, requireTool("contacts"), (req, res) => {
  const c = cleanContact(req.body);
  if (!c.name) return res.status(400).json({ error: "Name is required." });
  const list = readJson(contactsFile(req.user.id), []);
  const i = list.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: "Contact not found." });
  list[i] = { ...list[i], ...c, updatedAt: new Date().toISOString() };
  writeJson(contactsFile(req.user.id), list);
  res.json({ contact: list[i] });
});
app.delete("/api/contacts/:id", requireApi, requireTool("contacts"), (req, res) => {
  const list = readJson(contactsFile(req.user.id), []);
  const next = list.filter((x) => x.id !== req.params.id);
  if (next.length === list.length) return res.status(404).json({ error: "Contact not found." });
  writeJson(contactsFile(req.user.id), next);
  res.json({ ok: true });
});

// ---- saved links + short links (one file per user, plus a global slug index) ----
const LINKS_DIR = path.join(DATA_DIR, "links");
const DRAFTS_DIR = path.join(DATA_DIR, "drafts");
const SLUGS_FILE = path.join(DATA_DIR, "shortlinks.json");
fs.mkdirSync(LINKS_DIR, { recursive: true });
fs.mkdirSync(DRAFTS_DIR, { recursive: true });
const safeId = (uid) => String(uid).replace(/[^a-f0-9-]/gi, "");
const linksFile = (uid) => path.join(LINKS_DIR, safeId(uid) + ".json");
const draftsFile = (uid) => path.join(DRAFTS_DIR, safeId(uid) + ".json");
const SLUG_RE = /^[a-z0-9][a-z0-9-_]{2,39}$/;

function cleanUrl(raw) {
  let s = String(raw || "").trim().slice(0, 2000);
  if (!s) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch { return ""; }
}
function cleanLink(body) {
  return {
    url: cleanUrl(body.url),
    title: String(body.title || "").trim().slice(0, 200),
    tags: (Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(","))
      .map((t) => String(t).trim().toLowerCase().slice(0, 30)).filter(Boolean).slice(0, 10),
    notes: String(body.notes || "").trim().slice(0, 1000),
  };
}
// Words that can't be used as aka names
const RESERVED_SLUGS = new Set(["admin", "api", "aka", "login", "logout", "signup", "microtools", "blog", "blogs", "qr", "vjlabs", "help", "about"]);
function checkSlugFormat(slug) {
  if (!SLUG_RE.test(slug)) return "Use 3–40 letters, numbers, - or _ (starting with a letter or number).";
  if (RESERVED_SLUGS.has(slug)) return "That name is reserved — try another.";
  return "";
}
async function newSlug() {
  for (;;) {
    const s = crypto.randomBytes(4).toString("base64url").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6);
    if (s.length === 6 && !(await aka.taken(s))) return s;
  }
}
// Give link a short name. wanted: true = random, "" = remove, otherwise the requested name.
// Returns { slug } or { error }.
async function setSlug(uid, link, wanted, current) {
  let slug = "";
  if (wanted === true) slug = await newSlug();
  else if (wanted) {
    slug = String(wanted).trim().toLowerCase();
    const bad = checkSlugFormat(slug);
    if (bad) return { error: bad };
    if (slug !== current && (await aka.taken(slug))) return { error: `vjlabs.xyz/aka/${slug} is already taken — try another name.` };
  }
  if (slug && slug !== current) {
    if (!(await aka.set({ slug, uid, linkId: link.id, url: link.url }))) return { error: `vjlabs.xyz/aka/${slug} was just taken — try another name.` };
  }
  if (current && current !== slug) await aka.remove(current, uid);
  return { slug };
}
const dropUserSlugs = (uid) => aka.removeUser(uid).catch((e) => console.error("aka removeUser:", e.message));

app.get("/api/links", requireApi, requireTool("links"), (req, res) => {
  res.json({ links: readJson(linksFile(req.user.id), []) });
});
// Live check while typing an aka name
app.get("/api/links/check", requireApi, requireTool("links"), wrap(async (req, res) => {
  const slug = String(req.query.slug || "").trim().toLowerCase();
  const bad = checkSlugFormat(slug);
  if (bad) return res.json({ slug, available: false, reason: bad });
  const mine = readJson(linksFile(req.user.id), []).find((l) => l.slug === slug);
  if (mine && mine.id === req.query.linkId) return res.json({ slug, available: true, reason: "This is the link's current name." });
  const taken = await aka.taken(slug);
  res.json({ slug, available: !taken, reason: taken ? (mine ? "You already use this name on another link." : "Already taken — try another name.") : "Available ✓" });
}));
app.post("/api/links", requireApi, requireTool("links"), wrap(async (req, res) => {
  const l = cleanLink(req.body);
  if (!l.url) return res.status(400).json({ error: "Enter a valid http(s) link." });
  const list = readJson(linksFile(req.user.id), []);
  if (list.length >= 2000) return res.status(400).json({ error: "Link limit reached (2000)." });
  const now = new Date().toISOString();
  const link = { id: crypto.randomUUID(), ...l, slug: "", clicks: 0, createdAt: now, updatedAt: now };
  if (req.body.short) {
    const r = await setSlug(req.user.id, link, req.body.slug ? req.body.slug : true, "");
    if (r.error) return res.status(400).json({ error: r.error });
    link.slug = r.slug;
  }
  list.unshift(link);
  writeJson(linksFile(req.user.id), list);
  res.json({ link });
}));
app.put("/api/links/:id", requireApi, requireTool("links"), wrap(async (req, res) => {
  const l = cleanLink(req.body);
  if (!l.url) return res.status(400).json({ error: "Enter a valid http(s) link." });
  const list = readJson(linksFile(req.user.id), []);
  const i = list.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: "Link not found." });
  const cur = list[i];
  if ("short" in req.body) {
    const wanted = !req.body.short ? "" : (req.body.slug ? String(req.body.slug).trim().toLowerCase() : (cur.slug || true));
    if (wanted !== cur.slug) {
      const r = await setSlug(req.user.id, { ...cur, url: l.url }, wanted, cur.slug);
      if (r.error) return res.status(400).json({ error: r.error });
      cur.slug = r.slug;
      if (!r.slug) cur.clicks = 0;
    }
  }
  if (cur.slug && l.url !== cur.url) await aka.updateUrl(cur.slug, l.url);
  list[i] = { ...cur, ...l, updatedAt: new Date().toISOString() };
  writeJson(linksFile(req.user.id), list);
  res.json({ link: list[i] });
}));
app.delete("/api/links/:id", requireApi, requireTool("links"), wrap(async (req, res) => {
  const list = readJson(linksFile(req.user.id), []);
  const link = list.find((x) => x.id === req.params.id);
  if (!link) return res.status(404).json({ error: "Link not found." });
  if (link.slug) await aka.remove(link.slug, req.user.id);
  writeJson(linksFile(req.user.id), list.filter((x) => x !== link));
  res.json({ ok: true });
}));
// Public short-link redirect: /aka/<name> (and /s/<name> for links shared earlier)
app.get(["/aka/:slug", "/s/:slug"], wrap(async (req, res) => {
  const slug = String(req.params.slug).toLowerCase();
  const rec = await aka.get(slug);
  const url = rec && cleanUrl(rec.url);
  if (!url) return res.status(404).sendFile(path.join(ROOT, "public", "404.html"));
  aka.hit(slug).catch(() => {});
  // keep the owner's click count in their Links list too
  try {
    const list = readJson(linksFile(rec.uid), []);
    const l = list.find((x) => x.id === rec.linkId && x.slug === slug);
    if (l) { l.clicks = (l.clicks || 0) + 1; l.lastClickAt = new Date().toISOString(); writeJson(linksFile(rec.uid), list); }
  } catch {}
  res.redirect(302, url);
}));

// ---- hosted QR codes: index per user + PNG files served publicly at /qr/<id>.png ----
const QR_DIR = path.join(DATA_DIR, "qr");
const QR_FILES = path.join(QR_DIR, "files");
fs.mkdirSync(QR_FILES, { recursive: true });
const qrIndexFile = (uid) => path.join(QR_DIR, safeId(uid) + ".json");
app.get("/api/qr", requireApi, requireTool("qr-code"), (req, res) => res.json({ qr: readJson(qrIndexFile(req.user.id), []) }));
app.post("/api/qr", express.json({ limit: "6mb" }), requireApi, requireTool("qr-code"), (req, res) => {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body.png || ""));
  if (!m) return res.status(400).json({ error: "Expected a PNG image." });
  const buf = Buffer.from(m[1], "base64");
  if (buf.length > 4 * 1024 * 1024) return res.status(400).json({ error: "That image is too large (max 4 MB)." });
  if (buf.slice(0, 8).toString("hex") !== "89504e470d0a1a0a") return res.status(400).json({ error: "That isn't a valid PNG." });
  const list = readJson(qrIndexFile(req.user.id), []);
  if (list.length >= 500) return res.status(400).json({ error: "You've hosted 500 QR codes — delete some first." });
  const id = crypto.randomBytes(9).toString("base64url");
  fs.writeFileSync(path.join(QR_FILES, id + ".png"), buf);
  const qr = {
    id, url: `/qr/${id}.png`,
    name: String(req.body.name || "QR code").trim().slice(0, 80),
    kind: String(req.body.kind || "").slice(0, 20),
    content: String(req.body.content || "").slice(0, 2000),
    createdAt: new Date().toISOString(),
  };
  list.unshift(qr);
  writeJson(qrIndexFile(req.user.id), list);
  res.json({ qr });
});
app.delete("/api/qr/:id", requireApi, requireTool("qr-code"), (req, res) => {
  const list = readJson(qrIndexFile(req.user.id), []);
  const q = list.find((x) => x.id === req.params.id);
  if (!q) return res.status(404).json({ error: "QR code not found." });
  fs.rmSync(path.join(QR_FILES, q.id + ".png"), { force: true });
  writeJson(qrIndexFile(req.user.id), list.filter((x) => x !== q));
  res.json({ ok: true });
});
function dropUserQr(uid) {
  for (const q of readJson(qrIndexFile(uid), [])) fs.rmSync(path.join(QR_FILES, q.id + ".png"), { force: true });
  fs.rmSync(qrIndexFile(uid), { force: true });
}
app.get("/qr/:id.png", (req, res, next) => {
  const id = String(req.params.id);
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return next();
  const file = path.join(QR_FILES, id + ".png");
  if (!fs.existsSync(file)) return next();
  res.set("Cache-Control", "public, max-age=31536000, immutable").type("png").sendFile(file);
});

// ---- LinkedIn post drafts (one file per user) ----
app.get("/api/drafts", requireApi, requireTool("linkedin-post"), (req, res) => {
  res.json({ drafts: readJson(draftsFile(req.user.id), []) });
});
app.post("/api/drafts", requireApi, requireTool("linkedin-post"), (req, res) => {
  const text = String(req.body.text || "").slice(0, 5000);
  if (!text.trim()) return res.status(400).json({ error: "Nothing to save yet." });
  const title = String(req.body.title || "").trim().slice(0, 120) || text.trim().split("\n")[0].slice(0, 60);
  const list = readJson(draftsFile(req.user.id), []);
  const now = new Date().toISOString();
  let d = req.body.id && list.find((x) => x.id === req.body.id);
  if (d) Object.assign(d, { title, text, updatedAt: now });
  else {
    if (list.length >= 500) return res.status(400).json({ error: "Draft limit reached (500)." });
    d = { id: crypto.randomUUID(), title, text, createdAt: now, updatedAt: now };
    list.unshift(d);
  }
  writeJson(draftsFile(req.user.id), list);
  res.json({ draft: d });
});
app.delete("/api/drafts/:id", requireApi, requireTool("linkedin-post"), (req, res) => {
  const list = readJson(draftsFile(req.user.id), []);
  const next = list.filter((x) => x.id !== req.params.id);
  if (next.length === list.length) return res.status(404).json({ error: "Draft not found." });
  writeJson(draftsFile(req.user.id), next);
  res.json({ ok: true });
});

// ---- blogs: live RSS with cache + fallback ----
const blogCache = {};
const decode = (s) => String(s || "")
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : ""; };

function parseFeed(xml) {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/g) || [];
  return items.slice(0, 12).map((it) => {
    const html = tag(it, "content:encoded") || tag(it, "description") || tag(it, "content") || tag(it, "summary");
    const imgs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/\/_\/stat|[?&]event=|width="1"/.test(u));
    const img = imgs[0] || (it.match(/<media:thumbnail[^>]+url="([^"]+)"/) || [])[1] || "";
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    let link = tag(it, "link");
    if (!link) link = (it.match(/<link[^>]+rel="alternate"[^>]+href="([^"]+)"/) || [])[1] || "";
    const date = tag(it, "pubDate") || tag(it, "published") || tag(it, "updated");
    return {
      title: tag(it, "title").trim(),
      link: link.split("?")[0],
      date: date ? new Date(date).toISOString().slice(0, 10) : "",
      excerpt: text.length > 160 ? text.slice(0, 157) + "…" : text,
      image: img,
    };
  }).filter((p) => p.title && p.link);
}

// Technical posts are copied from Medium into content/blog/ and read here, on vjlabs.xyz
const KIND_LABEL = { technical: "Technical", nontechnical: "Non-Technical" };
const localPosts = (kind) => blog.list({ kind }).map((p) => ({
  title: p.title, link: "/blog/" + p.slug, date: p.date, excerpt: p.excerpt, image: p.cover, tags: p.tags, minutes: p.minutes,
}));
app.get("/blog", (req, res) => res.redirect("/blogs.html"));
app.get("/blog/media/:file", (req, res, next) => {
  const file = blog.mediaPath(String(req.params.file));
  if (!file || !fs.existsSync(file)) return next();
  res.set("Cache-Control", "public, max-age=31536000, immutable").sendFile(file);
});
app.get("/blog/:slug", wrap(async (req, res, next) => {
  const viewer = await currentUser(req).catch(() => null);
  const admin = isSuperadmin(viewer);
  const p = blog.get(req.params.slug, { drafts: admin });   // the superadmin can preview drafts
  if (!p) return next();
  const all = blog.list({ kind: p.kind });
  const i = all.findIndex((x) => x.slug === p.slug);
  const newer = all[i - 1], older = all[i + 1];
  const e = mailer.esc;
  const date = new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  // Share links and previews need full addresses
  const base = baseUrl(req);
  const url = `${base}/blog/${p.slug}`;
  const img = p.cover ? base + p.cover : base + "/favicon-512.png";
  const u = encodeURIComponent(url), t = encodeURIComponent(p.title);
  const shareBar = (where) => `<div class="share" data-where="${where}">
    <span class="lbl">Share</span>
    <a class="sh" href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener" title="Share on LinkedIn">in</a>
    <a class="sh" href="https://wa.me/?text=${encodeURIComponent(p.title + " " + url)}" target="_blank" rel="noopener" title="Share on WhatsApp">💬</a>
    <a class="sh" href="https://twitter.com/intent/tweet?url=${u}&text=${t}" target="_blank" rel="noopener" title="Share on X">𝕏</a>
    <a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener" title="Share on Facebook">f</a>
    <a class="sh" href="mailto:?subject=${t}&body=${encodeURIComponent(p.excerpt + "\n\n" + url)}" title="Share by email">✉️</a>
    <button class="sh copy" type="button" data-url="${e(url)}" title="Copy link">🔗 <span>Copy link</span></button>
    <button class="sh native" type="button" hidden title="Share">📤 <span>Share</span></button>
  </div>`;
  res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(p.title)} — VJ</title><meta name="description" content="${e(p.excerpt)}">
<link rel="canonical" href="${e(url)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="VJLabs"><meta property="og:url" content="${e(url)}">
<meta property="og:title" content="${e(p.title)}"><meta property="og:description" content="${e(p.excerpt)}"><meta property="og:image" content="${e(img)}">
<meta property="article:published_time" content="${e(p.date)}"><meta property="article:author" content="Vineeth John Abraham">
<meta name="twitter:card" content="${p.cover ? "summary_large_image" : "summary"}"><meta name="twitter:title" content="${e(p.title)}"><meta name="twitter:description" content="${e(p.excerpt)}"><meta name="twitter:image" content="${e(img)}">${p.status !== "published" ? '<meta name="robots" content="noindex">' : ""}
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/theme.css"><script src="/js/site.js"></script>
<style>
  .article { max-width: 760px; margin: 0 auto; padding: 48px 0 72px; }
  .article h1 { font-size: clamp(2rem, 4.6vw, 3rem); margin: 12px 0 14px; }
  .meta { color: var(--muted); font-size: .92rem; display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 28px; }
  .prose { font-size: 1.08rem; line-height: 1.8; }
  .prose h2, .prose h3 { font-size: 1.5rem; margin: 1.8em 0 .5em; line-height: 1.25; }
  .prose h4 { font-size: 1.2rem; margin: 1.6em 0 .4em; }
  .prose p { margin: 0 0 1.15em; }
  .prose img { border-radius: 16px; margin: 0 auto; height: auto; }
  .prose figure { margin: 1.8em 0; }
  .prose figcaption { text-align: center; color: var(--muted); font-size: .85rem; margin-top: 8px; }
  .prose blockquote { margin: 1.4em 0; padding: 14px 20px; border-left: 4px solid var(--y); background: var(--peach); border-radius: 0 14px 14px 0; font-style: italic; }
  .prose pre { background: var(--ink); color: #fff; padding: 16px 18px; border-radius: 14px; overflow-x: auto; font-size: .9rem; line-height: 1.55; }
  .prose code { font-size: .92em; background: var(--soft); padding: 1px 6px; border-radius: 6px; }
  .prose pre code { background: none; padding: 0; }
  .prose ul, .prose ol { padding-left: 1.4em; margin: 0 0 1.15em; }
  .prose li { margin: .3em 0; }
  .prose a { color: var(--link); text-decoration: underline; }
  .prose table { border-collapse: collapse; width: 100%; margin: 1.4em 0; font-size: .95rem; }
  .prose th, .prose td { border: 1px solid var(--line); padding: 8px 10px; text-align: left; }
  .share { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 0 0 28px; }
  .share[data-where="end"] { margin: 40px 0 0; padding-top: 22px; border-top: 1px solid var(--line); }
  .share .lbl { font-size: .78rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin-right: 4px; }
  .share .sh { min-width: 40px; height: 40px; padding: 0 12px; border-radius: 999px; border: 1.5px solid var(--line); background: var(--white); color: var(--text); display: inline-flex; align-items: center; justify-content: center; gap: 6px; font: 700 .95rem var(--font); text-decoration: none; cursor: pointer; }
  .share .sh:hover { border-color: var(--y); background: var(--soft); text-decoration: none; }
  .share .sh span { font-size: .85rem; }
  @media (max-width: 600px) { .share .copy span { display: none; } }
  .more { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 48px; }
  .more a { display: block; padding: 18px; } .more small { color: var(--muted); display: block; margin-bottom: 4px; }
  @media (max-width: 640px) { .more { grid-template-columns: 1fr; } }
</style></head><body><main class="wrap"><article class="article">
  <a class="back-link" href="/blogs.html">← All blogs</a>
  ${p.status !== "published" ? `<div class="preview-banner" style="display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap;background:var(--y-light);border:2px solid var(--y);border-radius:16px;padding:12px 16px;margin-bottom:18px"><b>📝 ${p.status === "hidden" ? "Hidden" : "Draft"}: only you can see this page.</b><a class="btn small" href="/microtools/admin/blog/?edit=${e(p.slug)}">Edit</a></div>` : admin ? `<p style="text-align:right;margin:-10px 0 0"><a class="btn small ghost" href="/microtools/admin/blog/?edit=${e(p.slug)}">✏️ Edit post</a></p>` : ""}
  <div><span class="eyebrow">${KIND_LABEL[p.kind] || "Blog"}</span></div>
  <h1>${e(p.title)}</h1>
  <div class="meta"><span>VJ · ${e(date)}</span><span>·</span><span>${p.minutes} min read</span>${(p.tags || []).map((t) => `<span class="pill">#${e(t)}</span>`).join("")}</div>
  ${p.status === "published" ? shareBar("top") : ""}
  <div class="prose">${p.html}</div>
  ${p.status === "published" ? shareBar("end") : ""}
  <nav class="more">${newer ? `<a class="card" href="/blog/${e(newer.slug)}"><small>← Newer</small><b>${e(newer.title)}</b></a>` : "<span></span>"}
    ${older ? `<a class="card" href="/blog/${e(older.slug)}" style="text-align:right"><small>Older →</small><b>${e(older.title)}</b></a>` : ""}</nav>
</article></main>
<script>
  // Copy link / phone share sheet
  document.querySelectorAll(".share .copy").forEach((b) => b.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(b.dataset.url); ok = true; } catch {
      // older browsers / blocked clipboard: copy through a hidden text box
      const t = Object.assign(document.createElement("textarea"), { value: b.dataset.url });
      t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
      try { ok = document.execCommand("copy"); } catch {} t.remove();
    }
    if (!ok) { prompt("Copy this link:", b.dataset.url); return; }
    const s = b.querySelector("span"); const o = s.textContent; s.textContent = "Copied ✓"; b.firstChild.textContent = "✅ ";
    setTimeout(() => { s.textContent = o; b.firstChild.textContent = "🔗 "; }, 1600);
  }));
  if (navigator.share) document.querySelectorAll(".share .native").forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => navigator.share({ title: document.title.replace(/ — VJ$/, ""), url: b.parentElement.querySelector(".copy").dataset.url }).catch(() => {}));
  });
</script></body></html>`);
}));

app.get("/api/blogs/:kind", async (req, res) => {
  // Posts on vjlabs (copied from Medium or written here). Non-technical also links to the old Blogger blog.
  if (blog.KINDS.includes(req.params.kind) && blog.list({ kind: req.params.kind }).length) {
    const more = req.params.kind === "nontechnical" ? (config("blogs.json").nontechnical || {}).home : "";
    return res.json({ home: "/blogs.html", live: true, local: true, more: more || "", posts: localPosts(req.params.kind) });
  }
  const blogs = config("blogs.json");
  const src = blogs[req.params.kind];
  if (!src) return res.status(404).json({ error: "Unknown blog." });
  const cached = blogCache[req.params.kind];
  if (cached && Date.now() - cached.t < 30 * 60e3) return res.json(cached.data);
  let posts = [];
  try {
    const r = await fetch(src.feed, { headers: { "User-Agent": "VJLabsFeedReader/1.0" }, signal: AbortSignal.timeout(8000) });
    if (r.ok) posts = parseFeed(await r.text());
  } catch { /* fall back below */ }
  const live = posts.length > 0;
  if (!live) posts = src.fallback || [];
  const data = { home: src.home, live, posts };
  blogCache[req.params.kind] = { t: live ? Date.now() : Date.now() - 25 * 60e3, data };
  res.json(data);
});

// ---- Emman Grade 5 prep: who attempted papers (lib/emman-api.js) ----
require("./lib/emman-api")(app, { DATA_DIR, readJson, writeJson, requireApi, requireSuperadmin, throttle });

// ---- static site ----
// Books and Idea2PoC now live inside the About VJ page
app.get(["/books", "/books.html"], (req, res) => res.redirect(301, "/about.html#books"));
app.get(["/idea2poc", "/idea2poc.html"], (req, res) => res.redirect(301, "/about.html#idea2poc"));
// Setup status (no secrets): open /api/health to see if the database and email are configured
const SETTINGS = ["NODE_ENV", "APP_URL", "DB_NAME", "DB_USER", "DB_PASSWORD", "SMTP_HOST", "SMTP_PASS", "SUPERADMIN_EMAIL"]; // SMTP_USER defaults to hello@vjlabs.xyz
app.get("/api/health", (req, res) => res.json({
  ok: dbStatus === "ok", node: process.version, accounts: users.kind, database: dbStatus,
  email: mailer.enabled() ? "smtp" : "not configured (SMTP_PASS missing)",
  lastEmail: mailer.lastResult(),
  appUrl: process.env.APP_URL ? "set" : "not set", mode: process.env.NODE_ENV || "development",
  // names only — never values
  missingSettings: SETTINGS.filter((k) => !process.env[k]),
  // packages from package.json that aren't installed (fix: Run NPM Install)
  missingPackages: Object.keys(require("./package.json").dependencies).filter((m) => { try { require.resolve(m); return false; } catch { return true; } }),
}));
// ---- Learn Syriac (Syriac for Kids, apps/syriac) — part of the Church page at /church/learn-syriac/ ----
// Lessons, Psalms and Daily Prayers in Syriac. It uses the same accounts as the Microtools: anyone can
// read the lessons, but practising (Flashcards, Quiz, Trace) needs a signed-in account that has the
// "syriac" tool (picked at sign-up and granted by the superadmin, like any Microtool). Learners' stars
// and teacher recordings are kept in the data folder so they survive redeploys; only a superadmin (or
// someone with TEACHER_PIN) can record or delete audio.
const syriacUser = async (req) => {
  if (dbStatus !== "ok" && users.kind !== "file") return null;   // database down: treat as signed out
  return currentUser(req);
};
// It used to live at /apps/syriac/ — keep old links and bookmarks working.
app.use("/apps/syriac", (req, res) => res.redirect(301, "/church/learn-syriac" + (req.url === "/" ? "/" : req.url)));
// (the app uses relative links, so it needs the trailing slash)
app.use("/church/learn-syriac", (req, res, next) => (req.originalUrl.split("?")[0] === "/church/learn-syriac" ? res.redirect(301, "/church/learn-syriac/") : next()));
app.use("/church/learn-syriac", require("./apps/syriac/app")({
  audioDir: path.join(DATA_DIR, "syriac-audio"),
  isTeacher: async (req) => isSuperadmin(await syriacUser(req)),
  account: {
    toolId: "syriac",
    loginUrl: "/login.html",
    logoutUrl: "/api/auth/logout",
    accessUrl: "/api/access/request",
    progressDir: path.join(DATA_DIR, "syriac-progress"),
    me: async (req) => {
      const u = await syriacUser(req);
      return u && { id: u.id, name: u.name, canPractice: hasTool(u, "syriac"), requested: (u.requestedTools || []).includes("syriac"), isTeacher: isSuperadmin(u) };
    },
  },
}));

app.use(express.static(path.join(ROOT, "public"), { extensions: ["html"] }));
app.use((req, res) => res.status(404).sendFile(path.join(ROOT, "public", "404.html")));

// Errors: log, and return JSON for API calls
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500);
  if (req.path.startsWith("/api/")) return res.json({ error: "Something went wrong on our side. Please try again." });
  res.send("Something went wrong on our side. Please try again.");
});

// Start the web server even if the database is down, so the portfolio pages always work.
// Sign-in retries the database every 30 seconds until it connects.
// If SUPERADMIN_PASSWORD is set (Setup Node.js App → environment variables), make sure the
// "superadmin" login exists with that password. Remove the variable afterwards if you like.
async function ensureSuperadmin() {
  const pw = process.env.SUPERADMIN_PASSWORD;
  if (!pw) return;
  if (pw.length < 8) return console.error("SUPERADMIN_PASSWORD must be at least 8 characters — ignored.");
  const login = (process.env.SUPERADMIN_LOGIN || "superadmin").trim().toLowerCase();
  const fields = { ...hashPassword(pw), role: "superadmin", status: "approved", emailVerified: true };
  const existing = await users.byLogin(login);
  if (existing) {
    if (!verifyPassword(pw, existing) || existing.role !== "superadmin") await users.update(existing.id, fields);
  } else {
    const isEmail = login.includes("@");
    await users.create({ id: crypto.randomUUID(), name: "Superadmin", email: isEmail ? login : null, username: isEmail ? null : login, ...fields, createdAt: new Date().toISOString() });
  }
  console.log(`Superadmin "${login}" is ready.`);
}
function connectDb() {
  users.init()
    .then(() => aka.init())
    .then(ensureSuperadmin)
    .then(() => { dbStatus = "ok"; markDbReady(); console.log(`Accounts: ${users.kind} ready`); })
    .catch((e) => {
      dbStatus = `error ${e.code || ""}`.trim();
      const msg = `Database error: ${e.code || ""} ${e.message || ""}`.trim() + " (check DB_NAME, DB_USER, DB_PASSWORD and that the user has ALL PRIVILEGES on the database). Retrying in 30s.";
      console.error(msg);
      try { fs.appendFileSync(path.join(ROOT, "startup.log"), `[${new Date().toISOString()}] ERROR: ${msg}\n`); } catch {}
      setTimeout(connectDb, 30e3);
    });
}
connectDb();
// Pick up new Medium posts automatically (on start, then twice a day). Set BLOG_SYNC=off to stop.
function syncBlog() {
  blog.sync({ log: () => {} })
    .then((r) => { if (r.added || r.updated) console.log(`Blog sync: ${r.added} added, ${r.updated} updated.`); })
    .catch((e) => console.error("Blog sync failed:", e.message));
}
if (process.env.BLOG_SYNC !== "off") { setTimeout(syncBlog, 15e3); setInterval(syncBlog, 12 * 36e5).unref(); }
app.listen(PORT, () => console.log(`VJ Labs running at http://localhost:${PORT} (accounts: ${users.kind}, email: ${mailer.enabled() ? "SMTP" : "outbox folder"})`));
