// search_hits.js —— 搜索结果页：隐藏摘要，直接列出可点击的命中小节
(function () {
  const q = new URLSearchParams(location.search).get('q') || '';
  if (!q.trim()) return;
    // 摘要从第一帧就藏掉，避免搜索结果刚渲染时闪一下高亮文本
  const hideStyle = document.createElement('style');
  hideStyle.textContent = '#search-results p.context { display: none !important; }';
  document.head.appendChild(hideStyle);

  // 简化：用第一个搜索词匹配
  const keyword = q.trim().split(/\s+/)[0].replace(/["']/g, '').toLowerCase();

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // 在目标页面里找命中文本所在的小节：返回 {id, title}
  function findTitles(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const map = new Map();
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent.toLowerCase().includes(keyword)) continue;
      const sec = node.parentElement && node.parentElement.closest('section[id]');
      if (!sec) continue;
      const h = sec.querySelector('h1,h2,h3,h4');
      if (!h) continue;
      const title = h.textContent.replace(/[¶]/g, '').replace(/\s+/g, ' ').trim();
      map.set(sec.id, title);   // 用 id 去重
    }
    return [...map].map(([id, title]) => ({ id, title }));
  }

  function enhance(li) {
    const link = li.querySelector('a');
    if (!link || li.dataset.hitsDone) return;
    li.dataset.hitsDone = '1';

    const url = new URL(link.href, location.href);
    url.hash = '';                       // 去掉锚点，取整个页面
	url.search = '';   // 去掉 ?highlight=xxx，正文页就不会产生高亮，也就不会触发抢滚动
    fetch(url.href)
      .then(r => r.text())
      .then(html => {
        const hits = findTitles(html);
        if (!hits.length) return;
        const box = document.createElement('div');
        box.style.cssText = 'margin:6px 0 0 0;font-size:0.92em;line-height:1.9;';
        // 每个小节做成一个可点击链接，拼上小节锚点
        box.innerHTML = '命中小节：' + hits.map(h =>
          '<a href="' + escapeHtml(url.href + '#' + h.id) +
          '" style="color:#2980b9;text-decoration:none;">' + escapeHtml(h.title) + '</a>'
        ).join(' ｜ ');
        li.appendChild(box);
      })
      .catch(() => {});                  // file:// 下被拦时静默跳过
  }

  // 轮询：持续清掉 Sphinx 的摘要段落，并处理结果
  // 注意：Sphinx 用 const 定义 Search，它不在 window 上，所以直接找 DOM 容器
  setInterval(() => {
    const out = document.querySelector('#search-results ul.search');
    if (!out) return;
    out.querySelectorAll('li').forEach(li => {
      const summary = li.querySelector('p.context');   // 摘要是 <p class="context">
      if (summary) summary.remove();                   // 一直删，防止它异步冒出来
      enhance(li);
    });
  }, 50);
})();
