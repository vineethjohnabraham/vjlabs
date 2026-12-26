(() => {
  'use strict';

  const app = document.getElementById('app');
  const SYR_FONT = getComputedStyle(document.documentElement).getPropertyValue('--syr-font').trim();
  const ZWJ = '\u200D';
  let DATA = null;

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const syrSize = s => (s.length > 14 ? 'long' : s.length > 6 ? 'mid' : '');
  const go = hash => { location.hash = hash; };

  // ---------- progress (saved in the browser) ----------
  const KEY = 'syriac-kids-progress-v1';
  const loadProgress = () => { try { return Object.assign({ stars: {}, unlockAll: false }, JSON.parse(localStorage.getItem(KEY))); } catch { return { stars: {}, unlockAll: false }; } };
  let P = loadProgress();
  const save = () => { localStorage.setItem(KEY, JSON.stringify(P)); updateStarCount(); pushStars(); };

  // ---------- account (VJ Labs sign-in) ----------
  // On VJ Labs, lessons are open to everyone but practising (Flashcards, Quiz, Trace) needs a signed-in
  // account with Syriac for Kids access, and stars are saved to that account. Standalone: no gate.
  let ACCOUNT = { gate: false };
  const PRACTICE = { cards: 'Flashcards', quiz: 'Quiz', trace: 'Trace' };
  const canPractice = () => !ACCOUNT.gate || !!(ACCOUNT.user && ACCOUNT.user.canPractice);
  const syncsStars = () => ACCOUNT.gate && ACCOUNT.user && ACCOUNT.user.canPractice;
  async function loadAccount() {
    try { ACCOUNT = await fetch('api/me').then(r => r.json()); } catch { ACCOUNT = { gate: false }; }
    if (syncsStars()) {
      try {
        const remote = await fetch('api/progress').then(r => r.json());
        for (const [id, n] of Object.entries(remote.stars || {})) P.stars[id] = Math.max(P.stars[id] || 0, n);
        localStorage.setItem(KEY, JSON.stringify(P));
        pushStars();     // send stars earned in this browser before signing in
      } catch {}
    }
    renderAccount();
  }
  let pushTimer = null;
  function pushStars() {
    if (!syncsStars()) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => fetch('api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stars: P.stars }) }).catch(() => {}), 400);
  }
  const loginHref = (signup) => `${ACCOUNT.loginUrl}?next=${encodeURIComponent(location.pathname + location.hash)}${signup ? '#signup' : ''}`;
  function renderAccount() {
    const el = document.getElementById('acct');
    if (!el || !ACCOUNT.gate) return;
    if (!ACCOUNT.user) {
      el.innerHTML = `<a class="acct-btn ghost" href="${loginHref(false)}">Sign in</a><a class="acct-btn" href="${loginHref(true)}">Join free</a>`;
    } else {
      el.innerHTML = `<span class="acct-name" title="Signed in">👤 ${esc(ACCOUNT.user.name.split(' ')[0])}</span><button class="acct-btn ghost" id="signOut">Sign out</button>`;
      $('#signOut').onclick = async () => {
        await fetch(ACCOUNT.logoutUrl, { method: 'POST' }).catch(() => {});
        localStorage.removeItem(KEY);   // stars belong to the account, not this computer
        location.reload();
      };
    }
  }

  function viewLocked(lvl, mode) {
    const u = ACCOUNT.user;
    const what = PRACTICE[mode];
    app.innerHTML = `
      <div class="backbar"><a class="back" href="#/level/${lvl.id}">← Back</a></div>
      <div class="big-card lock-card">
        <div class="lock-icon">🔒</div>
        <h1>${esc(what)} is for members</h1>
        ${!u ? `
          <p>Anyone can read the lessons and listen. To <b>practise</b> — flashcards, quizzes and tracing — and keep your ⭐ stars, join for free.</p>
          <ol class="lock-steps"><li>Create your account (tick <b>Syriac for Kids</b>)</li><li>Open the link we email you</li><li>VJ approves you — then sign in and practise!</li></ol>
          <div class="nav-row"><a class="btn" href="${loginHref(true)}">Join free</a><a class="btn secondary" href="${loginHref(false)}">I have an account — sign in</a></div>`
        : u.requested ? `
          <p>Thanks, ${esc(u.name.split(' ')[0])}! You've asked for Syriac for Kids. You'll be able to practise as soon as VJ grants access — you'll get an email.</p>`
        : `
          <p>Hi ${esc(u.name.split(' ')[0])}! Your account doesn't include Syriac for Kids yet. Ask for it and VJ will add it.</p>
          <div class="nav-row"><button class="btn" id="askAccess">Ask for access</button></div>
          <p class="tap-hint" id="askMsg"></p>`}
        <div class="nav-row"><a class="btn secondary" href="#/level/${lvl.id}/learn">📖 Keep learning: ${esc(lvl.title)}</a></div>
      </div>`;
    const ask = $('#askAccess');
    if (ask) ask.onclick = async () => {
      ask.disabled = true;
      const r = await fetch(ACCOUNT.accessUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: ACCOUNT.toolId }) });
      const d = await r.json().catch(() => ({}));
      $('#askMsg').textContent = d.message || d.error || (r.ok ? 'Request sent.' : 'Something went wrong — please try again.');
      if (r.ok) ACCOUNT.user.requested = true; else ask.disabled = false;
    };
  }
  const totalStars = () => Object.values(P.stars).reduce((a, b) => a + b, 0);
  const updateStarCount = () => { $('#starCount').textContent = `⭐ ${totalStars()}`; };
  const isUnlocked = lvl => {
    if (P.unlockAll || lvl.open) return true;
    if (!canPractice()) return true;            // visitors can browse every lesson; practice is what's gated
    const i = DATA.levels.indexOf(lvl);
    return i === 0 || (P.stars[DATA.levels[i - 1].id] || 0) >= 1;
  };

  // ---------- sound & celebration ----------
  let actx;
  function chime(ok) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = ok ? [523, 659, 784] : [233, 196];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.11;
        o.type = ok ? 'triangle' : 'square';
        o.frequency.value = f;
        g.gain.value = 0;
        g.gain.setValueAtTime(ok ? 0.15 : 0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + 0.3);
      });
    } catch { /* sound is optional */ }
  }
  function confetti(n = 24) {
    const bits = ['⭐', '✨', '🎉', '✝️', '🕊️', '🌟'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = bits[i % bits.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 4000);
    }
  }

  // ---------- audio ----------
  // 1) real recordings on the server (public/audio)  2) same word recorded elsewhere  3) computer voice reading the transliteration
  let AUDIO = {};
  const SYR_KEY = {};          // Syriac text -> first item key, so a word recorded once plays everywhere
  const REG = {};              // audio key -> item (lesson items and psalm lines)
  let player = null;
  let refresh = null;          // views set this so a new recording shows up right away
  const loadAudio = async () => { try { AUDIO = await fetch('api/audio').then(r => r.json()); } catch { AUDIO = {}; } };

  function indexItems() {
    DATA.levels.forEach(lvl => lvl.items.forEach((it, i) => {
      it._key = `${lvl.id}/${i}`;
      it._lvl = lvl;
      REG[it._key] = it;
      if (!SYR_KEY[it.syr]) SYR_KEY[it.syr] = it._key;
      if (it.example && !SYR_KEY[it.example.syr]) SYR_KEY[it.example.syr] = it._key + '-ex';
    }));
  }
  const audioKeys = (it, ex) => ex ? [it._key + '-ex', SYR_KEY[it.example.syr]] : [it._key, SYR_KEY[it.syr]];
  const ttsText = (it, ex) => ex ? it.example.translit : (it._lvl && it._lvl.letterLevel) ? it.answer : (it.translit || it.answer);

  // English voices read "aloho" badly, so for them we respell West Syriac sounds: ah-loh-hoh, shloh-moh, kah-dee-shaht
  function respellForEnglish(text) {
    const V = { a: 'ah', o: 'oh', e: 'eh', i: 'ee', u: 'oo' };
    return text.toLowerCase().split(/\s+/).map(w => {
      w = w.replace(/ʿ/g, '').replace(/ḥ/g, 'h').replace(/ṭ/g, 't').replace(/ṣ/g, 's').replace(/q/g, 'k').replace(/gh/g, 'g').replace(/dh/g, 'th')
           .replace(/ay(?![aeiou])/g, 'Y').replace(/aw(?![aeiou])/g, 'W');
      const syl = []; let cur = '';
      for (const ch of w) {
        if (V[ch]) { syl.push(cur + V[ch]); cur = ''; }
        else if (ch === 'Y') { syl.push(cur + 'eye'); cur = ''; }
        else if (ch === 'W') { syl.push(cur + 'ow'); cur = ''; }
        else cur += ch;
      }
      if (cur) { if (syl.length) syl[syl.length - 1] += cur; else syl.push(cur); }
      return syl.join('-');
    }).join(' ');
  }
  const hasRecording = (it, ex) => audioKeys(it, ex).some(k => AUDIO[k]);

  let voice = null;
  function pickVoice() {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    // Italian/Spanish voices pronounce the pure vowels (a, o, e, i, u) of Syriac much better than English ones
    voice = vs.find(v => /^it/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  let playSeq = 0;            // only the most recent sound may trigger its "finished" callback
  function stopAudio() {
    playSeq++;
    if (player) { player.pause(); player = null; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.querySelectorAll('.speak.playing').forEach(b => b.classList.remove('playing'));
  }

  function playItem(it, ex = false, btn = null, onDone = null) {
    stopAudio();
    const my = playSeq;
    let finished = false;
    const done = () => { if (finished) return; finished = true; btn && btn.classList.remove('playing'); if (onDone && my === playSeq) onDone(); };
    if (btn) btn.classList.add('playing');
    const url = audioKeys(it, ex).map(k => AUDIO[k]).find(Boolean);
    if (url) {
      player = new Audio(url);
      player.onended = player.onerror = done;
      player.play().catch(done);
      return;
    }
    if (!window.speechSynthesis) return done();
    let text = ttsText(it, ex).replace(/\(.*?\)/g, '').replace(/-/g, '');
    text = voice && /^en/i.test(voice.lang) ? respellForEnglish(text)
      : text.replace(/ʿ/g, '').replace(/ḥ/g, 'h').replace(/ṭ/g, 't').replace(/ṣ/g, 's');
    const u = new SpeechSynthesisUtterance(text);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.rate = 0.75;
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  }

  const findItem = key => REG[key];

  function speakBtn(it, ex = false, big = false) {
    const real = hasRecording(it, ex);
    return `<button class="speak ${big ? 'big' : ''}" data-key="${it._key}" data-ex="${ex ? 1 : ''}"
      title="${real ? 'Listen' : 'Listen (computer voice, approximate)'}">🔊${real ? '' : '<sup>🤖</sup>'}</button>`;
  }

  function recordBtns(it, ex = false) {
    if (!P.teacher || (ACCOUNT.gate && !(ACCOUNT.user && ACCOUNT.user.isTeacher))) return '';
    const key = it._key + (ex ? '-ex' : '');
    return `<span class="rec-tools">
      <button class="rec" data-rec="${key}">🎙️ Record${ex ? ' example' : ''}</button>
      ${AUDIO[key] ? `<button class="rec del" data-del="${key}" title="Delete recording">🗑️</button>` : ''}
    </span>`;
  }

  // Saving/deleting recordings needs a teacher: signed-in site admin, or the teacher PIN (asked once per visit)
  async function teacherFetch(url, opts = {}) {
    const send = () => fetch(url, { ...opts, headers: { ...(opts.headers || {}), 'x-teacher-pin': sessionStorage.getItem('teacherPin') || '' } });
    let r = await send();
    if (r.status === 403) {
      const pin = prompt('Teacher PIN (ask the site admin):');
      if (!pin) return r;
      sessionStorage.setItem('teacherPin', pin);
      r = await send();
      if (r.status === 403) sessionStorage.removeItem('teacherPin');
    }
    return r;
  }

  let recorder = null;
  async function toggleRecord(btn) {
    if (recorder) { recorder.stop(); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { alert('Please allow the microphone to record.'); return; }
    const chunks = [];
    const key = btn.dataset.rec;
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const type = (recorder.mimeType || 'audio/webm').split(';')[0];
      recorder = null;
      btn.textContent = '⏳ Saving…';
      const [lvlId, k] = key.split('/');
      const r = await teacherFetch(`api/audio/${lvlId}/${k}`, { method: 'POST', headers: { 'Content-Type': type }, body: new Blob(chunks, { type }) });
      if (!r.ok) { alert((await r.json().catch(() => ({}))).error || 'Could not save the recording.'); }
      await loadAudio();
      refresh && refresh();
      const it = findItem(key);
      if (r.ok && it) playItem(it, key.endsWith('-ex'));
    };
    recorder.start();
    btn.textContent = '⏹ Stop';
    btn.classList.add('recording');
  }

  document.addEventListener('click', async e => {
    const sp = e.target.closest('.speak');
    if (sp) { e.stopPropagation(); const it = findItem(sp.dataset.key); if (it) playItem(it, !!sp.dataset.ex, sp); return; }
    const rec = e.target.closest('[data-rec]');
    if (rec) { e.stopPropagation(); toggleRecord(rec); return; }
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      if (!confirm('Delete this recording?')) return;
      const [lvlId, k] = del.dataset.del.split('/');
      const r = await teacherFetch(`api/audio/${lvlId}/${k}`, { method: 'DELETE' });
      if (!r.ok) alert((await r.json().catch(() => ({}))).error || 'Could not delete the recording.');
      await loadAudio();
      refresh && refresh();
    }
  }, true);

  // ---------- shared pieces ----------
  const backBar = (lvl, label) => `
    <div class="backbar">
      <a class="back" href="#/level/${lvl.id}">← Back</a>
      <h2>${esc(lvl.emoji)} ${esc(lvl.title)} · ${esc(label)}</h2>
    </div>`;

  function formsHtml(letter) {
    const forms = [['alone', letter], ['start', letter + ZWJ], ['middle', ZWJ + letter + ZWJ], ['end', ZWJ + letter]];
    return `<div class="forms">${forms.map(([n, f]) => `<div class="form"><span class="syr">${f}</span><small>${n}</small></div>`).join('')}</div>`;
  }

  function itemDetail(item, lvl) {
    return `
      ${item.emoji ? `<div class="item-emoji">${item.emoji}</div>` : ''}
      <div class="glyph syr ${syrSize(item.syr)}">${esc(item.syr)}</div>
      <div class="listen-row">${speakBtn(item, false, true)}${recordBtns(item)}</div>
      <div class="answer">${esc(item.answer)}</div>
      ${item.translit ? `<div class="translit">say: “${esc(item.translit)}”</div>` : ''}
      ${item.value ? `<div><span class="value-badge">number value: ${item.value}</span></div>` : ''}
      ${lvl.showForms ? formsHtml(item.syr) : ''}
      ${item.example ? `
        <div class="example">
          <span class="ex-emoji">${item.example.emoji || ''}</span>
          <span class="syr">${esc(item.example.syr)}</span>
          <span class="ex-text"><b>${esc(item.example.translit)}</b><br>${esc(item.example.meaning)}</span>
          ${speakBtn(item, true)}
        </div>${recordBtns(item, true)}` : ''}
      ${item.note ? `<div class="note">💡 ${esc(item.note)}</div>` : ''}
    `;
  }

  // ---------- views ----------
  function viewHome() {
    const stages = [...new Set(DATA.levels.map(l => l.stage))];
    const max = DATA.levels.length * 3;
    app.innerHTML = `
      <section class="hero">
        <div class="hero-syr syr">ܫܠܳܡܳܐ</div>
        <h1>Shlomo! Let's learn Syriac</h1>
        <p>The language our Lord Jesus spoke and the holy language of our Syriac Orthodox Church.
           Start with the letters and grow all the way to reading prayers! 🕊️</p>
        <span class="pill">⭐ ${totalStars()} / ${max} stars</span>
      </section>
      ${stages.map(stage => `
        <h2 class="stage">${esc(stage)}</h2>
        <div class="levels">
          ${DATA.levels.filter(l => l.stage === stage).map(lvl => {
            const n = DATA.levels.indexOf(lvl) + 1;
            const open = isUnlocked(lvl);
            const inner = `
              <span class="num">${n}</span>
              <span class="emoji">${lvl.emoji}</span>
              <h3>${esc(lvl.title)}</h3>
              <span class="syr">${esc(lvl.syrTitle)}</span>
              <span class="stars">${starStr(P.stars[lvl.id] || 0)}</span>`;
            return open
              ? `<a class="level-card" href="#/level/${lvl.id}">${inner}</a>`
              : `<div class="level-card locked" title="Earn a star in the level before to unlock">${inner}</div>`;
          }).join('')}
        </div>`).join('')}
      <a class="psalms-banner" href="#/psalms">
        <span class="syr">${PSALTER_TITLE}</span>
        <span><b>Ready for more? Read the Psalms of David</b><br>Syriac on one side, how to say it on the other, with audio for every line.</span>
        <span class="btn">Open ▶</span>
      </a>
      <footer class="parents">
        <label><input type="checkbox" id="unlockAll" ${P.unlockAll ? 'checked' : ''}> Parents &amp; teachers: unlock all levels</label>
        ${!ACCOUNT.gate || (ACCOUNT.user && ACCOUNT.user.isTeacher) ? `<label title="Shows a 🎙️ Record button on every card in Learn and Flashcards"><input type="checkbox" id="teacher" ${P.teacher ? 'checked' : ''}> 🎙️ Teacher mode: record voices</label>` : ''}
        <button class="link" id="reset">Reset progress</button>
      </footer>
      <p class="audio-note">🔊 = recorded voice · 🔊<sup>🤖</sup> = computer voice (approximate). Turn on Teacher mode to record the real pronunciation.
        Recorded so far: <b>${Object.keys(AUDIO).length}</b> / ${DATA.levels.reduce((n, l) => n + l.items.length + l.items.filter(x => x.example).length, 0)}</p>`;
    if ($('#teacher')) $('#teacher').onchange = e => { P.teacher = e.target.checked; save(); };
    $('#unlockAll').onchange = e => { P.unlockAll = e.target.checked; save(); viewHome(); };
    $('#reset').onclick = () => { if (confirm('Erase all stars and start again?')) { P = { stars: {}, unlockAll: false, teacher: P.teacher }; save(); viewHome(); } };
  }

  // Photos are freely licensed images from Wikimedia Commons, loaded directly from Wikimedia (credits shown in the footer).
  const WM = 'https://upload.wikimedia.org/wikipedia/commons/';
  const PHOTOS = {
    simeon: { src: WM + 'thumb/4/42/Church_of_Saint_Simeon_Stylites_01.jpg/960px-Church_of_Saint_Simeon_Stylites_01.jpg',
      alt: 'The 5th-century Church of Saint Simeon Stylites (Mor Shemʿun d-ʿAmudo) in northern Syria', file: 'Church_of_Saint_Simeon_Stylites_01.jpg', credit: 'Bernard Gagnon, CC BY-SA 3.0' },
    communion: { src: WM + 'thumb/f/f0/Ceremonial_communion_at_St._George%27s_Church_in_Aleppo%2C_1964.png/960px-Ceremonial_communion_at_St._George%27s_Church_in_Aleppo%2C_1964.png',
      alt: "Children at a first communion at St. George's Church, Aleppo, 1964", file: "Ceremonial_communion_at_St._George's_Church_in_Aleppo,_1964.png", credit: 'Unknown author, public domain' },
    altar: { src: WM + 'thumb/f/f9/Diyarbak%C4%B1r_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_Altar_area_in_2024_0300.jpg/960px-Diyarbak%C4%B1r_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_Altar_area_in_2024_0300.jpg',
      alt: 'Altar of the Syriac Orthodox Church of the Virgin Mary, Diyarbakır', file: 'Diyarbakır_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_Altar_area_in_2024_0300.jpg', credit: 'Dosseman, CC BY-SA 4.0' },
    dome: { src: WM + 'thumb/e/ee/Diyarbak%C4%B1r_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_General_view_in_2024_0292.jpg/960px-Diyarbak%C4%B1r_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_General_view_in_2024_0292.jpg',
      alt: 'Dome of the Syriac Orthodox Church of the Virgin Mary, Diyarbakır', file: 'Diyarbakır_Syriac_Orthodox_Church_of_Virgin_Mary_Interior_General_view_in_2024_0292.jpg', credit: 'Dosseman, CC BY-SA 4.0' },
    stone: { src: WM + 'thumb/c/c4/Stone_with_a_Syriac_inscription_and_the_number_397%2C_Mor_Gabriel_Monastery%2C_Turkey%2C_2024.jpg/960px-Stone_with_a_Syriac_inscription_and_the_number_397%2C_Mor_Gabriel_Monastery%2C_Turkey%2C_2024.jpg',
      alt: 'Stone with a Syriac inscription at Mor Gabriel Monastery', file: 'Stone_with_a_Syriac_inscription_and_the_number_397,_Mor_Gabriel_Monastery,_Turkey,_2024.jpg', credit: 'Middle East Minorities, CC BY 4.0' },
    papyrus: { src: WM + '8/8d/Syriac_papyri.jpg',
      alt: 'Ancient Syriac handwriting on papyrus', file: 'Syriac_papyri.jpg', credit: 'Unknown author, public domain' },
    portal: { src: WM + 'b/b6/Mor_gabriel_portal_inscriptions.jpg',
      alt: 'Syriac inscriptions above the portal of Mor Gabriel Monastery', file: 'Mor_gabriel_portal_inscriptions.jpg', credit: 'Christian Koehn, CC BY-SA 2.0 DE' },
    monastery: { src: WM + 'thumb/3/39/Syriac_monastery_of_Mor_Gabriel1.jpg/960px-Syriac_monastery_of_Mor_Gabriel1.jpg',
      alt: 'Entrance of the Syriac monastery of Mor Gabriel', file: 'Syriac_monastery_of_Mor_Gabriel1.jpg', credit: 'Mar Sharb, CC BY 2.0' },
    ephrem: { src: WM + 'thumb/d/d4/Fresco_of_St._Ephrem_the_Syrian_%28Mor_Ephrem_Suryoyo_--_Mar_Aprem_Suraya%29_at_St._Ephrem_Syriac_Orthodox_Cathedral.jpg/960px-Fresco_of_St._Ephrem_the_Syrian_%28Mor_Ephrem_Suryoyo_--_Mar_Aprem_Suraya%29_at_St._Ephrem_Syriac_Orthodox_Cathedral.jpg',
      alt: 'Mosaic of Mor Aphrem the Syrian at St. Ephrem Syriac Orthodox Cathedral', file: 'Fresco_of_St._Ephrem_the_Syrian_(Mor_Ephrem_Suryoyo_--_Mar_Aprem_Suraya)_at_St._Ephrem_Syriac_Orthodox_Cathedral.jpg', credit: 'Hogshine, CC0' },
  };
  const img = (key, cls = '') => `<img class="${cls}" src="${PHOTOS[key].src}" alt="${esc(PHOTOS[key].alt)}" loading="lazy">`;

  function viewLanding() {
    const stages = [...new Set(DATA.levels.map(l => l.stage))];
    const wordCount = DATA.levels.reduce((n, l) => n + l.items.length, 0);
    const started = totalStars() > 0;
    const ribbon = [['ܫܠܳܡܳܐ', 'shlomo', 'peace'], ['ܐܰܠܳܗܳܐ', 'aloho', 'God'], ['ܨܠܺܝܒ݂ܳܐ', 'ṣlibo', 'cross'], ['ܥܺܕܬܳܐ', 'ʿito', 'church'],
      ['ܢܽܘܗܪܳܐ', 'nuhro', 'light'], ['ܬܰܘܕܺܝ', 'tawdi', 'thank you'], ['ܩܽܘܪܒܳܢܳܐ', 'qurbono', 'offering'], ['ܐܰܡܺܝܢ', 'amin', 'amen']];
    const features = [
      ['stone', 'Learn by playing', 'Short lessons, flashcards and quizzes. Kids win up to 3 stars per level and unlock the next one — a few minutes a day is enough.'],
      ['communion', 'Hear every word', 'Every letter, word and prayer line can be heard. Your priest or Sunday-school teacher can record the real pronunciation right inside the site.'],
      ['papyrus', 'Write with a finger', 'Trace each of the 22 letters on screen in the beautiful Serto script, right to left, the way our fathers wrote it.'],
      ['altar', 'Grow in faith', 'Learn the words of the Holy Qurbono and pray Qadishat Aloho, the Sign of the Cross and Abun d-bashmayo in Syriac.'],
    ];
    const stagePhotos = ['portal', 'altar', 'dome', 'ephrem'];
    const stageInfo = ['Letters, shapes & vowels', 'Words, numbers & creation', 'Greetings, grammar & prayers', 'The Shhimo: Qawmo, Lord\'s Prayer, Hail Mary, Creed'];
    app.innerHTML = `
      <section class="land-hero">
        <div class="land-hero-inner">
          <div class="hero-photo-wrap">
            ${img('simeon', 'hero-photo')}
            <div class="hero-caption">Church of Mor Shemʿun d-ʿAmudo, Syria · 5th century</div>
            <div class="hero-badge"><span class="syr">ܫܠܳܡܳܐ</span><span><b>shlomo</b><br>peace be with you</span></div>
            ${['ܐ', 'ܒ', 'ܓ'].map((l, i) => `<span class="float-letter syr fl${i}">${l}</span>`).join('')}
          </div>
          <div class="land-copy">
            <h1>The fun, free way to learn <span class="hl">Syriac</span>!</h1>
            <p>Learn the language our Lord Jesus spoke and the holy language of the Syriac Orthodox Church — one letter, one word, one prayer at a time.</p>
            <div class="cta-col">
              <a class="btn big-cta" href="#/learn">${started ? 'Continue learning' : 'Get started'}</a>
              <button class="btn secondary big-cta" id="toParents">I'm a parent or teacher</button>
            </div>
            ${started ? `<p class="hero-progress">You have ${totalStars()} stars — keep going!</p>` : ''}
          </div>
        </div>
      </section>

      <section class="ribbon" aria-label="Sample words">
        <div class="ribbon-track">
          ${[...ribbon, ...ribbon].map(([s, t, m]) => `<span class="ribbon-item"><span class="syr">${s}</span><b>${t}</b><small>${m}</small></span>`).join('')}
        </div>
      </section>

      <section class="land-section">
        <h2 class="section-title">Why kids love it</h2>
        <div class="features">
          ${features.map(([p, t, d], i) => `
            <div class="feature ${i % 2 ? 'rev' : ''}">
              <div class="feature-photo">${img(p)}</div>
              <div class="feature-text"><h3>${t}</h3><p>${d}</p></div>
            </div>`).join('')}
        </div>
      </section>

      <section class="land-section tinted">
        <h2 class="section-title">From Olaph to the Lord's Prayer</h2>
        <p class="section-sub">${DATA.levels.length} levels in ${stages.length} stages. Every child starts at the beginning and climbs at their own pace.</p>
        <div class="journey">
          ${stages.map((st, i) => {
            const lv = DATA.levels.filter(l => l.stage === st);
            return `
              <a class="journey-step" href="#/learn">
                <div class="journey-photo">${img(stagePhotos[i] || 'dome')}<div class="journey-num">${i + 1}</div></div>
                <div class="journey-body">
                  <h3>${esc(st.replace(/^\S+\s/, ''))}</h3>
                  <p>${stageInfo[i] || ''}</p>
                  <ul>${lv.map(l => `<li>${esc(l.title)}</li>`).join('')}</ul>
                </div>
              </a>`;
          }).join('')}
        </div>
      </section>

      <section class="land-section">
        <div class="psalms-promo">
          <div class="feature-photo">${img('papyrus')}</div>
          <div>
            <h2 class="section-title left">Read the Psalms of David</h2>
            <p class="promo-syr syr">${PSALTER_TITLE}</p>
            <p>When the letters feel easy, older children can read the Psalms prayed in our Church: <i>Have mercy on me, O God</i> (51),
               <i>The Lord is my shepherd</i> (23) and <i>Moryo qrithokh</i> (141), each line with the Syriac, how to say it, and audio.</p>
            <a class="btn big-cta inline" href="#/psalms">Open the Psalms</a>
          </div>
        </div>
      </section>

      <section class="land-section">
        <div class="heritage">
          <figure class="heritage-photo">${img('ephrem')}<figcaption>Mor Aphrem the Syrian, “Harp of the Spirit”</figcaption></figure>
          <div>
            <h2 class="section-title left">Why learn Syriac?</h2>
            <p>Syriac is a form of Aramaic — the language spoken by our Lord and His apostles. It is the language of Mor Aphrem the Syrian, of our hymns, and of the Holy Qurbono celebrated in the Syriac Orthodox Church to this day.</p>
            <p>When children learn to read it, they can follow the liturgy, sing with the choir and keep a 2,000-year-old treasure alive for the next generation.</p>
          </div>
        </div>
        <div class="stats">
          <div class="stat"><b>22</b><span>letters</span></div>
          <div class="stat"><b>${DATA.levels.length}</b><span>levels</span></div>
          <div class="stat"><b>${wordCount}</b><span>lessons</span></div>
          <div class="stat"><b>100%</b><span>free</span></div>
        </div>
      </section>

      <section class="land-section tinted" id="parents">
        <h2 class="section-title">For parents &amp; Sunday-school teachers</h2>
        <div class="parent-cards">
          <div class="parent-card"><div class="pc-letter syr">ܐ</div><h3>Record your voice</h3><p>Turn on Teacher mode on the Lessons page and record each word in your parish's pronunciation. Every child hears it.</p></div>
          <div class="parent-card"><div class="pc-letter syr">ܒ</div><h3>Follow progress</h3><p>Stars are saved on each device, so you can see which levels your child has finished.</p></div>
          <div class="parent-card"><div class="pc-letter syr">ܓ</div><h3>Teach in class</h3><p>Unlock every level at once to teach any lesson on a projector or tablet.</p></div>
        </div>
      </section>

      <section class="final-cta" style="background-image: linear-gradient(rgba(47,138,30,.88), rgba(67,176,42,.92)), url('${PHOTOS.dome.src}')">
        <div class="final-syr syr">ܫܠܳܡܳܐ</div>
        <h2>Ready to say your first Syriac word?</h2>
        <a class="btn white-btn big-cta" href="#/learn">Start learning now</a>
      </section>

      <footer class="land-footer">
        <p>Made with love for the children of the Syriac Orthodox Church · <span class="syr">ܫܽܘܒ݂ܚܳܐ ܠܰܐܠܳܗܳܐ</span></p>
        <details class="credits"><summary>Photo credits (Wikimedia Commons)</summary>
          <ul>${Object.values(PHOTOS).map(p => `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}" target="_blank" rel="noopener">${esc(p.alt)}</a> — ${esc(p.credit)}</li>`).join('')}</ul>
        </details>
      </footer>`;
    $('#toParents').onclick = () => $('#parents').scrollIntoView({ behavior: 'smooth' });
  }

  function viewLevel(lvl) {
    const acts = [
      ['learn', '📖', 'Learn', 'Look at each one'],
      ['cards', '🃏', 'Flashcards', 'Do you remember?'],
      ...(lvl.trace ? [['trace', '✏️', 'Trace', 'Draw the letters']] : []),
      ['quiz', '🏆', 'Quiz', 'Win up to 3 stars!'],
    ];
    if (lvl.id.startsWith('shhimo-')) acts.unshift(['__read', '📖', 'Read the prayer', 'Whole text with audio']);
    app.innerHTML = `
      <div class="backbar"><a class="back" href="${lvl.id.startsWith('shhimo-') ? '#/prayers' : '#/learn'}">${lvl.id.startsWith('shhimo-') ? '← Daily Prayers' : '← All levels'}</a></div>
      <div class="level-head">
        <div class="emoji">${lvl.emoji}</div>
        <h1>${esc(lvl.title)}</h1>
        <div class="syr">${esc(lvl.syrTitle)}</div>
        <div class="stars">${starStr(P.stars[lvl.id] || 0)}</div>
        <p>${esc(lvl.intro)}</p>
        ${lvl.source ? SOURCE_BADGE[lvl.source] || '' : ''}
      </div>
      ${recordingHtml(lvl)}
      <div class="activities">
        ${acts.map(([m, e, t, d]) => { const locked = PRACTICE[m] && !canPractice(); return `<a class="activity${locked ? ' locked' : ''}" href="${m === '__read' ? `#/prayers/read/${lvl.id}` : `#/level/${lvl.id}/${m}`}"><div class="emoji">${e}</div><h3>${t}${locked ? ' 🔒' : ''}</h3><p>${locked ? 'Members only — join free' : d}</p></a>`; }).join('')}
      </div>`;
  }

  function viewLearn(lvl) {
    let i = 0;
    const items = lvl.items;
    app.innerHTML = `${backBar(lvl, 'Learn')}<div class="big-card" id="card"></div>
      <div class="nav-row">
        <button class="btn secondary" id="prev">◀ Back</button>
        <span class="counter" id="counter"></span>
        <button class="btn" id="next">Next ▶</button>
      </div>
      <div class="dots" id="dots"></div>`;
    const render = () => {
      $('#card').innerHTML = itemDetail(items[i], lvl);
      $('#counter').textContent = `${i + 1} / ${items.length}`;
      $('#prev').disabled = i === 0;
      $('#next').textContent = i === items.length - 1 ? 'Play the quiz 🏆' : 'Next ▶';
      $('#dots').innerHTML = items.map((_, k) => `<span class="dot ${k === i ? 'on' : ''}" data-k="${k}"></span>`).join('');
    };
    const show = k => { i = k; render(); playItem(items[i]); };
    $('#prev').onclick = () => { if (i > 0) show(i - 1); };
    $('#next').onclick = () => { if (i < items.length - 1) show(i + 1); else go(`#/level/${lvl.id}/quiz`); };
    $('#dots').onclick = e => { if (e.target.dataset.k) show(+e.target.dataset.k); };
    setKeys({ ArrowRight: () => $('#next').click(), ArrowLeft: () => $('#prev').click(), Enter: () => playItem(items[i]) });
    refresh = render;
    render();
  }

  function viewCards(lvl) {
    let deck = shuffle(lvl.items);
    let known = 0;
    const total = deck.length;
    app.innerHTML = `${backBar(lvl, 'Flashcards')}<div id="area"></div>`;
    const render = () => {
      if (!deck.length) {
        confetti(); chime(true);
        $('#area').innerHTML = `<div class="result big-card"><div class="big-stars">🎉</div><h1>You know all ${total}!</h1>
          <div class="nav-row"><a class="btn" href="#/level/${lvl.id}/quiz">Take the quiz 🏆</a><button class="btn secondary" id="again">Again</button></div></div>`;
        $('#again').onclick = () => viewCards(lvl);
        return;
      }
      const it = deck[0];
      $('#area').innerHTML = `
        <div class="progress"><div style="width:${(known / total) * 100}%"></div></div>
        <div class="flip" id="flip">
          <div class="flip-inner">
            <div class="big-card face"><div class="glyph syr ${syrSize(it.syr)}">${esc(it.syr)}</div>${speakBtn(it, false, true)}<div class="tap-hint">Tap the card to turn it over 👆</div></div>
            <div class="big-card face back-face">${itemDetail(it, { ...lvl, showForms: false })}</div>
          </div>
        </div>
        <div class="nav-row">
          <button class="btn red" id="again">🔁 Again</button>
          <span class="counter">${known} / ${total}</span>
          <button class="btn green" id="got">✅ I knew it!</button>
        </div>`;
      $('#flip').onclick = () => { $('#flip').classList.toggle('flipped'); if ($('#flip').classList.contains('flipped')) playItem(it); };
      $('#again').onclick = () => { deck.push(deck.shift()); render(); };
      $('#got').onclick = () => { deck.shift(); known++; chime(true); render(); };
    };
    setKeys({ ' ': () => $('#flip')?.click() });
    refresh = render;
    render();
  }

  function buildQuiz(lvl) {
    const count = Math.min(8, lvl.items.length);
    const allAnswers = [...new Set(lvl.items.map(x => x.quizAnswer || x.answer))];
    return shuffle(lvl.items).slice(0, count).map((it, i) => {
      const correct = it.quizAnswer || it.answer;
      const reverse = !it.choices && lvl.reverse !== false && i % 2 === 1;
      if (reverse) {
        const others = shuffle(lvl.items.filter(x => x !== it)).slice(0, 3).map(x => x.syr);
        return { kind: 'reverse', item: it, ask: 'Which one says…', prompt: correct, options: shuffle([it.syr, ...others]), correct: it.syr };
      }
      const options = it.choices ? it.choices : shuffle([correct, ...shuffle(allAnswers.filter(a => a !== correct)).slice(0, 3)]);
      const ask = it.choices ? 'Does this letter join on both sides?' : lvl.letterLevel ? 'What is this letter called?' : 'What does this mean?';
      return { kind: 'normal', item: it, ask, prompt: it.syr, options, correct };
    });
  }

  function viewQuiz(lvl) {
    const qs = buildQuiz(lvl);
    let qi = 0, score = 0, locked = false;
    app.innerHTML = `${backBar(lvl, 'Quiz')}<div id="area"></div>`;
    const render = () => {
      if (qi >= qs.length) return finish();
      const q = qs[qi];
      locked = false;
      $('#area').innerHTML = `
        <div class="progress"><div style="width:${(qi / qs.length) * 100}%"></div></div>
        <div class="question">
          <div class="ask">${esc(q.ask)}</div>
          ${q.kind === 'reverse'
            ? `<div class="prompt-en">${esc(q.prompt)}</div><div class="listen-row">${speakBtn(q.item, false, true)}<span class="tap-hint">Listen, then pick the Syriac!</span></div>`
            : `<div class="glyph syr ${syrSize(q.prompt)}">${esc(q.prompt)}</div>`}
        </div>
        <div class="options">
          ${q.options.map((o, k) => `<button class="option" data-k="${k}">${q.kind === 'reverse' ? `<span class="syr">${esc(o)}</span>` : esc(o)}</button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>`;
      $('.options').onclick = e => {
        const btn = e.target.closest('.option');
        if (!btn || locked) return;
        locked = true;
        const pick = q.options[+btn.dataset.k];
        const ok = pick === q.correct;
        document.querySelectorAll('.option').forEach(b => {
          b.disabled = true;
          if (q.options[+b.dataset.k] === q.correct) b.classList.add('correct');
        });
        if (ok) { score++; $('#fb').textContent = ['Shabah! 🎉', 'Wonderful! 🌟', 'You got it! ✨'][qi % 3]; }
        else { btn.classList.add('wrong'); $('#fb').textContent = `Almost! It was “${q.item.translit || q.correct}” 💪`; }
        chime(ok);
        setTimeout(() => playItem(q.item), 400);   // hear the right answer
        setTimeout(() => { qi++; render(); }, ok ? 1900 : 2800);
      };
    };
    const finish = () => {
      const pct = score / qs.length;
      const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
      const before = P.stars[lvl.id] || 0;
      if (stars > before) { P.stars[lvl.id] = stars; save(); }
      const idx = DATA.levels.indexOf(lvl);
      const next = DATA.levels[idx + 1];
      if (stars > 0) confetti(stars * 15);
      $('#area').innerHTML = `
        <div class="result big-card">
          <div class="big-stars">${starStr(stars)}</div>
          <h1>${stars === 3 ? 'Perfect! Shabah l-Aloho! 🙌' : stars > 0 ? 'Well done!' : 'Keep practising! 💪'}</h1>
          <p>You got <b>${score}</b> out of <b>${qs.length}</b> right.</p>
          ${stars === 0 ? '<p>Earn at least 1 star to unlock the next level. Try the Learn cards first!</p>' : ''}
          <div class="nav-row">
            <button class="btn secondary" id="retry">🔁 Try again</button>
            ${next && stars > 0 ? `<a class="btn green" href="#/level/${next.id}">Next level ▶</a>` : `<a class="btn" href="#/learn">All levels</a>`}
          </div>
        </div>`;
      $('#retry').onclick = () => viewQuiz(lvl);
    };
    render();
  }

  function viewTrace(lvl) {
    let i = 0;
    const items = lvl.items;
    app.innerHTML = `${backBar(lvl, 'Trace')}
      <div class="trace-wrap">
        <div class="trace-info" id="info"></div>
        <canvas id="cv" width="600" height="600"></canvas>
        <div class="nav-row">
          <button class="btn secondary" id="prev">◀</button>
          <button class="btn red" id="clear">🧽 Clear</button>
          <button class="btn" id="next">▶</button>
        </div>
        <p class="tap-hint">Follow the light shape with your finger or mouse. Remember: Syriac goes right ➜ left!</p>
      </div>`;
    const cv = $('#cv'), ctx = cv.getContext('2d');
    const guide = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = '#f0e9d6'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
      ctx.beginPath(); ctx.moveTo(30, 360); ctx.lineTo(570, 360); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#d9f3c9';
      ctx.font = `380px ${SYR_FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.direction = 'rtl';
      ctx.fillText(items[i].syr, 300, 360);
      $('#info').innerHTML = `${esc(items[i].answer)} <span class="syr" style="color:var(--primary)">${esc(items[i].syr)}</span> ${speakBtn(items[i])} · ${i + 1}/${items.length}`;
    };
    let drawing = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.onpointerdown = e => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
    cv.onpointermove = e => {
      if (!drawing) return;
      const [x, y] = pos(e);
      ctx.strokeStyle = '#2f8a1e'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineTo(x, y); ctx.stroke();
    };
    cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
    $('#clear').onclick = guide;
    $('#prev').onclick = () => { i = (i - 1 + items.length) % items.length; guide(); };
    $('#next').onclick = () => { i = (i + 1) % items.length; guide(); playItem(items[i]); };
    refresh = guide;
    guide();
    document.fonts.load(`380px "Noto Sans Syriac Western"`).then(guide).catch(() => {});
  }

  // ---------- Psalms reading room ----------
  let PSALM_LIST = null;
  const PSALM_CACHE = {};
  const SYR_DIGITS = [[400, 'ܬ'], [300, 'ܫ'], [200, 'ܪ'], [100, 'ܩ'], [90, 'ܨ'], [80, 'ܦ'], [70, 'ܥ'], [60, 'ܣ'], [50, 'ܢ'], [40, 'ܡ'], [30, 'ܠ'], [20, 'ܟ'],
    [10, 'ܝ'], [9, 'ܛ'], [8, 'ܚ'], [7, 'ܙ'], [6, 'ܘ'], [5, 'ܗ'], [4, 'ܕ'], [3, 'ܓ'], [2, 'ܒ'], [1, 'ܐ']];
  function syrNumber(n) { let s = ''; for (const [v, l] of SYR_DIGITS) while (n >= v) { s += l; n -= v; } return s; }
  const stripVowels = t => t.replace(/[\u0730-\u0742]/g, '');
  const PSALTER_TITLE = 'ܡܰܙܡܽܘܪ̈ܶܐ ܕܕܰܘܺܝܕ݂';

  async function viewPsalms() {
    if (!PSALM_LIST) PSALM_LIST = await fetch('api/psalms').then(r => r.json());
    const recorded = n => Object.keys(AUDIO).filter(k => k.startsWith(`psalm-${n}/`)).length;
    app.innerHTML = `
      <section class="psalms-hero">
        <div class="psalms-hero-syr syr">${PSALTER_TITLE}</div>
        <h1>The Psalms of David</h1>
        <p>Read the Psalms the way they are prayed in our Church. Each line shows the Syriac on one side and how to say it on the other.
           Tap a line to hear it, or press <b>Read along</b> to hear the whole psalm.</p>
      </section>
      <div class="psalm-grid">
        ${PSALM_LIST.psalms.map(p => `
          <a class="psalm-card" href="#/psalms/${p.n}">
            <div class="psalm-num"><span>${p.n}</span><small class="syr">${syrNumber(p.n)}</small></div>
            <div class="psalm-card-body">
              <h3>${esc(p.title)}</h3>
              <div class="psalm-first syr">${esc(p.first)}</div>
              <div class="psalm-meta"><span class="chip">${esc(p.tag)}</span><span>${p.lines} lines${recorded(p.n) ? ` · 🔊 ${recorded(p.n)} recorded` : ''}</span></div>
            </div>
          </a>`).join('')}
      </div>
      <p class="psalm-source">Psalm numbers follow the usual (English) Bible. The Peshitta counts a few differently, so its own number is shown on each psalm.
        Syriac text: the Peshitta Psalter from Wikisource (public domain), with the East Syriac vowels changed to West Syriac (Serto) vowels.
        The pronunciation is worked out from those vowels, so <b>please check it with your priest or malphono</b>, and record the right sound in Teacher mode.</p>`;
  }

  async function viewPsalm(n) {
    if (!PSALM_CACHE[n]) {
      const r = await fetch(`api/psalms/${n}`);
      if (!r.ok) return go('#/psalms');
      const p = await r.json();
      p.lines.forEach((l, i) => { l._key = `psalm-${n}/${i}`; l._lvl = {}; REG[l._key] = l; });
      PSALM_CACHE[n] = p;
    }
    if (!PSALM_LIST) PSALM_LIST = await fetch('api/psalms').then(r => r.json());
    const p = PSALM_CACHE[n];
    const idx = PSALM_LIST.psalms.findIndex(x => x.n === n);
    const prev = PSALM_LIST.psalms[idx - 1], next = PSALM_LIST.psalms[idx + 1];
    renderReader({
      back: ['#/psalms', '← All psalms'],
      head: `
        <div class="psalm-head-syr syr">ܡܰܙܡܽܘܪܳܐ ${syrNumber(n)}</div>
        <h1>Psalm ${n}: ${esc(p.title)}</h1>
        <div class="psalm-meta center"><span class="chip">${esc(p.tag)}</span>${p.peshitta !== n ? `<span>Peshitta Psalm ${p.peshitta}</span>` : ''}<span>${p.lines.length} lines</span></div>`,
      lines: p.lines,
      after: `${p.english.length ? `
        <details class="psalm-meaning">
          <summary>📖 What does Psalm ${n} mean? (English)</summary>
          <ol>${p.english.map(v => `<li value="${v.v}">${esc(v.text)}</li>`).join('')}</ol>
          <small>World English Bible (public domain), translated from Hebrew, so the wording is a little different from the Syriac Peshitta.</small>
        </details>` : ''}
        <div class="nav-row">
          ${prev ? `<a class="btn secondary" href="#/psalms/${prev.n}">◀ Psalm ${prev.n}</a>` : ''}
          ${next ? `<a class="btn" href="#/psalms/${next.n}">Psalm ${next.n} ▶</a>` : ''}
        </div>`,
    });
  }

  // Shared reader: Syriac + 🔊 on one side, pronunciation (and meaning) on the other, with read-along.
  function renderReader({ back, head, lines: items, after = '', meanings = false, top = '' }) {
    const opt = Object.assign({ vowels: true, translit: true, size: 1 }, P.psalmView);
    let reading = false;
    app.innerHTML = `
      <div class="backbar"><a class="back" href="${back[0]}">${esc(back[1])}</a></div>
      <div class="psalm-head">${head}</div>
      ${top}
      <div class="psalm-toolbar">
        <button class="btn" id="readAll">▶ Read along</button>
        <label class="toggle"><input type="checkbox" id="optVowels" ${opt.vowels ? 'checked' : ''}> Vowel signs</label>
        <label class="toggle"><input type="checkbox" id="optTranslit" ${opt.translit ? 'checked' : ''}> Pronunciation</label>
        <span class="size-btns"><button class="btn secondary" id="smaller" title="Smaller text">A−</button><button class="btn secondary" id="bigger" title="Bigger text">A+</button></span>
      </div>
      <div class="psalm-lines" id="lines"></div>
      ${after}`;

    const lines = $('#lines');
    const render = () => {
      lines.style.setProperty('--psalm-size', opt.size);
      lines.classList.toggle('no-translit', !opt.translit);
      lines.innerHTML = items.map((l, i) => `
        <div class="psalm-line" data-i="${i}">
          <div class="pl-num">${i + 1}</div>
          <div class="pl-translit">${esc(l.translit)}${meanings && l.answer ? `<div class="pl-meaning">${esc(l.answer)}</div>` : ''}</div>
          <div class="pl-syr">
            <span class="syr">${esc(opt.vowels ? l.syr : stripVowels(l.syr))}</span>
            ${speakBtn(l)}
            ${recordBtns(l)}
          </div>
        </div>`).join('');
    };
    const saveOpt = () => { P.psalmView = opt; save(); };
    const highlight = i => {
      document.querySelectorAll('.psalm-line.current').forEach(el => el.classList.remove('current'));
      const el = lines.querySelector(`[data-i="${i}"]`);
      if (el) { el.classList.add('current'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    };
    const stopReading = () => { reading = false; $('#readAll').textContent = '▶ Read along'; stopAudio(); };
    const readFrom = i => {
      if (!reading || i >= items.length) { if (reading) { stopReading(); confetti(12); } return; }
      highlight(i);
      playItem(items[i], false, null, () => setTimeout(() => readFrom(i + 1), 350));
    };
    $('#readAll').onclick = () => { if (reading) return stopReading(); reading = true; $('#readAll').textContent = '⏹ Stop'; readFrom(0); };
    lines.onclick = e => {
      if (e.target.closest('button')) return;
      const row = e.target.closest('.psalm-line');
      if (!row) return;
      const i = +row.dataset.i;
      if (reading) { stopAudio(); readFrom(i); } else { highlight(i); playItem(items[i]); }
    };
    $('#optVowels').onchange = e => { opt.vowels = e.target.checked; saveOpt(); render(); };
    $('#optTranslit').onchange = e => { opt.translit = e.target.checked; saveOpt(); render(); };
    $('#smaller').onclick = () => { opt.size = Math.max(0.7, +(opt.size - 0.15).toFixed(2)); saveOpt(); render(); };
    $('#bigger').onclick = () => { opt.size = Math.min(1.9, +(opt.size + 0.15).toFixed(2)); saveOpt(); render(); };
    setKeys({ ' ': () => $('#readAll').click() });
    refresh = render;
    render();
  }

  // ---------- Daily Prayers (Shhimo) ----------
  let SHHIMO = null;
  const SOURCE_BADGE = {
    verified: '<span class="src-badge ok">✔ Checked text</span>',
    traditional: '<span class="src-badge check">⚠ Traditional wording — please check with your priest</span>',
  };
  const chapterById = id => DATA.levels.find(l => l.id === id);
  const shhimoChapters = () => DATA.levels.filter(l => l.id.startsWith('shhimo-'));
  const recordingHtml = lvl => lvl.recording ? `
    <div class="full-recording">
      <b>🎵 Listen to the whole prayer sung</b>
      <audio controls preload="none" src="${lvl.recording.src}"></audio>
      <small><a href="${lvl.recording.page}" target="_blank" rel="noopener">${esc(lvl.recording.credit)}</a></small>
    </div>` : '';

  async function viewPrayers() {
    if (!SHHIMO) SHHIMO = await fetch('api/shhimo').then(r => r.json());
    app.innerHTML = `
      <section class="psalms-hero">
        <div class="psalms-hero-syr syr">ܫܚܺܝܡܳܐ</div>
        <h1>Daily Prayers — the Shhimo</h1>
        <p>Seven times a day the Syriac Orthodox Church stops to pray (Psalm 119:164). Learn what is prayed at each hour,
           then learn the prayers themselves in Syriac, chapter by chapter.</p>
      </section>
      <h2 class="stage">🕰️ The seven hours</h2>
      <div class="hour-grid">
        ${SHHIMO.hours.map(h => `
          <a class="hour-card" href="#/prayers/${h.id}">
            <div class="hour-icon">${h.icon}</div>
            <div class="hour-time">${esc(h.time)}</div>
            <div class="hour-syr syr">${esc(h.syr)}</div>
            <h3>${esc(h.name)}</h3>
            <p>${esc(h.english)}</p>
          </a>`).join('')}
      </div>
      <p class="psalm-source">In our Church the new day begins in the evening with Ramsho; here the hours are shown from morning to midnight.</p>
      <h2 class="stage">📚 Learning chapters</h2>
      <div class="chapter-list">
        ${shhimoChapters().map((c, i) => `
          <div class="chapter-card">
            <div class="chapter-num">${i + 1}</div>
            <div class="chapter-body">
              <h3>${esc(c.title)} <span class="syr">${esc(c.syrTitle)}</span></h3>
              <p>${esc(c.intro)}</p>
              <div class="chapter-actions">
                <a class="btn" href="#/prayers/read/${c.id}">📖 Read the prayer</a>
                <a class="btn secondary" href="#/level/${c.id}/learn">Learn</a>
                <a class="btn secondary" href="#/level/${c.id}/cards">Flashcards</a>
                <a class="btn secondary" href="#/level/${c.id}/quiz">Quiz ${starStr(P.stars[c.id] || 0)}</a>
              </div>
              ${SOURCE_BADGE[c.source] || ''}
            </div>
          </div>`).join('')}
      </div>
      <p class="psalm-source">The psalms of each hour open in the <a href="#/psalms">Psalms reader</a>. Texts marked “traditional” are the wording commonly prayed in church;
        please have your priest or malphono check them and record them in Teacher mode.</p>`;
  }

  async function viewHour(id) {
    if (!SHHIMO) SHHIMO = await fetch('api/shhimo').then(r => r.json());
    if (!PSALM_LIST) PSALM_LIST = await fetch('api/psalms').then(r => r.json());
    const h = SHHIMO.hours.find(x => x.id === id);
    if (!h) return go('#/prayers');
    const i = SHHIMO.hours.indexOf(h);
    const prev = SHHIMO.hours[i - 1], next = SHHIMO.hours[i + 1];
    const part = (x, k) => {
      if (x.c) {
        const c = chapterById(x.c);
        return `<a class="hour-part chapter" href="#/prayers/read/${c.id}"><span class="hp-num">${k + 1}</span>
          <span class="hp-body"><b>${esc(c.title)}</b> <span class="syr">${esc(c.syrTitle)}</span><br><small>${esc(x.d || c.intro)}</small></span><span class="hp-go">Read ▶</span></a>`;
      }
      if (x.p) {
        const ps = PSALM_LIST.psalms.find(q => q.n === x.p);
        return `<a class="hour-part psalm" href="#/psalms/${x.p}"><span class="hp-num">${k + 1}</span>
          <span class="hp-body"><b>Psalm ${x.p}</b>${ps ? ` — ${esc(ps.title)}` : ''}<br><small>${esc(x.d || '')}</small></span><span class="hp-go">Read ▶</span></a>`;
      }
      return `<div class="hour-part text"><span class="hp-num">${k + 1}</span><span class="hp-body"><b>${esc(x.t)}</b><br><small>${esc(x.d)}</small></span></div>`;
    };
    app.innerHTML = `
      <div class="backbar"><a class="back" href="#/prayers">← Daily Prayers</a></div>
      <div class="psalm-head">
        <div class="hour-head-icon">${h.icon}</div>
        <div class="psalm-head-syr syr">${esc(h.syr)}</div>
        <h1>${esc(h.name)} — ${esc(h.english)}</h1>
        <div class="psalm-meta center"><span class="chip">🕰️ ${esc(h.time)}</span></div>
        <p class="hour-about">${esc(h.about)}</p>
      </div>
      <h2 class="stage">What we pray, in order</h2>
      <div class="hour-parts">${h.parts.map(part).join('')}</div>
      <p class="psalm-source">Order as in the shorter Shhimo ("The Book of Common Prayer of the Syrian Church"). Parts without a ▶ are described in English only for now.</p>
      <div class="nav-row">
        ${prev ? `<a class="btn secondary" href="#/prayers/${prev.id}">◀ ${esc(prev.name)}</a>` : ''}
        ${next ? `<a class="btn" href="#/prayers/${next.id}">${esc(next.name)} ▶</a>` : ''}
      </div>`;
  }

  function viewPrayerText(id) {
    const c = chapterById(id);
    if (!c) return go('#/prayers');
    renderReader({
      back: ['#/prayers', '← Daily Prayers'],
      head: `
        <div class="psalm-head-syr syr">${esc(c.syrTitle)}</div>
        <h1>${esc(c.title)}</h1>
        <p class="hour-about">${esc(c.intro)}</p>
        ${SOURCE_BADGE[c.source] || ''}${c.sourceNote ? `<div class="psalm-meta center"><small>${esc(c.sourceNote)}</small></div>` : ''}`,
      top: recordingHtml(c),
      lines: c.items,
      meanings: true,
      after: `<div class="nav-row">
        <a class="btn secondary" href="#/level/${c.id}/learn">Learn line by line</a>
        <a class="btn" href="#/level/${c.id}/quiz">Take the quiz 🏆</a>
      </div>`,
    });
  }

  // ---------- keyboard ----------
  let keyHandler = null;
  function setKeys(map) {
    keyHandler = e => { if (map[e.key]) { e.preventDefault(); map[e.key](); } };
  }
  document.addEventListener('keydown', e => keyHandler && keyHandler(e));

  // ---------- router ----------
  async function router() {
    keyHandler = null;
    refresh = null;
    stopAudio();
    if (recorder) recorder.stop();
    if (!DATA) {
      try { [DATA] = await Promise.all([fetch('api/curriculum').then(r => r.json()), loadAudio(), loadAccount()]); }
      catch { app.innerHTML = '<p class="loading">Could not load lessons. Is the server running?</p>'; return; }
      indexItems();
      updateStarCount();
    }
    const [section, id, mode] = location.hash.replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0);
    if (section === 'level') {
      const lvl = DATA.levels.find(l => l.id === id);
      if (!lvl || !isUnlocked(lvl)) return go('#/learn');
      const views = { learn: viewLearn, cards: viewCards, quiz: viewQuiz, trace: lvl.trace ? viewTrace : null };
      if (PRACTICE[mode] && views[mode] && !canPractice()) return viewLocked(lvl, mode);
      return (views[mode] || viewLevel)(lvl);
    }
    app.classList.toggle('wide', !section);
    if (section === 'learn') return viewHome();
    if (section === 'psalms') return id ? viewPsalm(Number(id)) : viewPsalms();
    if (section === 'prayers') return id === 'read' ? viewPrayerText(mode) : id ? viewHour(id) : viewPrayers();
    viewLanding();
  }

  window.addEventListener('hashchange', router);
  router();
})();
