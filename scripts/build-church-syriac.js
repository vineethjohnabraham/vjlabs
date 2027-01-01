// Builds public/church/syriac-hours.js: the seven hours of prayer in Syriac (Serto), with pronunciation and
// English, for the "Pray in Syriac" view on the Church page's Prayers tab.
// It is a copy taken from the Learn Syriac data (apps/syriac/data), so the Church page does not depend on the
// Learn Syriac app. Run again after changing that data:   node scripts/build-church-syriac.js
const fs = require("fs");
const path = require("path");

const { chapters, hours } = require("../apps/syriac/data/shhimo");
const psalter = require("../apps/syriac/data/psalms.json");

const chapter = (id) => {
  const c = chapters.find((x) => x.id === id);
  return c && { kind: "prayer", id: c.id, title: c.title, syriac: c.syrTitle, intro: c.intro,
    checked: c.source === "verified",
    items: c.items.map((i) => ({ syr: i.syr, say: i.translit, en: i.answer, note: i.note || "" })) };
};
const psalm = (n, d) => {
  const p = psalter.psalms.find((x) => x.n === n);
  if (!p) return { kind: "note", title: `Psalm ${n}`, text: d || "This psalm is not yet in the Syriac reader." };
  return { kind: "psalm", id: `psalm-${n}`, title: `Psalm ${n}`, subtitle: p.title, note: d || "",
    lines: p.lines.map((l) => ({ syr: l.syr, say: l.translit })),
    english: (p.english || []).map((v) => ({ v: v.v, text: v.text })) };
};

const out = hours.map((h) => ({
  id: h.id, name: h.name, syriac: h.syr, english: h.english, time: h.time, about: h.about,
  parts: h.parts.flatMap((part) => {
    if (part.c === "shhimo-qawmo") return ["shhimo-qawmo", "shhimo-abun", "shhimo-shlom"].map(chapter);   // Qaumo, then the Lord's Prayer and Hail Mary
    if (part.c) return [chapter(part.c)];
    if (part.p) return [psalm(part.p, part.d)];
    return [{ kind: "note", title: part.t, text: part.d || "" }];
  }).filter(Boolean),
}));

const file = path.join(__dirname, "..", "public", "church", "syriac-hours.js");
fs.writeFileSync(file, `/* The seven hours of prayer in Syriac — built by scripts/build-church-syriac.js from the Learn Syriac data. Do not edit by hand.
 * Psalms: ${psalter.source}
 * Prayers marked "traditional" use the common Syriac Orthodox wording; please check them with your priest or malphono. */
window.CHURCH_SYRIAC_HOURS = ${JSON.stringify(out)};
`);
console.log(`Wrote ${path.relative(process.cwd(), file)}: ${out.length} hours, ${fs.statSync(file).size} bytes`);
