// ---------- İlerleme modülü (MMO tarzı): görevler, rozetler, unvanlar, yetenekler ----------
// Tanımlar ilerleme-tanim.js'de. Bu dosya sayaçları tutar, görev ve rozet ödüllerini yazar, yetenek geliştirmeyi yürütür.
// Görev ve rozet ödülü yalnızca yıldız tozudur; XP'ye dokunulmaz (Kural 1, 16).
import {GUNLUK, GUNLUK_SAYI, HAFTALIK, HAFTALIK_SAYI, ROZETLER, UNVANLAR, YETENEKLER} from './ilerleme-tanim.js';
import {levelOf, gun} from './kurallar.js';
import {denetle} from './denetim.js';

// Dönemler: günlük (Türkiye günü), haftalık (pazartesi başlar), toplam
export function donemler(t = Date.now()) {
  const g = gun(t), d = new Date(g + 'T00:00:00Z');
  const pzt = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  return {g: 'g:' + g, h: 'h:' + pzt, t: 't', gunBitis: d.getTime() + 864e5 - 3 * 3600e3, haftaBitis: Date.parse(pzt + 'T00:00:00Z') + 7 * 864e5 - 3 * 3600e3};
}
const ARTIR = `INSERT INTO sayac (hesap_id, donem, anahtar, n) VALUES (?, ?, ?, ?) ON CONFLICT(hesap_id, donem, anahtar) DO UPDATE SET n = n + excluded.n`;

// Bir sayacı günlük, haftalık ve toplamda artır. Hata olursa sohbet akışını bozmasın diye sessizce geçer.
export async function sayacArt(db, hesapId, anahtarlar, n = 1) {
  if (!hesapId) return;
  const d = donemler(), q = [];
  for (const a of [].concat(anahtarlar)) for (const p of [d.g, d.h, d.t]) q.push(db.prepare(ARTIR).bind(hesapId, p, a, n));
  try { await db.batch(q); } catch (e) { console.log('sayac', e.message); }
}
// "gun" sayacı: günde yalnızca bir kez
export async function gunSay(db, hesapId) {
  if (!hesapId) return;
  const d = donemler();
  try {
    const r = await db.prepare(`INSERT INTO sayac (hesap_id, donem, anahtar, n) VALUES (?, ?, 'gun', 1) ON CONFLICT DO NOTHING RETURNING n`).bind(hesapId, d.g).first();
    if (r) await db.batch([d.h, d.t].map(p => db.prepare(ARTIR).bind(hesapId, p, 'gun', 1)));
  } catch (e) { console.log('gun', e.message); }
}

// Kişiye ve döneme göre sabit seçim: aynı gün hep aynı görevler
function sec(hesapId, donem, havuz, sayi) {
  const ks = Object.keys(havuz), out = [];
  let h = 0; for (const c of hesapId + donem) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  while (out.length < Math.min(sayi, ks.length)) { h = (h * 1103515245 + 12345) >>> 0; const k = ks[h % ks.length]; if (!out.includes(k)) out.push(k); }
  return out;
}
const sartTamam = (s, L, toplam, rozetler) =>
  s.level !== undefined ? L >= s.level : s.rozet ? rozetler.has(s.rozet) : (toplam[s.sayac] || 0) >= s.hedef;

// Yetenek kademesi: geliştirme süresi dolduysa bir üst kademeye geçir
function yetenekOku(satir, id, simdi = Date.now()) {
  const y = YETENEKLER[id];
  let kademe = satir ? satir.kademe : 0, gelisen = satir ? satir.gelisen : null;
  if (gelisen && gelisen <= simdi) { kademe = Math.min(kademe + 1, y.kademeler.length); gelisen = null; }
  return {kademe, gelisen, notu: satir ? satir.notu : null, degisti: !!(satir && satir.gelisen && !gelisen)};
}
// Canlı meydan için: kişinin kalıcı varlık kademesindeki değerler (yoksa null)
export async function kaliciVarlik(db, hesapId) {
  const s = await db.prepare(`SELECT * FROM yetenek WHERE hesap_id = ? AND yetenek = 'kalici-varlik'`).bind(hesapId).first().catch(() => null);
  const o = yetenekOku(s, 'kalici-varlik');
  if (!o.kademe) return null;
  const k = YETENEKLER['kalici-varlik'].kademeler[o.kademe - 1];
  return {kademe: o.kademe, uzakta: k.uzakta, bekleyen: k.bekleyen, notu: k.not ? o.notu || '' : ''};
}
export const unvanAdi = id => (UNVANLAR[id] || UNVANLAR.yolcu).ad;

