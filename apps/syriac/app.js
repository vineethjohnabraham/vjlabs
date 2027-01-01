// Syriac for Kids — mountable Express app.
//
//   const syriac = require('./apps/syriac/app');
//   app.use('/apps/syriac', syriac({ audioDir, isTeacher }));
//
// Options
//   audioDir  – where teacher recordings are stored (default: ./public/audio). Point it at a folder that
//               survives redeploys, e.g. the host's data folder.
//   isTeacher – async (req) => boolean. Who may record/delete audio. Default: a request from this computer
//               (not through a proxy), or one that sends the TEACHER_PIN environment value in "x-teacher-pin".
//   account   – optional sign-in gate (used on VJ Labs). Lessons stay open; Flashcards, Quiz and Trace need a
//               signed-in user with access, and their stars are saved to their account.
//               { me: async (req) => null | { id, name, canPractice, requested, isTeacher },
//                 loginUrl, logoutUrl, accessUrl, toolId, progressDir }
//               Without it (standalone), everything is open and stars stay in the browser.
// All page/API links in the front end are relative, so the app works at "/" or under any sub-path.
const express = require('express');
const fs = require('fs');
const path = require('path');

const curriculum = require('./data/curriculum');
const psalter = require('./data/psalms.json');            // built by scripts/build-psalms.js
const { hours: shhimoHours } = require('./data/shhimo');

const EXTS = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav' };
const KNOWN_EXTS = new Set(Object.values(EXTS));

// Audio groups: lesson levels (letters-1, prayers, shhimo-…) and psalms (psalm-23, … ; one recording per line)
const AUDIO_GROUPS = () => [...curriculum.levels.map(l => l.id), ...psalter.psalms.map(p => `psalm-${p.n}`)];

function validKey(levelId, key) {
  const pm = /^psalm-(\d+)$/.exec(levelId || '');
  if (pm) {
    const p = psalter.psalms.find(x => x.n === Number(pm[1]));
    return Boolean(p && /^\d+$/.test(key || '') && Number(key) < p.lines.length);
  }
  const level = curriculum.levels.find(l => l.id === levelId);
  const m = /^(\d+)(-ex)?$/.exec(key || '');
  if (!level || !m) return false;
  const item = level.items[Number(m[1])];
  return Boolean(item && (!m[2] || item.example));
}

function defaultIsTeacher(req) {
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && !req.get('x-forwarded-for');
  const pin = process.env.TEACHER_PIN;
  return local || Boolean(pin && req.get('x-teacher-pin') === pin);
}

