// Ambil data publik Roblox dari username (satu / banyak sekaligus)

export async function robloxLookup(username) {
  const out = await robloxLookupMany([username]);
  return out[0] || null;
}

// Terima array username -> array info ({id,name,displayName,verifiedBadge,avatar})
// Diproses per 50 biar 1 request bisa banyak username (hemat & cepat).
export async function robloxLookupMany(usernames) {
  const clean = [...new Set(usernames.map((s) => String(s).trim()).filter(Boolean))];
  const found = [];

  for (let i = 0; i < clean.length; i += 50) {
    const chunk = clean.slice(i, i + 50);
    try {
      const r1 = await fetch('https://users.roblox.com/v1/usernames/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: chunk, excludeBannedUsers: false }),
      });
      const d1 = await r1.json();
      if (d1.data) {
        for (const u of d1.data) {
          found.push({
            id: u.id,
            name: u.name,
            displayName: u.displayName || u.name,
            verifiedBadge: !!u.hasVerifiedBadge,
            avatar: '',
          });
        }
      }
    } catch (_) {}
  }

  // Avatar headshot, juga per 50 id sekaligus
  for (let i = 0; i < found.length; i += 50) {
    const chunk = found.slice(i, i + 50);
    const ids = chunk.map((f) => f.id).join(',');
    try {
      const r2 = await fetch(
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${ids}&size=420x420&format=Png&isCircular=false`
      );
      const d2 = await r2.json();
      const map = {};
      if (d2.data) for (const t of d2.data) map[t.targetId] = t.imageUrl;
      for (const f of chunk) f.avatar = map[f.id] || '';
    } catch (_) {}
  }

  return found;
}

export default async function handler(req, res) {
  const u = (req.query.u || '').trim();
  if (!u) return res.status(400).json({ error: 'empty' });
  try {
    const info = await robloxLookup(u);
    if (!info) return res.json({ error: 'notfound' });
    res.json(info);
  } catch (e) {
    res.status(500).json({ error: 'api' });
  }
}
