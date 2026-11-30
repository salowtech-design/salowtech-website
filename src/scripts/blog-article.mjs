// Blog article "copy summary" button. The per-article data arrives in a CSP-free
// application/json block (strict-CSP plan, docs/STRICT-CSP-PLAN.md). Behavior unchanged.
(function () {
  const dataEl = document.getElementById('article-summary-data');
  const summaryButton = document.getElementById('copy-article-summary');
  if (!dataEl || !summaryButton) return;
  let articleSummary;
  try { articleSummary = JSON.parse(dataEl.textContent); } catch { return; }
  summaryButton.addEventListener('click', async () => {
    const text = [articleSummary.title, articleSummary.summary, ...(articleSummary.takeaways || []).map(item => '• ' + item), articleSummary.url].filter(Boolean).join('\n\n');
    const status = document.getElementById('article-summary-status');
    try {
      if (!navigator.clipboard?.writeText) throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      status.textContent = 'Summary copied. Nothing was sent to an AI service.';
    } catch {
      const fallback = document.getElementById('article-summary-fallback');
      fallback.value = text; fallback.classList.remove('hidden'); fallback.focus(); fallback.select();
      status.textContent = 'Select and copy the summary below. Nothing was sent.';
    }
  });
})();
