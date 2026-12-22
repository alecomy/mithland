// ---------- Yıldız tozu, Mağaza ve haftalık skor (sunucu tarafı) ----------
// Ali isteği (2026-12-22): yıldız tozunun tek kaynağı sunucu (karakter.toz). Tarayıcı tozu yalnızca gösterir.
// Toz kazanılan ve harcanan her yer burada: oyun ödülü, günlük toplama, Mağaza alışverişi, eski tozun bir kerelik aktarımı.
// Şanslı Yonca (slot.js), görev/rozet ödülü ve yetenek geliştirme (ilerleme.js), ilk mesaj (meydan.js) da aynı karakter.toz'u kullanır.
// Her hareket toz_kayit tablosuna yazılır (kim, ne zaman, nereden, ne kadar): günlük sınırlar bu tablodan sayılır.
// Gelişim puanı (gp) da artık yalnızca sunucuda: level atlayınca puan.js ve meydan.js artırır, Mağaza burada harcar.
import {gun, levelOf, MAGAZA, EFFECT_LV, OYUNLAR, OYUN_TOZ, TOPLAMA, AKTARIM_UST, GIYIM_YERLERI} from './kurallar.js';
import {cezaSuresi} from './ceza.js';
import {donemler} from './ilerleme.js';

// Bu haftanın anahtarı: Türkiye saatiyle pazartesi (ilerleme.js ile aynı hafta)
export const hafta = (t = Date.now()) => donemler(t).h.slice(2);

// Toz ekle ya da düş: kayıt ve bakiye aynı işlemde (D1 batch tek işlemdir).
// miktarSql: eklenecek miktarı hesaplayan SQL (günlük sınır gibi). Kayıt eklenmezse (WHERE tutmazsa) bakiye de değişmez.
async function tozIsle(db, hesapId, kaynak, miktarSql, binds, kosul = '') {
  const islem = crypto.randomUUID(), simdi = Date.now(), g = gun(simdi);
  const [kayit, k] = await db.batch([
    db.prepare(`INSERT INTO toz_kayit (hesap_id, gun, kaynak, miktar, islem, zaman)
      SELECT ?1, ?2, ?3, (${miktarSql}), ?4, ?5 ${kosul ? 'WHERE ' + kosul : ''} RETURNING miktar`).bind(hesapId, g, kaynak, islem, simdi, ...binds),
    db.prepare(`UPDATE karakter SET toz = toz + IFNULL((SELECT miktar FROM toz_kayit WHERE islem = ?1), 0) WHERE hesap_id = ?2 RETURNING toz`).bind(islem, hesapId),
  ]);
  const r = kayit.results[0];
  return {eklendi: !!r, miktar: r ? r.miktar : 0, toz: (k.results[0] || {}).toz || 0};
}

// Bugün oyunlardan kazanılan toz ve günlük toplama yapıldı mı
async function bugun(db, hesapId) {
  const r = await db.prepare(`SELECT kaynak, SUM(miktar) AS n FROM toz_kayit WHERE hesap_id = ? AND gun = ? AND kaynak IN ('oyun', 'toplama') GROUP BY kaynak`).bind(hesapId, gun()).all();
  const n = Object.fromEntries(r.results.map(x => [x.kaynak, x.n]));
  return {oyun: n.oyun || 0, oyunSinir: OYUN_TOZ.gunluk, toplama: 'toplama' in n};
}

// Cüzdan: /api/ben ile birlikte gider. Toz, gelişim puanı, sahip olunan eşyalar, takılanlar, bugünkü oyun tozu
export async function cuzdan(db, hesapId) {
  const [k, e, b] = await Promise.all([
    db.prepare('SELECT toz, gp, giyim FROM karakter WHERE hesap_id = ?').bind(hesapId).first(),
    db.prepare('SELECT esya FROM esya WHERE hesap_id = ?').bind(hesapId).all(),
    bugun(db, hesapId),
  ]);
  if (!k) return null;
  return {toz: k.toz, gp: k.gp, esyalar: e.results.map(x => x.esya), giyim: giyimOku(k.giyim), bugun: b,
    aktarildi: !!(await db.prepare(`SELECT 1 FROM toz_kayit WHERE hesap_id = ? AND kaynak = 'aktarim' LIMIT 1`).bind(hesapId).first())};
}
export function giyimOku(metin) { try { const g = JSON.parse(metin || '{}'); return g && typeof g === 'object' ? g : {}; } catch (e) { return {}; } }