// Bütün ilerleme durumu. Biten görev ve kazanılan rozetlerin ödülü burada yazılır (toplanmayı bekler).
export async function ilerlemeDurum(db, hesap) {
  const d = donemler(), simdi = Date.now();
  await gunSay(db, hesap.id);
  const [k, say, odul, roz, yet] = await db.batch([
    db.prepare('SELECT xp, unvan FROM karakter WHERE hesap_id = ?').bind(hesap.id),
    db.prepare('SELECT donem, anahtar, n FROM sayac WHERE hesap_id = ? AND donem IN (?, ?, ?)').bind(hesap.id, d.g, d.h, d.t),
    db.prepare('SELECT donem, kaynak, toz, toplandi FROM odul WHERE hesap_id = ? AND (donem IN (?, ?, ?) OR toplandi = 0)').bind(hesap.id, d.g, d.h, 'r'),
    db.prepare('SELECT rozet, zaman FROM rozet WHERE hesap_id = ?').bind(hesap.id),
    db.prepare('SELECT * FROM yetenek WHERE hesap_id = ?').bind(hesap.id),
  ]);
  if (!k.results[0]) return {durum: 403, hata: 'Önce karakterini kur.'};
  const L = levelOf(k.results[0].xp);
  const S = {[d.g]: {}, [d.h]: {}, t: {}};
  for (const r of say.results) S[r.donem][r.anahtar] = r.n;
  const odulVar = new Map(odul.results.map(r => [r.donem + '|' + r.kaynak, r]));
  const yeniOdul = [], yeniRozet = [];

  const gorevler = (donem, havuz, sayi, bitis) => sec(hesap.id, donem, havuz, sayi).map(id => {
    const g = havuz[id], n = Math.min(S[donem][g.sayac] || 0, g.hedef), bitti = n >= g.hedef;
    const o = odulVar.get(donem + '|' + id);
    if (bitti && !o) yeniOdul.push([donem, id, g.toz]);
    return {id, ad: g.ad, ikon: g.ikon, n, hedef: g.hedef, toz: g.toz, bitti, toplandi: !!(o && o.toplandi), bitis};
  });
  const gunluk = gorevler(d.g, GUNLUK, GUNLUK_SAYI, d.gunBitis), haftalik = gorevler(d.h, HAFTALIK, HAFTALIK_SAYI, d.haftaBitis);

  const sahip = new Map(roz.results.map(r => [r.rozet, r.zaman]));
  for (const [id, r] of Object.entries(ROZETLER)) if (!sahip.has(id) && sartTamam(r.sart, L, S.t, sahip)) { sahip.set(id, simdi); yeniRozet.push(id); }
  const rozetler = Object.entries(ROZETLER).map(([id, r]) => {
    const o = odulVar.get('r|' + id);
    return {id, ad: r.ad, aciklama: r.aciklama, ikon: r.ikon, toz: r.toz, zaman: sahip.get(id) || null,
      ilerleme: r.sart.sayac ? {n: Math.min(S.t[r.sart.sayac] || 0, r.sart.hedef), hedef: r.sart.hedef} : {n: Math.min(L, r.sart.level), hedef: r.sart.level},
      toplandi: !!(o && o.toplandi) || (sahip.has(id) && !o && !yeniRozet.includes(id))};
  });
  const unvanlar = Object.entries(UNVANLAR).map(([id, u]) => ({id, ad: u.ad, ikon: u.ikon, acik: sartTamam(u.sart, L, S.t, sahip),
    sart: u.sart.level !== undefined ? `Level ${u.sart.level}` : `“${(ROZETLER[u.sart.rozet] || {}).ad}” rozeti`}));

  const yetSatir = new Map(yet.results.map(r => [r.yetenek, r]));
  const yazYet = [];
  const yetenekler = Object.entries(YETENEKLER).map(([id, y]) => {
    const o = yetenekOku(yetSatir.get(id), id, simdi);
    if (o.degisti) yazYet.push(db.prepare('UPDATE yetenek SET kademe = ?, gelisen = NULL WHERE hesap_id = ? AND yetenek = ?').bind(o.kademe, hesap.id, id));
    const sonraki = y.kademeler[o.kademe];
    return {id, ad: y.ad, aciklama: y.aciklama, ikon: y.ikon, kademe: o.kademe, enUst: y.kademeler.length, gelisen: o.gelisen, notu: o.notu || '',
      kademeler: y.kademeler, simdiki: o.kademe ? y.kademeler[o.kademe - 1] : null,
      sonraki: sonraki ? {...sonraki, acik: L >= sonraki.lv} : null};
  });

  // Yeni ödüller ve rozetler: aynı anda iki istek gelse de UNIQUE anahtar bir kez yazdırır
  const q = [...yazYet];
  for (const [donem, id, toz] of yeniOdul) q.push(db.prepare('INSERT OR IGNORE INTO odul (hesap_id, donem, kaynak, toz, toplandi, zaman) VALUES (?, ?, ?, ?, 0, ?)').bind(hesap.id, donem, id, toz, simdi));
  for (const id of yeniRozet) q.push(db.prepare('INSERT OR IGNORE INTO rozet (hesap_id, rozet, zaman) VALUES (?, ?, ?)').bind(hesap.id, id, simdi),
    db.prepare('INSERT OR IGNORE INTO odul (hesap_id, donem, kaynak, toz, toplandi, zaman) VALUES (?, ?, ?, ?, 0, ?)').bind(hesap.id, 'r', id, ROZETLER[id].toz, simdi));
  if (q.length) await db.batch(q);
  if (yeniOdul.length) await sayacArt(db, hesap.id, 'gorev', yeniOdul.length);

  const bekleyenToz = odul.results.filter(r => !r.toplandi).reduce((t, r) => t + r.toz, 0) + yeniOdul.reduce((t, o) => t + o[2], 0) + yeniRozet.reduce((t, id) => t + ROZETLER[id].toz, 0);
  return {durum: 200, level: L, unvan: k.results[0].unvan || 'yolcu', gunluk, haftalik, rozetler, unvanlar, yetenekler, bekleyenToz,
    yeniRozet: yeniRozet.map(id => ROZETLER[id].ad), simdi};
}

