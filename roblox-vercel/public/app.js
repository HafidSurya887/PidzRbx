// Logika tampilan bersama (dipakai index.html & admin.html)

const PROFILE_URL = (id) => `https://www.roblox.com/users/${id}/profile`;

const FIELD_DEFS = {
  displayName: { label: 'Display name', get: (a) => a.displayName,  show: (a) => a.displayName },
  username:    { label: 'Username',     get: (a) => a.name,         show: (a) => '@' + a.name },
  id:          { label: 'User ID',      get: (a) => String(a.id),   show: (a) => 'ID ' + a.id },
  profile:     { label: 'Profil',       get: (a) => PROFILE_URL(a.id), show: (a) => PROFILE_URL(a.id) },
};

const DEFAULT_SETTINGS = {
  order: ['displayName', 'username', 'id'],
  copyButtons: [
    { label: 'USN', field: 'username' },
    { label: 'ID', field: 'id' },
    { label: 'Profil', field: 'profile' },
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
    const old = btn.textContent;
    btn.textContent = '✓ tersalin';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 900);
  }
}

// Bikin satu kartu akun. actionsHtml = kolom tombol kanan (dipakai admin).
function accCard(a, settings, actionsHtml) {
  const s = settings || DEFAULT_SETTINGS;
  const order = (s.order && s.order.length) ? s.order : DEFAULT_SETTINGS.order;
  const btns = s.copyButtons || [];

  const lines = order.map((f, i) => {
    const def = FIELD_DEFS[f];
    if (!def) return '';
    const cls = i === 0 ? 'dn' : 'hn';
    const vb = (i === 0 && a.verifiedBadge) ? ' <span class="badge vb">✔</span>' : '';
    return `<div class="${cls}">${esc(def.show(a))}${vb}</div>`;
  }).join('');

  const tags = `<div class="tags">
    ${a.verifMail ? '<span class="badge verif">verif mail</span>' : ''}
    ${a.category ? `<span class="badge cat">${esc(a.category)}</span>` : ''}
  </div>`;

  const copyRow = btns.length ? `<div class="copyrow">${btns.map((b) => {
    const def = FIELD_DEFS[b.field];
    if (!def) return '';
    return `<button class="cbtn" data-v="${esc(def.get(a))}">${esc(b.label || def.label)}</button>`;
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
