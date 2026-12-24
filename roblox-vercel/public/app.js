// Logika tampilan bersama (dipakai index.html & admin.html)

const PROFILE_URL = (id) => `https://www.roblox.com/users/${id}/profile`;

// Field yang boleh disalin — SEMUA data publik (diambil dari Roblox, bukan teks manual)
const FIELD_DEFS = {
  usn: { label: 'Username', get: (a) => a.usn || a.name, show: (a) => 'USN: ' + (a.usn || a.name) },
  pw: { label: 'Password', get: (a) => a.pw || '', show: (a) => 'PW: ' + (a.pw || '') },
  ip: { label: 'IP', get: (a) => a.ip || '', show: (a) => 'IP: ' + (a.ip || '') },
  displayName: { label: 'Display name', get: (a) => a.displayName,     show: (a) => a.displayName },
  username:    { label: 'Username',     get: (a) => a.name,            show: (a) => '@' + a.name },
  id:          { label: 'User ID',      get: (a) => String(a.id),      show: (a) => 'ID ' + a.id },
  profile:     { label: 'Profil',       get: (a) => PROFILE_URL(a.id), show: (a) => PROFILE_URL(a.id) },
};

// Kumpulan ikon (feather). Cuma hiasan tombol — nilai yang disalin tetap data publik.
const ICONS = {
  copy:   '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  user:   '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  at:     '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
  hash:   '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
  link:   '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  tag:    '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  star:   '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  globe:  '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};
const ICON_LIST = Object.keys(ICONS);
function iconSvg(name) {
  const p = ICONS[name] || ICONS.copy;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}

const DEFAULT_SETTINGS = {
  order: ['usn', 'pw', 'ip'],
  copyButtons: [
    { label: '📋 Salin USN', field: 'usn', icon: 'user' },
    { label: '🔑 Salin PW', field: 'pw', icon: 'shield' },
    { label: '🌐 Salin IP', field: 'ip', icon: 'globe' },
  ],
};

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

async function copyText(txt, btn) {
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

// Satu kartu akun. actionsHtml = kolom tombol kanan (dipakai admin).
function accCard(a, settings, actionsHtml) {
  const s = settings || DEFAULT_SETTINGS;
  const order = (s.order && s.order.length) ? s.order : DEFAULT_SETTINGS.order;
  // Tombol salin USN/PW/IP wajib tampil di halaman utama.
  // Jika konfigurasi lama dari database kosong, gunakan tombol bawaan.
  const btns = (Array.isArray(s.copyButtons) && s.copyButtons.length)
    ? s.copyButtons
    : DEFAULT_SETTINGS.copyButtons;

  const lines = order.map((f, i) => {
    const def = FIELD_DEFS[f];
    if (!def) return '';
    const value = def.show(a);
    if (!value || /^(PW|IP): $/.test(value)) return '';
    const cls = i === 0 ? 'dn' : 'hn';
    const vb = (f === 'displayName' && a.verifiedBadge) ? ' <span class="badge vb">✔</span>' : '';
    return `<div class="${cls}">${esc(value)}${vb}</div>`;
  }).join('');

  const check = a.checkResult;
  const checkTag = check ? `<div class="check-tags">
    <span class="badge ${check.usernameStatus === 'found' ? 'verif' : 'cat'}">${check.usernameStatus === 'found' ? 'Username ditemukan' : 'Username tidak ditemukan'}</span>
    <span class="badge cat">Password: belum diuji</span>
    <span class="badge cat">DATPOL/DATVER: belum dipastikan</span>
  </div>` : '';
  const tags = `<div class="tags">
    ${a.verifMail ? '<span class="badge verif">verif mail</span>' : ''}
    ${a.category ? `<span class="badge cat">${esc(a.category)}</span>` : ''}
    ${checkTag}
  </div>`;

  const copyRow = btns.length ? `<div class="copyrow">${btns.map((b) => {
    const def = FIELD_DEFS[b.field];
    if (!def) return '';
    return `<button class="cbtn" data-v="${esc(def.get(a))}">${iconSvg(b.icon)}<span>${esc(b.label || def.label)}</span></button>`;
  }).join('')}</div>` : '';

  return `<div class="acc">
    <img src="${esc(a.avatar || '')}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
    <div class="info">${lines}${tags}${copyRow}</div>
    ${actionsHtml || ''}
  </div>`;
}

// Semua tombol salin pakai 1 listener
document.addEventListener('click', (e) => {
  const b = e.target.closest('.cbtn');
  if (b) copyText(b.dataset.v, b);
});