// Biten görev ve rozetlerin tozunu topla (istemci kendi yıldız tozuna ekler, sunucuda da karakter.toz artar)
export async function oduluTopla(db, hesap) {
  const r = await db.prepare('UPDATE odul SET toplandi = 1 WHERE hesap_id = ? AND toplandi = 0 RETURNING toz').bind(hesap.id).all();
  const toz = r.results.reduce((t, x) => t + x.toz, 0);
  if (toz) await db.prepare('UPDATE karakter SET toz = toz + ? WHERE hesap_id = ?').bind(toz, hesap.id).run();
  return {durum: 200, toz};
}

export async function unvanSec(db, hesap, g) {
  const id = String((g && g.id) || '');
  const d = await ilerlemeDurum(db, hesap);
  if (d.durum !== 200) return d;
  const u = d.unvanlar.find(x => x.id === id);
  if (!u) return {durum: 404, hata: 'Böyle bir unvan yok.'};
  if (!u.acik) return {durum: 403, hata: `Bu unvan için ${u.sart} gerekli.`};
  await db.prepare('UPDATE karakter SET unvan = ? WHERE hesap_id = ?').bind(id, hesap.id).run();
  return {durum: 200, unvan: id, ad: u.ad};
}

// "Geliştir": bir sonraki kademe gelistirme dakikası sonra açılır. Aynı anda tek geliştirme.
export async function yetenekGelistir(db, hesap, g) {
  const id = String((g && g.id) || ''), y = YETENEKLER[id];
  if (!y) return {durum: 404, hata: 'Böyle bir yetenek yok.'};
  const k = await db.prepare('SELECT xp, toz FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 403, hata: 'Önce karakterini kur.'};
  const o = yetenekOku(await db.prepare('SELECT * FROM yetenek WHERE hesap_id = ? AND yetenek = ?').bind(hesap.id, id).first(), id);
  if (o.gelisen) return {durum: 409, hata: 'Geliştirme zaten sürüyor.'};
  const s = y.kademeler[o.kademe];
  if (!s) return {durum: 409, hata: 'Bu yetenek en üst kademede.'};
  if (levelOf(k.xp) < s.lv) return {durum: 403, hata: `Bu geliştirme level ${s.lv}'de açılır.`};
  if (s.toz && k.toz < s.toz) return {durum: 403, hata: `Bu geliştirme ✦ ${s.toz} yıldız tozu ister.`};
  const bitis = Date.now() + s.gelistirme * 60e3;
  await db.batch([
    db.prepare(`INSERT INTO yetenek (hesap_id, yetenek, kademe, gelisen) VALUES (?, ?, ?, ?)
      ON CONFLICT(hesap_id, yetenek) DO UPDATE SET kademe = excluded.kademe, gelisen = excluded.gelisen`).bind(hesap.id, id, o.kademe, bitis),
    ...(s.toz ? [db.prepare('UPDATE karakter SET toz = toz - ? WHERE hesap_id = ?').bind(s.toz, hesap.id)] : []),
  ]);
  return {durum: 200, gelisen: bitis, toz: s.toz || 0};
}

// Kalıcı varlıkta uzakta notu ("Yemekteyim, birazdan dönerim"). Kademe izin vermeli, denetimden geçmeli.
export async function uzaktaNotu(db, hesap, g) {
  const metin = String((g && g.metin) || '').trim().slice(0, 60);
  const v = await kaliciVarlik(db, hesap.id);
  if (!v || !YETENEKLER['kalici-varlik'].kademeler[v.kademe - 1].not) return {durum: 403, hata: 'Uzakta notu bir sonraki kademede açılır.'};
  if (metin) { const e = denetle(metin); if (e) return {durum: 400, hata: e}; }
  await db.prepare(`UPDATE yetenek SET notu = ? WHERE hesap_id = ? AND yetenek = 'kalici-varlik'`).bind(metin || null, hesap.id).run();
  return {durum: 200, notu: metin};
}
