(function () {
  const scriptEl = document.currentScript;
  if (!scriptEl) return;

  const workspaceSlug = scriptEl.getAttribute('data-workspace') || 'shifo-dental';
  const theme = scriptEl.getAttribute('data-theme') || 'light';
  const layout = scriptEl.getAttribute('data-layout') || 'grid';
  const targetSelector = scriptEl.getAttribute('data-target');

  let baseUrl = '';
  try {
    baseUrl = new URL(scriptEl.src, window.location.href).origin;
  } catch (_) {
    baseUrl = '';
  }

  const host = document.createElement('div');
  host.className = 'trustloop-widget-host';

  if (targetSelector) {
    const target = document.querySelector(targetSelector);
    if (target) target.appendChild(host);
    else scriptEl.parentNode.insertBefore(host, scriptEl.nextSibling);
  } else {
    scriptEl.parentNode.insertBefore(host, scriptEl.nextSibling);
  }

  const shadow = host.attachShadow({ mode: 'open' });

  function stars(n) {
    return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  fetch(`${baseUrl}/api/widget/${encodeURIComponent(workspaceSlug)}`)
    .then((r) => r.json())
    .then((data) => {
      if (!data || !data.workspace) return;
      const isDark = theme === 'dark';
      const accent = data.workspace.brandColor || '#4F46E5';
      const bg = isDark ? '#0F172A' : '#FFFFFF';
      const cardBg = isDark ? '#1E293B' : '#F8FAFC';
      const text = isDark ? '#F8FAFC' : '#0F172A';
      const muted = isDark ? '#94A3B8' : '#475569';
      const border = isDark ? '#334155' : '#E2E8F0';

      const cardsHtml = (data.reviews || [])
        .slice(0, layout === 'badge' ? 1 : 6)
        .map(
          (rev) => `
          <div class="tl-card">
            <div class="tl-stars">${stars(rev.rating)}</div>
            <p class="tl-quote">"${escapeHtml(rev.text)}"</p>
            <div class="tl-author">
              <div class="tl-avatar">${escapeHtml((rev.customerName || 'M')[0].toUpperCase())}</div>
              <div>
                <div class="tl-name">${escapeHtml(rev.customerName)}</div>
                <div class="tl-role">${escapeHtml(rev.customerRole)}</div>
              </div>
            </div>
          </div>
        `
        )
        .join('');

      const poweredBy = data.workspace.showPoweredBy
        ? `<a class="tl-powered" href="${baseUrl}/?ref=${encodeURIComponent(workspaceSlug)}" target="_blank" rel="noopener">⚡ Powered by <strong>TrustLoop</strong> — Oʻz saytingizga bepul qoʻshing</a>`
        : `<span class="tl-verified">✓ TrustLoop orqali tasdiqlangan mijozlar fikri</span>`;

      shadow.innerHTML = `
        <style>
          :host { display: block; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
          .tl-wrap { background: ${bg}; color: ${text}; border: 1px solid ${border}; border-radius: 16px; padding: 20px; box-shadow: 0 10px 30px rgba(15,23,42,0.06); }
          .tl-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
          .tl-title { font-size: 16px; font-weight: 700; margin: 0; }
          .tl-score { display: inline-flex; align-items: center; gap: 6px; background: ${accent}18; color: ${accent}; padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; }
          .tl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
          .tl-card { background: ${cardBg}; border: 1px solid ${border}; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; }
          .tl-stars { color: #F59E0B; font-size: 14px; letter-spacing: 1px; margin-bottom: 8px; }
          .tl-quote { font-size: 13.5px; line-height: 1.5; margin: 0 0 12px 0; color: ${text}; }
          .tl-author { display: flex; align-items: center; gap: 10px; }
          .tl-avatar { width: 32px; height: 32px; border-radius: 50%; background: ${accent}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; flex-shrink: 0; }
          .tl-name { font-size: 13px; font-weight: 600; }
          .tl-role { font-size: 11.5px; color: ${muted}; }
          .tl-foot { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: ${muted}; }
          .tl-powered { color: ${accent}; text-decoration: none; font-weight: 500; }
          .tl-powered:hover { text-decoration: underline; }
        </style>
        <div class="tl-wrap">
          <div class="tl-head">
            <h4 class="tl-title">${escapeHtml(data.workspace.name)} — Mijozlar Ishonchi</h4>
            <div class="tl-score">★ ${data.stats.averageRating} (${data.stats.count} ta tasdiqlangan sharh)</div>
          </div>
          <div class="tl-grid">${cardsHtml || '<p style="margin:0;font-size:13px;">Hozircha tasdiqlangan sharhlar yoʻq.</p>'}</div>
          <div class="tl-foot">${poweredBy}</div>
        </div>
      `;
    })
    .catch(() => {});
})();
