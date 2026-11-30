// Accessibility: sanitize dynamic iframes (externalized from the Layout inline script,
// strict-CSP plan). Behavior unchanged.
// Accessibility: Sanitize dynamic iframes (e.g. reCAPTCHA role="presentation" W3C ARIA violation)
(function () {
  function sanitizeIframe(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.nodeName === "IFRAME") {
      if (node.getAttribute("role") === "presentation" || node.getAttribute("role") === "none") {
        node.removeAttribute("role");
      }
      if (!node.getAttribute("title")) {
        node.setAttribute("title", "Security and Verification Service");
      }
    } else if (node.firstElementChild) {
      var nested = node.getElementsByTagName("iframe");
      for (var i = 0; i < nested.length; i++) {
        if (nested[i].getAttribute("role") === "presentation" || nested[i].getAttribute("role") === "none") {
          nested[i].removeAttribute("role");
        }
        if (!nested[i].getAttribute("title")) {
          nested[i].setAttribute("title", "Security and Verification Service");
        }
      }
    }
  }

  function sanitizeAllIframes() {
    var iframes = document.getElementsByTagName("iframe");
    for (var i = 0; i < iframes.length; i++) {
      var f = iframes[i];
      if (f.getAttribute("role") === "presentation" || f.getAttribute("role") === "none") {
        f.removeAttribute("role");
      }
      if (!f.getAttribute("title")) {
        f.setAttribute("title", "Security and Verification Service");
      }
    }
  }

  function startIframeObserver() {
    sanitizeAllIframes();
    if ("MutationObserver" in window) {
      var iframeObserver = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.addedNodes && m.addedNodes.length > 0) {
            for (var j = 0; j < m.addedNodes.length; j++) {
              sanitizeIframe(m.addedNodes[j]);
            }
          }
        }
      });
      iframeObserver.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  if (document.readyState === "complete") {
    startIframeObserver();
  } else {
    window.addEventListener("load", startIframeObserver, { once: true });
  }
})();
