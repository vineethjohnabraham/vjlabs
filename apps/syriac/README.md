# ܠܫܳܢܳܐ ܣܽܘܪܝܳܝܳܐ · Syriac for Kids

A kid-friendly website for learning Syriac in the **West Syriac (Serto)** script with **Syriac Orthodox** pronunciation (Olaph, Gomal, Zqofo…). Kids start with the alphabet and work up to reading the Trisagion and the Lord's Prayer.

## Run it

This app is part of the VJ Labs site. It is the **Learn Syriac** section of the Church page, and the main `server.js` mounts it at **`/church/learn-syriac/`** (old `/apps/syriac/` links redirect there). Start VJ Labs from the repository root:

```powershell
npm start
```

Then open http://localhost:3000/church/learn-syriac/.

To work on it by itself, run `node apps/syriac/server.js` and open http://localhost:3100/.

### Accounts (on VJ Labs)

Syriac for Kids uses the same accounts as the Microtools. It appears there as the **`syriac`** tool in `config/microtools.json`.
- **Anyone** can open every lesson, use Learn, listen, and read the Psalms and Daily Prayers.
- **Practice** (Flashcards, Quiz and Trace) needs a signed-in account with Syriac for Kids access. The account works the same way as for a Microtool:
  1. The learner clicks **Join free**. The sign-up form opens with Syriac for Kids already ticked.
  2. They verify their email.
  3. VJ approves them and grants the tool.
- Signed-in learners who don't have the tool yet can click **Ask for access**.
- Learners' ⭐ stars are saved to their account (`data/syriac-progress/<user id>.json`), so they follow them to any device.
- Run on its own, the app has no sign-in: everything is open, and stars stay in the browser.

## What's inside

| Stage | Levels |
|---|---|
| 🌱 Beginner | Letters Olaph–Kaph, Letters Lomadh–Taw, Letter shapes (joining), Vowels (Ptoho, Zqofo, Rboso, Hboso, Esoso) |
| 🌿 Explorer | Words of our faith, Family/food/animals, God's creation, Counting 1–10 |
| 🌳 Champion | Greetings, Little words & pronouns, Holy prayers |

Every level has **Learn** cards, **Flashcards** and a **Quiz** (up to 3 ⭐). The letter levels also have **Trace**, where kids draw over the letter with a finger or mouse. Getting 1 star unlocks the next level. Progress is saved in the browser. Parents can tick "unlock all levels" at the bottom of the home page.

## Psalms reading room 📖

The **Psalms** page (`#/psalms`) has 21 psalms, including the ones prayed in the Shhimo: 51 at every hour, 63 and 148–150 at Sapro, 141 at Ramsho, and 4, 91 and 121 at Suttoro. On each psalm page:
- Every line shows the **Syriac (Serto) with a 🔊 button** on one side and **how to say it** in English letters on the other.
- Tap a line to hear it, or press **Read along** to hear the whole psalm with the current line highlighted.
- You can turn the vowel signs off for practice, hide the pronunciation, and change the text size.
- **What does it mean?** shows the English (World English Bible, public domain).
- In Teacher mode, every line has a 🎙️ Record button.

Where the text comes from: the Syriac is the public-domain, fully vowel-marked Peshitta Psalter on [Wikisource](https://wikisource.org/wiki/Syriac_book_of_Psalms). It uses East Syriac vowels, so `scripts/build-psalms.js` converts them to West Syriac (*ā→o*, *ō→u*: *nomuso*, *Urishlem*) and works out the pronunciation from those vowels. It also fixes known West Syriac forms such as *kul*, *meṭul*, *qrithokh* and *nafshi*. **Have a priest or malphono check it.** To add more psalms, add them to `SELECTION` in that script and run:

```powershell
node scripts/build-psalms.js
```

## Daily Prayers — Shhimo ⛪ (advanced)

The **Prayers** page (`#/prayers`) covers the seven hours of prayer: Sapro, the Third, Sixth and Ninth hours, Ramsho, Suttoro and Lilyo.
- **Each hour** has its own page listing what is prayed, in order (as in the shorter Shhimo). Its psalms open in the Psalms reader, and its prayers open as text.
- **Learning chapters** (also lesson levels with Learn, Flashcards and a Quiz): Qawmo, the full Lord's Prayer (with a sung recording), the Hail Mary, the short responses of the hours, and the opening of the Creed.
- **Source labels on each chapter:** **✔ Checked text** means it comes from a published public-domain text (the Lord's Prayer from Wikisource). **⚠ Traditional wording** means it is the common church wording, so please check it with your priest and record it in Teacher mode.

All of this lives in [`data/shhimo.js`](data/shhimo.js).

## Audio 🔊

Every letter, word, example word, number, greeting and prayer line has a 🔊 button. It plays sound from the first of these that is available:

1. **A real recording** saved in `public/audio/<levelId>/<itemNumber>.<ext>` (example words use `<itemNumber>-ex`). A word recorded once also plays anywhere else it appears.
2. **A computer voice** reading the transliteration (shown as 🔊🤖). It's only approximate, because no computer voice speaks Syriac.

**To record real pronunciation:** on the home page, tick **🎙️ Teacher mode**. Then open any level's **Learn** cards and press **🎙️ Record**. Say the word, then press **⏹ Stop**. The recording is saved to the server right away, so every child hears it. Press 🗑️ to delete a recording and record it again.
Who can record:
- **On VJ Labs:** a signed-in **superadmin**, or anyone who enters the **teacher PIN** when the site asks. Set the PIN with the `TEACHER_PIN` environment variable in cPanel. Recordings are saved in `data/syriac-audio/`, so redeploys keep them.
- **Standalone (`node apps/syriac/server.js`):** the computer running it, or the PIN. Recordings are saved in `public/audio/`.

You can also drop ready-made `.mp3`, `.wav`, `.ogg`, `.m4a` or `.webm` files into the recordings folder using the same names.

## Adding or fixing content

All lessons are in [`data/curriculum.js`](data/curriculum.js). Each item needs `syr` (Syriac text), `answer` (what kids pick in the quiz; it has to be unique within its level) and `translit`. You can also add `emoji`, `note`, `example` and `value`. Add a new level by appending to `levels`. No other code changes are needed.

> ⚠️ Have a priest, malphono or Syriac teacher check the vowel marks and transliterations before kids use it.

## Project layout

```
app.js               Mountable Express app + JSON API (used by VJ Labs at /church/learn-syriac/)
server.js            Runs app.js on its own for development (port 3100)
data/shhimo.js       Daily Prayers: the seven hours and the prayer chapters
data/psalms.json     Psalms (built by scripts/build-psalms.js)
data/curriculum.js   All levels and lesson items
public/index.html    Page shell (Noto Sans Syriac Western font for Serto)
public/css/style.css Styling
public/js/app.js     App: learn, flashcards, quiz, tracing, progress
```
