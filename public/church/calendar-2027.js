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
    { date: "2027-01-01", type: "lord", title: "Circumcision of our Lord · New Year", note: "Also the feast of Mor Basil and Mor Gregory." },
    { date: "2027-01-06", type: "lord", title: "Denho — Baptism of our Lord (Epiphany)", syriac: "ܕܢܚܐ" },
    { date: "2027-01-07", type: "saint", title: "St. John the Baptist" },
    { date: "2027-01-18", end: "2027-01-20", type: "fast", title: "Three-Day Fast of Nineveh (Moonnu Nombu)", note: "Monday to Wednesday, three weeks before Great Lent." },
    { date: "2027-02-02", type: "lord", title: "Presentation of our Lord in the Temple", note: "Mayaltho — the Lord received by Simeon." },
    { date: "2027-02-07", type: "fast", title: "Pethurtha Sunday", note: "The Sunday before Great Lent begins." },
    { date: "2027-02-08", end: "2027-03-27", type: "fast", title: "Great Lent (50-day Lent)", syriac: "ܨܘܡܐ ܪܒܐ", note: "Begins on Monday, 8 February, and ends with Holy Week." },
    { date: "2027-03-19", type: "fast", title: "40th Friday", note: "The fortieth day of Great Lent." },
    { date: "2027-03-20", type: "holyweek", title: "Lazarus Saturday" },
    { date: "2027-03-21", type: "holyweek", title: "Hosanna — Palm Sunday", note: "Holy Week (Passion Week) begins." },
    { date: "2027-03-25", type: "holyweek", title: "Pesaha — Maundy Thursday", note: "The Lord's Supper and the washing of the feet. In 2027 the Annunciation (25 March) falls on this day too — follow your parish for how both are kept." },
    { date: "2027-03-25", type: "feast", title: "Annunciation to St. Mary (Suboro)", syriac: "ܣܘܒܪܐ", note: "Falls on Pesaha this year." },
    { date: "2027-03-26", type: "holyweek", title: "Good Friday", note: "The crucifixion and burial of our Lord." },
    { date: "2027-03-27", type: "holyweek", title: "Holy Saturday", note: "Saturday of Good Tidings." },
    { date: "2027-03-28", type: "lord", title: "Easter — Resurrection of our Lord", syriac: "ܥܐܕܐ ܕܩܝܡܬܐ", note: "Christ is risen! He is truly risen!" },
    { date: "2027-04-04", type: "lord", title: "New Sunday (Puthu Njayar)", note: "The Sunday after Easter; St. Thomas' confession, \"My Lord and my God\"." },
    { date: "2027-05-06", type: "lord", title: "Ascension of our Lord", note: "Fortieth day after Easter." },
    { date: "2027-05-15", type: "feast", title: "St. Mary — Blessing of the Seeds" },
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
    { date: "2027-12-27", type: "saint", title: "St. Stephen, the First Martyr" },
  ],
  // Sermons by Sunday — fill these in as they are preached. Empty ones show "Sermon to be added".
  sermons: {
    // "2027-01-03": { title: "Come and see", preacher: "Rev. Fr. …", readings: "St. John 1:35–51", notes: "…", link: "" },
  },
};
