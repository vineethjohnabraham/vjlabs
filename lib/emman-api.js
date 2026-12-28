// Emman's prep (/emman): who attempted which paper, with their scores.
//   POST   /api/emman/attempts        — anyone (the paper page sends it when a paper is submitted)
//   GET    /api/emman/attempts        — superadmin only (for /emman/admin)
//   DELETE /api/emman/attempts/:id    — superadmin only
// Stored as one JSON file in data/emman/attempts.json (data/ survives code updates).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

module.exports = function emmanApi(app, { DATA_DIR, readJson, writeJson, requireApi, requireSuperadmin, throttle }) {
  const DIR = path.join(DATA_DIR, "emman");
  const FILE = path.join(DIR, "attempts.json");
  fs.mkdirSync(DIR, { recursive: true });

  const SUBJECTS = new Set(["english", "maths", "science", "french"]);
  const str = (v, max) => String(v ?? "").trim().slice(0, max);
  const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };

  app.post("/api/emman/attempts", throttle, (req, res) => {
    const b = req.body || {};
    const name = str(b.name, 40).replace(/\s+/g, " ");
    if (!name) return res.status(400).json({ error: "Please type your name." });
    if (!SUBJECTS.has(b.subject)) return res.status(400).json({ error: "Unknown subject." });
    const total = int(b.total, 1, 200), score = int(b.score, 0, 200);
    if (total === null || score === null || score > total) return res.status(400).json({ error: "Bad score." });
    // per-section scores (small), and which questions were wrong (ids + section only)
    const sections = {};
    for (const [k, v] of Object.entries(b.sections || {}).slice(0, 40)) {
      const t = int(v && v.total, 0, 200), r = int(v && v.right, 0, 200), sec = int(v && v.time, 0, 6 * 3600) || 0;
      if (t !== null && r !== null && r <= t) sections[str(k, 80)] = { right: r, total: t, time: sec };
    }
    const wrong = (Array.isArray(b.wrong) ? b.wrong : []).slice(0, 200).map((w) => ({ qid: str(w && w.qid, 80), sec: str(w && w.sec, 80), time: int(w && w.time, 0, 3600) || 0 }));
    const rec = {
      id: crypto.randomUUID(),
      name, subject: b.subject,
      paperId: str(b.paperId, 40), paperTitle: str(b.paperTitle, 120), mode: b.mode === "mistakes" ? "mistakes" : "paper",
      score, total, pct: Math.round(score / total * 100),
      durationSec: int(b.durationSec, 0, 6 * 3600) || 0,
      startedAt: str(b.startedAt, 40), finishedAt: new Date().toISOString(),   // server time is the trusted one
      device: str(req.get("user-agent"), 160),
      sections, wrong,
    };
    const list = readJson(FILE, []);
    if (list.length >= 20000) list.shift();
    list.push(rec);
    writeJson(FILE, list);
    res.json({ ok: true, id: rec.id });
  });

  app.get("/api/emman/attempts", requireApi, requireSuperadmin, (req, res) => {
    res.json({ attempts: readJson(FILE, []).slice().reverse() });
  });

  app.delete("/api/emman/attempts/:id", requireApi, requireSuperadmin, (req, res) => {
    const list = readJson(FILE, []);
    const next = list.filter((a) => a.id !== req.params.id);
    if (next.length === list.length) return res.status(404).json({ error: "Not found." });
    writeJson(FILE, next);
    res.json({ ok: true });
  });
};
