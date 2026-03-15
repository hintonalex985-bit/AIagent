const express = require('express');
const { getDB } = require('../db/schema');

const router = express.Router();

// GET /api/articles - List articles with filters
router.get('/', (req, res) => {
  const db = getDB();
  try {
    const { category, source, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let where = [];
    let params = [];

    if (category) {
      where.push('a.category = ?');
      params.push(category);
    }
    if (source) {
      where.push('a.source_id = ?');
      params.push(source);
    }
    if (search) {
      where.push('(a.title LIKE ? OR a.summary LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

    const countRow = db.prepare(
      `SELECT COUNT(*) as total FROM articles a ${whereClause}`
    ).get(...params);

    const articles = db.prepare(`
      SELECT a.*, s.name as source_name, s.type as source_type
      FROM articles a
      LEFT JOIN sources s ON a.source_id = s.id
      ${whereClause}
      ORDER BY a.published_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(limit), Number(offset));

    res.json({
      articles: articles.map(a => ({
        ...a,
        tags: a.tags ? JSON.parse(a.tags) : [],
      })),
      total: countRow.total,
      page: Number(page),
      totalPages: Math.ceil(countRow.total / limit),
    });
  } finally {
    db.close();
  }
});

// GET /api/articles/:id
router.get('/:id', (req, res) => {
  const db = getDB();
  try {
    const article = db.prepare(`
      SELECT a.*, s.name as source_name, s.type as source_type
      FROM articles a
      LEFT JOIN sources s ON a.source_id = s.id
      WHERE a.id = ?
    `).get(req.params.id);

    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    article.tags = article.tags ? JSON.parse(article.tags) : [];
    res.json(article);
  } finally {
    db.close();
  }
});

// GET /api/stats - Dashboard stats
router.get('/stats/overview', (req, res) => {
  const db = getDB();
  try {
    const totalArticles = db.prepare('SELECT COUNT(*) as count FROM articles').get();
    const totalSources = db.prepare('SELECT COUNT(*) as count FROM sources WHERE enabled = 1').get();
    const categoryCounts = db.prepare(
      'SELECT category, COUNT(*) as count FROM articles GROUP BY category'
    ).all();
    const recentCount = db.prepare(
      "SELECT COUNT(*) as count FROM articles WHERE published_at >= datetime('now', '-7 days')"
    ).get();

    res.json({
      totalArticles: totalArticles.count,
      totalSources: totalSources.count,
      recentCount: recentCount.count,
      categories: categoryCounts,
    });
  } finally {
    db.close();
  }
});

module.exports = router;
