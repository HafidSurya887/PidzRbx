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

// Ikon/logo game berdasarkan universe id (publik).
async function getGameIcons(universeIds) {
  const ids = [...new Set(universeIds.filter(Boolean).map(String))];
  const map = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50).join(',');
    const d = await getJson(
      `https://thumbnails.roblox.com/v1/games/icons?universeIds=${chunk}&size=150x150&format=Png&isCircular=false`
    );
    if (d && Array.isArray(d.data)) for (const t of d.data) if (t.imageUrl) map[t.targetId] = t.imageUrl;
  }
  return map;
}

// Item avatar yang sedang dipakai (publik): nama + gambar.
async function getWornItems(id) {
  const d = await getJson(`https://avatar.roblox.com/v1/users/${encodeURIComponent(id)}/avatar`);
  if (!d || !Array.isArray(d.assets)) return [];
  const assets = d.assets
    .map((x) => ({ id: x.id, name: x.name || 'Item', type: (x.assetType && x.assetType.name) || '' }))
    .slice(0, 24);
  const ids = assets.map((a) => a.id).filter(Boolean);
  const thumbs = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50).join(',');
    const t = await getJson(
      `https://thumbnails.roblox.com/v1/assets?assetIds=${chunk}&size=150x150&format=Png&isCircular=false`
    );
    if (t && Array.isArray(t.data)) for (const it of t.data) if (it.imageUrl) thumbs[it.targetId] = it.imageUrl;
  }
  return assets.map((a) => ({ ...a, image: thumbs[a.id] || '' }));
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
      const cur = byGame.get(key) || { id: uni.id || null, name, count: 0, rootPlaceId: uni.rootPlaceId || null };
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

  const [avatar, favoriteGames, badgeInfo, worn] = await Promise.all([
    getAvatar(id),
    getFavoriteGames(id),
    getBadgeGames(id),
    getWornItems(id),
  ]);

  // Lampirkan ikon/logo game (favorit + yang dimainkan).
  const icons = await getGameIcons([
    ...favoriteGames.map((g) => g.id),
    ...badgeInfo.games.map((g) => g.id),
  ]);
  for (const g of favoriteGames) g.icon = icons[g.id] || '';
  for (const g of badgeInfo.games) g.icon = icons[g.id] || '';

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.json({
    ...user,
    avatar,
    favoriteGames,
    gamesPlayed: badgeInfo.games,
    totalBadges: badgeInfo.totalBadges,
    wornItems: worn,
  });
}
