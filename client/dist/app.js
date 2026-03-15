// ===== Configuration =====
const API_BASE = window.location.port === '5173'
  ? 'http://localhost:3001/api'
  : '/api';

// ===== State =====
const state = {
  articles: [],
  total: 0,
  page: 1,
  totalPages: 1,
  category: '',
  search: '',
  sources: [],
};

// ===== Category labels =====
const CATEGORY_LABELS = {
  funding: '融资',
  startup: '创业',
  product: '产品',
  trend: '趋势',
};

// ===== API Calls =====
async function fetchArticles() {
  const params = new URLSearchParams({
    page: state.page,
    limit: 15,
  });
  if (state.category) params.set('category', state.category);
  if (state.search) params.set('search', state.search);

  try {
    const res = await fetch(`${API_BASE}/articles?${params}`);
    const data = await res.json();
    state.articles = data.articles;
    state.total = data.total;
    state.totalPages = data.totalPages;
    renderArticles();
    renderPagination();
  } catch (err) {
    console.error('Failed to fetch articles:', err);
    document.getElementById('articleList').innerHTML =
      '<div class="empty-state"><div class="empty-state-icon">⚠️</div><p>无法连接到服务器，请确保后端已启动</p></div>';
  }
}

async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}/articles/stats/overview`);
    const data = await res.json();
    document.getElementById('statTotal').textContent = data.totalArticles;
    document.getElementById('statRecent').textContent = data.recentCount;
    document.getElementById('statSources').textContent = data.totalSources;
    const fundingCount = data.categories.find(c => c.category === 'funding');
    document.getElementById('statFunding').textContent = fundingCount ? fundingCount.count : 0;
  } catch (err) {
    console.error('Failed to fetch stats:', err);
  }
}

async function fetchSources() {
  try {
    const res = await fetch(`${API_BASE}/sources`);
    state.sources = await res.json();
    renderSources();
  } catch (err) {
    console.error('Failed to fetch sources:', err);
  }
}

async function triggerRefresh() {
  const btn = document.getElementById('refreshBtn');
  btn.disabled = true;
  btn.textContent = '⏳ 抓取中...';
  try {
    const res = await fetch(`${API_BASE}/fetch`, { method: 'POST' });
    const data = await res.json();
    btn.textContent = `✓ 新增 ${data.newArticles} 条`;
    setTimeout(() => {
      btn.textContent = '↻ 刷新';
      btn.disabled = false;
    }, 2000);
    fetchArticles();
    fetchStats();
  } catch (err) {
    btn.textContent = '✕ 失败';
    setTimeout(() => {
      btn.textContent = '↻ 刷新';
      btn.disabled = false;
    }, 2000);
  }
}

// ===== Rendering =====
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

function renderArticles() {
  const container = document.getElementById('articleList');

  if (state.articles.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>暂无资讯，点击刷新抓取最新数据</p>
      </div>`;
    return;
  }

  container.innerHTML = state.articles.map(article => `
    <div class="article-card" data-id="${article.id}">
      <div class="article-card-header">
        <div class="article-title">${escapeHtml(article.title)}</div>
        <span class="category-badge ${article.category}">${CATEGORY_LABELS[article.category] || article.category}</span>
      </div>
      ${article.summary ? `<div class="article-summary">${escapeHtml(article.summary)}</div>` : ''}
      <div class="article-meta">
        <div class="article-source">
          <span class="source-dot"></span>
          <span>${escapeHtml(article.source_name || '')}</span>
          <span>·</span>
          <span>${formatDate(article.published_at)}</span>
        </div>
        <div class="article-tags">
          ${(article.tags || []).slice(0, 3).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');

  // Collect all tags for the tag cloud
  renderTagCloud();
}

function renderTagCloud() {
  const tagCounts = {};
  state.articles.forEach(a => {
    (a.tags || []).forEach(t => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  const sortedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);

  document.getElementById('tagCloud').innerHTML = sortedTags
    .map(([tag]) => `<span class="tag" data-search="${escapeHtml(tag)}">${escapeHtml(tag)}</span>`)
    .join('');
}

function renderSources() {
  const typeIcons = { rss: '📡', twitter: '🐦', wechat: '💬', web: '🌐' };
  document.getElementById('sourceList').innerHTML = state.sources
    .filter(s => s.enabled)
    .slice(0, 10)
    .map(s => `
      <div class="source-item">
        <span>${typeIcons[s.type] || '📄'} ${escapeHtml(s.name)}</span>
        <span class="source-type">${s.type.toUpperCase()}</span>
      </div>
    `).join('');
}

function renderPagination() {
  const container = document.getElementById('pagination');
  if (state.totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = '';
  html += `<button class="page-btn" ${state.page <= 1 ? 'disabled' : ''} data-page="${state.page - 1}">‹ 上一页</button>`;

  for (let i = 1; i <= state.totalPages; i++) {
    if (state.totalPages > 7 && Math.abs(i - state.page) > 2 && i !== 1 && i !== state.totalPages) {
      if (i === 2 || i === state.totalPages - 1) html += '<span class="page-btn" style="border:none;cursor:default">...</span>';
      continue;
    }
    html += `<button class="page-btn ${i === state.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }

  html += `<button class="page-btn" ${state.page >= state.totalPages ? 'disabled' : ''} data-page="${state.page + 1}">下一页 ›</button>`;
  container.innerHTML = html;
}

