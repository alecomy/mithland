// ---------- Arkadaşlık, engelleme ve özel sohbet (Kural 10, 10.1, 22) ----------
// Özel sohbete yalnızca Lv11+ davet eder; davet edilenin levelı önemli değil. Karşı taraf kabul edince başlar.
// Aynı anda en fazla 10 özel sohbet (Lv21+ Elder sınırsız). Engellenen kişi davet gönderemez, yazamaz.
import {levelOf, OZEL_SOHBET_LV} from './kurallar.js';
import {denetimSonuc} from './denetim.js';
import {haberVer} from './kutu.js';
import {yazmaEngeli} from './ceza.js';

const ozelSinir = L => (L >= 21 ? Infinity : 10);   // istemcideki dmLimit ile aynı
const kid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const kisiOz = k => k && {nick: k.nick, irk: k.irk, av: k.avatar, xp: k.xp};
// Arkadaş çevrimiçi mi, hangi galakside (Ali isteği 2026-12-22). Yeraltındaysa (ceza) yalnızca "çevrimiçi" görünür.
// Kopan bağlantı kaydı silemezse 12 saat sonra sayılmaz.
const CEVRIMICI_SURE = 12 * 3600e3;
const durumOz = r => (r.cgx && r.ct > Date.now() - CEVRIMICI_SURE ? (r.cgx === 'yeralti' ? 'cevrimici' : r.cgx) : null);
export const RESIM_LV = 15;   // istemcideki katki-hediye.js IMG_LV ile aynı: özel sohbette resim gönderme
const RESIM_UST = 300000;     // data adresi en fazla ~300 KB (istemci 320 px JPEG yapar, ~30 KB)
const hata = (durum, metin) => ({durum, hata: metin});

// Aynı geçici nick'i birden çok kişi kullanabilir: önce kayıtlı olan, yoksa en son açılan (TODO: istemciye hesaba özel kimlik gönder)
const kisiBul = (db, nick) => db.prepare('SELECT * FROM karakter WHERE nick_k = ? ORDER BY kayitli DESC, olusma DESC LIMIT 1').bind(String(nick || '').toLocaleLowerCase('tr')).first();
const benim = (db, hesap) => db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
const engelVar = (db, a, b) => db.prepare('SELECT 1 FROM engel WHERE (eden = ? AND edilen = ?) OR (eden = ? AND edilen = ?)').bind(a, b, b, a).first();

// Kişinin bütün sosyal durumu: arkadaşlar, istekler, engellediklerin, özel sohbetler (okunmamış sayısıyla)
export async function sosyalDurum(db, hesap) {
  const ben = hesap.id;
  const [ark, eng, oz] = await db.batch([
    db.prepare(`SELECT a.kimden, a.kime, a.durum, k.nick, k.irk, k.avatar, k.xp, c.gx AS cgx, c.t AS ct FROM arkadas a
      JOIN karakter k ON k.hesap_id = CASE WHEN a.kimden = ? THEN a.kime ELSE a.kimden END
      LEFT JOIN cevrimici c ON c.hesap_id = k.hesap_id AND a.durum = 'arkadas' WHERE a.kimden = ? OR a.kime = ?`).bind(ben, ben, ben),
    db.prepare('SELECT k.nick FROM engel e JOIN karakter k ON k.hesap_id = e.edilen WHERE e.eden = ?').bind(ben),
    db.prepare(`SELECT o.*, k.nick, k.irk, k.avatar, k.xp,
      (SELECT COUNT(*) FROM ozel_mesaj m WHERE m.ozel_id = o.id AND m.hesap != ? AND m.t > CASE WHEN o.davet_eden = ? THEN o.okudu_a ELSE o.okudu_b END) AS okunmamis
      FROM ozel o JOIN karakter k ON k.hesap_id = CASE WHEN o.davet_eden = ? THEN o.davetli ELSE o.davet_eden END
      WHERE (o.davet_eden = ? OR o.davetli = ?) AND o.durum IN ('davet', 'acik') ORDER BY o.son DESC`).bind(ben, ben, ben, ben, ben),
  ]);
  const a = ark.results;
  return {
    arkadaslar: a.filter(r => r.durum === 'arkadas').map(r => ({...kisiOz(r), durum: durumOz(r)})),
    gelen: a.filter(r => r.durum === 'istek' && r.kime === ben).map(kisiOz),
    giden: a.filter(r => r.durum === 'istek' && r.kimden === ben).map(kisiOz),
    engelli: eng.results.map(r => r.nick),
    ozeller: oz.results.map(r => ({id: r.id, kisi: kisiOz(r), durum: r.durum, benDavetEttim: r.davet_eden === ben, okunmamis: r.okunmamis, son: r.son})),
  };
}

