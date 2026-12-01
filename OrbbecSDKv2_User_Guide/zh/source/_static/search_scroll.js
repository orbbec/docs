// search_scroll.js
// 目的：从搜索结果点进正文页后，自动滚动到第一个命中的高亮词。
// 背景：Sphinx 自带的 sphinx_highlight.js 已把搜索词标成 span.highlighted，
// 但不做定位，所以点击结果只能看到页面顶部。本脚本只补齐"滚动到命中处"这一步。
(function () {
  var done = false;

  function scrollToFirstHit() {
    if (done) return true;
	if (location.hash) return true;   // 链接带小节锚点时交给浏览器定位，不要抢
    var el = document.querySelector("span.highlighted");
    if (!el) return false;
    done = true;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {
      el.scrollIntoView();
    }
    return true;
  }

  // 高亮由 sphinx_highlight.js 异步添加，监听 DOM 变化等它出现后再滚动
  if (typeof MutationObserver !== "undefined") {
    var observer = new MutationObserver(function () {
      if (scrollToFirstHit()) observer.disconnect();
    });
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  // 兜底：若高亮在本脚本执行前已完成，页面加载后再找一次
  window.addEventListener("load", function () {
    setTimeout(scrollToFirstHit, 300);
  });
})();
