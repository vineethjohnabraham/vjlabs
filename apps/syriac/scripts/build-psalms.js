// Builds data/psalms.json from the public-domain Peshitta Psalter on Wikisource.
//
//   node scripts/build-psalms.js
//
// Source text:  data/source/peshitta-psalms-wikisource.txt
//               (https://wikisource.org/wiki/Syriac_book_of_Psalms — fully vocalised, East Syriac vowels,
//                divided into liturgical half-verses / pethgome)
// English:      data/source/web-psalms.json (World English Bible, public domain, from bible-api.com)
//
// What it does:
//   1. Converts East Syriac vowel points to West Syriac (Serto) ones, the way the Syriac Orthodox Church reads:
//        ā (Zqapha) → o (Zqofo) · ō (Rwaha) → u (Esoso) · ē → e (Rboso) · ī → i (Hboso) · ū → u (Esoso)
//   2. Generates a West Syriac pronunciation for every half-verse.
// To add a psalm, add it to SELECTION below and re-run (and add its English to web-psalms.json if you want).

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RAW = fs.readFileSync(path.join(ROOT, 'data/source/peshitta-psalms-wikisource.txt'), 'utf8');
const WEB = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/source/web-psalms.json'), 'utf8'));

// Usual (Hebrew/English) number → Peshitta number used by the source, with titles and where it is prayed.
const SELECTION = [
  { n: 1,   src: 1,   title: 'The two paths', tag: 'Wisdom' },
  { n: 4,   src: 4,   title: 'When I call, answer me', tag: 'Suttoro (night prayer)' },
  { n: 8,   src: 8,   title: 'How majestic is Your name', tag: 'Praise' },
  { n: 15,  src: 15,  title: 'Who may dwell with God?', tag: 'Wisdom' },
  { n: 19,  src: 19,  title: 'The heavens declare God\'s glory', tag: 'Creation' },
  { n: 23,  src: 23,  title: 'The Lord is my shepherd', tag: 'Trust' },
  { n: 51,  src: 51,  title: 'Have mercy on me, O God', tag: 'Every hour of the Shhimo' },
  { n: 63,  src: 63,  title: 'O God, You are my God', tag: 'Sapro (morning prayer)' },
  { n: 67,  src: 67,  title: 'May God be merciful to us', tag: 'Blessing' },
  { n: 84,  src: 84,  title: 'How lovely is Your dwelling place', tag: 'Church' },
  { n: 91,  src: 91,  title: 'He who dwells in the shelter of the Most High', tag: 'Suttoro (night prayer)' },
  { n: 93,  src: 93,  title: 'The Lord reigns', tag: 'Praise' },
  { n: 100, src: 100, title: 'Praise the Lord, all the earth', tag: 'Praise' },
  { n: 113, src: 113, title: 'Praise, O servants of the Lord', tag: 'Sapro (morning prayer)' },
  { n: 117, src: 116, title: 'Praise the Lord, all you nations', tag: 'Ramsho & Lilyo · shortest psalm' },
  { n: 121, src: 120, title: 'I lift up my eyes to the mountains', tag: 'Suttoro (night prayer)' },
  { n: 122, src: 121, title: 'I was glad when they said to me', tag: 'Church' },
  { n: 133, src: 132, title: 'How good and pleasant is unity', tag: 'Family' },
  { n: 134, src: 133, title: 'Bless the Lord, all His servants', tag: 'Lilyo (midnight prayer)' },
  { n: 141, src: 140, title: 'Lord, I call to You (Moryo qrithokh)', tag: 'Ramsho (evening prayer)' },
  { n: 142, src: 141, title: 'With my voice I cry to the Lord', tag: 'Ramsho (evening prayer)' },
  { n: 148, src: 148, title: 'Praise the Lord from the heavens', tag: 'Sapro (morning prayer)' },
  { n: 150, src: 150, title: 'Praise God in His sanctuary', tag: 'Sapro (morning prayer)' },
];

// Known typos in the source text
const FIXES = [['ܪܲܚܸܡܥܠܲܝ', 'ܪܲܚܸܡ ܥܠܲܝ']];