// Arkadaşlık: istek, kabul, red, sil
export async function arkadasIslem(env, db, hesap, g) {
  const ben = await benim(db, hesap), o = await kisiBul(db, g && g.nick);
  if (!ben) return hata(403, 'Önce karakterini kur.');
  if (!o || o.hesap_id === hesap.id) return hata(404, 'Kişi bulunamadı.');
  const A = hesap.id, B = o.hesap_id, simdi = Date.now();
  if (g.is === 'istek') {
    if (await engelVar(db, A, B)) return hata(403, 'Bu kişiye istek gönderilemez.');
    const ters = await db.prepare('SELECT durum FROM arkadas WHERE kimden = ? AND kime = ?').bind(B, A).first();
    if (ters) {   // karşı taraf zaten istek göndermiş: doğrudan arkadaş olun
      await db.prepare(`UPDATE arkadas SET durum = 'arkadas', zaman = ? WHERE kimden = ? AND kime = ?`).bind(simdi, B, A).run();
      await haberVer(env, B, {tip: 'sosyal', metin: `${ben.nick} artık arkadaşın.`});
      return {durum: 200, sonuc: 'arkadas'};
    }
    await db.prepare(`INSERT INTO arkadas (kimden, kime, durum, zaman) VALUES (?, ?, 'istek', ?) ON CONFLICT DO NOTHING`).bind(A, B, simdi).run();
    await haberVer(env, B, {tip: 'sosyal', metin: `${ben.nick} sana arkadaşlık isteği gönderdi.`});
    return {durum: 200, sonuc: 'istek'};
  }
  if (g.is === 'kabul') {
    const r = await db.prepare(`UPDATE arkadas SET durum = 'arkadas', zaman = ? WHERE kimden = ? AND kime = ? AND durum = 'istek'`).bind(simdi, B, A).run();
    if (!r.meta.changes) return hata(404, 'İstek bulunamadı.');
    await haberVer(env, B, {tip: 'sosyal', metin: `${ben.nick} arkadaşlık isteğini kabul etti.`});
    return {durum: 200, sonuc: 'arkadas'};
  }
  if (g.is === 'red' || g.is === 'sil') {
    await db.prepare('DELETE FROM arkadas WHERE (kimden = ? AND kime = ?) OR (kimden = ? AND kime = ?)').bind(A, B, B, A).run();
    await haberVer(env, B, {tip: 'sosyal'});
    return {durum: 200, sonuc: 'yok'};
  }
  return hata(400, 'Geçersiz işlem.');
}

