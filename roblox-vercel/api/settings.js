import { Redis } from '@upstash/redis';

const KEY = 'settings';
const ALLOWED = ['displayName', 'username', 'id', 'profile'];
const DEFAULT = {
  order: ['displayName', 'username', 'id'],
  copyButtons: [
    { label: 'USN', field: 'username' },
    { label: 'ID', field: 'id' },
    { label: 'Profil', field: 'profile' },
  ],
};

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

export default async function handler(req, res) {
  const redis = getRedis();

  if (req.method === 'GET') {
    if (!redis) return res.json(DEFAULT);
    try {
      const s = await redis.get(KEY);
      return res.json(s || DEFAULT);
    } catch (e) {
      return res.json(DEFAULT);
    }
  }

  if (req.method === 'POST') {
    if (!process.env.ADMIN_PASS) {
      return res.status(500).json({ error: 'noadmin', detail: 'ADMIN_PASS belum di-set.' });
    }
    if ((req.headers['x-admin'] || '') !== process.env.ADMIN_PASS) {
      return res.status(401).json({ error: 'auth' });
    }
    if (!redis) {
      return res.status(500).json({ error: 'kv', detail: 'Database belum terhubung.' });
    }
    const b = req.body || {};
    const order = (Array.isArray(b.order) ? b.order : []).filter((f) => ALLOWED.includes(f));
    const copyButtons = (Array.isArray(b.copyButtons) ? b.copyButtons : [])
      .filter((x) => x && ALLOWED.includes(x.field))
      .map((x) => ({ label: String(x.label || '').slice(0, 20) || x.field, field: x.field }))
      .slice(0, 6);
    const settings = {
      order: order.length ? order : DEFAULT.order,
      copyButtons,
    };
    try {
      await redis.set(KEY, settings);
    } catch (e) {
      return res.status(500).json({ error: 'kv', detail: e.message || String(e) });
    }
    return res.json({ ok: true, settings });
  }

  res.status(405).json({ error: 'method' });
}
