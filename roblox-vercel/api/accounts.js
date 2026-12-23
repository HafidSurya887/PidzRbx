import { kv } from '@vercel/kv';
import { robloxLookup, robloxLookupMany } from './lookup.js';

export const maxDuration = 60;

const KEY = 'accounts';

async function getList(res) {
  try {
    return (await kv.get(KEY)) || [];
  } catch (e) {
    res.status(500).json({
      error: 'kv',
      detail: 'Database (Vercel KV) belum terhubung. Di dashboard: Storage → Create Database → KV → Connect ke project ini, lalu Redeploy.',
    });
    return null;
  }
}

export default async function handler(req, res) {
  // ---- GET: daftar akun (publik) ----
  if (req.method === 'GET') {
    const list = await getList(res);
    if (list === null) return;
    return res.json(list);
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
      const un = (body.username || '').trim();
      if (!un) return res.json({ error: 'empty' });
      const info = await robloxLookup(un);
      if (!info) return res.json({ error: 'notfound' });
      if (list.some((a) => String(a.id) === String(info.id))) {
        return res.json({ error: 'dup', name: info.name });
      }
      info.verifMail = !!body.verifMail;
      info.category = body.category || '';
      info.addedAt = Date.now();
      list.push(info);
      await kv.set(KEY, list);
      return res.json({ ok: true, account: info });
    }

    if (action === 'bulk') {
      const names = Array.isArray(body.usernames) ? body.usernames : [];
      const distinct = new Set(names.map((s) => String(s).trim().toLowerCase()).filter(Boolean)).size;
      if (!distinct) return res.json({ error: 'empty' });
      const found = await robloxLookupMany(names);
      const existing = new Set(list.map((a) => String(a.id)));
      let added = 0, dup = 0;
      for (const f of found) {
        if (existing.has(String(f.id))) { dup++; continue; }
        f.verifMail = false;
        f.category = '';
        f.addedAt = Date.now();
        list.push(f);
        existing.add(String(f.id));
        added++;
      }
      await kv.set(KEY, list);
      return res.json({ ok: true, added, dup, notfound: Math.max(0, distinct - found.length) });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      list = list.filter((a) => String(a.id) !== id);
      await kv.set(KEY, list);
      return res.json({ ok: true });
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
      await kv.set(KEY, list);
      return res.json({ ok: true });
    }

    // action lain (mis. 'ping' dari validasi login) -> cukup lolos auth
    return res.json({ ok: true });
  }

  res.status(405).json({ error: 'method' });
}