// ---------- parse source ----------
const NUM = { 'ܐ': 1, 'ܒ': 2, 'ܓ': 3, 'ܕ': 4, 'ܗ': 5, 'ܘ': 6, 'ܙ': 7, 'ܚ': 8, 'ܛ': 9, 'ܝ': 10, 'ܟ': 20, 'ܠ': 30, 'ܡ': 40, 'ܢ': 50, 'ܣ': 60, 'ܥ': 70, 'ܦ': 80, 'ܨ': 90, 'ܩ': 100, 'ܪ': 200 };
const syrNum = s => [...s].reduce((a, c) => a + (NUM[c] || 0), 0);

function parseSource() {
  const out = {};
  let cur = null;
  for (const raw of RAW.split('\n')) {
    const l = raw.trim();
    const h = /^ܡܙܡܘܪܐ[.:]\s*([ܐ-ܬ]+)\s*:/.exec(l);
    if (h) { cur = syrNum(h[1]); out[cur] = []; continue; }
    if (!cur || !/^\d+\s*܀/.test(l)) continue;           // skip refrains (pasoqe) and notes
    const segs = l.split(/\s*(\d+)\s*܀?\s+/).slice(1);  // "1܀ text 2܀ text" (and "text. 10 text")
    for (let i = 0; i < segs.length; i += 2) {
      let t = segs[i + 1].replace(/[.܀]+\s*$/, '').trim();
      for (const [a, b] of FIXES) t = t.split(a).join(b);
      if (t) out[cur].push(t);
    }
  }
  return out;
}

// ---------- East → West vowels ----------
const C = {
  PTHAHA_E: '\u0732', ZQAPHA_E: '\u0735', ZLAMA_H: '\u0738', ZLAMA_A: '\u0739', HBASA_E: '\u073C', RWAHA: '\u073F',
  PTOHO: '\u0730', ZQOFO: '\u0733', RBOSO: '\u0736', HBOSO: '\u073A', ESOSO: '\u073D',
  QUSH: '\u0741', RUKK: '\u0742', SEYAME: '\u0308', DOT_ABOVE: '\u0307', DOT_BELOW: '\u0323', SUP_ALAPH: '\u0711',
};
const BGDKPT = new Set([...'ܒܓܕܟܦܬ']);
const isLetter = c => c >= '\u0710' && c <= '\u072F' && c !== '\u0711';
const KEEP_MARKS = new Set(['\u0308', '\u0304', '\u0331', '\u0747', '\u0307']);
const VOWEL_MARKS_E = new Set([C.PTHAHA_E, C.ZQAPHA_E, C.ZLAMA_H, C.ZLAMA_A, C.HBASA_E, C.RWAHA]);

// Split text into clusters: base letter + its combining marks
function clusters(word) {
  const out = [];
  for (const ch of word) {
    if (isLetter(ch) || !out.length) out.push({ base: ch, marks: [] });
    else out[out.length - 1].marks.push(ch);
  }
  return out;
}