module.exports = function createSyriacApp({ audioDir = path.join(__dirname, 'public', 'audio'), isTeacher, account } = {}) {
  const router = express.Router();
  fs.mkdirSync(audioDir, { recursive: true });
  if (account && account.progressDir) fs.mkdirSync(account.progressDir, { recursive: true });

  const whoAmI = async req => {
    if (!account) return null;
    try { return await account.me(req); } catch (e) { console.error('syriac me:', e.message); return null; }
  };

  const allowTeacher = async req => {
    const pin = process.env.TEACHER_PIN;
    if (pin && req.get('x-teacher-pin') === pin) return true;
    return isTeacher ? Boolean(await isTeacher(req)) : defaultIsTeacher(req);
  };
  const teacherOnly = async (req, res, next) => {
    try {
      if (await allowTeacher(req)) return next();
      res.status(403).json({ error: 'Only teachers can record. Enter the teacher PIN, or sign in as admin.', code: 'need-pin' });
    } catch (e) { next(e); }
  };

  // The page uses relative links, so it must be opened as ".../syriac/" (with the slash)
  router.get('/', (req, res, next) => {
    const [p, q] = req.originalUrl.split('?');
    if (!p.endsWith('/')) return res.redirect(301, p + '/' + (q ? '?' + q : ''));
    next();
  });
  router.use(express.static(path.join(__dirname, 'public')));
  router.use('/audio', express.static(audioDir));

  // ---- account: who is signed in, and may they practise? ----
  router.get('/api/me', async (req, res) => {
    if (!account) return res.json({ gate: false });
    const u = await whoAmI(req);
    res.json({
      gate: true,
      user: u ? { name: u.name, canPractice: !!u.canPractice, requested: !!u.requested, isTeacher: !!u.isTeacher } : null,
      loginUrl: account.loginUrl, logoutUrl: account.logoutUrl, accessUrl: account.accessUrl, toolId: account.toolId,
    });
  });

  // Stars for signed-in learners, one small JSON file per account
  const LEVEL_IDS = new Set(curriculum.levels.map(l => l.id));
  const progressFile = id => path.join(account.progressDir, String(id).replace(/[^\w-]/g, '') + '.json');
  const practiser = async (req, res, next) => {
    if (!account || !account.progressDir) return res.status(404).json({ error: 'Progress is saved in this browser.' });
    const u = await whoAmI(req);
    if (!u) return res.status(401).json({ error: 'Please sign in.' });
    if (!u.canPractice) return res.status(403).json({ error: 'Your account does not have Syriac for Kids yet.' });
    req.learner = u;
    next();
  };
  router.get('/api/progress', practiser, (req, res) => {
    try { res.json(JSON.parse(fs.readFileSync(progressFile(req.learner.id), 'utf8'))); }
    catch { res.json({ stars: {} }); }
  });
  router.put('/api/progress', express.json({ limit: '20kb' }), practiser, (req, res) => {
    const stars = {};
    for (const [id, n] of Object.entries((req.body && req.body.stars) || {})) {
      if (LEVEL_IDS.has(id) && Number.isInteger(n) && n >= 0 && n <= 3) stars[id] = n;
    }
    let saved = { stars: {} };
    try { saved = JSON.parse(fs.readFileSync(progressFile(req.learner.id), 'utf8')); } catch {}
    for (const [id, n] of Object.entries(stars)) saved.stars[id] = Math.max(saved.stars[id] || 0, n);   // never lose stars
    saved.updatedAt = new Date().toISOString();
    fs.writeFileSync(progressFile(req.learner.id), JSON.stringify(saved));
    res.json(saved);
  });

  router.get('/api/curriculum', (req, res) => res.json(curriculum));
  router.get('/api/levels/:id', (req, res) => {
    const level = curriculum.levels.find(l => l.id === req.params.id);
    if (!level) return res.status(404).json({ error: 'Level not found' });
    res.json(level);
  });
  router.get('/api/shhimo', (req, res) => res.json({ hours: shhimoHours }));
  router.get('/api/psalms', (req, res) => res.json({
    source: psalter.source,
    psalms: psalter.psalms.map(p => ({ n: p.n, peshitta: p.peshitta, title: p.title, tag: p.tag, lines: p.lines.length, first: p.lines[0].syr })),
  }));
  router.get('/api/psalms/:n', (req, res) => {
    const p = psalter.psalms.find(x => x.n === Number(req.params.n));
    if (!p) return res.status(404).json({ error: 'Psalm not found' });
    res.json(p);
  });

  // Recordings: { "letters-1/0": "audio/letters-1/0.webm?v=…", … } (relative to the app)
  router.get('/api/audio', (req, res) => {
    const out = {};
    for (const id of AUDIO_GROUPS()) {
      const dir = path.join(audioDir, id);
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir)) {
        const ext = path.extname(file).slice(1);
        const key = path.basename(file, '.' + ext);
        if (KNOWN_EXTS.has(ext) && validKey(id, key)) {
          const stat = fs.statSync(path.join(dir, file));
          out[`${id}/${key}`] = `audio/${id}/${file}?v=${Math.round(stat.mtimeMs)}`;
        }
      }
    }
    res.json(out);
  });

  const removeExisting = (levelId, key) => {
    const dir = path.join(audioDir, levelId);
    if (!fs.existsSync(dir)) return;
    for (const ext of KNOWN_EXTS) {
      const f = path.join(dir, `${key}.${ext}`);
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  };

  router.post('/api/audio/:levelId/:key', teacherOnly, express.raw({ type: 'audio/*', limit: '5mb' }), (req, res) => {
    const { levelId, key } = req.params;
    if (!validKey(levelId, key)) return res.status(400).json({ error: 'Unknown item' });
    const ext = EXTS[(req.get('content-type') || '').split(';')[0].trim()];
    if (!ext || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Send an audio file' });
    removeExisting(levelId, key);
    fs.mkdirSync(path.join(audioDir, levelId), { recursive: true });
    fs.writeFileSync(path.join(audioDir, levelId, `${key}.${ext}`), req.body);
    res.json({ ok: true });
  });

  router.delete('/api/audio/:levelId/:key', teacherOnly, (req, res) => {
    const { levelId, key } = req.params;
    if (!validKey(levelId, key)) return res.status(400).json({ error: 'Unknown item' });
    removeExisting(levelId, key);
    res.json({ ok: true });
  });

  return router;
};
