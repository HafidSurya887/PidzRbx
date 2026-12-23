// GET /api/lookup?u=username  ->  data publik Roblox (avatar dll)
export async function robloxLookup(username) {
  const r1 = await fetch('https://users.roblox.com/v1/usernames/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
  });
  const d1 = await r1.json();
  if (!d1.data || !d1.data.length) return null;
  const u = d1.data[0];
  let avatar = '';
  try {
    const r2 = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${u.id}&size=420x420&format=Png&isCircular=false`
    );
    const d2 = await r2.json();
    avatar = d2?.data?.[0]?.imageUrl || '';
  } catch (_) {}
  return {
    id: u.id,
    name: u.name,
    displayName: u.displayName || u.name,
    verifiedBadge: !!u.hasVerifiedBadge,
    avatar,
  };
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