// Engelle / engeli kaldır. Engelleyince arkadaşlık ve açık özel sohbet de kapanır.
export async function engelIslem(env, db, hesap, g) {
  const o = await kisiBul(db, g && g.nick);
  if (!o || o.hesap_id === hesap.id) return hata(404, 'Kişi bulunamadı.');
  const A = hesap.id, B = o.hesap_id;
  if (g.is === 'kaldir') { await db.prepare('DELETE FROM engel WHERE eden = ? AND edilen = ?').bind(A, B).run(); return {durum: 200}; }
  await db.batch([
    db.prepare('INSERT INTO engel (eden, edilen, zaman) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(A, B, Date.now()),
    db.prepare('DELETE FROM arkadas WHERE (kimden = ? AND kime = ?) OR (kimden = ? AND kime = ?)').bind(A, B, B, A),
    db.prepare(`UPDATE ozel SET durum = 'kapali' WHERE durum IN ('davet', 'acik') AND ((davet_eden = ? AND davetli = ?) OR (davet_eden = ? AND davetli = ?))`).bind(A, B, B, A),
  ]);
  await haberVer(env, B, {tip: 'sosyal'});
  return {durum: 200};
}

// Özel sohbet daveti (Kural 10: yalnızca davet eden Lv11+)
export async function ozelDavet(env, db, hesap, g) {
  const ben = await benim(db, hesap), o = await kisiBul(db, g && g.nick);
  if (!ben) return hata(403, 'Önce karakterini kur.');
  if (!o || o.hesap_id === hesap.id) return hata(404, 'Kişi bulunamadı.');
  const L = levelOf(ben.xp);
  if (L < OZEL_SOHBET_LV) return hata(403, `Özel sohbet daveti level ${OZEL_SOHBET_LV}'de açılır.`);
  if (await engelVar(db, hesap.id, o.hesap_id)) return hata(403, 'Bu kişiye davet gönderilemez.');
  const var_ = await db.prepare(`SELECT id, durum FROM ozel WHERE durum IN ('davet', 'acik') AND ((davet_eden = ? AND davetli = ?) OR (davet_eden = ? AND davetli = ?))`)
    .bind(hesap.id, o.hesap_id, o.hesap_id, hesap.id).first();
  if (var_) return {durum: 200, id: var_.id, sonuc: var_.durum};
  const n = await db.prepare(`SELECT COUNT(*) AS n FROM ozel WHERE durum IN ('davet', 'acik') AND (davet_eden = ? OR davetli = ?)`).bind(hesap.id, hesap.id).first('n');
  if (n >= ozelSinir(L)) return hata(429, 'Aynı anda özel sohbet sınırına ulaştın.');
  const id = kid(), simdi = Date.now();
  await db.prepare(`INSERT INTO ozel (id, davet_eden, davetli, durum, zaman, son, okudu_a) VALUES (?, ?, ?, 'davet', ?, ?, ?)`).bind(id, hesap.id, o.hesap_id, simdi, simdi, simdi).run();
  await haberVer(env, o.hesap_id, {tip: 'sosyal', metin: `${ben.nick} seni özel sohbete davet etti. Mesajlar sekmesinden kabul edebilirsin.`});
  return {durum: 200, id, sonuc: 'davet'};
}

const ozelAl = (db, id, hesapId) => db.prepare(`SELECT * FROM ozel WHERE id = ? AND (davet_eden = ? OR davetli = ?)`).bind(String(id || ''), hesapId, hesapId).first();

export async function ozelYanit(env, db, hesap, g) {
  const o = await ozelAl(db, g && g.id, hesap.id);
  if (!o || o.durum !== 'davet' || o.davetli !== hesap.id) return hata(404, 'Davet bulunamadı.');
  const ben = await benim(db, hesap);
  await db.prepare(`UPDATE ozel SET durum = ?, son = ?, okudu_b = ? WHERE id = ?`).bind(g.kabul ? 'acik' : 'red', Date.now(), Date.now(), o.id).run();
  await haberVer(env, o.davet_eden, {tip: 'sosyal', metin: g.kabul ? `${ben.nick} özel sohbet davetini kabul etti.` : `${ben.nick} daveti reddetti.`});
  return {durum: 200};
}

export async function ozelKapat(env, db, hesap, g) {
  const o = await ozelAl(db, g && g.id, hesap.id);
  if (!o) return hata(404, 'Sohbet bulunamadı.');
  await db.prepare(`UPDATE ozel SET durum = 'kapali' WHERE id = ?`).bind(o.id).run();
  await haberVer(env, o.davet_eden === hesap.id ? o.davetli : o.davet_eden, {tip: 'sosyal'});
  return {durum: 200};
}

// Sohbetin son 100 mesajı; açılınca okundu sayılır
export async function ozelMesajlar(env, db, hesap, id) {
  const o = await ozelAl(db, id, hesap.id);
  if (!o || o.durum !== 'acik') return hata(404, 'Sohbet bulunamadı.');
  const r = await db.prepare(`SELECT m.id, m.metin, m.t, m.resim, k.nick FROM (SELECT * FROM ozel_mesaj WHERE ozel_id = ? ORDER BY t DESC LIMIT 100) m
    JOIN karakter k ON k.hesap_id = m.hesap ORDER BY m.t`).bind(o.id).all();
  const benA = o.davet_eden === hesap.id;
  await okunduYaz(env, db, o, hesap.id);
  // karsiOkudu: karşı tarafın en son okuduğu an. Senin mesajın bundan önceyse "Görüldü" yazar (Ali isteği 2026-12-22)
  return {durum: 200, karsiOkudu: benA ? o.okudu_b : o.okudu_a, mesajlar: r.results.map(m => ({id: m.id, from: m.nick, text: m.metin, t: m.t, resim: !!m.resim || undefined}))};
}

// Okundu: zamanı yaz, karşı tarafa haber ver (sohbeti açıksa "Görüldü" hemen çıkar)
async function okunduYaz(env, db, o, hesapId) {
  const simdi = Date.now(), benA = o.davet_eden === hesapId;
  await db.prepare(`UPDATE ozel SET ${benA ? 'okudu_a' : 'okudu_b'} = ? WHERE id = ?`).bind(simdi, o.id).run();
  if (env) await haberVer(env, benA ? o.davetli : o.davet_eden, {tip: 'okundu', ozel: o.id, t: simdi});
}
export async function ozelOkudu(env, db, hesap, g) {
  const o = await ozelAl(db, g && g.id, hesap.id);
  if (!o || o.durum !== 'acik') return hata(404, 'Sohbet bulunamadı.');
  await okunduYaz(env, db, o, hesap.id);
  return {durum: 200};
}
// Yazıyor: karşı tarafa anlık haber (hiçbir şey saklanmaz). İstemci yazarken en çok 3 saniyede bir gönderir.
export async function ozelYaziyor(env, db, hesap, g) {
  const o = await ozelAl(db, g && g.id, hesap.id);
  if (!o || o.durum !== 'acik') return hata(404, 'Sohbet bulunamadı.');
  await haberVer(env, o.davet_eden === hesap.id ? o.davetli : o.davet_eden, {tip: 'yaziyor', ozel: o.id});
  return {durum: 200};
}
// Özel sohbetteki bir resim: yalnızca sohbetin iki tarafı görür
export async function ozelResim(db, hesap, mesajId) {
  const r = await db.prepare('SELECT r.tur, r.veri, r.ozel_id FROM ozel_resim r WHERE r.mesaj_id = ?').bind(String(mesajId || '')).first();
  if (!r || !(await ozelAl(db, r.ozel_id, hesap.id))) return null;
  const ikili = Uint8Array.from(atob(r.veri), c => c.charCodeAt(0));
  return new Response(ikili, {headers: {'content-type': r.tur, 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff'}});
}

export async function ozelYaz(env, db, hesap, g) {
  const o = await ozelAl(db, g && g.id, hesap.id);
  if (!o || o.durum !== 'acik') return hata(404, 'Bu özel sohbet kapalı.');
  const metin = String((g && g.metin) || '').trim().slice(0, 280);
  // Resim (Ali isteği 2026-12-22): yalnızca özel sohbette, meydanda kapalı. data:image/...;base64,... biçiminde gelir
  let resim = null;
  if (g && g.resim) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(g.resim));
    if (!m || g.resim.length > RESIM_UST) return hata(400, 'Resim çok büyük ya da okunamadı.');
    const k = await benim(db, hesap);
    if (levelOf(k.xp) < RESIM_LV) return hata(403, `Resim gönderme level ${RESIM_LV}'te açılır.`);
    resim = {tur: m[1], veri: m[2]};
  }
  if (!metin && !resim) return hata(400, 'Boş mesaj gönderilemez.');
  const karsi = o.davet_eden === hesap.id ? o.davetli : o.davet_eden;
  if (await engelVar(db, hesap.id, karsi)) return hata(403, 'Bu kişiye yazamazsın.');
  const simdi = Date.now();
  // Flood ve tekrar (TAHMİN, meydandakiyle aynı): 30 sn'de en fazla 5 mesaj, aynı mesaj 2 dk içinde bir kez
  const son = (await db.prepare('SELECT t, metin FROM ozel_mesaj WHERE ozel_id = ? AND hesap = ? ORDER BY t DESC LIMIT 5').bind(o.id, hesap.id).all()).results;
  const akis = m => ({...hata(429, m), denetim: {agir: 'kucuk', tur: 'akis', neden: m}});
  if (son[0] && simdi - son[0].t < 1500) return akis('Çok hızlı yazıyorsun, biraz yavaşla.');
  if (son.length === 5 && simdi - son[4].t < 30000) return akis('30 saniyede en fazla 5 mesaj yazabilirsin.');
  if (metin && son.some(m => m.metin === metin && simdi - m.t < 120000)) return akis('Aynı mesajı tekrar yazamazsın.');
  const engel = metin ? denetimSonuc(metin) : null;
  if (engel) return {...hata(400, engel.metin), denetim: engel.denetim};
  const ceza = await yazmaEngeli(db, hesap.id);
  if (ceza) return hata(403, ceza);
  const ben = await benim(db, hesap), id = kid();
  await db.batch([
    db.prepare('INSERT INTO ozel_mesaj (id, ozel_id, hesap, metin, t, resim) VALUES (?, ?, ?, ?, ?, ?)').bind(id, o.id, hesap.id, metin, simdi, resim ? 1 : 0),
    ...(resim ? [db.prepare('INSERT INTO ozel_resim (mesaj_id, ozel_id, tur, veri) VALUES (?, ?, ?, ?)').bind(id, o.id, resim.tur, resim.veri)] : []),
    db.prepare(`UPDATE ozel SET son = ?, ${o.davet_eden === hesap.id ? 'okudu_a' : 'okudu_b'} = ? WHERE id = ?`).bind(simdi, simdi, o.id),
  ]);
  const m = {id, from: ben.nick, text: metin, t: simdi, resim: resim ? true : undefined};
  await haberVer(env, karsi, {tip: 'ozel', ozel: o.id, m});
  return {durum: 200, m};
}
