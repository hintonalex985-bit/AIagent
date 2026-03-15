const { initDB } = require('./schema');

function seedSources(db) {
  const insertSource = db.prepare(
    'INSERT OR IGNORE INTO sources (name, type, url, config) VALUES (?, ?, ?, ?)'
  );

  const sources = [
    // RSS sources for AI news
    ['TechCrunch AI', 'rss', 'https://techcrunch.com/category/artificial-intelligence/feed/', '{}'],
    ['VentureBeat AI', 'rss', 'https://venturebeat.com/category/ai/feed/', '{}'],
    ['MIT Technology Review AI', 'rss', 'https://www.technologyreview.com/feed/', '{"filter": "artificial-intelligence"}'],
    ['The Verge AI', 'rss', 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', '{}'],
    ['Hacker News', 'rss', 'https://hnrss.org/newest?q=AI+startup+OR+AI+funding+OR+LLM+OR+GPT', '{}'],
    ['36氪 AI', 'rss', 'https://36kr.com/feed', '{"filter": "AI"}'],
    ['机器之心', 'web', 'https://www.jiqizhixin.com/', '{"selector": ".article-item"}'],
    ['量子位', 'web', 'https://www.qbitai.com/', '{"selector": ".post-item"}'],
    // Twitter/X accounts
    ['@OpenAI', 'twitter', 'https://twitter.com/OpenAI', '{"username": "OpenAI"}'],
    ['@AnthropicAI', 'twitter', 'https://twitter.com/AnthropicAI', '{"username": "AnthropicAI"}'],
    ['@GoogleAI', 'twitter', 'https://twitter.com/GoogleAI', '{"username": "GoogleAI"}'],
    // WeChat public accounts
    ['量子位 (WeChat)', 'wechat', '', '{"account": "QbitAI"}'],
    ['机器之心 (WeChat)', 'wechat', '', '{"account": "almosthuman2014"}'],
  ];

  const insertMany = db.transaction(() => {
    for (const [name, type, url, config] of sources) {
      insertSource.run(name, type, url, config);
    }
  });

  insertMany();
  console.log(`Seeded ${sources.length} sources`);
}

function seedSampleArticles(db) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO articles (source_id, title, summary, url, author, category, tags, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const articles = [
    [1, 'OpenAI 完成新一轮100亿美元融资', 'OpenAI宣布完成最新一轮融资，估值达到3000亿美元，将用于扩展AGI研究和基础设施建设。', 'https://example.com/openai-funding', 'TechCrunch', 'funding', '["OpenAI","融资","AGI"]', '2026-03-14T10:00:00Z'],
    [1, 'Anthropic 发布 Claude 4.6 模型', 'Anthropic发布最新Claude 4.6系列模型，在推理和编程能力上有重大突破。', 'https://example.com/claude-4-6', 'TechCrunch', 'product', '["Anthropic","Claude","大模型"]', '2026-03-13T08:00:00Z'],
    [2, 'AI Agent 创业赛道2026年趋势分析', '2026年AI Agent成为创业最热门赛道，多家初创公司获得巨额融资。', 'https://example.com/ai-agent-trend', 'VentureBeat', 'trend', '["AI Agent","创业","趋势"]', '2026-03-12T12:00:00Z'],
    [2, 'Mistral AI 推出开源多模态模型', '法国AI公司Mistral发布新一代开源多模态大模型，支持视觉和语音理解。', 'https://example.com/mistral-multimodal', 'VentureBeat', 'product', '["Mistral","开源","多模态"]', '2026-03-11T09:00:00Z'],
    [5, '硅谷AI创业公司融资汇总：2026年Q1', '2026年第一季度硅谷AI创业公司累计融资超过200亿美元，创历史新高。', 'https://example.com/q1-funding', 'Hacker News', 'funding', '["融资","硅谷","创业"]', '2026-03-10T15:00:00Z'],
    [6, '百度发布文心大模型5.0', '百度在AI开发者大会上发布文心大模型5.0，支持万亿参数规模。', 'https://example.com/ernie-5', '36氪', 'product', '["百度","文心","大模型"]', '2026-03-09T07:00:00Z'],
    [6, '月之暗面获5亿美元B轮融资', '大模型创业公司月之暗面完成5亿美元B轮融资，估值超50亿美元。', 'https://example.com/moonshot-funding', '36氪', 'funding', '["月之暗面","融资","大模型"]', '2026-03-08T11:00:00Z'],
    [3, '2026年AI发展十大趋势预测', '从AGI到具身智能，专家预测2026年AI领域的十大发展趋势。', 'https://example.com/ai-trends-2026', 'MIT Tech Review', 'trend', '["趋势","AGI","具身智能"]', '2026-03-07T14:00:00Z'],
    [4, 'Apple 发布 Apple Intelligence 2.0', 'Apple在春季发布会上推出全新Apple Intelligence 2.0，深度集成Siri。', 'https://example.com/apple-ai-2', 'The Verge', 'product', '["Apple","Siri","AI"]', '2026-03-06T16:00:00Z'],
    [5, 'AI编程工具市场竞争白热化', 'Cursor、GitHub Copilot、Claude Code等AI编程工具进入激烈竞争阶段。', 'https://example.com/ai-coding-tools', 'Hacker News', 'startup', '["编程工具","Cursor","Copilot"]', '2026-03-05T10:00:00Z'],
    [6, '智谱AI完成新一轮融资，估值超百亿', '智谱AI完成C轮融资，估值突破100亿元，将加速GLM模型研发。', 'https://example.com/zhipu-funding', '36氪', 'funding', '["智谱","融资","GLM"]', '2026-03-04T08:30:00Z'],
    [3, 'AI安全：全球监管政策最新进展', '欧盟AI法案正式实施，中国和美国也加速推进AI监管立法。', 'https://example.com/ai-regulation', 'MIT Tech Review', 'trend', '["AI安全","监管","政策"]', '2026-03-03T13:00:00Z'],
  ];

  const insertMany = db.transaction(() => {
    for (const a of articles) {
      insert.run(...a);
    }
  });

  insertMany();
  console.log(`Seeded ${articles.length} sample articles`);
}

// Run seed
const db = initDB();
seedSources(db);
seedSampleArticles(db);
db.close();
console.log('Database seeded successfully');
