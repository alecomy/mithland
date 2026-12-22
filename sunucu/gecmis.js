// ---------- Sohbet geçmişi (Ali isteği, 2026-12-22): katıldığın balonlar sunucudan, her cihazda aynı ----------
// Kaynak D1 mesaj tablosu (her canlı mesaj oraya da yazılır). Son 30 gün, en yeni önce, en fazla 50 yer.
// balon/baslik sütunları 2026-12-22'de eklendi: ondan önceki mesajlar galaksinin "Genel" akışı olarak görünür.
const GUN = 864e5;

export async function gecmis(db, hesap) {
  const r = await db.prepare(`SELECT yer, IFNULL(balon, 'genel') AS balon, MAX(baslik) AS baslik, COUNT(*) AS n, MAX(zaman) AS son,
      (SELECT metin FROM mesaj m2 WHERE m2.hesap_id = ?1 AND m2.yer = m.yer AND IFNULL(m2.balon, 'genel') = IFNULL(m.balon, 'genel') ORDER BY zaman DESC LIMIT 1) AS sonMetin
    FROM mesaj m WHERE hesap_id = ?1 AND zaman > ?2 GROUP BY yer, IFNULL(balon, 'genel') ORDER BY son DESC LIMIT 50`).bind(hesap.id, Date.now() - 30 * GUN).all();
  return {durum: 200, yerler: r.results.map(x => ({gx: x.yer, balon: x.balon, baslik: x.balon === 'genel' ? 'Genel' : x.baslik || 'Balon', n: x.n, son: x.son, sonMetin: x.sonMetin}))};
}
