const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// In-memory store (Railway restarts clear it, but fine for demos)
// For production, use Railway PostgreSQL or Redis
const reports = {};

// ─── Save report data ───
app.post('/api/save', (req, res) => {
  try {
    const data = req.body;
    if (!data || !data.feb || !data.feb.length) {
      return res.status(400).json({ error: 'No data provided' });
    }
    const id = crypto.randomBytes(4).toString('hex'); // e.g. "a3f2b1c4"
    reports[id] = {
      data,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
    };
    console.log(`Saved report ${id} with ${data.feb.length} employees`);
    res.json({ id, url: `/report/${id}` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ─── Get report data ───
app.get('/api/report/:id', (req, res) => {
  const report = reports[req.params.id];
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report.data);
});

// ─── Health check ───
app.get('/api/health', (req, res) => {
  res.json({ ok: true, reports: Object.keys(reports).length });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
