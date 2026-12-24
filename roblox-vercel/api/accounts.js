import { Redis } from '@upstash/redis';
import { robloxLookup, robloxLookupMany } from './lookup.js';

export const maxDuration = 60;

const KEY = 'accounts';

// Baca kredensial dari env var apa pun namanya (Upstash / Redis / KV)
function getRedis() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

async function getList(res) {
  const redis = getRedis();
  if (!redis) {
    res.status(500).json({
      error: 'kv',
      detail: 'Database belum terhubung. Di dashboard: Storage → pilih Upstash → Connect ke project ini, lalu Redeploy.',
    });
    return null;
  }
  try {
    return (await redis.get(KEY)) || [];
  } catch (e) {
    res.status(500).json({ error: 'kv', detail: 'Gagal baca database: ' + (e.message || e) });
    return null;
  }
}

async function setList(list) {
  const redis = getRedis();
  if (redis) await redis.set(KEY, list);
}

export default async function handler(req, res) {
  // ---- GET: data publik / data lengkap admin ----
  if (req.method === 'GET') {
    const list = await getList(res);
    if (list === null) return;
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    const isAdmin = !!process.env.ADMIN_PASS && (req.headers['x-admin'] || '') === process.env.ADMIN_PASS;
    if (isAdmin) return res.json(list);
    // Password dan IP tidak pernah dikirim ke endpoint publik.
    const safeList = list.map((a) => ({
      id: a.id, name: a.name, displayName: a.displayName, avatar: a.avatar,
      verifiedBadge: !!a.verifiedBadge, category: a.category || '',
      addedAt: a.addedAt || null, checkResult: a.checkResult || null,
    }));
    return res.json(safeList);
  }

  // ---- POST: aksi admin ----
  if (req.method === 'POST') {
    if (!process.env.ADMIN_PASS) {
      return res.status(500).json({
        error: 'noadmin',
        detail: 'ADMIN_PASS belum di-set. Tambahkan di Settings → Environment Variables, lalu Redeploy.',
      });
    }
    const pass = req.headers['x-admin'] || '';
    if (pass !== process.env.ADMIN_PASS) {
      return res.status(401).json({ error: 'auth', detail: 'Password salah.' });
    }

    const body = req.body || {};
    const action = body.action;
    let list = await getList(res);
    if (list === null) return;

    if (action === 'add') {
      const un = String(body.username || '').trim();
      const password = String(body.password || '').trim();
      const ip = String(body.ip || '').trim();
      if (!un || !password || !ip) return res.json({ error: 'empty', detail: 'USN, password, dan IP wajib diisi.' });
      const info = await robloxLookup(un);
      if (!info) return res.json({ error: 'notfound' });
      if (list.some((a) => String(a.id) === String(info.id))) return res.json({ error: 'dup', name: info.name });
      info.usn = un;
      info.pw = password;
      info.ip = ip;
      info.verifMail = !!body.verifMail;
      info.category = body.category || '';
      info.addedAt = Date.now();
      list.push(info);
      await setList(list);
      return res.json({ ok: true, account: { id: info.id, name: info.name } });
    }

    if (action === 'bulk') {
      const rows = Array.isArray(body.rows) ? body.rows : [];
      const parsed = rows.map((line) => {
        const parts = String(line).split(':').map((v) => v.trim());
        return parts.length === 3 && parts.every(Boolean) ? { username: parts[0], password: parts[1], ip: parts[2] } : null;
      });
      const valid = parsed.filter(Boolean);
      if (!valid.length) return res.json({ error: 'empty', detail: 'Tidak ada baris dengan format USN:PW:IP yang valid.' });
      const found = await robloxLookupMany(valid.map((x) => x.username));
      const byName = new Map(found.map((x) => [x.name.toLowerCase(), x]));
      const existing = new Set(list.map((a) => String(a.id)));
      let added = 0, dup = 0, notfound = 0;
      for (const row of valid) {
        const info = byName.get(row.username.toLowerCase());
        if (!info) { notfound++; continue; }
        if (existing.has(String(info.id))) { dup++; continue; }
        info.usn = row.username;
        info.pw = row.password;
        info.ip = row.ip;
        info.verifMail = false;
        info.category = '';
        info.addedAt = Date.now();
        list.push(info);
        existing.add(String(info.id));
        added++;
      }
      await setList(list);
      return res.json({ ok: true, added, dup, invalid: parsed.length - valid.length, notfound });
    }

    if (action === 'deleteAll') {
      const deleted = list.length;
      await setList([]);
      return res.json({ ok: true, deleted });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      list = list.filter((a) => String(a.id) !== id);
      await setList(list);
      return res.json({ ok: true });
    }

    if (action === 'checkAccount' || action === 'checkAll') {
      const targets = action === 'checkAll'
        ? list
        : list.filter((a) => String(a.id) === String(body.id || ''));
      if (!targets.length) return res.status(404).json({ error: 'notfound', detail: 'Akun tidak ditemukan di stok.' });
      const names = targets.map((a) => a.name || a.usn).filter(Boolean);
      const found = await robloxLookupMany(names);
      const foundIds = new Set(found.map((u) => String(u.id)));
      let foundCount = 0;
      for (const a of targets) {
        const exists = foundIds.has(String(a.id));
        if (exists) foundCount++;
        a.checkResult = {
          usernameStatus: exists ? 'found' : 'not_found',
          passwordStatus: 'not_checked',
          verificationStatus: 'not_verified',
          category: 'unknown',
          checkMethod: 'roblox_public_username_lookup',
          note: 'Pemeriksaan ini hanya mengecek keberadaan username melalui pencarian publik Roblox; tidak menguji password atau status verifikasi email/telepon.',
          checkedAt: Date.now(),
        };
      }
      await setList(list);
      if (action === 'checkAccount') {
        const account = targets[0];
        return res.json({ ok: true, result: account.checkResult });
      }
      return res.json({ ok: true, checked: targets.length, found: foundCount, missing: targets.length - foundCount });
    }

    if (action === 'refresh') {
      const id = String(body.id || '');
      for (const a of list) {
        if (String(a.id) === id) {
          const info = await robloxLookup(a.name);
          if (info) {
            a.avatar = info.avatar;
            a.displayName = info.displayName;
            a.verifiedBadge = info.verifiedBadge;
          }
        }
      }
      await setList(list);
      return res.json({ ok: true });
    }

    // action lain (mis. 'ping' dari validasi login) -> cukup lolos auth
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'method' });
}
