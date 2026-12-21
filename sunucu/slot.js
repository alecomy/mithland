// ---------- Şanslı Yonca (slot-3900) sunucu tarafı ----------
// Ali isteği (2026-12-21): kredi yok; günde SLOT_HAK çevirme hakkı, kazanılan ödül kadar yıldız tozu hesaba eklenir.
// Sonuç (makara durakları) ve ödül burada hesaplanır; tarayıcı yalnızca gelen durakları canlandırır.
// Hak sayımı sayac tablosunda (donem g:<Türkiye günü>, anahtar slot_cevir), o günkü toz slot_toz. Hak her gün Türkiye saatiyle 00:00'da yenilenir.
// Misafir (oturumsuz) çeviremez: toz hesaba yazılır. Cezası süren (yeraltındaki) çeviremez: yeraltında görev ve ödül kapalı.
// ŞERİTLER, ÖDEMELER ve HATLAR public/oyunlar/slot-3900.html içindekilerle AYNI olmalı (orada çizim için kullanılır).
import {donemler} from './ilerleme.js';
import {cezaSuresi} from './ceza.js';

export const SLOT_HAK = 10;   // Ali isteği: 10 çevirme. Günde bir yenilenir (TAHMİN: diğer oyunların günlük toz sınırı gibi)
const STRIPS = [
  'LCGBLSCGLB7CLGSBCLGDLBCGSL7GCBSK',
  'GLCBGSLC7LGBCLSGCKLBGCSLB7CLGDBS',
  'CLBGL7CGSLCBLGKCLSGBLCDGBSLCG7SB'
];
const STOPS = 32;
const PAY3 = {K: 2000, D: 1000, 7: 300, S: 75, B: 40, G: 18, L: 12, C: 10};   // yıldız tozu (hat başına)
const PAY2 = {K: 5, C: 2};
const LINES = [[0, 0, 0], [-1, -1, -1], [1, 1, 1], [-1, 0, 1], [1, 0, -1]];
const mod = (a, n) => ((a % n) + n) % n;
const symbolAt = (reel, stop) => STRIPS[reel][mod(stop, STOPS)];

export function slotOdul(stops) {
  let toz = 0;
  for (const rows of LINES) {
    const s = rows.map((row, r) => symbolAt(r, stops[r] + row));
    if (s[0] === s[1] && s[1] === s[2]) { toz += PAY3[s[0]]; continue; }
    for (const k in PAY2) if (s.filter(x => x === k).length === 2) toz += PAY2[k];
  }
  return toz;
}
const randomStop = () => crypto.getRandomValues(new Uint32Array(1))[0] % STOPS;   // 2^32, 32'ye tam bölünür

async function engel(db, hesap) {
  const k = await db.prepare('SELECT toz FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 403, hata: 'Önce karakterini kur.'};
  const c = await cezaSuresi(db, hesap.id);
  if (c) return {durum: 403, hata: `Cezan sürerken çeviremezsin (${Math.ceil((c.bitis - Date.now()) / 60000)} dk).`};
  return null;
}

export async function slotDurum(db, hesap) {
  const d = donemler();
  const r = await db.prepare(`SELECT anahtar, n FROM sayac WHERE hesap_id = ? AND donem = ? AND anahtar IN ('slot_cevir', 'slot_toz')`).bind(hesap.id, d.g).all();
  const n = Object.fromEntries(r.results.map(x => [x.anahtar, x.n]));
  const e = await engel(db, hesap);
  return {durum: 200, hak: SLOT_HAK, kalan: Math.max(0, SLOT_HAK - (n.slot_cevir || 0)), bugunToz: n.slot_toz || 0, yenilenme: d.gunBitis, engel: e ? e.hata : ''};
}

export async function slotCevir(db, hesap) {
  const e = await engel(db, hesap);
  if (e) return e;
  const d = donemler();
  // Hakkı önce ayır: aynı anda gelen iki istek de 10'u aşamaz (n < SLOT_HAK değilse satır dönmez)
  const al = await db.prepare(`INSERT INTO sayac (hesap_id, donem, anahtar, n) VALUES (?, ?, 'slot_cevir', 1)
    ON CONFLICT(hesap_id, donem, anahtar) DO UPDATE SET n = n + 1 WHERE n < ${SLOT_HAK} RETURNING n`).bind(hesap.id, d.g).first();
  if (!al) return {durum: 429, hata: 'Bugünkü çevirme hakların bitti. Yarın yenilenir.', kalan: 0};
  const stops = [randomStop(), randomStop(), randomStop()], toz = slotOdul(stops);
  let bugunToz = 0;
  if (toz) {
    const [, t] = await db.batch([
      db.prepare('UPDATE karakter SET toz = toz + ? WHERE hesap_id = ?').bind(toz, hesap.id),
      db.prepare(`INSERT INTO sayac (hesap_id, donem, anahtar, n) VALUES (?, ?, 'slot_toz', ?)
        ON CONFLICT(hesap_id, donem, anahtar) DO UPDATE SET n = n + excluded.n RETURNING n`).bind(hesap.id, d.g, toz),
    ]);
    bugunToz = (t.results[0] || {}).n || toz;
  } else {
    const t = await db.prepare(`SELECT n FROM sayac WHERE hesap_id = ? AND donem = ? AND anahtar = 'slot_toz'`).bind(hesap.id, d.g).first();
    bugunToz = t ? t.n : 0;
  }
  return {durum: 200, stops, toz, kalan: SLOT_HAK - al.n, bugunToz};
}
