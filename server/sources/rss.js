const RSSParser = require('rss-parser');

const parser = new RSSParser({
  timeout: 10000,
  headers: {
    'User-Agent': 'AI-News-Aggregator/1.0',
  },
});

// Keywords for categorization
const CATEGORY_KEYWORDS = {
  funding: ['融资', '投资', 'funding', 'raised', 'valuation', '估值', 'round', 'Series', '轮融资', 'invest'],
  startup: ['创业', 'startup', 'founded', '初创', '孵化', 'incubator', 'accelerator', 'launch'],
  product: ['发布', 'release', 'launch', '产品', 'product', 'model', '模型', 'update', '更新', 'announce'],
  trend: ['趋势', 'trend', 'future', '预测', 'forecast', 'report', '报告', 'analysis', '分析', '展望'],
};

function categorize(title, summary) {
  const text = `${title} ${summary}`.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => text.includes(kw.toLowerCase()))) {
      return category;
    }
  }
  return 'trend'; // default
}

function extractTags(title, summary) {
  const text = `${title} ${summary}`;
  const tagPatterns = [
    /OpenAI/gi, /Anthropic/gi, /Google/gi, /Meta/gi, /Microsoft/gi,
    /Claude/gi, /GPT/gi, /Gemini/gi, /Llama/gi, /Mistral/gi,
    /百度/g, /阿里/g, /腾讯/g, /字节/g, /华为/g,
    /AGI/g, /LLM/g, /AI Agent/gi, /大模型/g,
    /融资/g, /创业/g, /开源/g,
  ];

  const tags = new Set();
  for (const pattern of tagPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      tags.add(matches[0]);
    }
  }
  return [...tags].slice(0, 5);
}

async function fetchRSS(source) {
  try {
    const feed = await parser.parseURL(source.url);
    const config = source.config ? JSON.parse(source.config) : {};
    const filterKeyword = config.filter;

    const articles = [];
    for (const item of feed.items) {
      const title = item.title || '';
      const summary = item.contentSnippet || item.content || '';

      // Apply filter if configured
      if (filterKeyword) {
        const text = `${title} ${summary}`.toLowerCase();
        if (!text.includes(filterKeyword.toLowerCase())) continue;
      }

      articles.push({
        source_id: source.id,
        title,
        summary: summary.substring(0, 500),
        url: item.link || '',
        author: item.creator || item.author || source.name,
        image_url: item.enclosure?.url || '',
        category: categorize(title, summary),
        tags: JSON.stringify(extractTags(title, summary)),
        published_at: item.isoDate || new Date().toISOString(),
      });
    }

    return articles;
  } catch (err) {
    console.error(`[RSS] Error fetching ${source.name}:`, err.message);
    return [];
  }
}

module.exports = { fetchRSS };
