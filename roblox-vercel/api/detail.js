// Detail profil publik Roblox untuk satu akun (berdasarkan user id).
// Semua data di sini bersumber dari API publik resmi Roblox — tidak ada
// password, IP, atau data pribadi apa pun yang disimpan/ditampilkan.

async function getJson(url, options) {
  try {
    const r = await fetch(url, options);
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  }
}

// Info dasar user: nama, display name, deskripsi, tanggal dibuat, verified badge.
async function getUser(id) {
  const d = await getJson(`https://users.roblox.com/v1/users/${encodeURIComponent(id)}`);
  if (!d || d.errors) return null;
  return {
    id: d.id,
    name: d.name,
    displayName: d.displayName || d.name,
    description: d.description || '',
    created: d.created || null,
    isBanned: !!d.isBanned,
    verifiedBadge: !!d.hasVerifiedBadge,
  };
}

// Avatar headshot.
async function getAvatar(id) {
  const d = await getJson(
    `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(id)}&size=420x420&format=Png&isCircular=false`
  );
  return d && d.data && d.data[0] ? d.data[0].imageUrl || '' : '';
}

// Game favorit (publik).
async function getFavoriteGames(id) {
  const d = await getJson(`https://games.roblox.com/v2/users/${encodeURIComponent(id)}/favorite/games?limit=25`);
  if (!d || !Array.isArray(d.data)) return [];
  return d.data.map((g) => ({ name: g.name || 'Game', id: g.id })).slice(0, 12);
}

// Badge dikelompokkan per game -> "game dimainkan" + jumlah badge.
// Maksimal 4 halaman (400 badge) biar tetap cepat.
async function getBadgeGames(id) {
  const byGame = new Map();
  let total = 0;
  let cursor = '';
  for (let page = 0; page < 4; page++) {
    const url =
      `https://badges.roblox.com/v1/users/${encodeURIComponent(id)}/badges?limit=100&sortOrder=Desc` +
      (cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');
    const d = await getJson(url);
    if (!d || !Array.isArray(d.data)) break;
    for (const b of d.data) {
      total++;
      const uni = b.awardingUniverse || {};
      const key = uni.id || uni.name || 'lain';
      const name = uni.name || 'Game tidak diketahui';
      const cur = byGame.get(key) || { name, count: 0, rootPlaceId: uni.rootPlaceId || null };
      cur.count++;
      byGame.set(key, cur);
    }
    cursor = d.nextPageCursor || '';
    if (!cursor) break;
  }
  const games = [...byGame.values()].sort((a, b) => b.count - a.count).slice(0, 12);
  return { games, totalBadges: total };
}

export default async function handler(req, res) {
  const id = String(req.query.id || '').trim();
  if (!id || !/^\d+$/.test(id)) return res.status(400).json({ error: 'bad_id' });

  const user = await getUser(id);
  if (!user) return res.status(404).json({ error: 'notfound' });

  const [avatar, favoriteGames, badgeInfo] = await Promise.all([
    getAvatar(id),
    getFavoriteGames(id),
    getBadgeGames(id),
  ]);

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.json({
    ...user,
    avatar,
    favoriteGames,
    gamesPlayed: badgeInfo.games,
    totalBadges: badgeInfo.totalBadges,
  });
}