// Oyun bitti: toz ödülü (günde en fazla OYUN_TOZ.gunluk), günlük toplama ödülü, haftalık skor
// Skor tarayıcıda hesaplanır; burada oyunun en yüksek skoruyla sınırlanır.
export async function oyunBitti(db, hesap, g) {
  const oyun = OYUNLAR[g && g.oyun];
  if (!oyun) return {durum: 400, hata: 'Bilinmeyen oyun.'};
  const skor = Math.max(0, Math.min(oyun.ust, Math.floor(+g.skor || 0)));
  const kazandi = !!g.kazandi && skor >= oyun.kazanma;
  const ceza = await cezaSuresi(db, hesap.id);
  const h = hafta(), simdi = Date.now();
  // Haftalık skor: en iyi skor, oynama ve kazanma sayısı (iki kişilik oyunlarda sıralama kazanılan düelloya göre)
  await db.prepare(`INSERT INTO skor (hesap_id, oyun, hafta, en_iyi, oynama, kazanma, zaman) VALUES (?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT(hesap_id, oyun, hafta) DO UPDATE SET en_iyi = MAX(en_iyi, excluded.en_iyi), oynama = oynama + 1, kazanma = kazanma + excluded.kazanma,
    zaman = CASE WHEN excluded.en_iyi > en_iyi THEN excluded.zaman ELSE zaman END`).bind(hesap.id, g.oyun, h, skor, kazandi ? 1 : 0, simdi).run();
  if (ceza) {
    const c = await cuzdan(db, hesap.id);
    return {durum: 200, toz: c.toz, oyunToz: 0, toplamaToz: 0, bugun: c.bugun, not: 'Cezan sürerken oyunlar yıldız tozu vermez.'};
  }
  let toplamaToz = 0;
  if (g.gunluk && g.oyun === 'toz') {   // Kural 16: günde bir kez toplama ödülü, oyun tozundan ayrı
    const t = await tozIsle(db, hesap.id, 'toplama', 'MIN(?6, ?7)', [TOPLAMA.ust, skor * TOPLAMA.yildiz],
      `NOT EXISTS (SELECT 1 FROM toz_kayit WHERE hesap_id = ?1 AND gun = ?2 AND kaynak = 'toplama')`);
    toplamaToz = t.miktar;
  }
  const iste = OYUN_TOZ.oyna + (kazandi ? OYUN_TOZ.kazan : 0);
  const o = await tozIsle(db, hesap.id, 'oyun',
    `MAX(0, MIN(?6, ?7 - IFNULL((SELECT SUM(miktar) FROM toz_kayit WHERE hesap_id = ?1 AND gun = ?2 AND kaynak = 'oyun'), 0)))`, [iste, OYUN_TOZ.gunluk]);
  return {durum: 200, toz: o.toz, oyunToz: o.miktar, toplamaToz, kazandi, bugun: await bugun(db, hesap.id)};
}

