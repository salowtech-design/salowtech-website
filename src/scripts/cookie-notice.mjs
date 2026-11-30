// Cookie notice dismissal (externalized from the component inline script, strict-CSP plan).
const notice = document.getElementById('cookie-notice');
let acknowledged = false;
try { acknowledged = localStorage.getItem('salowtech-cookie-notice-v1') === 'seen'; } catch { /* Storage may be disabled. */ }
if (notice && !acknowledged) notice.hidden = false;
document.getElementById('cookie-notice-dismiss')?.addEventListener('click', () => {
  if (notice) notice.hidden = true;
  try { localStorage.setItem('salowtech-cookie-notice-v1', 'seen'); } catch { /* Dismiss for this page only. */ }
});
