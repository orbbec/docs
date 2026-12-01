// search_scroll.js
// Purpose: after opening a search result, scroll to the first highlighted match.
// Background: Sphinx's own sphinx_highlight.js already marks search terms as
// span.highlighted, but does not scroll to them, so results land at the top of the page.
// This script only adds "scroll to the match".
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

  // Highlighting is added asynchronously by sphinx_highlight.js; wait for it via DOM observer
  if (typeof MutationObserver !== "undefined") {
    var observer = new MutationObserver(function () {
      if (scrollToFirstHit()) observer.disconnect();
    });
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  // Fallback: if highlighting finished before this script ran, try again on load
  window.addEventListener("load", function () {
    setTimeout(scrollToFirstHit, 300);
  });
})();
