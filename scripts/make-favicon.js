// Builds favicons from the headshot: a circular face crop on a yellow ring.
//   npm i --no-save sharp && node scripts/make-favicon.js   (sharp is only needed for this script, not on the server)
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "public", "assets", "vj.webp");
const OUT = path.join(__dirname, "..", "public");
const YELLOW = "#ffa94d";
const INK = "#0b0b0b";
// Square around the face in the 1254x1254 headshot (head top to beard)
const CROP = { left: 330, top: 60, width: 620, height: 620 };

async function icon(size) {
  const ring = Math.max(1, Math.round(size * 0.06));
  const inner = size - ring * 2;
  const face = await sharp(SRC).extract(CROP).resize(inner, inner).png().toBuffer();
  const mask = Buffer.from(`<svg width="${inner}" height="${inner}"><circle cx="${inner / 2}" cy="${inner / 2}" r="${inner / 2}" fill="#fff"/></svg>`);
  const round = await sharp(face).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const base = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${INK}"/>` +
    `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - ring * 0.45}" fill="${YELLOW}"/></svg>`
  );
  return sharp(base).composite([{ input: round, left: ring, top: ring }]).png().toBuffer();
}

// Minimal .ico wrapping PNG images
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(buf.length, e + 8); header.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.buf)]);
}

(async () => {
  const sizes = { "favicon-32.png": 32, "favicon-192.png": 192, "favicon-512.png": 512 };
  for (const [name, size] of Object.entries(sizes)) fs.writeFileSync(path.join(OUT, name), await icon(size));
  // Apple touch icon: square, full-bleed (iOS rounds corners itself)
  const face = await sharp(SRC).extract(CROP).resize(180, 180).png().toBuffer();
  fs.writeFileSync(path.join(OUT, "apple-touch-icon.png"), face);
  fs.writeFileSync(path.join(OUT, "favicon.ico"), ico([
    { size: 16, buf: await icon(16) }, { size: 32, buf: await icon(32) }, { size: 48, buf: await icon(48) },
  ]));
  console.log("Favicons written to public/");
})();
