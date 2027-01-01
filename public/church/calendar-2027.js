/* Church calendar 2027 — Malankara Jacobite Syriac Orthodox (Gregorian dates, as observed in India).
   Easter 2027 is 28 March; moveable feasts and fasts below are counted from it.
   Please confirm local observances with your parish calendar.

   events: { date: "YYYY-MM-DD", end?: "YYYY-MM-DD", type: "feast" | "lord" | "fast" | "saint" | "holyweek", title, syriac?, note? }
   sermons: one entry per Sunday (added automatically below). Fill in any of:
     "2027-01-03": { title: "…", preacher: "…", readings: "…", notes: "…", link: "https://…" }
*/
window.CHURCH_2027 = {
  year: 2027,
  events: [
    // ---- January–February from the parish calendar ----
    { date: "2027-01-01", type: "lord", title: "New Year · Circumcision of our Lord", note: "Memory of St. Basil and St. Gregory.", readings: "St. John 15:5–19" },
    { date: "2027-01-03", type: "sunday", title: "2nd Sunday after Yeldho", readings: "St. Matthew 2:19–23" },
    { date: "2027-01-06", type: "lord", title: "Denaha — Baptism of our Lord", syriac: "ܕܢܚܐ", note: "Denaha means ‘Dawn’ in Syriac; also called Epiphany or Theophany. The water is blessed on this day.", readings: "St. Luke 3:15–22 · Blessing of the Water: St. John 4:1–42" },
    { date: "2027-01-07", type: "saint", title: "Beheading of St. John the Baptist", readings: "St. Matthew 14:1–12" },
    { date: "2027-01-08", type: "saint", title: "Martyrdom of St. Stephen", readings: "St. Matthew 23:34–39" },
    { date: "2027-01-10", type: "sunday", title: "1st Sunday after Denaha", readings: "St. Matthew 4:12–22" },
    { date: "2027-01-15", type: "feast", title: "Feast of St. Mary for the Seeds", readings: "St. Matthew 13:1–9" },
    { date: "2027-01-17", type: "sunday", title: "2nd Sunday after Denaha", readings: "St. John 1:43–51" },
    { date: "2027-01-18", end: "2027-01-21", type: "fast", title: "Nineveh Lent (Three-Day Lent)", note: "Monday to Wednesday, ending on Thursday." },
    { date: "2027-01-18", type: "fast", title: "Nineveh Lent begins · Day 1", readings: "St. Matthew 7:1–12", day: true },
    { date: "2027-01-19", type: "fast", title: "Nineveh Lent · Day 2", readings: "St. Matthew 24:36–46", day: true },
    { date: "2027-01-20", type: "fast", title: "Nineveh Lent · Day 3", readings: "St. Matthew 12:38–50", day: true },
    { date: "2027-01-21", type: "fast", title: "End of the Three-Day Lent", readings: "St. Luke 12:54 – 13:9", day: true },
    { date: "2027-01-24", type: "sunday", title: "Sunday of the Departed Clergy (Kohne)", note: "Remembering all departed priests and fathers.", readings: "St. Matthew 24:42–51" },
    { date: "2027-01-31", type: "sunday", title: "Sunday of the Departed Faithful (Aneede)", note: "Remembering all the faithful departed.", readings: "St. Luke 12:32–48" },
    { date: "2027-02-02", type: "lord", title: "Mayaltho — Entry of our Lord into the Temple", note: "The infant Jesus presented in the temple. Also called the Day of the Old Aged; memory of St. Simeon and St. Hanna.", readings: "St. Luke 2:22–40" },
    { date: "2027-02-07", type: "sunday", title: "Kothine Sunday — 1st Sunday of the Fifty Days Lent", note: "Pethurtha of the Great Lent. The Wedding at Cana.", readings: "St. John 2:1–11" },
    { date: "2027-02-08", type: "fast", title: "Great Lent begins · Shubkono", note: "The Fifty Days Fast begins with Shubkono, the service of mutual forgiveness.", readings: "St. Matthew 18:18–35", day: true },
    { date: "2027-02-14", type: "sunday", title: "Garbo Sunday — 2nd Sunday of the Fifty Days Lent", note: "The healing of the leper.", readings: "St. Luke 5:12–16; 4:40–41" },
    { date: "2027-02-21", type: "sunday", title: "M'shariyo Sunday — 3rd Sunday of the Fifty Days Lent", note: "The healing of the paralytic.", readings: "St. Mark 2:1–12" },
    { date: "2027-02-28", type: "sunday", title: "Knanayitho Sunday — 4th Sunday of the Fifty Days Lent", note: "The Canaanite woman.", readings: "St. Matthew 15:21–31" },
    { date: "2027-02-08", end: "2027-03-27", type: "fast", title: "Great Lent (50-day Lent)", syriac: "ܨܘܡܐ ܪܒܐ", note: "Begins on Monday, 8 February, and ends with Holy Week." },
    { date: "2027-03-03", type: "fast", title: "Mid-Lent — 4th Wednesday of the Fifty Days Lent", note: "The middle of the Great Lent. In many parishes the Holy Cross is carried in procession and set in the midst of the church.", readings: ["St. John 3:13–21","St. John 7:14–15","St. Matthew 17:22–27"], day: true },
    { date: "2027-03-07", type: "sunday", title: "Kfiphtho Sunday — 5th Sunday of the Fifty Days Lent", note: "The healing of the woman bent over for eighteen years.", readings: "St. Luke 13:10–17" },
    { date: "2027-03-14", type: "sunday", title: "Samiyo Sunday — 6th Sunday of the Fifty Days Lent", note: "The Blind Man’s Sunday: the man born blind.", readings: "St. John 9:1–41" },
    { date: "2027-03-19", type: "fast", title: "40th Friday — Friday before Hosanna", note: "The fortieth day of Great Lent.", readings: "St. Matthew 4:1–11" },
    { date: "2027-03-20", type: "holyweek", title: "Lazarus Saturday — Saturday before Hosanna", readings: "St. Matthew 20:17–28" },
    { date: "2027-03-21", type: "holyweek", title: "Hosanna — Palm Sunday", note: "Holy Week (Passion Week) begins.", readings: ["St. John 12:12–19","Procession (at the western entrance): St. Luke 19:28–40","Blessing of the palm leaves: St. Mark 11:1–11"] },
    { date: "2027-03-25", type: "holyweek", title: "Pesaha — Maundy Thursday", note: "The Lord's Supper and the washing of the feet. In 2027 the Annunciation (25 March) falls on this day too — follow your parish for how both are kept.", readings: ["Evening: St. John 7:45–52; 8:12–20","Midnight, 1st Qaumo: St. Matthew 26:1–30","Midnight, 2nd Qaumo: St. John 6:24–40","Midnight, 3rd Qaumo: St. John 6:41–63","Morning: St. Luke 22:1–13","Third hour (9 a.m.): St. John 12:20–36","Noon: St. Luke 7:36–50; St. Mark 14:1–2","Holy Qurbana: St. Luke 22:14–30","Ninth hour (3 p.m.): St. Matthew 26:31–35"] },
    { date: "2027-03-25", type: "feast", title: "Annunciation to St. Mary (Suboro)", syriac: "ܣܘܒܪܐ", note: "Falls on Pesaha this year.", readings: "St. Luke 1:26–38" },
    { date: "2027-03-26", type: "holyweek", title: "Good Friday", note: "The crucifixion and burial of our Lord.", readings: ["1st Qaumo: St. Matthew 26:31–46","2nd Qaumo: St. Mark 14:27–52","3rd Qaumo: St. Luke 22:31–62"] },
    { date: "2027-03-27", type: "holyweek", title: "Gospel Saturday — Saturday of Good Tidings", note: "Holy Saturday, when the Lord’s rest in the tomb and His preaching to the departed are remembered.", readings: ["St. Matthew 27:62–66","Shubkono: St. Matthew 18:12–35"] },
    { date: "2027-03-28", type: "lord", title: "Easter — Resurrection of our Lord", syriac: "ܥܐܕܐ ܕܩܝܡܬܐ", note: "Christ is risen! He is truly risen!", readings: ["St. Mark 16:1–8","St. Matthew 28:1–20","Holy Cross: St. John 14:27; 15:11–15, 17–19"] },
    { date: "2027-04-04", type: "lord", title: "New Sunday (Puthu Njayar)", note: "The Sunday after Easter; St. Thomas' confession, \"My Lord and my God\"." },
    { date: "2027-05-06", type: "lord", title: "Ascension of our Lord", note: "Fortieth day after Easter." },
    { date: "2027-05-15", type: "feast", title: "Feast of St. Mary for the Crops" },
    { date: "2027-05-16", type: "lord", title: "Pentecost — Descent of the Holy Spirit", note: "Fiftieth day after Easter." },
    { date: "2027-06-16", end: "2027-06-28", type: "fast", title: "Fast of the Apostles", note: "13 days, leading to the feast of St. Peter and St. Paul." },
    { date: "2027-06-29", type: "saint", title: "St. Peter and St. Paul" },
    { date: "2027-07-03", type: "saint", title: "Dukrono of St. Thomas the Apostle", note: "The Apostle of India." },
    { date: "2027-08-01", end: "2027-08-14", type: "fast", title: "Fast of St. Mary (15-day Lent)" },
    { date: "2027-08-06", type: "lord", title: "Transfiguration of our Lord", note: "Mount Tabor." },
    { date: "2027-08-15", type: "feast", title: "Assumption of St. Mary (Shunoyo)", syriac: "ܫܘܢܝܐ" },
    { date: "2027-09-01", end: "2027-09-08", type: "fast", title: "Eight-Day Fast (Ettu Nombu)", note: "In honour of the Nativity of St. Mary." },
    { date: "2027-09-08", type: "feast", title: "Nativity of St. Mary" },
    { date: "2027-09-14", type: "lord", title: "Feast of the Holy Cross (Sleeba Perunnal)", syriac: "ܨܠܝܒܐ" },
    { date: "2027-10-31", type: "feast", title: "Koodosh Etho — Sanctification of the Church", note: "First Sunday of the church year (the Sunday from 30 October to 5 November)." },
    { date: "2027-11-07", type: "feast", title: "Hoodos Etho — Dedication of the Church" },
    { date: "2027-12-01", end: "2027-12-24", type: "fast", title: "Nativity Fast (25-day Lent)" },
    { date: "2027-12-25", type: "lord", title: "Yeldo — Nativity of our Lord (Christmas)", syriac: "ܝܠܕܐ" },
    { date: "2027-12-26", type: "feast", title: "Praise of St. Mary, the Mother of God" },
  ],
  // Sermons by Sunday — fill these in as they are preached. Empty ones show "Sermon to be added".
  sermons: {
    // "2027-01-03": { title: "Come and see", preacher: "Rev. Fr. …", readings: "St. John 1:35–51", notes: "…", link: "" },
  },
};