// Mağaza: yıldız tozu ya da gelişim puanıyla eşya al. Fiyat ve level sınırı yalnızca sunucudaki listeden okunur.
export async function magazaAl(db, hesap, g) {
  const id = String((g && g.esya) || ''), e = MAGAZA[id];
  if (!e) return {durum: 400, hata: 'Böyle bir eşya yok.'};
  const k = await db.prepare('SELECT xp, toz, gp FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 403, hata: 'Önce karakterini kur.'};
  const L = levelOf(k.xp), lv = e.lv || (e.tur === 'fx' ? EFFECT_LV : 0);
  if (L < lv) return {durum: 403, hata: `Bu eşya level ${lv}'te açılır.`};
  const var_ = await db.prepare('SELECT 1 FROM esya WHERE hesap_id = ? AND esya = ?').bind(hesap.id, id).first();
  if (var_) return {durum: 409, hata: 'Bu eşya zaten sende.'};
  if (e.toz) {
    // Önce toz düşer (yeterliyse), aynı işlemde eşya yazılır. İki istek aynı anda gelse de toz eksiye düşmez, eşya iki kez alınmaz.
    const islem = crypto.randomUUID(), simdi = Date.now();
    const [kayit, , kk] = await db.batch([
      db.prepare(`INSERT INTO toz_kayit (hesap_id, gun, kaynak, miktar, islem, zaman)
        SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE (SELECT toz FROM karakter WHERE hesap_id = ?1) >= ?7
        AND NOT EXISTS (SELECT 1 FROM esya WHERE hesap_id = ?1 AND esya = ?8) RETURNING miktar`).bind(hesap.id, gun(simdi), 'magaza:' + id, -e.toz, islem, simdi, e.toz, id),
      db.prepare(`INSERT OR IGNORE INTO esya (hesap_id, esya, zaman) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM toz_kayit WHERE islem = ?4)`).bind(hesap.id, id, simdi, islem),
      db.prepare(`UPDATE karakter SET toz = toz + IFNULL((SELECT miktar FROM toz_kayit WHERE islem = ?1), 0) WHERE hesap_id = ?2 RETURNING toz, gp`).bind(islem, hesap.id),
    ]);
    if (!kayit.results[0]) return {durum: 403, hata: 'Yıldız tozun yetmiyor.'};
    const s = kk.results[0];
    return {durum: 200, esya: id, toz: s.toz, gp: s.gp, giyim: await otomatikGiy(db, hesap.id, id)};
  }
  // Gelişim puanıyla (Kural 17)
  const simdi = Date.now();
  const [d, , kk] = await db.batch([
    db.prepare(`UPDATE karakter SET gp = gp - ?1 WHERE hesap_id = ?2 AND gp >= ?1 AND NOT EXISTS (SELECT 1 FROM esya WHERE hesap_id = ?2 AND esya = ?3) RETURNING gp`).bind(e.gp, hesap.id, id),
    db.prepare(`INSERT OR IGNORE INTO esya (hesap_id, esya, zaman) SELECT ?1, ?2, ?3 WHERE changes() > 0`).bind(hesap.id, id, simdi),
    db.prepare('SELECT toz, gp FROM karakter WHERE hesap_id = ?').bind(hesap.id),
  ]);
  if (!d.results[0]) return {durum: 403, hata: 'Gelişim puanın yetmiyor.'};
  const s = kk.results[0];
  return {durum: 200, esya: id, toz: s.toz, gp: s.gp, giyim: await otomatikGiy(db, hesap.id, id)};
}

// Yeni alınan eşya kendi yerine takılır (eski davranış: alınan efekt hemen karta takılırdı)
async function otomatikGiy(db, hesapId, id) {
  const e = MAGAZA[id];
  if (e.tur === 'oda') return undefined;
  const k = await db.prepare('SELECT giyim FROM karakter WHERE hesap_id = ?').bind(hesapId).first();
  const gy = giyimOku(k && k.giyim);
  if (GIYIM_YERLERI[e.tur] === 'tek') gy[e.tur] = id; else gy[e.tur] = true;
  await db.prepare('UPDATE karakter SET giyim = ? WHERE hesap_id = ?').bind(JSON.stringify(gy), hesapId).run();
  return gy;
}

// Takılı eşyaları değiştir: {yer, esya} (esya null = çıkar). Yalnızca sahip olunan eşya takılır.
export async function giy(db, hesap, g) {
  const yer = String((g && g.yer) || '');
  if (!(yer in GIYIM_YERLERI)) return {durum: 400, hata: 'Bilinmeyen yer.'};
  const k = await db.prepare('SELECT giyim FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 403, hata: 'Önce karakterini kur.'};
  const gy = giyimOku(k.giyim), id = g.esya == null ? null : String(g.esya);
  if (id) {
    if (!MAGAZA[id] || MAGAZA[id].tur !== yer) return {durum: 400, hata: 'Bu eşya oraya takılmaz.'};
    if (!(await db.prepare('SELECT 1 FROM esya WHERE hesap_id = ? AND esya = ?').bind(hesap.id, id).first())) return {durum: 403, hata: 'Bu eşya sende yok.'};
    gy[yer] = GIYIM_YERLERI[yer] === 'tek' ? id : true;
  } else delete gy[yer];
  await db.prepare('UPDATE karakter SET giyim = ? WHERE hesap_id = ?').bind(JSON.stringify(gy), hesap.id).run();
  return {durum: 200, giyim: gy};
}

// Bir kerelik aktarım: bu değişiklikten önce tarayıcıda biriken toz ve alınmış eşyalar hesaba geçer.
// Tarayıcıdaki sayı değiştirilebildiği için toz AKTARIM_UST ile sınırlı (TAHMİN, Ali onayı bekler). Hesap başına bir kez.
export async function tozAktar(db, hesap, g) {
  const yerel = Math.max(0, Math.floor(+(g && g.toz) || 0));
  const k = await db.prepare('SELECT toz FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 403, hata: 'Önce karakterini kur.'};
  // Slot ve görev ödülleri hem sunucuya hem tarayıcıya yazılıyordu: sunucudaki kadarı zaten hesapta, yalnızca fazlası aktarılır
  const fark = Math.min(AKTARIM_UST, Math.max(0, yerel - k.toz));
  const t = await tozIsle(db, hesap.id, 'aktarim', '?6', [fark], `NOT EXISTS (SELECT 1 FROM toz_kayit WHERE hesap_id = ?1 AND kaynak = 'aktarim')`);
  if (!t.eklendi) return {durum: 409, hata: 'Aktarım daha önce yapıldı.', toz: t.toz};
  const esyalar = (Array.isArray(g.esyalar) ? g.esyalar : []).map(String).filter(id => MAGAZA[id] && MAGAZA[id].toz).slice(0, 20);   // yalnızca tozla alınan süsler
  if (esyalar.length) await db.batch(esyalar.map(id => db.prepare('INSERT OR IGNORE INTO esya (hesap_id, esya, zaman) VALUES (?, ?, ?)').bind(hesap.id, id, Date.now())));
  return {durum: 200, toz: t.toz, aktarilan: t.miktar, esyalar};
}

// İlk mesaj ödülü (Kural 7): hesap başına bir kez. meydan.js ilk mesajda çağırır.
export const ilkMesajTozu = (db, hesapId, miktar) =>
  tozIsle(db, hesapId, 'ilk', '?6', [miktar], `NOT EXISTS (SELECT 1 FROM toz_kayit WHERE hesap_id = ?1 AND kaynak = 'ilk')`);

// Haftalık skor tablosu: bir oyunun bu haftaki ilk 20'si ve senin sıran
export async function skorTablosu(db, hesap, oyunId, h = hafta()) {
  const oyun = OYUNLAR[oyunId];
  if (!oyun) return {durum: 400, hata: 'Bilinmeyen oyun.'};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(h)) h = hafta();
  const sira = oyun.ikili ? 'kazanma' : 'en_iyi';
  const r = await db.prepare(`SELECT s.hesap_id, s.${sira} AS skor, s.oynama, k.nick, k.irk, k.avatar, k.xp FROM skor s JOIN karakter k ON k.hesap_id = s.hesap_id
    WHERE s.oyun = ? AND s.hafta = ? AND s.${sira} > 0 ORDER BY s.${sira} DESC, s.zaman ASC LIMIT 20`).bind(oyunId, h).all();
  const satirlar = r.results.map(x => ({nick: x.nick, irk: x.irk, av: x.avatar, level: levelOf(x.xp), skor: x.skor, oynama: x.oynama, ben: !!hesap && x.hesap_id === hesap.id}));
  let ben = null;
  if (hesap) {
    const m = await db.prepare(`SELECT ${sira} AS skor, oynama, zaman FROM skor WHERE hesap_id = ? AND oyun = ? AND hafta = ?`).bind(hesap.id, oyunId, h).first();
    if (m) {
      const ust = await db.prepare(`SELECT COUNT(*) AS n FROM skor WHERE oyun = ? AND hafta = ? AND (${sira} > ? OR (${sira} = ? AND zaman < ?))`).bind(oyunId, h, m.skor, m.skor, m.zaman).first('n');
      ben = {skor: m.skor, oynama: m.oynama, sira: ust + 1};
    }
  }
  return {durum: 200, oyun: oyunId, hafta: h, satirlar, ben};
}
