// ---------- Puanlama (Kural 1): level yalnızca izleyicilerin sohbet kalitesi puanıyla artar ----------
// Kurallar istemcideki js/cekirdek/puan.js ile aynı: günlük sınır, aynı kişi sınırı, karşılıklı puanlaşmada ağırlık yarıya.
// Sunucu karar verdiği için istemci XP'yi kendisi artıramaz. Puanlanan mesaj sunucudaki "mesaj" tablosunda olmalı
// (canlı meydan 2. aşamada mesajları buraya yazacak).
import {CRIT, DAILY, PAIR, MUTUAL, PER, PUAN_EMOJI, GP_PER_LEVEL, weight, levelOf, gun} from './kurallar.js';

const ircMi = id => String(id).startsWith('irc:');

export async function puanVer(db, veren, g) {
  // Emojiyle puan (Ali isteği 2026-12-19): {mesaj, emoji: 'onay' | 'kalp'}. Eski ölçüt yolu da çalışır.
  const emoji = g && Object.hasOwn(PUAN_EMOJI, g.emoji) ? g.emoji : null;
  const olcut = emoji ? [emoji] : [...new Set(Array.isArray(g && g.olcutler) ? g.olcutler : [])].filter(k => CRIT.includes(k));
  if (!olcut.length) return {durum: 400, hata: 'Bir emoji seç.'};
  const m = await db.prepare('SELECT id, hesap_id, yer FROM mesaj WHERE id = ?').bind(String(g.mesaj || '')).first();
  if (!m) return {durum: 404, hata: 'Mesaj bulunamadı.'};
  if (m.yer === 'yeralti') return {durum: 400, hata: 'Yeraltı evreninde puan verilmez.'};   // Ali isteği 2026-12-20
  const alan = m.hesap_id;
  if (alan === veren.id) return {durum: 400, hata: 'Kendi mesajını puanlayamazsın.'};
  const bugun = gun();
  const [toplam, ikili, karsi, verenK] = await db.batch([
    db.prepare('SELECT COUNT(*) AS n FROM puan WHERE gun = ? AND veren = ?').bind(bugun, veren.id),
    db.prepare('SELECT COUNT(*) AS n FROM puan WHERE gun = ? AND veren = ? AND alan = ?').bind(bugun, veren.id, alan),
    db.prepare('SELECT COUNT(*) AS n FROM puan WHERE gun = ? AND veren = ? AND alan = ?').bind(bugun, alan, veren.id),
    db.prepare('SELECT xp FROM karakter WHERE hesap_id = ?').bind(veren.id),
  ]);
  if (!verenK.results[0]) return {durum: 403, hata: 'Puan vermek için önce karakterini kur.'};
  if (toplam.results[0].n >= DAILY) return {durum: 429, hata: `Bugünkü ${DAILY} puanlık sınırını doldurdun.`};
  if (ikili.results[0].n >= PAIR) return {durum: 429, hata: `Bu kişiye bugün ${PAIR} kez puan verdin, aynı kişi sınırı doldu.`};
  const vl = levelOf(verenK.results[0].xp);
  let w = weight(vl);
  const notlar = [];
  if (karsi.results[0].n >= MUTUAL) { w /= 2; notlar.push('karşılıklı puanlaşma: ağırlık yarıya indi'); }
  // Aynı klan kuralı (CLAN_SAME_W) klanlar sunucuya taşınınca eklenecek (3. aşama)
  const xp = Math.round((emoji ? PUAN_EMOJI[emoji] : olcut.length * PER) * w);
  try {
    const [, guncel] = await db.batch([
      db.prepare('INSERT INTO puan (veren, alan, mesaj, olcut, agirlik, xp, gun, zaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(veren.id, alan, m.id, olcut.join(','), w, xp, bugun, Date.now()),
      ircMi(alan)   // IRC'den yansıyan kişi: XP'si irc_xp tablosunda (hesabı yok, gelişim puanı almaz)
        ? db.prepare('INSERT INTO irc_xp (nick_k, xp) VALUES (?, ?) ON CONFLICT(nick_k) DO UPDATE SET xp = xp + excluded.xp RETURNING xp').bind(alan.slice(4), xp)
        : db.prepare('UPDATE karakter SET xp = xp + ? WHERE hesap_id = ? RETURNING xp').bind(xp, alan),
    ]);
    const yeniXp = guncel.results[0] ? guncel.results[0].xp : 0;
    const atlanan = levelOf(yeniXp) - levelOf(yeniXp - xp);   // level atlayınca gelişim puanı (GP_PER_LEVEL = 1)
    if (atlanan > 0 && !ircMi(alan)) await db.prepare('UPDATE karakter SET gp = gp + ? WHERE hesap_id = ?').bind(atlanan * GP_PER_LEVEL, alan).run();
    return {durum: 200, xp, agirlik: w, notlar, alanLevel: levelOf(yeniXp), yer: m.yer, alan, alanXp: yeniXp};
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return {durum: 409, hata: 'Bu mesajı zaten puanladın.'};
    throw e;
  }
}
