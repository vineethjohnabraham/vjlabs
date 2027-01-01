// Daily Prayers (Shhimo) — the advanced part of Syriac for Kids.
//
// "chapters" become lesson levels (Learn / Flashcards / Quiz / Read the whole prayer, with audio and recording).
// "hours" describe the seven prayer times and what is prayed at each one.
//
// Where each Syriac text comes from (shown to users as a badge):
//   verified    – copied from a published public-domain text (Wikisource / Peshitta)
//   traditional – the common Syriac Orthodox wording as prayed in church; please check it with your priest or malphono
// The order of each hour follows "The Book of Common Prayer of the Syrian Church" (shorter Shhimo,
// Syriac Orthodox Resources); the English descriptions here are written for this site.

const STAGE = '⛪ Daily Prayers (Shhimo)';

const chapters = [
  {
    id: 'shhimo-qawmo', stage: STAGE, emoji: '🕯️', open: true, reverse: false,
    title: 'Qawmo: Said at Every Hour', syrTitle: 'ܩܰܘܡܳܐ',
    intro: 'Qawmo means "standing". It is the short set of prayers said at the start and end of EVERY hour of prayer: the Trisagion, "Lord, have mercy", "Glory to You", then the Lord\'s Prayer.',
    source: 'traditional',
    items: [
      { syr: 'ܩܰܕܺܝܫܰܬ ܐܰܠܳܗܳܐ', answer: 'Holy are You, O God', translit: 'qadishat aloho', note: 'Trisagion — the priest or leader begins' },
      { syr: 'ܩܰܕܺܝܫܰܬ ܚܰܝܠܬܳܢܳܐ', answer: 'Holy are You, Almighty', translit: 'qadishat ḥayltono' },
      { syr: 'ܩܰܕܺܝܫܰܬ ܠܳܐ ܡܳܝܽܘܬ݂ܳܐ', answer: 'Holy are You, Immortal', translit: 'qadishat lo moyutho' },
      { syr: 'ܕܶܐܨܛܠܶܒ݂ܬ ܚܠܳܦܰܝܢ ܐܶܬ݂ܪܰܚܰܡ ܥܠܰܝܢ', answer: 'You who were crucified for us, have mercy on us', translit: 'd-eṣṭlebt ḥlofayn ethraḥam ʿlayn', note: 'Make the sign of the cross here. The Trisagion is said three times.' },
      { syr: 'ܡܳܪܰܢ ܐܶܬ݂ܪܰܚܰܡ ܥܠܰܝܢ', answer: 'Our Lord, have mercy on us', translit: 'moran ethraḥam ʿlayn' },
      { syr: 'ܡܳܪܰܢ ܚܽܘܣ ܘܶܐܬ݂ܪܰܚܰܡ', answer: 'Our Lord, spare us and have mercy', translit: 'moran ḥus w-ethraḥam' },
      { syr: 'ܡܳܪܰܢ ܩܰܒܶܠ ܬܶܫܡܶܫܬܰܢ ܘܰܨܠܰܘܳܬ݂ܰܢ ܘܶܐܬ݂ܪܰܚܰܡ ܥܠܰܝܢ', answer: 'Our Lord, accept our worship and prayers, and have mercy on us', translit: 'moran qabel teshmeshtan wa-ṣlawothan w-ethraḥam ʿlayn' },
      { syr: 'ܫܽܘܒ݂ܚܳܐ ܠܳܟ݂ ܐܰܠܳܗܳܐ', answer: 'Glory to You, O God', translit: 'shubḥo lokh aloho' },
      { syr: 'ܫܽܘܒ݂ܚܳܐ ܠܳܟ݂ ܒܳܪܽܘܝܳܐ', answer: 'Glory to You, O Creator', translit: 'shubḥo lokh boruyo' },
      { syr: 'ܫܽܘܒ݂ܚܳܐ ܠܳܟ݂ ܡܰܠܟܳܐ ܡܫܺܝܚܳܐ ܕܡܪܰܚܶܡ ܥܰܠ ܚܰܛܳܝܶ̈ܐ ܥܰܒܕܰܝܟ', answer: 'Glory to You, O Christ the King, who has mercy on sinners, Your servants', translit: 'shubḥo lokh malko mshiḥo d-mraḥem ʿal ḥaṭoye ʿabdayk' },
      { syr: 'ܒܰܪܶܟ݂ܡܳܪ', answer: 'Bless, my Lord', translit: 'barekhmor', note: 'Then the Lord\'s Prayer follows (next chapter).' },
    ],
  },
  {
    id: 'shhimo-abun', stage: STAGE, emoji: '🙏', open: true, reverse: false,
    title: 'The Lord\'s Prayer (Full)', syrTitle: 'ܐܰܒܽܘܢ ܕܒܰܫܡܰܝܳܐ',
    intro: 'The prayer our Lord taught us (Matthew 6:9–13), prayed inside every Qawmo. Listen to it sung, then learn it line by line.',
    source: 'verified',
    sourceNote: 'Syriac text: Wikisource “ܐܒܘܢ ܕܒܫܡܝܐ” (public domain).',
    recording: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/Aboun_Dbashmayo_-_the_Lord%27s_Prayer_in_Syriac_%28%DC%90%DC%92%DC%98%DC%A2_%DC%95%DC%92%DC%AB%DC%A1%DC%9D%DC%90%29.oga',
      credit: 'Sung recording “Aboun Dbashmayo”, Wikimedia Commons, CC BY-SA 3.0',
      page: 'https://commons.wikimedia.org/wiki/File:Aboun_Dbashmayo_-_the_Lord%27s_Prayer_in_Syriac_(%DC%90%DC%92%DC%98%DC%A2_%DC%95%DC%92%DC%AB%DC%A1%DC%9D%DC%90).oga',
    },
    items: [
      { syr: 'ܐܰܒܽܘܢ ܕܒܰܫܡܰܝܳܐ', answer: 'Our Father who art in heaven', translit: 'abun d-bashmayo' },
      { syr: 'ܢܶܬ݂ܩܰܕܰܫ ܫܡܳܟ݂', answer: 'Hallowed be Your name', translit: 'nethqadash shmokh' },
      { syr: 'ܬܺܐܬ݂ܶܐ ܡܰܠܟܽܘܬ݂ܳܟ݂', answer: 'Your kingdom come', translit: 'tithe malkuthokh' },
      { syr: 'ܢܶܗܘܶܐ ܨܶܒܝܳܢܳܟ݂', answer: 'Your will be done', translit: 'nehwe ṣebyonokh' },
      { syr: 'ܐܰܝܟܰܢܳܐ ܕܒܰܫܡܰܝܳܐ ܐܳܦ ܒܰܐܪܥܳܐ', answer: 'On earth as it is in heaven', translit: 'aykano d-bashmayo of barʿo' },
      { syr: 'ܗܰܒܠܰܢ ܠܰܚܡܳܐ ܕܣܽܘܢܩܳܢܰܢ ܝܰܘܡܳܢܳܐ', answer: 'Give us today the bread we need', translit: 'hablan laḥmo d-sunqonan yawmono' },
      { syr: 'ܘܰܫܒܽܘܩ ܠܰܢ ܚܰܘܒܰܝ̈ܢ ܘܰܚܛܳܗܰܝ̈ܢ', answer: 'And forgive us our debts and our sins', translit: 'washbuq lan ḥawbayn waḥṭohayn' },
      { syr: 'ܐܰܝܟܰܢܳܐ ܕܳܐܦ ܚܢܰܢ ܫܒܰܩܰܢ ܠܚܰܝ̈ܳܒܰܝܢ', answer: 'As we also forgive those who owe us', translit: 'aykano dof ḥnan shbaqan l-ḥayobayn' },
      { syr: 'ܘܠܳܐ ܬܰܥܠܰܢ ܠܢܶܣܝܽܘܢܳܐ', answer: 'And lead us not into temptation', translit: 'w-lo taʿlan l-nesyuno' },
      { syr: 'ܐܶܠܳܐ ܦܰܨܳܢ ܡܶܢ ܒܺܝܫܳܐ', answer: 'But deliver us from the evil one', translit: 'elo paṣon men bisho' },
      { syr: 'ܡܶܛܽܠ ܕܕܺܝܠܳܟ݂ ܗܝ ܡܰܠܟܽܘܬ݂ܳܐ ܘܚܰܝܠܳܐ ܘܬܶܫܒܽܘܚܬܳܐ', answer: 'For Yours is the kingdom, the power and the glory', translit: 'meṭul d-dilokh hi malkutho w-ḥaylo w-teshbuḥto' },
      { syr: 'ܠܥܳܠܰܡ ܥܳܠܡܺܝܢ ܐܰܡܺܝܢ', answer: 'Forever and ever, amen', translit: 'l-ʿolam ʿolmin amin' },
    ],
  },
  {
    id: 'shhimo-shlom', stage: STAGE, emoji: '🌹', open: true, reverse: false,
    title: 'Hail Mary', syrTitle: 'ܫܠܳܡ ܠܶܟ݂ܝ ܡܰܪܝܰܡ',
    intro: 'The angel\'s greeting to the Mother of God (Luke 1:28, 42), followed by the Church\'s request for her prayers. It is said after the Lord\'s Prayer in the Qawmo.',
    source: 'traditional',
    items: [
      { syr: 'ܫܠܳܡ ܠܶܟ݂ܝ ܡܰܪܝܰܡ', answer: 'Peace be with you, Mary', translit: 'shlom lekh maryam' },
      { syr: 'ܡܰܠܝܰܬ݂ ܛܰܝܒ݁ܽܘܬ݂ܳܐ', answer: 'Full of grace', translit: 'malyath ṭaybutho' },
      { syr: 'ܡܳܪܰܢ ܥܰܡܶܟ݂ܝ', answer: 'Our Lord is with you', translit: 'moran ʿamekh' },
      { syr: 'ܡܒܰܪܰܟ݂ܬܳܐ ܐܰܢ݇ܬܝ ܒܢܶܫ̈ܶܐ', answer: 'Blessed are you among women', translit: 'mbarakhto at b-neshe' },
      { syr: 'ܘܡܒܰܪܰܟ݂ ܗܽܘ ܦܺܐܪܳܐ ܕܒܰܟ݂ܪܶܣܶܟ݂ܝ', answer: 'And blessed is the fruit of your womb', translit: 'w-mbarakh hu firo d-bakhresekh' },
      { syr: 'ܡܳܪܰܢ ܝܶܫܽܘܥ ܡܫܺܝܚܳܐ', answer: 'Our Lord Jesus Christ', translit: 'moran yeshuʿ mshiḥo' },
      { syr: 'ܐܳܘ ܩܰܕܺܝܫܬܳܐ ܒܬܽܘܠܬܳܐ ܡܰܪܝܰܡ ܝܳܠܕܰܬ݂ ܐܰܠܳܗܳܐ', answer: 'O holy Virgin Mary, Mother of God', translit: 'o qadishto btulto maryam yoldath aloho' },
      { syr: 'ܨܰܠܰܝ ܚܠܳܦܰܝܢ ܚܰܛܳܝܶ̈ܐ', answer: 'Pray for us sinners', translit: 'ṣalay ḥlofayn ḥaṭoye' },
      { syr: 'ܗܳܫܳܐ ܘܰܒ݂ܟ݂ܽܠ ܥܶܕܳܢ ܘܰܒ݂ܫܳܥܰܬ݂ ܡܰܘܬܰܢ ܐܰܡܺܝܢ', answer: 'Now, at all times, and at the hour of our death, amen', translit: 'hosho wa-vkhul ʿedon wa-vshoʿath mawtan amin' },
    ],
  },
  {
    id: 'shhimo-responses', stage: STAGE, emoji: '🔔', open: true, reverse: false,
    title: 'Short Responses of the Hours', syrTitle: 'ܥܰܢܝܳܬ݂ܳܐ',
    intro: 'Little sentences you will hear again and again in the Shhimo — after the psalms, at the end of prayers, and at midnight.',
    source: 'traditional',
    items: [
      { syr: 'ܠܳܟ݂ ܐܰܠܳܗܳܐ ܬܶܫܒ݁ܽܘܚܬܳܐ', answer: 'To You, O God, belongs praise', translit: 'lokh aloho teshbuḥto', note: 'Said after the psalms of each hour.' },
      { syr: 'ܡܶܢ ܥܳܠܰܡ ܘܰܥܕܰܡܳܐ ܠܥܳܠܰܡ ܥܳܠܡܺܝܢ ܐܰܡܺܝܢ', answer: 'From everlasting to everlasting, amen', translit: 'men ʿolam wa-ʿdamo l-ʿolam ʿolmin amin', note: 'Ends "Glory to the Father…".' },
      { syr: 'ܡܳܪܝܳܐ ܪܰܚܶܡ ܥܠܰܝܢ ܘܰܥܕܰܪܰܝܢ', answer: 'Lord, have mercy on us and help us', translit: 'moryo raḥem ʿlayn wa-ʿdarayn', note: 'Ends many of the prayers (Qolo) of the hours.' },
      { syr: 'ܫܽܘܒ݂ܚܳܐ ܠܰܐܒ݂ܳܐ ܘܰܠܒܪܳܐ ܘܰܠܪܽܘܚܳܐ ܕܩܽܘܕܫܳܐ', answer: 'Glory to the Father, and to the Son, and to the Holy Spirit', translit: 'shubḥo labo walbro walruḥo d-qudsho' },
      { syr: 'ܒܪܺܝܟ݂ ܐܺܝܩܳܪܶܗ ܕܡܳܪܝܳܐ ܡܶܢ ܐܰܬ݂ܪܶܗ', answer: 'Blessed is the glory of the Lord from His place', translit: 'brikh iqoreh d-moryo men athreh', note: 'The praise of the Cherubim (Ezekiel 3:12), sung at the midnight prayer.' },
      { syr: 'ܒܰܪܶܟ݂ܡܳܪ', answer: 'Bless, my Lord', translit: 'barekhmor', note: 'Said at the end of a prayer, asking the priest\'s blessing.' },
      { syr: 'ܐܰܡܺܝܢ', answer: 'Amen — so be it', translit: 'amin' },
    ],
  },
  {
    id: 'shhimo-creed', stage: STAGE, emoji: '📜', open: true, reverse: false,
    title: 'The Creed: How It Begins', syrTitle: 'ܗܰܝܡܳܢܽܘܬ݂ܳܐ',
    intro: 'The Nicene Creed — what we believe — is prayed in the Shhimo (at the sixth hour) and at every Holy Qurbono. Start with its first lines.',
    source: 'traditional',
    items: [
      { syr: 'ܡܗܰܝܡܢܺܝܢܰܢ ܒܚܰܕ ܐܰܠܳܗܳܐ', answer: 'We believe in one God', translit: 'mhaymninan b-ḥad aloho' },
      { syr: 'ܐܰܒ݂ܳܐ ܐܰܚܺܝܕ݂ ܟܽܠ', answer: 'The Father, Almighty', translit: 'abo aḥidh kul' },
      { syr: 'ܥܳܒ݂ܽܘܕ݂ܳܐ ܕܰܫܡܰܝܳܐ ܘܰܕ݂ܐܰܪܥܳܐ', answer: 'Maker of heaven and earth', translit: 'ʿovudho da-shmayo wadh-arʿo' },
      { syr: 'ܘܰܕ݂ܟ݂ܽܠܗܶܝܢ ܕܡܶܬ݂ܚܰܙܝܳܢ ܘܕܠܳܐ ܡܶܬ݂ܚܰܙܝܳܢ', answer: 'And of all things seen and unseen', translit: 'wadh-khulhen d-methḥazyon w-dlo methḥazyon' },
      { syr: 'ܘܰܒ݂ܚܰܕ ܡܳܪܝܳܐ ܝܶܫܽܘܥ ܡܫܺܝܚܳܐ', answer: 'And in one Lord Jesus Christ', translit: 'wa-vḥad moryo yeshuʿ mshiḥo' },
      { syr: 'ܒܪܶܗ ܕܰܐܠܳܗܳܐ ܝܺܚܺܝܕ݂ܳܝܳܐ', answer: 'The only-begotten Son of God', translit: 'breh d-aloho iḥidhoyo' },
    ],
  },
];

