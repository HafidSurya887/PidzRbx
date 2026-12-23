import { kv } from '@vercel/kv';
import { robloxLookup } from './lookup.js';

const KEY = 'accounts';

export default async function handler(req, res) {
  // ---- GET: daftar akun (publik) ----
  if (req.method === 'GET') {
    const list = (await kv.get(KEY)) || [];
    return res.json(list);
  }

  // ---- POST: aksi admin (butuh password) ----
  if (req.method === 'POST') {
    const pass = req.headers['x-admin'] || '';
    if (pass !== process.env.ADMIN_PASS) {
      return res.status(401).json({ error: 'auth' });
    }

    const body = req.body || {};
    const action = body.action;
    let list = (await kv.get(KEY)) || [];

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

    return res.json({ error: 'unknown_action' });
  }

  res.status(405).json({ error: 'method' });
}
