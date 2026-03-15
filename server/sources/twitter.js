/**
 * Twitter/X source connector.
 * Requires TWITTER_BEARER_TOKEN environment variable.
 * Uses Twitter API v2 for searching recent tweets.
 */

const https = require('https');

function makeRequest(url, headers) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          reject(new Error('Invalid JSON response'));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function fetchTwitter(source) {
  const token = process.env.TWITTER_BEARER_TOKEN;
  if (!token) {
    console.log(`[Twitter] Skipping ${source.name} - no bearer token configured`);
    return [];
  }

  try {
    const config = source.config ? JSON.parse(source.config) : {};
    const username = config.username;
    if (!username) return [];

    // Search for recent tweets from the user about AI
    const query = encodeURIComponent(`from:${username} (AI OR 人工智能 OR LLM OR model)`);
    const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=10&tweet.fields=created_at,author_id,text`;

    const data = await makeRequest(url, {
      Authorization: `Bearer ${token}`,
    });

    if (!data.data) return [];

    return data.data.map(tweet => ({
      source_id: source.id,
      title: tweet.text.substring(0, 100) + (tweet.text.length > 100 ? '...' : ''),
      summary: tweet.text,
      url: `https://twitter.com/${username}/status/${tweet.id}`,
      author: `@${username}`,
      category: 'trend',
      tags: JSON.stringify([username, 'Twitter']),
      published_at: tweet.created_at || new Date().toISOString(),
    }));
  } catch (err) {
    console.error(`[Twitter] Error fetching ${source.name}:`, err.message);
    return [];
  }
}

module.exports = { fetchTwitter };
