/* Prayers for the Church page (the "Prayers" section).
 *
 * blocks  – prayers used in many hours (written once, reused by id).
 * hours   – the seven hours of prayer (Shehimo). "from"/"to" are the clock hours (24-hour) when each one is
 *           shown as the "prayer of the hour". "text" is the full order of the hour: a block id, or a section
 *           { title, lines: [...] }. Hours without "text" show only their summary.
 * prayers – prayers shown in the list ("Prayers of every hour" and others): a block id, or
 *           { id, title, syriac, when, lines: [...], source }.
 *
 * How lines are written:
 *   "Leader: …" / "People: …"  → shown with the speaker
 *   "» …"                      → an instruction (shown in red italics)
 *   "+ …"                      → a line said with the sign of the cross / bowing
 *   "## …"                     → a small heading inside a prayer
 *   ""                         → a gap (e.g. between verses of a hymn)
 * Bible verses in "verse" are King James Version. The prayer texts are the parish prayer book's English wording.
 */
window.CHURCH_PRAYERS = {
  blocks: {
    opening: {
      title: "Introductory prayer",
      lines: [
        "Leader: In the name of the Father and of the Son and of the Holy Spirit, one true God.",
        "People: Glory be to Him; and may His grace and mercy be upon us forever. Amen.",
        "Leader: Holy, Holy, Holy, Lord God Almighty, by whose glory the heaven and the earth are filled; Hosanna in the highest.",
        "People: Blessed is He who has come, and is to come in the name of the Lord; glory be to Him in the highest.",
      ],
    },
    qaumo: {
      title: "Qaumo", syriac: "ܩܘܡܐ",
      lines: [
        "Leader: Holy art Thou, O God,",
        "People: Holy art Thou, Almighty; Holy art Thou, Immortal;",
        "+ Crucified for us, have mercy on us.",
        "Leader: Lord, have mercy upon us,",
        "People: Lord, be kind and have mercy; Lord, accept our prayers and worship and have mercy on us.",
        "Leader: Glory be to Thee, O God,",
        "People: Glory be to Thee, O Creator; Glory be to Thee, O Christ, the King who does pity sinners, Thy servants. Barekhmor.",
      ],
    },
    abun: {
      title: "The Lord’s Prayer", syriac: "ܐܒܘܢ ܕܒܫܡܝܐ", note: "St. Matthew 6:9–13",
      lines: [
        "Leader: Our Father, who art in heaven,",
        "People: Hallowed be Thy name. Thy Kingdom come; Thy will be done on earth, as it is in heaven. Give us this day our daily bread, and forgive us our trespasses as we forgive those who trespass against us. Lead us not into temptation, but deliver us from the evil one; for Thine is the Kingdom, the Power and the Glory, forever and ever. Amen.",
      ],
    },
    shlom: {
      title: "Hail Mary", syriac: "ܫܠܡ ܠܟܝ ܡܪܝܡ",
      lines: [
        "Leader: Hail Mary, full of grace,",
        "People: Our Lord is with Thee. Blessed art Thou among women, and blessed is the fruit of thy womb, our Lord Jesus Christ. O Virgin Saint Mary, O Mother of God, pray for us sinners, now and at all times, and at the hour of our death. Amen.",
      ],
    },
    creed: {
      title: "The Nicene Creed", note: "AD 325",
      lines: [
        "Leader: We believe in one true God,",
        "The Father Almighty, maker of heaven and earth, and of all things visible and invisible; and in one Lord, Jesus Christ, the only-begotten Son of God, begotten of the Father before all worlds; Light of Light, very God of very God; begotten, not made; being of the same substance with the Father; and by whom all things were made;",
        "+ Who for us men, and for our salvation, came down from heaven,",
        "+ And was incarnate of the Holy Virgin Mary, Mother of God, by the Holy Ghost, and became man;",
        "+ And was crucified for us in the days of Pontius Pilate, and suffered, and died, and was buried;",
        "And the third day rose according to His will; and ascended into heaven, and sat on the right hand of His Father; and shall come again in His great glory, to judge both the living and the dead; whose Kingdom shall have no end;",
        "And in the one living Holy Spirit, the life-giving Lord of all, who proceeds from the Father; and who with the Father and the Son is worshipped and glorified; who spoke through the Prophets and Apostles;",
        "And in the One, Holy, Catholic and Apostolic Church; and we confess one Baptism for the remission of sins; and look for the resurrection of the dead, and the new life in the world to come. Amen. Barekhmor.",
      ],
    },
    kurielaison: {
      title: "Kurielaison",
      lines: [
        "Stoumen kalos: Kurielaison, Kurielaison, Kurielaison.",
        "Lord, have mercy upon us; Lord, be kind and have mercy; Lord, answer us and have mercy upon us.",
        "Glory be to You, our Lord; Glory be to You, our Lord; Glory to You, our hope, forever. Barekhmor.",
      ],
    },
  },

  hours: [
    {
      id: "lilyo", name: "Lilyo", syriac: "ܠܠܝܐ", english: "Midnight prayer", time: "Midnight", from: 0, to: 5, icon: "✨",
      remembers: "We rise like the wise virgins, watching for the Bridegroom who comes at midnight, and we remember the Lord’s prayer in the garden of Gethsemane.",
      verse: { text: "At midnight I will rise to give thanks unto thee because of thy righteous judgments.", ref: "Psalm 119:62" },
      order: ["Qaumo", "Psalm 51", "Opening prayer: “O Lord who never sleeps, awaken us”", "Psalm 134", "Psalm 119:169–176", "Psalm 117", "The three watches (Qaumo)", "Praise of the Cherubim", "The Lord’s Prayer", "Qaumo"],
      prayer: "Lord Jesus, who watched and prayed in the night, keep our hearts awake for You. When You come, may You find us ready, with our lamps burning. Amen.",
    },
    {
      id: "sapro", name: "Sapro", syriac: "ܨܦܪܐ", english: "Morning prayer", time: "6 am", from: 5, to: 9, icon: "🌅",
      remembers: "We thank God for the new day and its light, and we remember the Resurrection, when the women came to the tomb very early in the morning.",
      verse: { text: "O God, thou art my God; early will I seek thee: my soul thirsteth for thee.", ref: "Psalm 63:1" },
      order: ["Introductory prayer", "Qaumo, the Lord’s Prayer and the Hail Mary", "Psalm 63", "Enyono", "Psalm 113", "From Psalms 148, 149 and 150", "Eqbo and Qolo", "Intercession of the Mother of God, the saints and the patron saint", "For repentance", "For the departed", "Concluding prayer"],
      prayer: "Christ, true Light, who rose from the tomb at dawn, shine on us this day. Guide our words and our work, and keep us from every evil. Amen.",
      text: ["opening", "qaumo", "abun", "shlom",
        { title: "Psalm 63", lines: [
          "O God, You are my God and I will wait for You.",
          "Like a dry and thirsty land longing for water, my spirit thirsts for You and my body longs for You.",
          "I truly looked up to You, to behold Your power and glory.",
          "Because Your loving-kindness is better than life, my lips shall praise You.",
          "Thus I will praise You while I am alive and I will raise my hands in Your name.",
          "My soul shall be satisfied as with marrow and fat and my mouth shall sing Your glory with joyful lips.",
          "I remember You as I lie on my bed. All night long, I think of You and meditate.",
          "Because You have been my help, I will be protected under the shadow of Your wings.",
          "My soul follows You and Your right hand keeps me safe.",
          "Those that seek to destroy my soul shall go into the depths of the earth.",
          "They shall fall by the sword and their bodies eaten by wolves. But the king shall rejoice in God.",
          "Everyone that swears by him shall be glorified. But the mouth of the liars shall be shut.",
          "To You belongs praise, O God. Barekhmor.",
        ] },
        { title: "Enyono", lines: [
          "O heavenly King, in the morning I come in Your presence and bow before Your throne. Pardon all the sins that I committed against You.",
          "Gracious and compassionate Lord, I plead and long for Your mercy. Pardon all the sins that I committed against You.",
          "The one who is light and lives in light, make me worthy of Your light that does not succumb to darkness. Barekhmor.",
          "I praise the Lord whose name is being glorified in the heaven above by the heavenly beings and by the people on the earth. Amen.",
        ] },
        { title: "Psalm 113", lines: [
          "Praise the Lord, the creator of light. Praise Him, you servants of the Lord. Praise the name of the Lord.",
          "May the name of the Lord be blessed from the beginning and for ever.",
          "From the rising of the sun to its setting great is the name of the Lord.",
          "The Lord is high above all nations, and His glory is above the heavens.",
          "Who is like the Lord, our God? He dwells in the heights above and yet He looks upon the depths.",
          "He raises up the poor from the dust and makes them sit with princes.",
          "He makes the barren woman to be a joyful mother of children and He grants her a home.",
          "To You belongs praise, O God. Barekhmor.",
        ] },
        { title: "From Psalms 148, 149 and 150", lines: [
          "Praise Him, all His angels. Praise Him, all His heavenly armies.",
          "By His word everything was made, for He commanded and they were created. He set them in their places for ever and gave them a law which shall not pass away.",
          "Praise the Lord, all mountains and hills, all fruit trees and cedars, all beasts and cattle, all creeping things and birds that fly.",
          "For His name alone is exalted, His glory is on earth and in heaven.",
          "He also exalts the horn of His people, all His saints; even of the children of Israel, a people of His own.",
          "Let them praise His name with tambourines and drums, and sing to Him with their harps. The Lord is delighted in His people. He gives salvation to the poor.",
          "His saints have the honour, with a two-edged sword in their hands, to execute vengeance upon the heathen and bring punishments upon the people, to bind their kings with chains, and their nobles with fetters of iron, and to execute upon them the written judgment.",
          "Praise Him for His powerful deeds. Praise Him for His infinite greatness. Praise Him with the sound of horn. Praise Him with the sound of the flute and harp.",
          "Praise the Lord, all you nations. Praise Him, all you peoples. For great is His goodness toward us. Truly, He is the Lord for ever.",
          "To You belongs praise, O God. Barekhmor.",
        ] },
        { title: "Eqbo", lines: [
          "God, help us. The whirls and waves of sins that we committed are encircling us. You be the port of peace for us, that we may not sink in the sea of sins. We are waiting to repent. As You extended Your hand to Peter, extend Your hand to us and help us. Stoumen kalos…",
        ] },
        { title: "Qolo", lines: [
          "O Christ, our Lord, You offered Yourself as a pleasing incense before God the Father. Because of You, we may be a pleasing incense before God. Though our prayers and offerings are abominable and foul smelling, touch and purify us with Your holy hand which cleansed the lepers, to make our prayers and offerings sweet-smelling fragrances. Barekhmor.",
        ] },
        { title: "For the intercession of the Mother of God", lines: [
          "God our Lord, by Your presence You jolted Mount Zion. While You were bearing the heights and the depths, You willed that Virgin Mary conceive You without marriage and bring You forth beyond description. May Your mother’s name be glorified, and help us by her prayers.",
        ] },
        { title: "For the intercession of the saints", lines: [
          "Martyrs! Pray for us that He may have mercy on us by His grace and save us from the punishment of the last day. Pray for us that we may be made worthy to see you when you receive the victorious crowns.",
        ] },
        { title: "For the intercession of the patron saint", lines: [
          "St. (name), those who are in distress seek your help. May your prayer be a fortress and refuge for us. By your prayers, may our petitions be granted, sick people be healed, and those who are being tempted by Satan be liberated.",
        ] },
        { title: "For repentance", lines: [
          "O God, You do not deny Your mercy to the sinners who call upon You. By Your compassion spare us from punishments and the rods of wrath. To praise You for Your mercy, grant us joyful months and prosperous years. By the glorious sign of Your cross guard us from the evil.",
          "Lord, may we not be silent from praising You and withdrawn from glorifying You. Lord, do not judge us according to Your righteousness. We confess that we are sinners. If You judge us according to our sins, we cannot hope for eternal life and cannot plead before You, and shall inherit fiery hell. Therefore, according to Your mercy, pardon and forgive our sins.",
          "Lord, when You judge us, let our sins not conceal us. When the righteous are garbed in glory, may we not be naked at the judgment. We confess that we have fallen in sin; extend Your hand unto us that we may stand again. O compassionate One, who opens the door to all those who repent, have mercy on us as You forgave the thief on the Cross at Your side.",
        ] },
        { title: "For the departed", lines: [
          "Lord, grant peace and good memory to our departed fathers and brothers. Include them in the company of saints and in their ranks. When You sit at the throne for judgment and to separate the righteous from the evil, may they receive Your compassion. When You appear in Your grace, may they stand on Your right side. Moryo rahem ʿalay w-ʿadarayn.",
        ] },
        { title: "Concluding prayer", lines: [
          "Lord, it is good to give thanks to You and to sing praise to Your exalted name, to proclaim Your goodness in the morning and Your faithfulness in the night. Lord, hear my voice in the morning. May I be seen ready before You in the morning.",
          "Lord, have compassion on Your people. Lord, pardon and forgive all our sins. Holy One, let Your right hand overshadow us and Your name heal our weaknesses.",
        ] },
      ],
    },
    {
      id: "tloth", name: "Tloth Shoʿin", syriac: "ܬܠܬ ܫܥܝܢ", english: "Third hour", time: "9 am", from: 9, to: 12, icon: "☀️",
      remembers: "At the third hour the Holy Spirit came down on the apostles at Pentecost (Acts 2:15), and at this hour our Lord was judged and led out to be crucified (St. Mark 15:25).",
      verse: { text: "Create in me a clean heart, O God; and renew a right spirit within me. Cast me not away from thy presence; and take not thy holy spirit from me.", ref: "Psalm 51:10–11" },
      order: ["Qaumo", "Qolo: a prayer of repentance to our heavenly Father", "Boʿutho: asking Christ, the Good Shepherd, to heal and save us", "Qaumo"],
      prayer: "Holy Spirit, Comforter, who came upon the apostles at this hour, come and dwell in us. Cleanse us, teach us and make us holy. Amen.",
    },
    {
      id: "sheth", name: "Sheth Shoʿin", syriac: "ܫܬ ܫܥܝܢ", english: "Sixth hour (noon)", time: "Noon", from: 12, to: 15, icon: "🌞",
      remembers: "At the sixth hour our Lord was lifted up on the Cross, and darkness came over all the land (St. Luke 23:44).",
      verse: { text: "But God forbid that I should glory, save in the cross of our Lord Jesus Christ.", ref: "Galatians 6:14" },
      order: ["Introductory prayer", "Qaumo, the Lord’s Prayer and the Hail Mary", "Qolo", "Boʿutho", "Manʿitho of Mor Severios", "The Nicene Creed", "Kurielaison", "The Lord’s Prayer and the Hail Mary"],
      prayer: "Lord Jesus Christ, who stretched out Your hands on the Cross at midday, draw us to Yourself. Let us never be ashamed of Your Cross. Amen.",
      text: ["opening", "qaumo", "abun", "shlom",
        { title: "Qolo", lines: [
          "O holy Mother, do not discontinue your supplication for us. Intercede for us that your only-begotten Son may have compassion on us. Barekhmor.",
          "O God, the Lord of all, by the prayers and supplications of the prophets who loved You and Your disciples who preached Your gospel, may peace reign among the four quarters of the earth. Men ʿolam…",
          "Lord, both worlds are at Your command. Protect the living by Your cross. By Your grace pardon the sins of all those who have passed away with hope in You. Moryo rahem ʿalay w-ʿadarayn.",
        ] },
        { title: "Boʿutho", lines: [
          "Lord, by the prayers of Your Mother and all saints, sanctify us and our departed ones.",
          "Let Virgin Mary’s memory be a blessing for us. May her prayers be a fortress for our souls.",
          "Apostles, martyrs, disciples and saints! Pray for us that He may grant us mercy.",
          "Lord, sprinkle the dew of joy on the face of our departed fathers and brothers who have passed away with hope in You.",
          "Lord, by the prayers of Your Mother and saints, sanctify us and our departed.",
        ] },
        { title: "Manʿitho of Mor Severios", note: "Patriarch of Antioch, AD 460–538", lines: [
          "By the prayers of Your Mother who brought You forth, and of all saints:",
          "I will adore You, O King, my Lord, the only-begotten Son, the Word of the heavenly Father, who are immortal, who by Your grace came for the life and salvation of all mankind, and did become incarnate of the holy and glorious Virgin Mary, Mother of God, who did become man, being God without change, and who was crucified for us.",
          "O Christ, our Lord, who by Your death did trample our death and destroy it, who is one of the Holy Trinity and are worshipped and glorified in the unity of Your Father and Your living Holy Spirit, have mercy upon us.",
        ] },
        "creed", "kurielaison", "abun", "shlom",
      ],
    },
    {
      id: "tsha", name: "Tshaʿ Shoʿin", syriac: "ܬܫܥ ܫܥܝܢ", english: "Ninth hour", time: "3 pm", from: 15, to: 18, icon: "🌤️",
      remembers: "At the ninth hour our Lord gave up His spirit on the Cross and gave life to the dead. At this hour of prayer St. Peter and St. John went up to the temple (Acts 3:1).",
      verse: { text: "Father, into thy hands I commend my spirit.", ref: "St. Luke 23:46" },
      order: ["Introductory prayer", "Qaumo, the Lord’s Prayer and the Hail Mary", "Qolo: praise to God who gives life to the dead", "Boʿutho: rest for our departed", "Qaumo, the Lord’s Prayer and the Hail Mary"],
      prayer: "Lord, who died for us at this hour, give rest to our departed in the place of light, and keep us faithful until our last hour. Amen.",
      text: ["opening", "qaumo", "abun", "shlom",
        { title: "Qolo", lines: [
          "Praise be to You, O God, who gives life to the dead. Praise be to You, O God, who grants resurrection to the entombed. We praise You and glorify Your Father who did send You, and the Holy Spirit. Barekhmor.",
          "O Lord, one of the Trinity, who by Your own will stayed in the tomb for three days, give resurrection to our departed ones, for they were saved by Your precious blood. Moryo rahem ʿalay w-ʿadarayn.",
        ] },
        { title: "Boʿutho", lines: [
          "O merciful Lord, renew Your creation on the day of resurrection.",
          "O Lord, grant rest and comfort to our beloved departed ones who have lived and died with hope in You.",
          "O Lord, grant rest to our faithful departed in the bosom of Abraham, Isaac and Jacob.",
          "May the souls and bodies together cry aloud and say: glory be to the One who has come and is to come to resurrect the departed. Amen.",
        ] },
        "qaumo", "abun", "shlom",
      ],
    },
    {
      id: "ramsho", name: "Ramsho", syriac: "ܪܡܫܐ", english: "Evening prayer", time: "6 pm", from: 18, to: 21, icon: "🌇",
      remembers: "In our Church the new day begins in the evening. We offer our prayer like the evening incense and thank God for the day that is past.",
      verse: { text: "Let my prayer be set forth before thee as incense; and the lifting up of my hands as the evening sacrifice.", ref: "Psalm 141:2" },
      order: ["Evening Psalms (141, 142, 119:105–112, 117)", "Introductory prayer", "Prayer for the offering of incense", "Intercession of St. Mary, the saints and the patron saint", "Prayer of repentance", "For the faithful departed", "Qaumo, the Lord’s Prayer and the Hail Mary"],
      prayer: "Lord, receive our evening prayer like sweet incense. Forgive what we did wrong today, bless our home, and give us Your peace. Amen.",
      text: [
        { title: "Before Ramsho", lines: ["» In the prayer book, Ramsho follows straight on from the Ninth hour. When it is prayed on its own, begin with the Introductory prayer, Qaumo, the Lord’s Prayer and the Hail Mary."] },
        "opening", "qaumo", "abun", "shlom",
        { title: "Evening Psalms", note: "Psalms 141, 142, 119:105–112, 117", lines: [
          "I call upon You, Lord; hear me! Give heed to my words and answer me.",
          "Let my prayer be like incense in Your sight, my uplifted hands be like an evening sacrifice. Lord, set a guard at my mouth, a sentry at the door of my lips, that my heart may not turn to evil matter and indulge in the deeds of wickedness.",
          "Let me not sit at the table of the wicked. Let the righteous man teach me, let him reprove me, but the oil of the wicked shall not anoint my head; my prayer is against their evil deeds. When their judges are thrown down in stony places, they shall hear my words; for they are sweet.",
          "Their bones are scattered at the mouth of the grave like the plough that breaks the earth. I lift up my eyes to You, Lord. I put my trust in You; do not leave my soul destitute.",
          "Keep me away from the hands of the proud who have laid snares for me. Let the wicked fall into their own traps, while I go unharmed.",
          "While my soul was in agony, I cried unto the Lord with my voice; with all my voice I made supplication. I poured out my affliction before Him, I told Him all my troubles. When my spirit was overwhelmed within me, then You knew my path.",
          "They have hidden snares for me in the way I have to walk. I looked to the right, but there was no one who knew me; no one cared for my soul. I cried unto You, O Lord! I said, You are my refuge and my portion in the land of the living.",
          "Attend to my supplication; for I am in distress. Deliver me from my persecutors, for they are stronger than me. Lead me forth from prison that I may praise Your name. The righteous shall wait for me because You will answer me.",
          "Your word is a lamp to my feet and a light for my path. I have sworn and have determined to keep Your holy decrees. I am made to be low, Lord. Give me life according to Your word. Lord, be pleased with the words of my lips and teach me Your decrees.",
          "My life is always in Your hands; I do not forget Your laws. The wicked have set traps for me, but I have not strayed from Your commands. I treasure up Your testimonies. Truly they are the joy of my heart. Incline my heart to keep Your commands, in truth, forever.",
          "Praise the Lord, all you nations. Praise Him, all you people. Great is His goodness for us. Truly, the Lord’s goodness is forever.",
          "To You belongs the praise, O God. Barekhmor.",
        ] },
        { title: "Introductory prayer", lines: [
          "O Lord, listen to our prayers with mercy and answer them with compassion. God, accept and be pleased in our worship and prayers, and be gracious to us. Stoumen kalos. Kurielaison.",
        ] },
        { title: "Prayer for the offering of incense", lines: [
          "Lord, let our prayers be like pleasing incense before You. Let them rise to the highest like an offering of fragrance. As You are pleased in the offering of incense, accept our worship, prayers, supplications and praises without counting our unworthiness, and grant our petitions. Barekhmor.",
        ] },
        { title: "For the intercession of St. Mary", lines: [
          "O Virgin Mother! Shield us from all menace that confronts us and forbid from us the whirls and tides of this world. O Mother! Since you have acceptance in the presence of God, pray that your intercession grant us forgiveness and mercy, heal the sick, bring relief to the afflicted, and the return to us in peace of those who are away.",
        ] },
        { title: "For the intercession of the saints", lines: [
          "Martyrs! As in the time of the deluge, when the righteous Noah protected the beasts that entered with him into the ark, let your intercession protect us from the tides and whirls that encircle this world.",
        ] },
        { title: "For the intercession of the patron saint", lines: [
          "» Say the name of your church’s patron saint (for example, St. John).",
          "St. (name)! Your grace has astonished the heavenly beings. Your glorious name is praised on earth among us. Your good deeds have been counted worthy by your Lord Jesus Christ, and He has revered and upheld your memory. May your prayers be a refuge to us.",
        ] },
        { title: "Prayer of repentance", lines: [
          "O God, the lover of those who are unblemished and upright, grant us perfection in our hearts. Remove from us all evil and malicious thoughts. O Lord, open to us Your merciful door, as You did to the thief. Accept our repentance as You accepted the penance of the tax collector and the sinful woman. O Lord, You are merciful and pleased with those who turn to You in repentance, as You graciously pardoned Peter who came to You after he had denied You. Lord, cleanse us from our sins and follies.",
          "O Lord! We, the sinful, are sad about Your dispassionate last judgment. When the great books of account are opened and our sins are read, let Your grace strengthen us and let Your mercy help us. Let our sins be pardoned. O Lord! We acknowledge our sins; have mercy on us.",
        ] },
        { title: "For the faithful departed", lines: [
          "Lord! Grant good remembrance to the faithful departed who have received Your atoning body and blood. Lord Jesus Christ, when You come gloriously with the company of angels, let our departed ones stand before You with praises. Moryo rahem ʿalay w-ʿadarayn.",
          "Lord Jesus Christ, do not close the door of Your mercy on our faces. Lord, we confess that we are sinners; have mercy upon us.",
          "O Lord, Your love made You descend from Your place to us, that by Your death our death was abolished; have mercy upon us.",
        ] },
        "qaumo", "abun", "shlom",
      ],
    },
    {
      id: "suttoro", name: "Suttoro", syriac: "ܣܘܬܪܐ", english: "Bedtime prayer", time: "9 pm", from: 21, to: 24, icon: "🌙",
      remembers: "Suttoro means “protection”. Before we sleep we ask God to guard us, our families and the whole world through the night.",
      verse: { text: "I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety.", ref: "Psalm 4:8" },
      order: ["Bedtime prayer and supplication", "Hymn of Mor Ephrem the Syrian", "Psalms 91 and 121", "Prayer of Mor Severios", "Praise of the Cherubim", "The Lord’s Prayer", "The Nicene Creed", "Kurielaison, the Lord’s Prayer and the Hail Mary"],
      prayer: "Lord, watch over us this night. Keep Your holy angel beside us, forgive the sins of this day, and let us rise in the morning to praise You. Amen.",
      text: [
        { title: "Bedtime prayer", lines: [
          "O Lord! Teach us all Your commandments. By Your grace help us to live according to them. O God, set guards at the open doors of our senses, that the treasury of Your grace may not be withheld from us. Barekhmor.",
          "O holy God, Your holiness is adored by all saints. O Lord, cleanse our thoughts and make us worthy to glorify Your name like the seraphim who proclaim and glorify Your holiness. Moryo rahem ʿalay w-ʿadarayn.",
        ] },
        { title: "Supplication", lines: [
          "O Lord, accept our worship and have mercy upon us. Grant us compassion, mercy and forgiveness from Your holy treasury.",
          "Lord, our deeds make You angry; but You never desire to be angry. You are merciful and Your tranquillity is never disturbed. Though our sins are abundant, they are like a drop of mud in Your ocean of mercy. A drop of mud cannot soil the ocean.",
          "O God who listens to prayers and grants supplications, be pleased in our prayers and grant our petitions in Your mercy.",
        ] },
        { title: "The hymn of Mor Ephrem the Syrian", lines: [
          "Lord, have mercy upon us,", "Kindly accept our prayers,", "Grant us mercy, redemption", "From Thy treasury above.", "",
          "Let me, Lord, before Thee stand,", "Wakeful my watch I’d keep;", "Should I fall to slumber’s hand,", "Guard me from my sinful sleep.", "",
          "If I do wrong while awake,", "Mercifully absolve me;", "If I err in my sleep,", "In mercy grant redemption.", "",
          "By Thy cross of submission", "Grant me, Lord, a restful sleep;", "Forbid vain and evil dreams,", "O my Lord, from Thy servant.", "",
          "Through the night conduct me, Lord,", "Peaceful sleep give Thou to me;", "Wrath and foul thoughts, O Lord,", "May not govern me at all.", "",
          "O Lord, Thy servant I am;", "Guard my body while I sleep.", "Keep Thy bright angel’s guard,", "O my Lord, by my side.", "",
          "Christ, Thy life-abiding", "Holy body that I ate,", "Keep away from my heart", "Evil desires that destroy.", "",
          "While I sleep in this night", "May Thy holy blood guard me;", "Be Thou always my Redeemer,", "For I am Thine image.", "",
          "Thy hand shaped me, O Lord;", "Shadow me with Thy right hand.", "Let Thy mercy be a fortress", "Shielding me all around.", "",
          "While my body silent lies,", "May Thy power keep vigil;", "Let my sleep in Thy presence", "Be like the rising incense.", "",
          "Thy mother who did bear Thee,", "By her prayers for me, Lord,", "Let not evil touch my bed", "While I slumber in this night.", "",
          "By Thy pleasing sacrifice", "That absolved me from my distress,", "Forbid from me the wicked one", "That keeps troubling me.", "",
          "By Thy kindness, O my Lord,", "Thy promise in me fulfil;", "By Thy holy cross, O Lord,", "Protect my life perfect.", "",
          "O Thou who art pleased in me,", "Feeble and sinful servant I am;", "May I praise Thy mercy", "When I wake up from my sleep.", "",
          "May Thy servant know Thy will", "In Thy true loving-kindness;", "Grant me, O Lord, Thy mercy", "So that I may walk with Thee.", "",
          "Jesus Christ, O my Lord,", "Grant to us, Thy servants,", "An evening filled with peace", "And a night of graceful sleep.", "",
          "True Light Thou art, O Lord;", "Praise we Thy bright glory.", "We, children of Thy light,", "Praise Thee for evermore.", "",
          "O Saviour of mankind,", "Thy servants praise Thy mercy;", "As we do in this world,", "May it be in heaven above.", "",
          "Praise to Thee, O my Lord,", "Praise to Thee, O my Saviour,", "Praise a thousand thousandfold", "Praise we Thee, O Jesus Christ.", "",
          "Thou who dost receive our prayers,", "Thou who grantest supplications,", "Heed Thy servants’ prayers,", "Kindly grant our petitions.", "",
          "Kurielaison, Kurielaison, Kurielaison.",
        ] },
        { title: "Psalms 91 and 121", lines: [
          "Barekhmor. Those who dwell in the secret place of the Most High, whoever abides under the shadow of the Almighty —",
          "Barekhmor. I will say of the Lord, He is my refuge and my fortress; my God, in Him will I trust.",
          "For He shall deliver you from the snare of stumbling, and from idle talk.",
          "He shall cover you with His feathers, and under His wings you will be safe; His truth shall be your armour.",
          "You shall not be afraid of the terror by night, nor of the arrow that flies by day, nor of the plague that travels in the darkness, nor of the destruction of the wind at noon.",
          "A thousand shall fall at your side and ten thousand at your right hand, but they shall not come near you; only with your eyes you shall behold and see the reward of the wicked.",
          "Because You are my Lord, my refuge, who has made His habitation in the Most High,",
          "No evil shall come near you; no plague shall come near your dwelling.",
          "For He shall give His angels charge over you, to keep you in all your ways.",
          "They shall bear you up in their hands, so that your foot shall not dash against a stone.",
          "You shall tread upon the lion and adder; you shall trample the young lion and the dragon.",
          "Because he has sought Me, I will deliver him and strengthen him; he shall call upon Me because he has known My name.",
          "I will answer him and I will be with him in trouble. I will strengthen him and honour him.",
          "I will satisfy him with long life and show him My salvation.",
          "I will lift up my eyes to the mountains; from where comes my helper?",
          "My help comes from the Lord, who made heaven and earth.",
          "He will not let your foot tremble; He who keeps you will not slumber.",
          "Behold, He that keeps Israel shall neither slumber nor sleep.",
          "The Lord is your keeper; the Lord shall overshadow you with His right hand.",
          "The sun shall not smite you by day, nor the moon by night.",
          "The Lord shall preserve you from all evil; He shall preserve your soul.",
          "The Lord shall preserve your going out and your coming in from henceforth and for evermore.",
          "To You belongs the praise, O God. Barekhmor.",
        ] },
        { title: "Prayer of Mor Severios", note: "AD 460–538", lines: [
          "Halleluiah, Halleluiah, Halleluiah. Men ʿolam w-ʿadamo l-ʿolam ʿolmin, amen.",
          "O Lord, who sits in the shadow of the Most High, protect us under the wings of Your mercy, and have compassion upon us.",
          "O Lord, who hearkens to all by Your grace, listen to the supplication of Your servants.",
          "O glorious King, our Saviour, give us peaceful evenings and sinless nights.",
          "We set our eyes upon You; forgive our debts and sins and be merciful to us in this world and in the world to come.",
          "O Lord, may Your loving-kindness shelter us and let Your mercy guard us. May Your cross protect us from the evil one and his legion. Let Your right hand cover us all through the days of our lives.",
          "Let Your peace reign among us. Grant hope and salvation to all the souls who make supplication unto You.",
          "By the prayers of St. Mary, who gave birth to You, and of all Your saints, O God, forgive our debts and have mercy upon us.",
        ] },
        { title: "Praise of the Cherubim", note: "Ezekiel 3:12", lines: [
          "Leader: + Blessed be the glory of the Lord from His place forever.",
          "People: Holy and glorious Trinity, have mercy upon us.",
          "» Said three times.",
          "Leader: You are holy and glorious forever.",
          "People: You are holy and glorious forever. You are holy and Your name is blessed forever.",
          "Leader: Glory to You, our Lord.",
          "People: Glory to You, our Lord. Glory to You, our hope, forever. Barekhmor.",
        ] },
        "abun", "creed", "kurielaison", "abun", "shlom",
      ],
    },
  ],

  prayers: [
    {
      id: "entering", title: "Prayers on entering church", when: "On entering the church, and for the celebrant and deacons entering the chancel",
      lines: [
        "» Everyone entering the church shall make the sign of the cross and say:",
        "In reverence will I enter Thy house, and offer my vows to Thee.",
        "## Entrance into the chancel",
        "» The chancel is unveiled.",
        "## Prayers for the celebrant",
        "» The celebrant, while entering the chancel to offer the Holy Qurbono, asks leave of the congregation: of bishops, by kissing their hands, and of priests, by giving the hands of peace, saying:",
        "Barekhmor al shubkono. Bless, my Lord, for leave.",
        "» Of the people, by opening out his hands and bowing to them, saying:",
        "Ahai w-rabonai, zalaw ʿalai… Pray for me, my brethren, my elders and my teachers, that this my Qurbono may be accepted.",
        "» And they shall reply:",
        "People: May the Lord hear your prayers, and be pleased with your offering, and accept your oblation, and make us also partake with you. Amen.",
        "» The chancel is then veiled.",
        "## Prayers for the deacons",
        "» While entering the chancel, the deacon shall say:",
        "Into the Sanctuary of God I come, even to the God who gives joy to my youth.",
        "» Proceeding to the altar and bowing before it, he says:",
        "Into Thy house have I entered, O God, and before Thy throne have I worshipped. O heavenly King, forgive me all the sins that I have committed against Thee.",
        "» Going round the altar and kissing its corners, he says:",
        "Bind Thou, O Lord, our assemblies with chains, even to the corners of Thy Sanctuary. Thou art my God; I will give thanks to Thee. Thou art my God; I will glorify Thee.",
        "» When kissing the hands of the bishop or priest, he shall say:",
        "Barekhmor. Bless me, my Lord.",
        "» While putting on the surplice (Kuthino), he says:",
        "Clothe me, O Lord God, with an incorruptible surplice, by the power of the Holy Spirit. O Father, Son and Holy Spirit, grant us that by pure and upright lives we may be guided in true faith, all the days of our lives, now and always, for ever. Amen.",
        "» While wearing the stole (Uroro), he says:",
        "Gird me with power in battle, and bring under my subjection them that rise up against me.",
      ],
    },
    "opening", "qaumo", "abun", "shlom", "creed", "kurielaison",
  ],
};
