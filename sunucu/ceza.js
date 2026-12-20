// ---------- Ceza kademeleri (Kural 6, 13) ----------
// 1 uyarı · 2 susturma (10 dk) · 3 XP kesintisi (150 XP) · 4 uzaklaştırma (1 saat). İstemcideki moderasyon.js ile aynı.
// Kademe, son cezadan 30 gün temiz geçince bir düşer (TAHMİN).
import {xpFor} from './kurallar.js';
export const KADEME = ['Uyarı', 'Kısa süreli susturma (10 dk)', 'XP kesintisi (150 XP)', 'Süreli uzaklaştırma (1 saat)'];
const SUSTURMA = 10 * 60e3, UZAK = 3600e3, XP_KES = 150, DUS = 30 * 24 * 3600e3;

export async function cezaOku(db, hesapId) {
  const c = await db.prepare('SELECT * FROM ceza WHERE hesap_id = ?').bind(hesapId).first();
  if (!c) return {kademe: 0, son: 0, susturma: 0, uzak: 0, sikayet_kilit: 0};
  const dus = c.son ? Math.floor((Date.now() - c.son) / DUS) : 0;
  return {...c, kademe: Math.max(0, c.kademe - dus)};
}

// Yazabilir mi? Değilse kullanıcıya gösterilecek neden
export async function yazmaEngeli(db, hesapId) {
  const c = await cezaOku(db, hesapId), t = Date.now();
  if (c.uzak > t) return `Uzaklaştırıldın: ${Math.ceil((c.uzak - t) / 60000)} dk daha yazamazsın (Kural 6, kademe 4).`;
  if (c.susturma > t) return `Susturuldun: ${Math.ceil((c.susturma - t) / 60000)} dk daha yazamazsın (Kural 6, kademe 2).`;
  return '';
}

// Yeraltı evreni (Ali isteği 2026-12-20): susturma ya da uzaklaştırma sürerken kişi meydandan atılmaz, yeraltına ışınlanır.
// Ceza bitene kadar orada kalır, oradakilerle konuşabilir; bitince eski galaksisine döner. {bitis, ad} ya da null döner.
export const YERALTI = 'yeralti';
export async function cezaSuresi(db, hesapId) {
  const c = await cezaOku(db, hesapId), t = Date.now(), bitis = Math.max(c.uzak || 0, c.susturma || 0);
  if (bitis <= t) return null;
  return {bitis, ad: c.uzak > t ? KADEME[3] : KADEME[1]};
}
// IRC kişileri için toplu bakış: cezası süren hesap kimlikleri (Set). Tek sorgu, yalnızca okuma
export async function cezaliIrc(db, kimlikler) {
  const l = [...new Set(kimlikler)].slice(0, 90);
  if (!l.length) return new Set();
  const t = Date.now();
  const r = await db.prepare(`SELECT hesap_id FROM ceza WHERE hesap_id IN (${l.map(() => '?').join(',')}) AND (susturma > ? OR uzak > ?)`).bind(...l, t, t).all();
  return new Set(r.results.map(x => x.hesap_id));
}

// Bir kademe ceza ver. {kademe, ad, kesilen} döner
export async function cezaVer(db, hesapId) {
  const c = await cezaOku(db, hesapId), lv = Math.min(4, c.kademe + 1), t = Date.now();
  let kesilen = 0;
  if (lv === 3) {
    const k = await db.prepare('SELECT xp FROM karakter WHERE hesap_id = ?').bind(hesapId).first('xp') || 0;
    const yeni = Math.max(Math.min(k, xpFor(1)), k - XP_KES); kesilen = k - yeni;
    await db.prepare('UPDATE karakter SET xp = ? WHERE hesap_id = ?').bind(yeni, hesapId).run();
  }
  await db.prepare(`INSERT INTO ceza (hesap_id, kademe, son, susturma, uzak) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(hesap_id) DO UPDATE SET kademe = excluded.kademe, son = excluded.son, susturma = MAX(ceza.susturma, excluded.susturma), uzak = MAX(ceza.uzak, excluded.uzak)`)
    .bind(hesapId, lv, t, lv === 2 ? t + SUSTURMA : 0, lv === 4 ? t + UZAK : 0).run();
  return {kademe: lv, ad: KADEME[lv - 1], kesilen};
}
