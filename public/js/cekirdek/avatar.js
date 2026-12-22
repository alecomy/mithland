// ---------- Avatar ----------
// Ali kararı (2026-12-18): cinsiyet sorulmaz; karakterin cinsiyeti seçilen avatardan belli olur (sunucuda kurallar.js ile aynı)
const AVATAR_CINSIYET = {insan: ['e', 'e', 'e', 'k', 'k'], elf: ['k', 'k', 'k', 'e', 'e'], kadim: ['k', 'k', 'e', 'e', 'k']};
const avCins = (race, v) => (AVATAR_CINSIYET[race] || [])[v % 5] || null;
// Küçük avatarlar (Ali isteği 2026-12-22): 128 px'e kadar gösterilenler gorseller/avatar-kucuk/ içindeki ~7 KB WebP kopyadan gelir
// (asıl PNG'ler 400 KB civarı). Asıllar silinmedi: kart ve büyük gösterimler onları kullanır. Avatar değişirse küçük kopyayı da yenile.
const avSrc = (race, v, size) => IMG(size <= 128 ? `avatar-kucuk/avatar-${race}-${v % 5 + 1}.webp` : `avatar-${race}-${v % 5 + 1}.png`);
function av(race, v, size = 40) {
  const [c] = HUES[v % 5];
  return `<img class="avi" src="${avSrc(race, v, size)}" decoding="async" width="${size}" height="${size}" alt="" style="width:${size}px;height:${size}px;box-shadow:0 0 0 1.5px ${c}">`;
}
const avImg = (race, v, x, y, d, u, col) => `<clipPath id="${u}c"><circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2}"/></clipPath><image href="${IMG(`avatar-${race}-${v % 5 + 1}.png`)}" x="${x}" y="${y}" width="${d}" height="${d}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${u}c)"/><circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2 - 1}" fill="none" stroke="${col}" stroke-width="3"/>`;
function avIn(race, v, c, l, extra) {
  return `<circle cx="24" cy="24" r="24" fill="#1C2244"/><path d="M8 46 C10 34 38 34 40 46 Z" fill="${c}"/>${extra}<circle cx="24" cy="22" r="9" fill="${l}"/><circle cx="24" cy="24" r="23" fill="none" stroke="${c}" stroke-width="1.5"/>`;
}
const badge = L => { const [n, c] = stage(L); return `<span class="badge ${c}">${n} · Lv ${L}</span>`; };
