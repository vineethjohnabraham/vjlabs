// Sends email through the hello@vjlabs.xyz mailbox (cPanel SMTP).
// Configure with environment variables:
//   SMTP_HOST (default mail.vjlabs.xyz), SMTP_PORT (default 465), SMTP_USER (default hello@vjlabs.xyz),
//   SMTP_PASS (the mailbox password — required to actually send), MAIL_FROM (default "VJ Labs <SMTP_USER>")
// Without SMTP_PASS, emails are written to data/outbox/ instead (handy for local testing).
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
const OUTBOX = path.join(DATA_DIR, "outbox");
const USER = process.env.SMTP_USER || "hello@vjlabs.xyz";
const FROM = process.env.MAIL_FROM || `VJ Labs <${USER}>`;

let transport = null;
if (process.env.SMTP_PASS) {
  const nodemailer = require("nodemailer");
  const port = Number(process.env.SMTP_PORT || 465);
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "mail.vjlabs.xyz",
    port,
    secure: port === 465,
    auth: { user: USER, pass: process.env.SMTP_PASS },
    // The mail server is often on the same cPanel host. If its certificate is for another name
    // (common right after adding a domain), set SMTP_ALLOW_SELF_SIGNED=1.
    tls: { rejectUnauthorized: process.env.SMTP_ALLOW_SELF_SIGNED !== "1" },
    connectionTimeout: 15000,
  });
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Simple branded HTML wrapper. `body` is trusted HTML built by the caller (escape user input with esc()).
function layout(title, body) {
  return `<!doctype html><html><body style="margin:0;background:#fff5eb;font-family:Segoe UI,Roboto,Arial,sans-serif;color:#1d1a17">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="font-weight:800;font-size:20px;margin-bottom:18px">VJLabs</div>
    <div style="background:#ffffff;border:1px solid #f3dcc4;border-radius:16px;padding:28px">
      <h1 style="font-size:22px;margin:0 0 14px">${esc(title)}</h1>
      ${body}
    </div>
    <p style="font-size:12px;color:#7a6f66;margin-top:18px">You received this because of an account on VJ Labs Microtools.</p>
  </div></body></html>`;
}
const button = (href, label) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#ffa94d;color:#1d1a17;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:12px;margin:6px 6px 6px 0">${esc(label)}</a>`;

let last = null;
const lastResult = () => last;
async function send(msg) {
  try {
    const r = await sendRaw(msg);
    last = { at: new Date().toISOString(), ok: true, via: transport ? "smtp" : "outbox" };
    return r;
  } catch (e) {
    last = { at: new Date().toISOString(), ok: false, error: `${e.code || ""} ${e.message || ""}`.trim().slice(0, 200) };
    throw e;
  }
}
async function sendRaw({ to, subject, html, text, replyTo }) {
  if (!transport) {
    fs.mkdirSync(OUTBOX, { recursive: true });
    const file = path.join(OUTBOX, `${Date.now()}-${String(to).replace(/[^a-z0-9@.]/gi, "_")}.html`);
    fs.writeFileSync(file, `<!-- To: ${esc(to)} | Subject: ${esc(subject)} -->\n${html}`);
    console.log(`[mail] SMTP_PASS not set — saved email to ${file}`);
    return { saved: file };
  }
  return transport.sendMail({ from: FROM, to, subject, html, text, ...(replyTo ? { replyTo } : {}) });
}

async function verify() {
  if (!transport) return "SMTP_PASS not set — emails are saved to data/outbox instead of being sent.";
  await transport.verify();
  return `SMTP OK (${USER})`;
}

module.exports = { send, verify, layout, button, esc, lastResult, enabled: () => !!transport };