function showArticleDetail(id) {
  const article = state.articles.find(a => a.id === id);
  if (!article) return;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-title">${escapeHtml(article.title)}</div>
    <div class="modal-meta">
      <span>📰 ${escapeHtml(article.source_name || '')}</span>
      <span>👤 ${escapeHtml(article.author || '')}</span>
      <span>🕐 ${formatDate(article.published_at)}</span>
      <span class="category-badge ${article.category}">${CATEGORY_LABELS[article.category] || ''}</span>
    </div>
    <div class="modal-body">${escapeHtml(article.summary || article.content || '暂无详细内容')}</div>
    <div class="modal-tags">
      ${(article.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
    </div>
    ${article.url ? `<a class="modal-link" href="${escapeHtml(article.url)}" target="_blank" rel="noopener">阅读原文 →</a>` : ''}
  `;

  document.getElementById('modalOverlay').classList.add('active');
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', () => {
  // Initial load
  fetchArticles();
  fetchStats();
  fetchSources();

  // Category filters
  document.querySelector('.category-nav').addEventListener('click', (e) => {
    if (!e.target.classList.contains('cat-btn')) return;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    state.category = e.target.dataset.category;
    state.page = 1;
    fetchArticles();
  });

  // Search
  let searchTimeout;
  document.getElementById('searchInput').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.search = e.target.value.trim();
      state.page = 1;
      fetchArticles();
    }, 300);
  });

  // Refresh button
  document.getElementById('refreshBtn').addEventListener('click', triggerRefresh);

  // Article click
  document.getElementById('articleList').addEventListener('click', (e) => {
    const card = e.target.closest('.article-card');
    if (card) {
      showArticleDetail(Number(card.dataset.id));
    }
  });

  // Pagination
  document.getElementById('pagination').addEventListener('click', (e) => {
    const btn = e.target.closest('.page-btn');
    if (btn && btn.dataset.page && !btn.disabled) {
      state.page = Number(btn.dataset.page);
      fetchArticles();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Modal close
  document.getElementById('modalClose').addEventListener('click', () => {
    document.getElementById('modalOverlay').classList.remove('active');
  });

  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      document.getElementById('modalOverlay').classList.remove('active');
    }
  });

  // Tag cloud click
  document.getElementById('tagCloud').addEventListener('click', (e) => {
    const tag = e.target.closest('.tag');
    if (tag && tag.dataset.search) {
      document.getElementById('searchInput').value = tag.dataset.search;
      state.search = tag.dataset.search;
      state.page = 1;
      fetchArticles();
    }
  });

  // Keyboard shortcut: Escape to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('modalOverlay').classList.remove('active');
    }
  });
});
