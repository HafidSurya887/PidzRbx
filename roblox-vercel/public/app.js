// Logika tampilan bersama (dipakai index.html & admin.html)

const PROFILE_URL = (id) => `https://www.roblox.com/users/${encodeURIComponent(id)}/profile`;

// Credential notes stay in this browser only; they are never sent to the Vercel API.
const PRIVATE_KEY = 'pidz_private_account_notes_v1';
function getPrivateAccounts(){ try { return JSON.parse(localStorage.getItem(PRIVATE_KEY) || '{}'); } catch(_) { return {}; } }
function setPrivateAccount(username, pw, ip){ const all=getPrivateAccounts(); all[String(username||'').toLowerCase()]={pw:String(pw||''),ip:String(ip||'')}; localStorage.setItem(PRIVATE_KEY,JSON.stringify(all)); }
function getPrivateAccount(username){ return getPrivateAccounts()[String(username||'').toLowerCase()] || {}; }

// Status pemeriksaan manual dashboard, disimpan lokal di browser.
const REVIEW_KEY = 'pidz_manual_review_status_v1';
function getReviewStatuses(){ try { return JSON.parse(localStorage.getItem(REVIEW_KEY) || '{}'); } catch(_) { return {}; } }
function saveReviewStatuses(v){ localStorage.setItem(REVIEW_KEY, JSON.stringify(v)); }
function reviewKey(a){ return String(a.id || a.name || '').toLowerCase(); }
function setReviewStatus(id, status){ const all=getReviewStatuses(); all[id]={status,done:true}; saveReviewStatuses(all); window.dispatchEvent(new Event('pidz-review-change')); }
function restoreReviewedAccounts(){ const all=getReviewStatuses(); Object.keys(all).forEach(k=>{if(all[k]&&typeof all[k]==='object') all[k].done=false;}); saveReviewStatuses(all); window.dispatchEvent(new Event('pidz-review-change')); }

const FIELD_DEFS = {
  usn: { label: 'Username', get: (a) => a.usn || a.name || '', show: (a) => 'USN: ' + (a.usn || a.name || '') },
  displayName: { label: 'Display name', get: (a) => a.displayName || '', show: (a) => a.displayName || '' },
  username: { label: 'Username', get: (a) => a.name || '', show: (a) => a.name ? '@' + a.name : '' },
  id: { label: 'User ID', get: (a) => a.id == null ? '' : String(a.id), show: (a) => a.id == null ? '' : 'ID ' + a.id },
  profile: { label: 'Profil', get: (a) => PROFILE_URL(a.id), show: (a) => PROFILE_URL(a.id) },
};

const ICONS = {
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
  hash: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};
