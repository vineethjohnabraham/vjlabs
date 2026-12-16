// Rebuilds marketing/microtools-poster.png (1080x1350).
//   npm i --no-save sharp qrcode && node scripts/make-poster.js marketing/microtools-poster.png public/assets/vj.webp
const sharp = require("sharp");
const QR = require("qrcode");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2];
const HEAD = process.argv[3];

const C = { ink: "#1d1a17", muted: "#6b6058", orange: "#ffa94d", deep: "#c2410c", peach: "#fff5eb", light: "#ffe8cf", line: "#f3dcc4", white: "#ffffff" };
const F = `font-family="Segoe UI, Arial, sans-serif"`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function qrRects(text, x, y, size, color) {
  const q = QR.create(text, { errorCorrectionLevel: "M" });
  const n = q.modules.size, cell = size / n;
  let r = "";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    if (q.modules.get(i, j)) r += `<rect x="${(x + j * cell).toFixed(2)}" y="${(y + i * cell).toFixed(2)}" width="${(cell + 0.4).toFixed(2)}" height="${(cell + 0.4).toFixed(2)}" fill="${color}"/>`;
  return r;
}
// simple icons drawn inside a 64px orange tile
const icon = {
  link: (x, y) => `<g transform="translate(${x + 32},${y + 32}) rotate(-45)" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round">
      <rect x="-22" y="-9" width="24" height="18" rx="9"/><rect x="-2" y="-9" width="24" height="18" rx="9"/></g>`,
  qr: (x, y) => `<g fill="${C.ink}"><rect x="${x + 14}" y="${y + 14}" width="15" height="15" rx="3"/><rect x="${x + 35}" y="${y + 14}" width="15" height="15" rx="3"/><rect x="${x + 14}" y="${y + 35}" width="15" height="15" rx="3"/><rect x="${x + 37}" y="${y + 37}" width="5" height="5"/><rect x="${x + 45}" y="${y + 37}" width="5" height="5"/><rect x="${x + 37}" y="${y + 45}" width="5" height="5"/><rect x="${x + 45}" y="${y + 45}" width="5" height="5"/></g>`,
  pen: (x, y) => `<g transform="translate(${x + 32},${y + 32}) rotate(45)" fill="${C.ink}"><rect x="-5" y="-20" width="10" height="30" rx="2"/><polygon points="-5,12 5,12 0,21"/></g>`,
  card: (x, y) => `<g fill="none" stroke="${C.ink}" stroke-width="4.5"><rect x="${x + 13}" y="${y + 17}" width="38" height="30" rx="5"/></g><circle cx="${x + 25}" cy="${y + 29}" r="5" fill="${C.ink}"/><rect x="${x + 33}" y="${y + 26}" width="12" height="4" rx="2" fill="${C.ink}"/><rect x="${x + 19}" y="${y + 38}" width="26" height="4" rx="2" fill="${C.ink}"/>`,
  chat: (x, y) => `<path d="M${x + 14} ${y + 18} h36 a5 5 0 0 1 5 5 v17 a5 5 0 0 1 -5 5 h-20 l-9 8 v-8 h-7 a5 5 0 0 1 -5 -5 v-17 a5 5 0 0 1 5 -5z" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linejoin="round"/>`,
  spark: (x, y) => `<polygon transform="translate(${x + 32},${y + 32})" points="0,-20 5,-5 20,0 5,5 0,20 -5,5 -20,0 -5,-5" fill="${C.ink}"/>`,
};
const tile = (x, y, kind) => `<rect x="${x}" y="${y}" width="64" height="64" rx="18" fill="${C.orange}"/>` + icon[kind](x, y);

