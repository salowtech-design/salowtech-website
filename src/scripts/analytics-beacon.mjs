// First-party pageview beacon (docs/ANALYTICS-DESIGN.md). One anonymous view per
// page load: no cookies, no identifiers, no storage. Honors Do-Not-Track. The
// endpoint is same-origin and failures are swallowed - analytics never affects
// the page.
(function () {
  try {
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    const path = location.pathname;
    if (!/^\/[A-Za-z0-9\-_./~%]{0,179}$/.test(path) || path.indexOf('..') !== -1) return;
    if (/^\/(admin|api)(\/|$)/.test(path)) return;
    const body = new Blob([JSON.stringify({ path, referrer: document.referrer || '' })], { type: 'application/json' });
    if (navigator.sendBeacon && navigator.sendBeacon('/api/analytics/beacon', body)) return;
    fetch('/api/analytics/beacon', { method: 'POST', body, credentials: 'omit', keepalive: true, cache: 'no-store' }).catch(function () {});
  } catch (e) { /* never affect the page */ }
})();
