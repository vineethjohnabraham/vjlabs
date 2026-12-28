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
        { id: "t1-paper1", title: "Paper 1 · Term 1 Mixed Review", desc: "Listening, speaking, reading, City of Ember, writing, punctuation and grammar", count: 50, file: "papers/english/t1-paper1.js" },
      ],
    },
    science: {
      name: "Science", icon: "🔬", color: "#00b894",
      blurb: "Living things, materials, forces and more.",
      papers: [],
    },
    maths: {
      name: "Maths", icon: "➗", color: "#ff7f50",
      blurb: "Number, calculation, shapes, measures and data.",
      papers: [],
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
  const getProgress = (s, p) => { try { return JSON.parse(localStorage.getItem(PROGRESS + s + "/" + p) || "null"); } catch { return null; } };
  const setProgress = (s, p, v) => v ? localStorage.setItem(PROGRESS + s + "/" + p, JSON.stringify(v)) : localStorage.removeItem(PROGRESS + s + "/" + p);

  const paperAttempts = (s, p) => attempts().filter((a) => a.subject === s && a.paperId === p);
  const best = (list) => list.reduce((m, a) => Math.max(m, a.pct), -1);

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const strip = (html) => String(html || "").replace(/<[^>]+>/g, "");
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const fmtDur = (s) => s >= 60 ? `${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + " s" : ""}`.trim() : `${s} s`;
  const level = (pct) => pct >= 80 ? "high" : pct >= 50 ? "mid" : "low";
  const grade = (pct) => pct >= 90 ? ["Outstanding!", "🌟"] : pct >= 75 ? ["Very good!", "👏"] : pct >= 50 ? ["Good effort, keep practising!", "💪"] : ["Keep going! Review your mistakes.", "📚"];

  // Load a paper file (it sets window.PAPER)
  function loadPaper(subject, paperId) {
    const meta = (SUBJECTS[subject] && SUBJECTS[subject].papers.find((p) => p.id === paperId)) || null;
    if (!meta) return Promise.reject(new Error("Paper not found"));
    return new Promise((resolve, reject) => {
      window.PAPER = null;
      const s = document.createElement("script");
      s.src = meta.file + "?v=1";
      s.onload = () => (window.PAPER ? resolve({ meta, paper: window.PAPER }) : reject(new Error("Paper file is empty")));
      s.onerror = () => reject(new Error("Couldn't load the paper"));
      document.head.appendChild(s);
    });
  }

  // Text to speech for listening questions (works in Safari on iPad)
  let voices = [];
  const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, lang) {
    if (!window.speechSynthesis) { alert("This browser can't play the audio. Try Safari or Chrome."); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.9;
    const exact = voices.find((v) => v.lang.replace("_", "-") === lang);
    const close = voices.find((v) => v.lang.startsWith("en"));
    if (exact) u.voice = exact; else if (close) u.voice = close;
    speechSynthesis.speak(u);
  }

  window.EM = { SUBJECTS, attempts, saveAttempt, clearAttempts, getProgress, setProgress, paperAttempts, best, esc, strip, fmtDate, fmtTime, fmtDur, level, grade, loadPaper, speak };
})();