function eastToWestWord(word) {
  const cl = clusters(word);
  for (let i = 0; i < cl.length; i++) {
    const c = cl[i];
    const prev = i > 0 ? cl[i - 1] : null;
    const marks = [];
    for (const m of c.marks) {
      switch (m) {
        case C.PTHAHA_E: marks.push(C.PTOHO); break;
        case C.ZQAPHA_E: marks.push(C.ZQOFO); break;
        case C.ZLAMA_H: marks.push(C.RBOSO); break;
        case C.ZLAMA_A: {
          // ē + Yudh + Taw in verbs (qrēṯ, ḥzēṯ) is "i" in West Syriac: qrith, ḥzith. Elsewhere ē → e (den, beth, kulhen).
          const n1 = cl[i + 1], n2 = cl[i + 2];
          const eyt = i >= 1 && n1 && n1.base === 'ܝ' && !n1.marks.some(x => VOWEL_MARKS_E.has(x)) && n2 && n2.base === 'ܬ';
          marks.push(eyt ? C.HBOSO : C.RBOSO);
          break;
        }
        case C.HBASA_E:
        case C.RWAHA: {
          // ī on Yudh, ū/ō on Waw: West Syriac writes the vowel on the letter BEFORE the Waw/Yudh
          const v = c.base === 'ܝ' ? C.HBOSO : (c.base === 'ܘ' ? C.ESOSO : C.HBOSO);
          const target = (c.base === 'ܝ' || c.base === 'ܘ') && prev && isLetter(prev.base) ? prev : null;
          if (target) target.vowelOut = v; else marks.push(v);
          break;
        }
        case '\u032E': if (c.base === 'ܦ') marks.push(C.RUKK); break;   // ܦ̮ = soft f (nafshi)
        case C.DOT_BELOW: case C.RUKK: if (BGDKPT.has(c.base)) marks.push(C.RUKK); else if (c.base === 'ܡ' && m === C.DOT_BELOW) c.menDot = true; break;
        case C.QUSH: if (BGDKPT.has(c.base)) marks.push(C.QUSH); break;
        case C.DOT_ABOVE: if (BGDKPT.has(c.base)) marks.push(C.QUSH); else if (c.base === 'ܗ') marks.push(C.DOT_ABOVE); break;
        case C.SUP_ALAPH: break;
        default: if (KEEP_MARKS.has(m)) marks.push(m);
      }
    }
    c.out = marks;
  }
  // ܟܠ (all) is "kul" in West Syriac: ܟܽܠ, ܟܽܠܗܶܝܢ, ܟܽܠܟ݂ܽܘܢ, ܟܽܠܳܗ̇ (vowel is never written in the East text)
  const WV = [C.PTOHO, C.ZQOFO, C.RBOSO, C.HBOSO, C.ESOSO];
  const letters = cl.filter(c => isLetter(c.base));
  let k = 0;
  if (letters[0] && 'ܘܕܠܒ'.includes(letters[0].base) && !letters[0].out.some(m => WV.includes(m)) && letters[1] && letters[1].base === 'ܟ') k = 1;
  const kaph = letters[k], lam = letters[k + 1], after = letters[k + 2];
  if (kaph && kaph.base === 'ܟ' && !kaph.out.some(m => WV.includes(m)) && lam && lam.base === 'ܠ' && (!after || 'ܗܟܢ'.includes(after.base))) kaph.vowelOut = C.ESOSO;
  // "ܡ̣ܢ" (men, "from") → ܡܶܢ
  return cl.map((c, i) => {
    let marks = c.out.filter(m => !c.vowelOut || ![C.PTOHO, C.ZQOFO, C.RBOSO, C.HBOSO, C.ESOSO].includes(m));
    // East leaves the l of ܚܰܝܠ̱ܬ݂ܳܢܳܐ silent; West sounds it (ḥayltono), so drop the silence line and harden the next t
    if (c.base === "ܠ") marks = marks.filter(m => m !== "\u0331");
    const p = cl[i - 1];
    if (p && p.base === "ܠ" && p.out.includes("\u0331") && BGDKPT.has(c.base)) marks = marks.filter(m => m !== C.RUKK);
    if (c.vowelOut) marks.push(c.vowelOut);
    if (c.menDot && !marks.some(m => [C.PTOHO, C.ZQOFO, C.RBOSO, C.HBOSO, C.ESOSO].includes(m))) marks.push(C.RBOSO);
    return c.base + marks.join('');
  }).join('');
}
const eastToWest = text => text.split(' ').map(eastToWestWord).join(' ')
  .replace(/ܡܶܛܠ(?=\s|$)/g, 'ܡܶܛܽܠ');   // meṭul (because)

// ---------- West Syriac pronunciation ----------
const CONS = { 'ܐ': '', 'ܒ': 'b', 'ܓ': 'g', 'ܕ': 'd', 'ܗ': 'h', 'ܘ': 'w', 'ܙ': 'z', 'ܚ': 'ḥ', 'ܛ': 'ṭ', 'ܝ': 'y', 'ܟ': 'k', 'ܠ': 'l', 'ܡ': 'm', 'ܢ': 'n', 'ܣ': 's', 'ܥ': 'ʿ', 'ܦ': 'p', 'ܨ': 'ṣ', 'ܩ': 'q', 'ܪ': 'r', 'ܫ': 'sh', 'ܬ': 't' };
const SOFT = { 'ܒ': 'v', 'ܓ': 'gh', 'ܕ': 'dh', 'ܟ': 'kh', 'ܦ': 'f', 'ܬ': 'th' };
const VOW = { [C.PTOHO]: 'a', [C.ZQOFO]: 'o', [C.RBOSO]: 'e', [C.HBOSO]: 'i', [C.ESOSO]: 'u' };

