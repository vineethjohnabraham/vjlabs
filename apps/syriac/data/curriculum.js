// Syriac for Kids — curriculum
// Script: Serto (West Syriac), pronunciation: West Syriac (Syriac Orthodox / Jacobite tradition).
// Every item has:
//   syr      – Syriac text shown big
//   answer   – the label kids must recognise in quizzes (must be unique within a level)
//   translit – how to say it
// Optional: meaning, emoji, note, example {syr, translit, meaning, emoji}, value, joins, choices

const LETTERS = [
  { syr: 'ܐ', answer: 'Olaph',   translit: 'silent / a',      value: 1,   joins: false, example: { syr: 'ܐܰܒ݂ܳܐ',     translit: 'abo',     meaning: 'father',  emoji: '👨' } },
  { syr: 'ܒ', answer: 'Beth',    translit: 'b (soft: v)',     value: 2,   joins: true,  example: { syr: 'ܒܰܝܬܳܐ',     translit: 'bayto',   meaning: 'house',   emoji: '🏠' } },
  { syr: 'ܓ', answer: 'Gomal',   translit: 'g (soft: gh)',    value: 3,   joins: true,  example: { syr: 'ܓܰܡܠܳܐ',     translit: 'gamlo',   meaning: 'camel',   emoji: '🐫' } },
  { syr: 'ܕ', answer: 'Dolath',  translit: 'd (soft: dh)',    value: 4,   joins: false, example: { syr: 'ܕܶܒ݂ܫܳܐ',     translit: 'debsho',  meaning: 'honey',   emoji: '🍯' } },
  { syr: 'ܗ', answer: 'He',      translit: 'h',               value: 5,   joins: false, example: { syr: 'ܗܰܝܟܠܳܐ',    translit: 'hayklo',  meaning: 'temple',  emoji: '🏛️' } },
  { syr: 'ܘ', answer: 'Waw',     translit: 'w / o / u',       value: 6,   joins: false, example: { syr: 'ܘܰܪܕܳܐ',     translit: 'wardo',   meaning: 'rose',    emoji: '🌹' } },
  { syr: 'ܙ', answer: 'Zayn',    translit: 'z',               value: 7,   joins: false, example: { syr: 'ܙܰܝܬܳܐ',     translit: 'zayto',   meaning: 'olive',   emoji: '🫒' } },
  { syr: 'ܚ', answer: 'Heth',    translit: 'ḥ (deep h)',      value: 8,   joins: true,  example: { syr: 'ܚܰܠܒܳܐ',     translit: 'ḥalbo',   meaning: 'milk',    emoji: '🥛' } },
  { syr: 'ܛ', answer: 'Teth',    translit: 'ṭ (heavy t)',     value: 9,   joins: true,  example: { syr: 'ܛܰܝܪܳܐ',     translit: 'ṭayro',   meaning: 'bird',    emoji: '🐦' } },
  { syr: 'ܝ', answer: 'Yudh',    translit: 'y / i',           value: 10,  joins: true,  example: { syr: 'ܝܰܡܳܐ',      translit: 'yamo',    meaning: 'sea',     emoji: '🌊' } },
  { syr: 'ܟ', answer: 'Kaph',    translit: 'k (soft: kh)',    value: 20,  joins: true,  example: { syr: 'ܟܰܠܒܳܐ',     translit: 'kalbo',   meaning: 'dog',     emoji: '🐶' } },
  { syr: 'ܠ', answer: 'Lomadh',  translit: 'l',               value: 30,  joins: true,  example: { syr: 'ܠܰܚܡܳܐ',     translit: 'laḥmo',   meaning: 'bread',   emoji: '🍞' } },
  { syr: 'ܡ', answer: 'Mim',     translit: 'm',               value: 40,  joins: true,  example: { syr: 'ܡܰܝܳܐ',      translit: 'mayo',    meaning: 'water',   emoji: '💧' } },
  { syr: 'ܢ', answer: 'Nun',     translit: 'n',               value: 50,  joins: true,  example: { syr: 'ܢܽܘܢܳܐ',     translit: 'nuno',    meaning: 'fish',    emoji: '🐟' } },
  { syr: 'ܣ', answer: 'Semkath', translit: 's',               value: 60,  joins: true,  example: { syr: 'ܣܽܘܣܝܳܐ',    translit: 'susyo',   meaning: 'horse',   emoji: '🐴' } },
  { syr: 'ܥ', answer: 'E',       translit: 'ʿ (throat sound)', value: 70, joins: true,  example: { syr: 'ܥܺܕܬܳܐ',     translit: 'ʿito',    meaning: 'church',  emoji: '⛪' } },
  { syr: 'ܦ', answer: 'Pe',      translit: 'p (soft: f)',     value: 80,  joins: true,  example: { syr: 'ܦܺܐܪܳܐ',     translit: 'firo',    meaning: 'fruit',   emoji: '🍎' } },
  { syr: 'ܨ', answer: 'Sodhe',   translit: 'ṣ (heavy s)',     value: 90,  joins: false, example: { syr: 'ܨܠܺܝܒ݂ܳܐ',    translit: 'ṣlibo',   meaning: 'cross',   emoji: '✝️' } },
  { syr: 'ܩ', answer: 'Qoph',    translit: 'q (deep k)',      value: 100, joins: true,  example: { syr: 'ܩܽܘܪܒܳܢܳܐ',  translit: 'qurbono', meaning: 'Holy Qurbono', emoji: '🕯️' } },
  { syr: 'ܪ', answer: 'Rish',    translit: 'r',               value: 200, joins: false, example: { syr: 'ܪܽܘܚܳܐ',     translit: 'ruḥo',    meaning: 'spirit / wind', emoji: '🕊️' } },
  { syr: 'ܫ', answer: 'Shin',    translit: 'sh',              value: 300, joins: true,  example: { syr: 'ܫܶܡܫܳܐ',     translit: 'shemsho', meaning: 'sun',     emoji: '☀️' } },
  { syr: 'ܬ', answer: 'Taw',     translit: 't (soft: th)',    value: 400, joins: false, example: { syr: 'ܬܰܘܪܳܐ',     translit: 'tawro',   meaning: 'ox',      emoji: '🐂' } },
];

