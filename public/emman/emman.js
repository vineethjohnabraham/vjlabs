/* Shared code for Emman's Term 1 prep.
   - SUBJECTS: the list of subjects and their papers. To add a paper, put its file in papers/<subject>/
     and add one line to that subject's `papers` list below.
   - Attempts are saved on this device (iPad) in localStorage, so no sign-in is needed. */
(function () {
  const SUBJECTS = {
    english: {
      name: "English", icon: "📘", color: "#6c5ce7",
      blurb: "Reading, writing, grammar, punctuation, listening and the novel.",
      papers: [
        {"id":"t1-paper1","title":"Paper 1 · Term 1 Mixed Review","desc":"Listening, Speaking, Reading, Novel, Writing, Punctuation, Grammar","count":50,"file":"papers/english/t1-paper1.js"},
        {"id":"t1-paper2","title":"Paper 2 · Jungle Journey","desc":"Listening, Speaking, Reading, Novel, Writing, Punctuation, Grammar","count":30,"file":"papers/english/t1-paper2.js"},
        {"id":"t1-paper3","title":"Paper 3 · Space Explorers","desc":"Listening, Speaking, Reading, Novel, Writing, Punctuation, Grammar","count":30,"file":"papers/english/t1-paper3.js"},
        {"id":"t1-paper4","title":"Paper 4 · Mountain Storm","desc":"Listening, Speaking, Reading, Novel, Writing, Punctuation, Grammar","count":30,"file":"papers/english/t1-paper4.js"},
        {"id":"t1-paper5","title":"Paper 5 · Ocean Depths","desc":"Listening, Speaking, Reading, Novel, Writing, Punctuation, Grammar","count":30,"file":"papers/english/t1-paper5.js"},
      ],
    },
    maths: {
      name: "Maths", icon: "➗", color: "#ff7f50",
      blurb: "Number, data handling, angles, shapes and transformations.",
      papers: [
        {"id":"t1-paper1","title":"Paper 1 · Market Day","desc":"Number, Data, Geometry","count":30,"file":"papers/maths/t1-paper1.js"},
        {"id":"t1-paper2","title":"Paper 2 · Sports Festival","desc":"Number, Data, Geometry","count":30,"file":"papers/maths/t1-paper2.js"},
        {"id":"t1-paper3","title":"Paper 3 · Space Mission","desc":"Number, Data, Geometry","count":30,"file":"papers/maths/t1-paper3.js"},
        {"id":"t1-paper4","title":"Paper 4 · Ocean Explorers","desc":"Number, Data, Geometry","count":30,"file":"papers/maths/t1-paper4.js"},
        {"id":"t1-paper5","title":"Paper 5 · Theme Park Challenge","desc":"Number, Data, Geometry","count":30,"file":"papers/maths/t1-paper5.js"},
      ],
    },
    science: {
      name: "Science", icon: "🔬", color: "#00b894",
      blurb: "Enquiry, materials, ecosystems, electricity and forces.",
      papers: [
        {"id":"t1-paper1","title":"Paper 1 · Kitchen Science","desc":"Scientific Enquiry, Materials, Ecosystems, Electricity, Forces","count":30,"file":"papers/science/t1-paper1.js"},
        {"id":"t1-paper2","title":"Paper 2 · Life in a Pond","desc":"Scientific Enquiry, Materials, Ecosystems, Electricity, Forces","count":30,"file":"papers/science/t1-paper2.js"},
        {"id":"t1-paper3","title":"Paper 3 · Garden Explorers","desc":"Scientific Enquiry, Materials, Ecosystems, Electricity, Forces","count":30,"file":"papers/science/t1-paper3.js"},
        {"id":"t1-paper4","title":"Paper 4 · Rainforest & River","desc":"Scientific Enquiry, Materials, Ecosystems, Electricity, Forces","count":30,"file":"papers/science/t1-paper4.js"},
        {"id":"t1-paper5","title":"Paper 5 · Ocean & Space Challenge","desc":"Scientific Enquiry, Materials, Ecosystems, Electricity, Forces","count":30,"file":"papers/science/t1-paper5.js"},
      ],
    },
    french: {
      name: "French", icon: "🇫🇷", color: "#0984e3",
      blurb: "Unité 1 & 2: dialogues, time, weather, shopping, directions and transport.",
      papers: [
        {"id":"t1-paper1","title":"Paper 1 · Au marché","desc":"Unité 1, Unité 2","count":30,"file":"papers/french/t1-paper1.js"},
        {"id":"t1-paper2","title":"Paper 2 · En ville","desc":"Unité 1, Unité 2","count":30,"file":"papers/french/t1-paper2.js"},
        {"id":"t1-paper3","title":"Paper 3 · Les magasins","desc":"Unité 1, Unité 2","count":30,"file":"papers/french/t1-paper3.js"},
        {"id":"t1-paper4","title":"Paper 4 · Une journée à Paris","desc":"Unité 1, Unité 2","count":30,"file":"papers/french/t1-paper4.js"},
        {"id":"t1-paper5","title":"Paper 5 · Vacances à la mer","desc":"Unité 1, Unité 2","count":30,"file":"papers/french/t1-paper5.js"},
      ],
    },
  };

  const KEY = "emman.attempts.v1";
  const PROGRESS = "emman.progress.v1.";   // + subject/paper: an unfinished paper

  const attempts = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const saveAttempt = (a) => { const all = attempts(); all.push(a); localStorage.setItem(KEY, JSON.stringify(all)); };
  const clearAttempts = () => {
    localStorage.removeItem(KEY);
    Object.keys(localStorage).filter((k) => k.startsWith(PROGRESS)).forEach((k) => localStorage.removeItem(k));
  };
  // unfinished papers are kept per student, so two children can share an iPad
  const pkey = (s, p) => PROGRESS + (localStorage.getItem("emman.current.v1") || "") + "|" + s + "/" + p;
  const getProgress = (s, p) => { try { return JSON.parse(localStorage.getItem(pkey(s, p)) || "null"); } catch { return null; } };
  const setProgress = (s, p, v) => v ? localStorage.setItem(pkey(s, p), JSON.stringify(v)) : localStorage.removeItem(pkey(s, p));

  // this student's attempts (older attempts saved before names existed count for everyone)
  const mine = () => { const n = localStorage.getItem("emman.current.v1") || ""; return attempts().filter((a) => !a.name || a.name === n); };
  const paperAttempts = (s, p) => mine().filter((a) => a.subject === s && a.paperId === p);
  const best = (list) => list.reduce((m, a) => Math.max(m, a.pct), -1);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const strip = (html) => String(html || "").replace(/<[^>]+>/g, "");
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const fmtDur = (s) => s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + " s" : ""}`.trim() : `${s} s`;
  const level = (pct) => pct >= 80 ? "high" : pct >= 50 ? "mid" : "low";
  const grade = (pct) => pct >= 90 ? ["Outstanding!", "🌟"] : pct >= 75 ? ["Very good!", "👏"] : pct >= 50 ? ["Good effort, keep practising!", "💪"] : ["Keep going! Review your mistakes.", "📚"];

  // Load a paper file (it sets window.PAPER)
  const paperCache = {};
  function loadPaper(subject, paperId) {
    const meta = (SUBJECTS[subject] && SUBJECTS[subject].papers.find((p) => p.id === paperId)) || null;
    if (!meta) return Promise.reject(new Error("Paper not found"));
    const key = subject + "/" + paperId;
    if (paperCache[key]) return paperCache[key];
    return (paperCache[key] = new Promise((resolve, reject) => {
      window.PAPER = null;
      const s = document.createElement("script");
      s.src = meta.file + "?v=1";
      s.onload = () => (window.PAPER ? resolve({ meta, paper: window.PAPER }) : reject(new Error("Paper file is empty")));
      s.onerror = () => { delete paperCache[key]; reject(new Error("Couldn't load the paper")); };
      document.head.appendChild(s);
    }));
  }

  // Text to speech for listening questions (works in Safari on iPad)
  let voices = [];
  const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  // Audio player for listening questions: play / pause / resume / stop.
  // onState(state) is called with "playing", "paused" or "stopped".
  const audio = { state: "stopped", onState: null, text: "", lang: "", sentences: [], i: 0 };
  const setState = (s) => { audio.state = s; if (audio.onState) audio.onState(s); };
  function sayFrom(i) {
    speechSynthesis.cancel();
    audio.i = i;
    if (i >= audio.sentences.length) { setState("stopped"); return; }
    const u = new SpeechSynthesisUtterance(audio.sentences[i]);
    u.lang = audio.lang; u.rate = 0.9;
    const exact = voices.find((v) => v.lang.replace("_", "-") === audio.lang);
    const close = voices.find((v) => v.lang.slice(0, 2) === audio.lang.slice(0, 2));
    if (exact) u.voice = exact; else if (close) u.voice = close;
    u.onend = () => { if (audio.state === "playing" && audio.i === i) sayFrom(i + 1); };
    speechSynthesis.speak(u);
    setState("playing");
  }
  function play(text, lang, onState) {
    if (!window.speechSynthesis) { alert("This browser can't play the audio. Try Safari or Chrome."); return; }
    audio.onState = onState || null;
    audio.text = text; audio.lang = lang;
    // Speak sentence by sentence, so Resume can carry on from the right place
    audio.sentences = String(text).match(/[^.!?]+[.!?]*\s*/g) || [text];
    sayFrom(0);
  }
  function pause() {
    if (audio.state !== "playing") return;
    speechSynthesis.pause();
    setState("paused");
  }
  function resume() {
    if (audio.state !== "paused") return;
    speechSynthesis.resume();
    setState("playing");
    // Some browsers can't resume a paused voice: restart the current sentence instead
    setTimeout(() => { if (audio.state === "playing" && !speechSynthesis.speaking) sayFrom(audio.i); }, 400);
    setTimeout(() => { if (audio.state === "playing" && speechSynthesis.paused) sayFrom(audio.i); }, 400);
  }
  function stop() { audio.state = "stopped"; if (window.speechSynthesis) speechSynthesis.cancel(); setState("stopped"); }
  const speak = (text, lang) => play(text, lang);

  // Who is answering (remembered on this device)
  const NAMES = "emman.names.v1";
  const names = () => { try { return JSON.parse(localStorage.getItem(NAMES) || "[]"); } catch { return []; } };
  const rememberName = (n) => localStorage.setItem(NAMES, JSON.stringify([n, ...names().filter((x) => x.toLowerCase() !== n.toLowerCase())].slice(0, 8)));

  // The student using the iPad right now (asked on the /emman home page)
  const CURRENT = "emman.current.v1";
  const currentName = () => localStorage.getItem(CURRENT) || "";
  const setCurrentName = (n) => { n = String(n || "").trim().replace(/\s+/g, " ").slice(0, 40); if (!n) return; localStorage.setItem(CURRENT, n); rememberName(n); };
  const signOutName = () => localStorage.removeItem(CURRENT);
  // Every page except home and admin needs a name first
  const page = location.pathname.split("/").pop();
  if (!currentName() && !["", "index.html", "admin.html"].includes(page)) {
    location.replace("./?next=" + encodeURIComponent(page + location.search + location.hash));
  }

  // Send an attempt to the server so it shows on /emman/admin. Offline? It waits in a queue.
  const QUEUE = "emman.queue.v1";
  const queue = () => { try { return JSON.parse(localStorage.getItem(QUEUE) || "[]"); } catch { return []; } };
  function summary(a) {
    return { name: a.name, subject: a.subject, paperId: a.paperId, paperTitle: a.paperTitle, mode: a.mode, score: a.score, total: a.total,
      durationSec: a.durationSec, startedAt: a.startedAt, sections: a.sections, wrong: a.answers.filter((r) => !r.ok).map((r) => ({ qid: r.qid, sec: r.sec, time: r.time || 0 })) };
  }
  async function post(body) {
    const r = await fetch("/api/emman/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok && r.status >= 500) throw new Error("server");
    return r.ok;
  }
  async function sendAttempt(a) {
    try { return await post(summary(a)); }
    catch { localStorage.setItem(QUEUE, JSON.stringify([...queue(), summary(a)].slice(-50))); return false; }
  }
  async function flushQueue() {
    const q = queue(); if (!q.length) return;
    const left = [];
    for (const item of q) { try { await post(item); } catch { left.push(item); } }
    localStorage.setItem(QUEUE, JSON.stringify(left));
  }
  if (navigator.onLine !== false) setTimeout(flushQueue, 1500);
  window.addEventListener("online", flushQueue);

  window.EM = { mine, currentName, setCurrentName, signOutName, names, rememberName, sendAttempt, SUBJECTS, attempts, saveAttempt, clearAttempts, getProgress, setProgress, paperAttempts, best, esc, strip, fmtDate, fmtTime, fmtDur, level, grade, loadPaper, speak, play, pause, resume, stop, audio };
})();