async function main() {
  const W = 1080, H = 1350, M = 64;
  // headshot as a circular data URL
  const face = await sharp(HEAD).extract({ left: 330, top: 60, width: 620, height: 620 }).resize(112, 112).png().toBuffer();
  const faceUrl = "data:image/png;base64," + face.toString("base64");

  let s = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.05" r="0.75"><stop offset="0" stop-color="${C.orange}" stop-opacity=".38"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>
    <linearGradient id="band" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#231e19"/><stop offset="1" stop-color="#14110e"/></linearGradient>
    <clipPath id="faceClip"><circle cx="${M + 46}" cy="${H - 66}" r="40"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.white}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>

  <!-- header -->
  <text x="${M}" y="104" ${F} font-size="38" font-weight="700" fill="${C.ink}">VJLabs</text>
  <rect x="${W - M - 214}" y="68" width="214" height="50" rx="25" fill="${C.orange}"/>
  <text x="${W - M - 107}" y="101" ${F} font-size="21" font-weight="700" fill="${C.ink}" text-anchor="middle" letter-spacing="3">MICROTOOLS</text>

  <!-- headline -->
  <text x="${M}" y="250" ${F} font-size="96" font-weight="800" fill="${C.ink}" letter-spacing="-3">Small tools.</text>
  <rect x="${M - 8}" y="282" width="770" height="112" rx="16" fill="${C.orange}"/>
  <text x="${M + 8}" y="370" ${F} font-size="96" font-weight="800" fill="${C.ink}" letter-spacing="-3">Big time-savers.</text>
  <text x="${M}" y="452" ${F} font-size="31" fill="${C.muted}">Free, handy tools for the things you do every day.</text>

  <!-- feature 1: aka links -->
  <rect x="${M}" y="500" width="464" height="282" rx="30" fill="${C.peach}" stroke="${C.line}" stroke-width="2"/>
  ${tile(M + 32, 532, "link")}
  <text x="${M + 32}" y="648" ${F} font-size="34" font-weight="700" fill="${C.ink}">Aka short links</text>
  <text x="${M + 32}" y="684" ${F} font-size="24" fill="${C.muted}">Your own memorable link,</text>
  <text x="${M + 32}" y="714" ${F} font-size="24" fill="${C.muted}">with click counts.</text>
  <rect x="${M + 32}" y="732" width="400" height="38" rx="19" fill="${C.white}" stroke="${C.orange}" stroke-width="2"/>
  <text x="${M + 52}" y="757" ${F} font-size="21" font-weight="700" fill="${C.deep}">vjlabs.xyz/aka/your-name</text>

  <!-- feature 2: QR -->
  <rect x="${M + 488}" y="500" width="464" height="282" rx="30" fill="${C.peach}" stroke="${C.line}" stroke-width="2"/>
  ${tile(M + 520, 532, "qr")}
  <text x="${M + 520}" y="648" ${F} font-size="34" font-weight="700" fill="${C.ink}">QR Code Creator</text>
  <text x="${M + 520}" y="690" ${F} font-size="24" fill="${C.muted}">8 designs, your logo</text>
  <text x="${M + 520}" y="722" ${F} font-size="24" fill="${C.muted}">in the middle, hosted.</text>
  <rect x="${M + 818}" y="640" width="118" height="118" rx="14" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
  ${qrRects("https://vjlabs.xyz/microtools/qr-code/", M + 826, 648, 102, "#7c2d12")}

  <!-- and more -->
  <text x="${M}" y="838" ${F} font-size="26" font-weight="700" fill="${C.ink}" letter-spacing="2">AND MORE</text>`;
  const more = [["pen", "LinkedIn Post", "Composer"], ["card", "Private", "Contacts"], ["chat", "WhatsApp &amp;", "Teams pings"], ["spark", "AI Prompt", "Builder"]];
  more.forEach(([k, a, b], i) => {
    const x = M + i * 244, y = 858;
    s += `<rect x="${x}" y="${y}" width="220" height="148" rx="24" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
    ${tile(x + 20, y + 20, k)}
    <text x="${x + 20}" y="${y + 114}" ${F} font-size="22" font-weight="700" fill="${C.ink}">${a}</text>
    <text x="${x + 20}" y="${y + 140}" ${F} font-size="22" font-weight="700" fill="${C.ink}">${b}</text>`;
  });

  // CTA band
  const by = 1032, bh = 182;
  s += `<rect x="${M}" y="${by}" width="${W - 2 * M}" height="${bh}" rx="30" fill="url(#band)"/>
  <text x="${M + 36}" y="${by + 70}" ${F} font-size="44" font-weight="800" fill="${C.white}">What should I build next?</text>
  <text x="${M + 36}" y="${by + 114}" ${F} font-size="25" fill="#d9cfc5">Tell me the tool you wish existed.</text>
  <text x="${M + 36}" y="${by + 154}" ${F} font-size="27" font-weight="700" fill="${C.orange}">vjlabs.xyz/microtools</text>
  <rect x="${W - M - 36 - 140}" y="${by + 23}" width="140" height="140" rx="16" fill="${C.white}"/>
  ${qrRects("https://vjlabs.xyz/microtools/", W - M - 36 - 130, by + 33, 120, C.ink)}

  <!-- footer -->
  <circle cx="${M + 46}" cy="${H - 66}" r="42" fill="${C.orange}"/>
  <image href="${faceUrl}" xlink:href="${faceUrl}" x="${M + 6}" y="${H - 106}" width="80" height="80" clip-path="url(#faceClip)"/>
  <text x="${M + 110}" y="${H - 74}" ${F} font-size="27" font-weight="700" fill="${C.ink}">Vineeth John Abraham (VJ)</text>
  <text x="${M + 110}" y="${H - 42}" ${F} font-size="22" fill="${C.muted}">Free to use · sign up at vjlabs.xyz</text>
  </svg>`;
  await sharp(Buffer.from(s)).png().toFile(OUT);
  console.log("written", OUT);
}
main().catch((e) => { console.error(e); process.exit(1); });