const JOIN_BOTH = 'Joins on both sides';
const JOIN_RIGHT = 'Joins on the right only';

const levels = [
  // ───────────── Beginner ─────────────
  {
    id: 'letters-1', stage: '🌱 Beginner', emoji: '🔤',
    title: 'Letters: Olaph to Kaph', syrTitle: 'ܐܳܬ݂ܘܳܬ݂ܳܐ',
    intro: 'Syriac is written from RIGHT to LEFT. It has 22 letters — all consonants! Let\'s meet the first 11.',
    trace: true, letterLevel: true,
    items: LETTERS.slice(0, 11),
  },
  {
    id: 'letters-2', stage: '🌱 Beginner', emoji: '🔠',
    title: 'Letters: Lomadh to Taw', syrTitle: 'ܐܳܬ݂ܘܳܬ݂ܳܐ',
    intro: 'Now the last 11 letters. When you finish, you know the whole Syriac alphabet — the "Olaph-Beth"!',
    trace: true, letterLevel: true,
    items: LETTERS.slice(11),
  },
  {
    id: 'shapes', stage: '🌱 Beginner', emoji: '🔗',
    title: 'Holding Hands: Letter Shapes', syrTitle: 'ܨܽܘܪܬܳܐ',
    intro: 'Letters hold hands to make words, so their shape changes a little. 8 "shy" letters only hold hands on their RIGHT side: ܐ ܕ ܗ ܘ ܙ ܨ ܪ ܬ.',
    letterLevel: true, showForms: true, reverse: false,
    items: LETTERS.map(l => ({
      syr: l.syr,
      answer: l.answer,
      quizAnswer: l.joins ? JOIN_BOTH : JOIN_RIGHT,
      choices: [JOIN_BOTH, JOIN_RIGHT],
      translit: l.translit,
      joins: l.joins,
      note: l.joins ? 'A friendly letter — joins on both sides.' : 'A shy letter — it never joins the letter to its left.',
    })),
  },
  {
    id: 'vowels', stage: '🌱 Beginner', emoji: '🎵',
    title: 'Vowels: The Greek Signs', syrTitle: 'ܙܰܘܥܳܐ',
    intro: 'In the West Syriac (Serto) tradition, vowels are small signs borrowed from Greek letters, written above or below. There are 5 of them.',
    items: [
      { syr: 'ܒܰ',  answer: 'ba',  translit: 'ba', note: 'Ptoho (looks like Greek alpha) — says "a" as in "father".' },
      { syr: 'ܒܳ',  answer: 'bo',  translit: 'bo', note: 'Zqofo — says "o" as in "go". The most common vowel in West Syriac!' },
      { syr: 'ܒܶ',  answer: 'be',  translit: 'be', note: 'Rboso (looks like Greek epsilon) — says "e" as in "bed".' },
      { syr: 'ܒܺܝ', answer: 'bi',  translit: 'bi', note: 'Hboso (looks like Greek eta), usually with Yudh — says "i" as in "machine".' },
      { syr: 'ܒܽܘ', answer: 'bu',  translit: 'bu', note: 'Esoso (looks like Greek upsilon), usually with Waw — says "u" as in "moon".' },
      { syr: 'ܡܰ',  answer: 'ma',  translit: 'ma', note: 'Mim + Ptoho' },
      { syr: 'ܠܳ',  answer: 'lo',  translit: 'lo', note: 'Lomadh + Zqofo' },
      { syr: 'ܢܶ',  answer: 'ne',  translit: 'ne', note: 'Nun + Rboso' },
      { syr: 'ܫܺܝ', answer: 'shi', translit: 'shi', note: 'Shin + Hboso + Yudh' },
      { syr: 'ܪܽܘ', answer: 'ru',  translit: 'ru', note: 'Rish + Esoso + Waw' },
      { syr: 'ܩܳ',  answer: 'qo',  translit: 'qo', note: 'Qoph + Zqofo' },
      { syr: 'ܛܰ',  answer: 'ṭa',  translit: 'ṭa', note: 'Teth + Ptoho' },
    ],
  },

  // ───────────── Explorer ─────────────
  {
    id: 'words-faith', stage: '🌿 Explorer', emoji: '✝️',
    title: 'Words of Our Faith', syrTitle: 'ܗܰܝܡܳܢܽܘܬ݂ܳܐ',
    intro: 'Words you will hear in the Holy Qurbono and in prayer.',
    items: [
      { syr: 'ܐܰܠܳܗܳܐ',    answer: 'God',          translit: 'aloho',   emoji: '✨' },
      { syr: 'ܡܫܺܝܚܳܐ',    answer: 'Christ (Messiah)', translit: 'mshiḥo', emoji: '👑' },
      { syr: 'ܥܺܕܬܳܐ',     answer: 'church',       translit: 'ʿito',    emoji: '⛪' },
      { syr: 'ܨܠܺܝܒ݂ܳܐ',    answer: 'cross',        translit: 'ṣlibo',   emoji: '✝️' },
      { syr: 'ܩܽܘܪܒܳܢܳܐ',  answer: 'Holy Qurbono (offering)', translit: 'qurbono', emoji: '🕯️' },
      { syr: 'ܟܳܗܢܳܐ',     answer: 'priest',       translit: 'kohno',   emoji: '🧔' },
      { syr: 'ܨܠܽܘܬ݂ܳܐ',    answer: 'prayer',       translit: 'ṣlutho',  emoji: '🙏' },
      { syr: 'ܡܰܠܰܐܟ݂ܳܐ',   answer: 'angel',        translit: 'malakho', emoji: '👼' },
      { syr: 'ܫܡܰܝܳܐ',     answer: 'heaven / sky', translit: 'shmayo',  emoji: '☁️' },
      { syr: 'ܐܰܡܺܝܢ',     answer: 'amen',         translit: 'amin',    emoji: '🙌' },
    ],
  },
  {
    id: 'words-home', stage: '🌿 Explorer', emoji: '🏡',
    title: 'Family, Food & Animals', syrTitle: 'ܒܰܝܬܳܐ',
    intro: 'Words for home, family and the animals God made.',
    items: [
      { syr: 'ܐܰܒ݂ܳܐ',   answer: 'father',  translit: 'abo',    emoji: '👨' },
      { syr: 'ܐܶܡܳܐ',    answer: 'mother',  translit: 'emo',    emoji: '👩' },
      { syr: 'ܒܪܳܐ',     answer: 'son',     translit: 'bro',    emoji: '👦' },
      { syr: 'ܒܪܰܬ݂ܳܐ',   answer: 'daughter', translit: 'bratho', emoji: '👧' },
      { syr: 'ܐܰܚܳܐ',    answer: 'brother', translit: 'aḥo',    emoji: '🧒' },
      { syr: 'ܠܰܚܡܳܐ',   answer: 'bread',   translit: 'laḥmo',  emoji: '🍞' },
      { syr: 'ܡܰܝܳܐ',    answer: 'water',   translit: 'mayo',   emoji: '💧' },
      { syr: 'ܚܰܠܒܳܐ',   answer: 'milk',    translit: 'ḥalbo',  emoji: '🥛' },
      { syr: 'ܟܰܠܒܳܐ',   answer: 'dog',     translit: 'kalbo',  emoji: '🐶' },
      { syr: 'ܢܽܘܢܳܐ',   answer: 'fish',    translit: 'nuno',   emoji: '🐟' },
      { syr: 'ܐܶܡܪܳܐ',   answer: 'lamb',    translit: 'emro',   emoji: '🐑' },
      { syr: 'ܐܰܪܝܳܐ',   answer: 'lion',    translit: 'aryo',   emoji: '🦁' },
    ],
  },
  {
    id: 'nature', stage: '🌿 Explorer', emoji: '🌍',
    title: 'God\'s Creation', syrTitle: 'ܒܪܺܝܬ݂ܳܐ',
    intro: 'The sun, moon and stars — let\'s name the world around us.',
    items: [
      { syr: 'ܫܶܡܫܳܐ',   answer: 'sun',    translit: 'shemsho', emoji: '☀️' },
      { syr: 'ܣܰܗܪܳܐ',   answer: 'moon',   translit: 'sahro',   emoji: '🌙' },
      { syr: 'ܟܰܘܟ݂ܒ݂ܳܐ', answer: 'star',   translit: 'kawkbo',  emoji: '⭐' },
      { syr: 'ܐܰܪܥܳܐ',   answer: 'earth',  translit: 'arʿo',    emoji: '🌍' },
      { syr: 'ܝܰܡܳܐ',    answer: 'sea',    translit: 'yamo',    emoji: '🌊' },
      { syr: 'ܢܽܘܗܪܳܐ',  answer: 'light',  translit: 'nuhro',   emoji: '💡' },
      { syr: 'ܝܰܘܡܳܐ',   answer: 'day',    translit: 'yawmo',   emoji: '🌞' },
      { syr: 'ܠܺܠܝܳܐ',   answer: 'night',  translit: 'lilyo',   emoji: '🌌' },
      { syr: 'ܘܰܪܕܳܐ',   answer: 'rose',   translit: 'wardo',   emoji: '🌹' },
      { syr: 'ܛܰܝܪܳܐ',   answer: 'bird',   translit: 'ṭayro',   emoji: '🐦' },
    ],
  },
  {
    id: 'numbers', stage: '🌿 Explorer', emoji: '🔢',
    title: 'Counting 1 to 10', syrTitle: 'ܡܶܢܝܳܢܳܐ',
    intro: 'Syriac letters are also numbers! ܐ = 1, ܒ = 2, ܓ = 3 … ܝ = 10. You see them in the Bible and in prayer books.',
    items: [
      { syr: 'ܚܰܕ',    answer: '1',  translit: 'ḥad',   note: 'Written as the letter ܐ' },
      { syr: 'ܬܪܶܝܢ',  answer: '2',  translit: 'tren',  note: 'Written as the letter ܒ' },
      { syr: 'ܬܠܳܬ݂',   answer: '3',  translit: 'tloth', note: 'Written as the letter ܓ' },
      { syr: 'ܐܰܪܒܰܥ', answer: '4',  translit: 'arbaʿ', note: 'Written as the letter ܕ' },
      { syr: 'ܚܰܡܶܫ',  answer: '5',  translit: 'ḥamesh', note: 'Written as the letter ܗ' },
      { syr: 'ܫܶܬ݂',    answer: '6',  translit: 'sheth', note: 'Written as the letter ܘ' },
      { syr: 'ܫܰܒ݂ܰܥ',   answer: '7',  translit: 'shabaʿ', note: 'Written as the letter ܙ' },
      { syr: 'ܬܡܳܢܶܐ',  answer: '8',  translit: 'tmone', note: 'Written as the letter ܚ' },
      { syr: 'ܬܶܫܰܥ',  answer: '9',  translit: 'teshaʿ', note: 'Written as the letter ܛ' },
      { syr: 'ܥܣܰܪ',   answer: '10', translit: 'ʿsar',  note: 'Written as the letter ܝ' },
    ],
  },

  // ───────────── Champion ─────────────
  {
    id: 'greetings', stage: '🌳 Champion', emoji: '👋',
    title: 'Greetings & Manners', syrTitle: 'ܫܠܳܡܳܐ',
    intro: 'Say hello to your priest and your grandparents in Syriac!',
    items: [
      { syr: 'ܫܠܳܡܳܐ',             answer: 'Peace / Hello',                    translit: 'shlomo' },
      { syr: 'ܫܠܳܡܳܐ ܥܰܡܳܟ݂',       answer: 'Peace be with you (to a boy)',     translit: 'shlomo ʿamokh' },
      { syr: 'ܫܠܳܡܳܐ ܥܰܡܶܟ݂ܝ',      answer: 'Peace be with you (to a girl)',    translit: 'shlomo ʿamekh' },
      { syr: 'ܬܰܘܕܺܝ',              answer: 'Thank you',                       translit: 'tawdi' },
      { syr: 'ܨܰܦ݂ܪܳܐ ܛܳܒ݂ܳܐ',       answer: 'Good morning',                    translit: 'ṣafro ṭobo' },
      { syr: 'ܪܰܡܫܳܐ ܛܳܒ݂ܳܐ',        answer: 'Good evening',                    translit: 'ramsho ṭobo' },
      { syr: 'ܐܺܝܢ',                answer: 'Yes',                             translit: 'in' },
      { syr: 'ܠܳܐ',                 answer: 'No',                              translit: 'lo' },
    ],
  },
  {
    id: 'grammar', stage: '🌳 Champion', emoji: '🧩',
    title: 'Little Words & Pronouns', syrTitle: 'ܡܶܠܬ݂ܳܐ',
    intro: 'Some Syriac words are just ONE letter stuck to the front of the next word: ܘ (and), ܕ (of), ܒ (in), ܠ (to). Plus: I, you, he, she, we.',
    items: [
      { syr: 'ܐܶܢܳܐ',  answer: 'I',            translit: 'eno' },
      { syr: 'ܐܰܢ݇ܬ',   answer: 'you (boy)',    translit: 'at', note: 'The Nun is silent — the small line above it tells you so.' },
      { syr: 'ܗܽܘ',    answer: 'he',           translit: 'hu' },
      { syr: 'ܗܺܝ',    answer: 'she',          translit: 'hi' },
      { syr: 'ܚܢܰܢ',   answer: 'we',           translit: 'ḥnan' },
      { syr: 'ܐܰܒ݂ܳܐ ܘܶܐܡܳܐ',   answer: 'father and mother', translit: 'abo w-emo', note: 'ܘ = "and", glued to the next word.' },
      { syr: 'ܒܰܝܬܳܐ ܕܰܐܠܳܗܳܐ', answer: 'house of God',  translit: 'bayto d-aloho', note: 'ܕ = "of", glued to the next word.' },
      { syr: 'ܒܥܺܕܬܳܐ',        answer: 'in the church',  translit: 'b-ʿito', note: 'ܒ = "in".' },
      { syr: 'ܠܰܐܠܳܗܳܐ',       answer: 'to God',         translit: 'l-aloho', note: 'ܠ = "to / for".' },
    ],
  },
  {
    id: 'prayers', stage: '🌳 Champion', emoji: '🙏',
    title: 'Holy Prayers', syrTitle: 'ܨܠܰܘܳܬ݂ܳܐ',
    intro: 'Prayers sung in our Church for centuries — the language our Lord spoke. Read slowly, line by line.',
    reverse: false,
    items: [
      { syr: 'ܒܫܶܡ ܐܰܒ݂ܳܐ ܘܰܒ݂ܪܳܐ ܘܪܽܘܚܳܐ ܚܰܝܳܐ ܩܰܕܺܝܫܳܐ', answer: 'In the name of the Father, the Son and the Living Holy Spirit', translit: 'bshem abo wabro w-ruḥo ḥayo qadisho', note: 'Sign of the Cross, part 1' },
      { syr: 'ܚܰܕ ܐܰܠܳܗܳܐ ܫܰܪܺܝܪܳܐ ܠܥܳܠܰܡ ܥܳܠܡܺܝܢ ܐܰܡܺܝܢ', answer: 'One true God, forever and ever, amen', translit: 'ḥad aloho shariro l-ʿolam ʿolmin amin', note: 'Sign of the Cross, part 2' },
      { syr: 'ܡܳܪܝܳܐ ܪܰܚܶܡ ܥܠܰܝܢ', answer: 'Lord, have mercy on us', translit: 'moryo raḥem ʿlayn', note: 'Kurielayson' },
      { syr: 'ܡܳܪܰܢ ܐܶܬ݂ܪܰܚܰܡ ܥܠܰܝܢ', answer: 'Our Lord, have mercy on us', translit: 'moran ethraḥam ʿlayn', note: 'Sung at the end of many prayers' },
      { syr: 'ܩܰܕܺܝܫܰܬ ܐܰܠܳܗܳܐ', answer: 'Holy are You, O God', translit: 'qadishat aloho', note: 'Trisagion, line 1' },
      { syr: 'ܩܰܕܺܝܫܰܬ ܚܰܝܠܬܳܢܳܐ', answer: 'Holy are You, Almighty', translit: 'qadishat ḥayltono', note: 'Trisagion, line 2 — the L is sounded: ḥayl-tono' },
      { syr: 'ܩܰܕܺܝܫܰܬ ܠܳܐ ܡܳܝܽܘܬ݂ܳܐ', answer: 'Holy are You, Immortal', translit: 'qadishat lo moyutho', note: 'Trisagion, line 3' },
      { syr: 'ܐܰܒ݂ܽܘܢ ܕܒܰܫܡܰܝܳܐ', answer: 'Our Father who art in heaven', translit: 'abun d-bashmayo', note: 'Lord\'s Prayer' },
      { syr: 'ܢܶܬ݂ܩܰܕܰܫ ܫܡܳܟ݂', answer: 'Hallowed be Thy name', translit: 'nethqadash shmokh', note: 'Lord\'s Prayer' },
      { syr: 'ܬܺܐܬ݂ܶܐ ܡܰܠܟܽܘܬ݂ܳܟ݂', answer: 'Thy kingdom come', translit: 'tithe malkuthokh', note: 'Lord\'s Prayer' },
      { syr: 'ܫܽܘܒ݂ܚܳܐ ܠܰܐܒ݂ܳܐ ܘܰܠܒܪܳܐ ܘܰܠܪܽܘܚܳܐ ܕܩܽܘܕܫܳܐ', answer: 'Glory to the Father, the Son and the Holy Spirit', translit: 'shubḥo labo walbro walruḥo d-qudsho', note: 'Doxology' },
    ],
  },
];

// Advanced: Daily Prayers (Shhimo) chapters, open to everyone (no unlocking needed)
levels.push(...require('./shhimo').chapters);

module.exports = {
  title: 'Syriac for Kids',
  tradition: 'West Syriac (Serto script, Syriac Orthodox pronunciation)',
  levels,
};
