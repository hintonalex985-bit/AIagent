# AI资讯聚合平台

收集AI创业、融资、产品、发展趋势的资讯聚合网站。

## 功能特性

- **多源聚合**: 支持 RSS、Twitter/X、微信公众号等多渠道数据源
- **智能分类**: 自动将资讯分为创业、融资、产品、趋势四大类别
- **自动标签**: 智能提取关键标签，方便检索
- **定时抓取**: 可配置的自动抓取频率
- **全文搜索**: 支持标题和摘要的关键词搜索
- **响应式设计**: 适配桌面端和移动端

## 数据源

| 类型 | 来源 | 状态 |
|------|------|------|
| RSS | TechCrunch AI, VentureBeat, MIT Tech Review, The Verge, Hacker News, 36氪 | ✅ 已支持 |
| Twitter/X | @OpenAI, @AnthropicAI, @GoogleAI | ✅ 需配置 API Key |
| 微信公众号 | 量子位, 机器之心 | 🔧 需配置凭证 |
| 网页爬虫 | 机器之心, 量子位 | 🔧 可扩展 |

## 快速开始

```bash
# 安装依赖
npm install

# 初始化数据库并填充示例数据
node server/db/seed.js

# 启动服务
npm run server

# 访问 http://localhost:3001
```

## 配置

复制 `.env.example` 为 `.env` 并填入你的 API 密钥：

```bash
cp .env.example .env
```

| 变量 | 说明 |
|------|------|
| `PORT` | 服务端口 (默认 3001) |
| `TWITTER_BEARER_TOKEN` | Twitter API Bearer Token |
| `WECHAT_APP_ID` | 微信公众号 App ID |
| `WECHAT_APP_SECRET` | 微信公众号 App Secret |
| `FETCH_INTERVAL` | 自动抓取间隔分钟数 (默认 30) |

## 手动抓取

```bash
# 通过命令行
npm run fetch-news

# 通过 API
curl -X POST http://localhost:3001/api/fetch
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/articles?category=&search=&page=` | 获取资讯列表 |
| GET | `/api/articles/:id` | 获取资讯详情 |
| GET | `/api/articles/stats/overview` | 获取统计数据 |
| GET | `/api/sources` | 获取数据源列表 |
| POST | `/api/sources` | 添加数据源 |
| PATCH | `/api/sources/:id/toggle` | 启用/禁用数据源 |
| POST | `/api/fetch` | 触发手动抓取 |

## 技术栈

- **后端**: Node.js + Express
- **数据库**: SQLite (better-sqlite3)
- **前端**: 原生 HTML/CSS/JS (零构建依赖)
- **数据抓取**: rss-parser + node-cron
