const express = require('express');
const { getDB } = require('../db/schema');

const router = express.Router();

// GET /api/sources
router.get('/', (req, res) => {
  const db = getDB();
  try {
    const sources = db.prepare('SELECT * FROM sources ORDER BY name').all();
    res.json(sources);
  } finally {
    db.close();
  }
});

// POST /api/sources
router.post('/', (req, res) => {
  const db = getDB();
  try {
    const { name, type, url, config } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'name and type are required' });
    }
    const result = db.prepare(
      'INSERT INTO sources (name, type, url, config) VALUES (?, ?, ?, ?)'
    ).run(name, type, url || '', JSON.stringify(config || {}));

    res.status(201).json({ id: result.lastInsertRowid });
  } finally {
    db.close();
  }
});

// PATCH /api/sources/:id/toggle
router.patch('/:id/toggle', (req, res) => {
  const db = getDB();
  try {
    db.prepare(
      'UPDATE sources SET enabled = CASE WHEN enabled = 1 THEN 0 ELSE 1 END WHERE id = ?'
    ).run(req.params.id);
    res.json({ success: true });
  } finally {
    db.close();
  }
});

// DELETE /api/sources/:id
router.delete('/:id', (req, res) => {
  const db = getDB();
  try {
    db.prepare('DELETE FROM sources WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } finally {
    db.close();
  }
});

module.exports = router;