function pronounceWord(word) {
  const bare = word.replace(/[\u0300-\u036F\u0730-\u074A]/g, '');
  if (bare === 'ܗܘ' && word.includes('\u0304')) return 'hu';
  if (bare === 'ܗܝ' && word.includes('\u0304')) return 'hi';
  const cl = clusters(word).filter(c => isLetter(c.base));
  let s = '';
  cl.forEach((c, i) => {
    const vowel = c.marks.map(m => VOW[m]).find(Boolean) || '';
    const prev = cl[i - 1];
    const prevVowel = prev ? prev.marks.map(m => VOW[m]).find(Boolean) : null;
    const last = i === cl.length - 1;
    if (c.marks.includes('\u0331') && c.base !== 'ܠ') return;          // silent letter (line below); West Syriac sounds the l (ḥayltono)
    if (c.base === 'ܢ' && c.marks.includes('\u0304')) return;            // silent n, e.g. ܐܰܢ̄ܬ = at (you)
    if (prevVowel === 'o' && c.base === 'ܘ' && !vowel) {                 // -ow- / -awhi: "aw" (ʿlaw, haw, ṭuvaw)
      s = s.replace(/o$/, 'a') + 'w';
      const rest = cl.slice(i + 1).map(x => x.base).join('');
      if (rest === 'ܗܝ') cl.splice(i + 1);                              // ܘܗܝ suffix: h and y are silent
      return;
    }
    if (c.base === 'ܘ' && !vowel && prevVowel === 'u') return;          // mater lectionis u
    if (i === 0 && !vowel && 'ܘܕܠܒ'.includes(c.base) && cl.length >= 3) { // one-letter prefix: w- d- l- b-
      s += (c.marks.includes(C.RUKK) && SOFT[c.base] ? SOFT[c.base] : CONS[c.base]) + '-';
      return;
    }
    if (c.base === 'ܝ' && !vowel && (prevVowel === 'i' || prevVowel === 'e')) return;   // mater lectionis i/e
    if (c.base === 'ܝ' && !vowel && !prevVowel && prev && last) { s += 'i'; return; } // -ī suffix
    if (c.base === 'ܘ' && !vowel && !prevVowel && prev && last) { s += 'u'; return; } // -ū ending
    if (c.base === 'ܘ' && !vowel && !prev && cl.length > 1) { s += 'w'; return; }     // "w-" (and)
    let cons = c.marks.includes(C.RUKK) && SOFT[c.base] ? SOFT[c.base] : CONS[c.base];
    s += cons + vowel;
  });
  return s;
}
const pronounce = text => text.split(' ').map(pronounceWord).filter(Boolean).join(' ');

// The World English Bible writes the divine name as "Yahweh"/"Yah"; our Church reads "the Lord" (Moryo)
function churchWording(t) {
  return t.replace(/\bYahweh's\b/g, "the Lord's").replace(/\bYahweh\b/g, 'the Lord').replace(/\bYah\b/g, 'the Lord')
    .replace(/(^|[.!?:;]\s+|["“‘(]\s*)the Lord/g, (m, p) => p + 'The Lord');
}

// ---------- build ----------
const source = parseSource();
const psalms = SELECTION.map(sel => {
  const lines = source[sel.src];
  if (!lines || !lines.length) throw new Error(`Psalm ${sel.n} (source ${sel.src}) not found`);
  return {
    n: sel.n,
    peshitta: sel.src,
    title: sel.title,
    tag: sel.tag,
    lines: lines.map(east => { const syr = eastToWest(east); return { syr, translit: pronounce(syr) }; }),
    english: (WEB[sel.n] || []).map(v => ({ v: v.v, text: churchWording(v.text) })),
  };
});

const out = {
  source: 'Peshitta Psalter (Wikisource, public domain), East Syriac vowels converted to West Syriac. English: World English Bible (public domain).',
  psalms,
};
fs.writeFileSync(path.join(ROOT, 'data/psalms.json'), JSON.stringify(out, null, 1));
console.log(`Wrote ${psalms.length} psalms, ${psalms.reduce((n, p) => n + p.lines.length, 0)} lines → data/psalms.json`);
