# Adding a paper to Emman's Prep

1. **Make the paper file.** Copy `english/t1-paper1.js` to a new name in the subject's folder, for example
   `science/t1-paper1.js` or `english/t1-paper2.js`, and change its contents:

   ```js
   window.PAPER = {
     id: "t1-paper2",              // must match the id in emman.js
     subject: "english",
     title: "Paper 2 · Grammar Focus",
     passage: "<h3>Title</h3><p>…</p>",   // optional; shown by the 📖 button
     questions: [
       {
         sec: "Grammar – Word Class",       // section name (used for the scoreboard)
         q: "What word class is <b>quickly</b>?",
         o: ["Adverb", "Verb", "Noun", "Adjective"],   // options (shuffled on screen)
         a: 0,                              // index of the correct option in o
         e: "Quickly describes how something is done, so it's an adverb.",  // explanation
         // optional:
         // passage: true,                  // show the 📖 passage button
         // audio: { lang: "en-GB", text: "Words to read aloud" },   // 🔊 listening question
       },
     ],
   };
   ```

2. **List it in `emman.js`.** Add one line to that subject's `papers` list:

   ```js
   { id: "t1-paper2", title: "Paper 2 · Grammar Focus", desc: "Word class, clauses and sentence types", count: 40, file: "papers/english/t1-paper2.js" },
   ```

3. Upload the changed files to `vjlabs_app/public/emman/` on the server. No restart is needed.

Scores are saved on each device (iPad) in the browser, so nothing needs a database.