// Parts of an hour:  { c: chapterId }  { p: psalmNumber }  { t: 'Name', d: 'what it is' }
const QAWMO = { c: 'shhimo-qawmo', d: 'Trisagion, "Lord have mercy", "Glory to You", then the Lord\'s Prayer and Hail Mary.' };
const hours = [
  {
    id: 'sapro', syr: 'ܨܰܦ݂ܪܳܐ', name: 'Sapro', english: 'Morning prayer', time: '6 am', icon: '🌅',
    about: 'We thank God for the new day and its light.',
    parts: [QAWMO, { p: 51, d: 'Have mercy on me, O God — prayed at every hour.' }, { p: 63, d: 'O God, my God, early I seek You.' },
      { t: 'Enyono', d: 'A hymn to the King of heaven, asking for the light that never fades.' },
      { p: 113 }, { p: 148 }, { p: 149 }, { p: 150 }, { c: 'shhimo-responses', d: '"To You, O God, belongs praise" after the psalms.' },
      { t: 'Eqbo, Qolo & Intercessions', d: 'Short prayers asking God to accept our prayers, and asking the Mother of God and the saints to pray for us.' }, QAWMO],
  },
  {
    id: 'tloth', syr: 'ܬܠܳܬ݂ ܫܳܥܺܝܢ', name: 'Tloth Shoʿin', english: 'Third hour', time: '9 am', icon: '☀️',
    about: 'The hour when the Holy Spirit came down on the apostles at Pentecost.',
    parts: [QAWMO, { t: 'Qolo', d: 'A prayer of repentance to our heavenly Father.' }, { t: 'Boʿutho', d: 'A short petition asking Christ, the Good Shepherd, to heal and save us.' }, QAWMO],
  },
  {
    id: 'sheth', syr: 'ܫܶܬ݂ ܫܳܥܺܝܢ', name: 'Sheth Shoʿin', english: 'Sixth hour', time: '12 noon', icon: '🌞',
    about: 'The hour when our Lord was crucified.',
    parts: [QAWMO, { t: 'Qolo', d: 'A prayer asking the holy Mother of God to keep praying for us.' }, { t: 'Boʿutho', d: 'Prayers with the apostles, martyrs and saints, and for the departed.' },
      { t: 'Manʿitho of Mor Severios', d: 'The hymn "I adore You, O King, the only-begotten Son" by Mor Severios of Antioch (optional).' },
      QAWMO, { c: 'shhimo-creed', d: 'The Nicene Creed.' }],
  },
  {
    id: 'tsha', syr: 'ܬܫܰܥ ܫܳܥܺܝܢ', name: 'Tshaʿ Shoʿin', english: 'Ninth hour', time: '3 pm', icon: '🌤️',
    about: 'The hour when our Lord died on the cross and gave life to the dead.',
    parts: [QAWMO, { t: 'Qolo', d: 'Praise to God who gives life to the dead.' }, { t: 'Boʿutho', d: 'Prayers for rest and comfort for our departed.' }, QAWMO],
  },
  {
    id: 'ramsho', syr: 'ܪܰܡܫܳܐ', name: 'Ramsho', english: 'Evening prayer', time: '6 pm', icon: '🌇',
    about: 'In our Church the new day begins in the evening, with Ramsho.',
    parts: [QAWMO, { p: 51, d: 'Optional on weekdays.' }, { p: 141, d: 'Moryo qrithokh — "Lord, I call to You… let my prayer rise like incense".' }, { p: 142 },
      { t: 'Psalm 119:105–112', d: '"Your word is a lamp to my feet" (not yet in the reader).' }, { p: 117 },
      { c: 'shhimo-responses', d: '"To You, O God, belongs praise".' },
      { t: 'Eqbo & Qolo of incense', d: 'We ask God to accept our prayers like sweet incense.' },
      { t: 'Intercessions', d: 'Asking the Mother of God, the saints and our patron saint to pray for us; prayers of repentance and for the departed.' }, QAWMO],
  },
  {
    id: 'suttoro', syr: 'ܣܽܘܬܳܪܳܐ', name: 'Suttoro', english: 'Night prayer (before sleep)', time: '9 pm', icon: '🌙',
    about: 'Suttoro means "protection": we ask God to guard us while we sleep.',
    parts: [QAWMO, { t: 'Prayer of repentance', d: 'Asking God to forgive the day and teach us His commandments.' },
      { p: 4, d: 'In the full Shhimo, Psalms 4, 91 and 121 are prayed at Suttoro.' }, { p: 91 }, { p: 121 },
      { t: 'Hymn of Mor Aphrem', d: 'The bedtime hymn of Mor Aphrem: "Grant me, Lord, a restful sleep… keep Your bright angel by my side."' }, QAWMO],
  },
  {
    id: 'lilyo', syr: 'ܠܺܠܝܳܐ', name: 'Lilyo', english: 'Midnight prayer', time: '12 midnight', icon: '✨',
    about: 'We wake like the wise virgins, watching for the Lord who comes at midnight.',
    parts: [QAWMO, { p: 51 }, { t: 'Opening prayer', d: '"O Lord who never sleeps, awaken us from our sleep."' }, { p: 134 },
      { t: 'Psalm 119:169–176', d: '"Let my cry come before You, O Lord" (not yet in the reader).' }, { p: 117 },
      { t: 'Three watches (Qawme)', d: 'Prayers with the Mother of God, the saints, and for repentance.' },
      { c: 'shhimo-responses', d: 'The praise of the Cherubim: "Blessed is the glory of the Lord from His place".' }, { c: 'shhimo-abun' }, QAWMO],
  },
];

module.exports = { chapters, hours };
