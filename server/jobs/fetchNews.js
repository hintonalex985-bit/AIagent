const { getDB } = require('../db/schema');
const { fetchRSS } = require('../sources/rss');
const { fetchTwitter } = require('../sources/twitter');
const { fetchWechat } = require('../sources/wechat');

const FETCHERS = {
  rss: fetchRSS,
  twitter: fetchTwitter,
  wechat: fetchWechat,
};

async function fetchAllNews() {
  const db = getDB();
  try {
    const sources = db.prepare('SELECT * FROM sources WHERE enabled = 1').all();
    console.log(`[FetchNews] Starting fetch from ${sources.length} sources...`);

    let totalNew = 0;

    const insertArticle = db.prepare(`
      INSERT OR IGNORE INTO articles (source_id, title, summary, url, author, image_url, category, tags, published_at)
      VALUES (@source_id, @title, @summary, @url, @author, @image_url, @category, @tags, @published_at)
    `);

    for (const source of sources) {
      const fetcher = FETCHERS[source.type];
      if (!fetcher) {
        console.log(`[FetchNews] No fetcher for type: ${source.type}`);
        continue;
      }

      const articles = await fetcher(source);
      console.log(`[FetchNews] Got ${articles.length} articles from ${source.name}`);

      for (const article of articles) {
        try {
          const result = insertArticle.run(article);
          if (result.changes > 0) totalNew++;
        } catch (err) {
          // Ignore duplicate URL errors
          if (!err.message.includes('UNIQUE')) {
            console.error(`[FetchNews] Insert error:`, err.message);
          }
        }
      }
    }

    console.log(`[FetchNews] Done. ${totalNew} new articles added.`);
    return totalNew;
  } finally {
    db.close();
  }
}

// Allow running as standalone script
if (require.main === module) {
  require('dotenv').config();
  fetchAllNews()
    .then(count => {
      console.log(`Fetch complete: ${count} new articles`);
      process.exit(0);
    })
    .catch(err => {
      console.error('Fetch failed:', err);
      process.exit(1);
    });
}

module.exports = { fetchAllNews };
