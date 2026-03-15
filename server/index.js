require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');
const { initDB } = require('./db/schema');
const { fetchAllNews } = require('./jobs/fetchNews');
const articlesRouter = require('./routes/articles');
const sourcesRouter = require('./routes/sources');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database
initDB();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/articles', articlesRouter);
app.use('/api/sources', sourcesRouter);

// Manual fetch trigger
app.post('/api/fetch', async (req, res) => {
  try {
    const count = await fetchAllNews();
    res.json({ success: true, newArticles: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve static files in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDist, 'index.html'));
  }
});

// Schedule news fetching
const interval = process.env.FETCH_INTERVAL || 30;
cron.schedule(`*/${interval} * * * *`, () => {
  console.log('[Cron] Fetching news...');
  fetchAllNews().catch(err => console.error('[Cron] Fetch error:', err));
});

app.listen(PORT, () => {
  console.log(`🚀 AI News Aggregator server running on port ${PORT}`);
  console.log(`📡 Auto-fetching every ${interval} minutes`);
});