const ICON_LIST = Object.keys(ICONS);
function iconSvg(name) {
  const p = ICONS[name] || ICONS.copy;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

const DEFAULT_SETTINGS = {
  order: ['usn', 'displayName', 'id'],
  copyButtons: [
    { label: '📋 Salin USN', field: 'usn', icon: 'user' },
    { label: '🔢 Salin User ID', field: 'id', icon: 'hash' },
    { label: '🔗 Salin Profil', field: 'profile', icon: 'link' },
  ],
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function copyText(txt, btn) {
  if (!txt) return;
  try {
    await navigator.clipboard.writeText(txt);
  } catch (_) {
    const t = document.createElement('textarea');
    t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.focus(); t.select();
    try { document.execCommand('copy'); } catch (e) {}
    t.remove();
  }
  if (btn) {
    const html = btn.dataset.originalHtml || btn.innerHTML;
    btn.dataset.originalHtml = html;
    btn.innerHTML = '<span class="copy-check">✓</span><span>Tersalin</span>';
    btn.classList.add('copied');
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => { btn.innerHTML = html; btn.classList.remove('copied'); }, 1800);
  }
}

function accCard(a, settings, actionsHtml, options = {}) {
  const s = settings || DEFAULT_SETTINGS;
  const order = (s.order && s.order.length) ? s.order : DEFAULT_SETTINGS.order;
  const btns = Array.isArray(s.copyButtons) ? s.copyButtons : DEFAULT_SETTINGS.copyButtons;
  const lines = order.map((f, i) => {
    const def = FIELD_DEFS[f];
    if (!def) return '';
    const value = def.show(a);
    if (!value) return '';
    const cls = i === 0 ? 'dn' : 'hn';
    const vb = (f === 'displayName' && a.verifiedBadge) ? ' <span class="badge vb">✔</span>' : '';
    return `<div class="${cls}">${esc(value)}${vb}</div>`;
  }).join('');

  const categoryTag = a.category ? `<span class="badge cat">Label: ${esc(a.category)}</span>` : '';
  const tags = `<div class="tags">${a.verifiedBadge ? '<span class="badge verif">✓ Verified Badge</span>' : ''}${categoryTag}</div>`;

  const copyButtons = btns.map((b) => {
    const def = FIELD_DEFS[b.field];
    if (!def) return '';
    const value = def.get(a);
    if (!value) return '';
    const label = b.field === 'usn' ? 'USN' : (b.label || def.label);
    return `<button class="cbtn ${b.field === 'usn' ? 'primary-copy' : ''}" data-v="${esc(value)}">${iconSvg(b.icon)}<span>${esc(label)}</span></button>`;
  }).join('');

  const privateData = getPrivateAccount(a.name || a.usn || '');
  const reviewStatus = options.publicView ? ((getReviewStatuses()[reviewKey(a)] || {}).status || '') : '';
  const reviewControls = options.publicView ? `
      <div class="dashboard-review">
        <div class="review-statuses">
          <button class="review-btn valid ${reviewStatus==='Valid'?'selected':''}" data-review-id="${esc(reviewKey(a))}" data-review-status="Valid">✓ Valid</button>
          <button class="review-btn invalid ${reviewStatus==='Invalid'?'selected':''}" data-review-id="${esc(reviewKey(a))}" data-review-status="Invalid">× Invalid</button>
          <button class="review-btn secure ${reviewStatus==='Secure'?'selected':''}" data-review-id="${esc(reviewKey(a))}" data-review-status="Secure">⬡ Secure</button>
          <button class="review-btn cross ${reviewStatus==='Cross'?'selected':''}" data-review-id="${esc(reviewKey(a))}" data-review-status="Cross">◇ Cross</button>
        </div>
        ${reviewStatus ? `<div class="review-current">Status tersimpan: <b>${esc(reviewStatus)}</b></div>` : ''}
      </div>` : '';
  const publicActions = options.publicView ? `
      <div class="public-copy-actions">
        <button class="cbtn primary-copy" data-v="${esc(a.name || a.usn || '')}">${iconSvg('copy')}<span>Salin USN</span></button>
        <button class="cbtn" data-v="${esc(privateData.pw || '')}" ${privateData.pw ? '' : 'disabled title="PW hanya tersedia di browser tempat data dimasukkan"'}>${iconSvg('shield')}<span>Salin PW</span></button>
        <button class="cbtn" data-v="${esc(privateData.ip || '')}" ${privateData.ip ? '' : 'disabled title="IP hanya tersedia di browser tempat data dimasukkan"'}>${iconSvg('globe')}<span>Salin IP</span></button>
      </div>` : (copyButtons ? `<div class="copyrow">${copyButtons}</div>` : '');

  return `<article class="acc public-acc">
    <div class="public-acc-head">
      <img src="${esc(a.avatar || '')}" alt="Avatar ${esc(a.name || '')}" loading="lazy" onerror="this.style.visibility='hidden'">
      <div class="info">
        <div class="dn">${esc(a.displayName || a.name || 'Unknown')}${a.verifiedBadge ? ' <span class="verified-mark">✓</span>' : ''}</div>
        <div class="hn">@${esc(a.name || a.usn || 'unknown')} <span class="id-pill">ID ${esc(a.id)}</span></div>
        ${tags}
      </div>
      <div class="public-acc-side"><strong>★</strong><span>PROFIL</span><small>#${esc(a.id)}</small></div>
    </div>
    <div class="public-divider"></div>
    ${publicActions}
    ${reviewControls}
    <div class="public-card-foot">
      <span>Informasi profil publik Roblox</span>
      <button class="detail-open" data-detail-id="${esc(a.id)}" type="button">Detail akun <span>↗</span></button>
    </div>
    ${actionsHtml || ''}
  </article>`;
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('.cbtn');
  if (b) copyText(b.dataset.v, b);
});

document.addEventListener('click', (e) => {
  const review = e.target.closest('[data-review-id][data-review-status]');
  if (review) { e.preventDefault(); setReviewStatus(review.dataset.reviewId, review.dataset.reviewStatus); }
});
