// ---------- Şikâyet, ilk inceleme ve moderatör kararı (Kural 13, 13.1, 14) ----------
// Sınırlar (TAHMİN, istemcideki sikayet.js ile aynı): günde 5 şikâyet, aynı kişiyi günde 1 kez,
// 24 saatte 3 asılsız şikâyet → şikâyet hakkı 24 saat kapanır ve şikâyet edenin ceza kademesi artar.
// Küfür, cinsel içerik, kişisel bilgi ve link botlarca kesin bakılır: ihlal varsa ceza, yoksa asılsız.
// Tehdit, ayrımcılık, yaş şüphesi ve diğerleri moderatöre gider (Ali). Beklerken kimse kilitlenmez, asılsız sayılmaz.
import {icerikBul} from './uretilen/denetim-kelime.js';
import {cezaOku, cezaVer} from './ceza.js';
import {haberVer} from './kutu.js';

const GUNLUK = 5, AYNI_KISI = 1, ASILSIZ = 3, KILIT = 24 * 3600e3, GUN = 24 * 3600e3;
const SEBEP = {   // ad, botun kesin bakabildiği içerik türü
  kufur: ['Küfür ya da hakaret', i => i && ['küfür', 'kara liste', 'hafif'].includes(i.tur)],
  cinsel: ['Cinsel içerik', i => i && ['cinsel içerik', 'çocukların korunması'].includes(i.tur)],
  kisisel: ['Kişisel bilgi paylaşımı', i => i && i.tur === 'kişisel bilgi'],
  spam: ['Reklam, link ya da dolandırıcılık', i => i && i.tur === 'link'],
  tehdit: ['Taciz ya da tehdit', null], ayrim: ['Ayrımcı ya da nefret söylemi', null],
  cocuk: ['Reşit olmayan şüphesi', null], diger: ['Başka bir kural ihlali', null],
};
const hata = (durum, metin) => ({durum, hata: metin});
const sid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
export const moderatorMu = (env, karakter) => !!karakter && !!karakter.kayitli && String(env.MODERATORLER || '').split(',').map(s => s.trim().toLocaleLowerCase('tr')).filter(Boolean).includes(karakter.nick_k);

export async function sikayetEt(env, db, hesap, g) {
  const sebep = SEBEP[g && g.sebep];
  if (!sebep) return hata(400, 'Şikâyet sebebi seç.');
  const t = Date.now(), ben = hesap.id;
  // Mesajı bul: meydan mesajı ya da katıldığın özel sohbetteki mesaj
  let m = await db.prepare('SELECT id, hesap_id AS kim, metin FROM mesaj WHERE id = ?').bind(String(g.mesaj || '')).first(), yer = 'meydan';
  if (!m) {
    m = await db.prepare(`SELECT m.id, m.hesap AS kim, m.metin FROM ozel_mesaj m JOIN ozel o ON o.id = m.ozel_id WHERE m.id = ? AND (o.davet_eden = ? OR o.davetli = ?)`).bind(String(g.mesaj || ''), ben, ben).first();
    yer = 'ozel';
  }
  if (!m) return hata(404, 'Mesaj bulunamadı.');
  if (m.kim === ben) return hata(400, 'Kendi mesajını şikâyet edemezsin.');
  const c = await cezaOku(db, ben);
  if (c.sikayet_kilit > t) return hata(403, `Asılsız şikâyetler yüzünden şikâyet hakkın kapalı: ${Math.ceil((c.sikayet_kilit - t) / 3600e3)} saat daha.`);
  const son = (await db.prepare('SELECT edilen, mesaj, durum FROM sikayet WHERE eden = ? AND zaman > ?').bind(ben, t - GUN).all()).results;
  if (son.some(x => x.mesaj === m.id)) return hata(409, 'Bu mesajı zaten şikâyet ettin.');
  if (son.length >= GUNLUK) return hata(429, `Bugünkü şikâyet hakkın doldu (günde ${GUNLUK}).`);
  if (son.filter(x => x.edilen === m.kim).length >= AYNI_KISI) return hata(429, 'Bu kişiyi bugün zaten şikâyet ettin.');
  const yaygin = new Set([...son.map(x => x.edilen), m.kim]).size >= 4;   // 24 saatte 4+ farklı kişi: düşük öncelik

  const id = sid(), [ad, kontrol] = sebep, ic = icerikBul(m.metin);
  let durum, gerekce, kademe = null;
  if (kontrol && kontrol(ic) && !yaygin) {
    const cz = await cezaVer(db, m.kim); kademe = cz.kademe;
    durum = 'hakli'; gerekce = `İlk inceleme ihlal buldu (${ad}). Ceza kademe ${cz.kademe}: ${cz.ad}.`;
    await haberVer(env, m.kim, {tip: 'ceza', metin: `Bir mesajın şikâyet edildi ve ihlal bulundu (${ad}). Ceza: ${cz.ad}.`});
  } else if (kontrol && !ic) {
    durum = 'asilsiz'; gerekce = 'İlk incelemede mesajda ihlal görünmedi; şikâyet asılsız sayıldı, hesap etkilenmedi.';
  } else {
    durum = 'moderatorde'; gerekce = yaygin ? 'Son 24 saatte çok kişiyi şikâyet ettiğin için düşük öncelikle moderatöre bırakıldı.' : 'Bu sebep insan gözüyle incelenir; moderatöre gönderildi. Asılsız sayılmaz.';
  }
  await db.prepare(`INSERT INTO sikayet (id, eden, edilen, mesaj, yer, metin, sebep, durum, gerekce, zaman, kademe) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, ben, m.kim, m.id, yer, m.metin.slice(0, 500), g.sebep, durum, gerekce, t, kademe).run();
  let ek = '';
  if (durum === 'asilsiz' && son.filter(x => x.durum === 'asilsiz').length + 1 >= ASILSIZ) {
    const cz = await cezaVer(db, ben);
    await db.prepare('UPDATE ceza SET sikayet_kilit = ? WHERE hesap_id = ?').bind(t + KILIT, ben).run();
    ek = ` 24 saatte ${ASILSIZ}. asılsız şikâyetin: şikâyet hakkın 24 saat kapandı, ceza kademe ${cz.kademe} (${cz.ad}).`;
  }
  return {durum: 200, sonuc: durum, gerekce: gerekce + ek, kalan: GUNLUK - son.length - 1};
}

// Şikâyetlerim: son 7 gün. Şikâyet edilen kişinin adı yalnızca şikâyet edene gösterilir
export async function sikayetlerim(db, hesap) {
  const r = await db.prepare(`SELECT s.*, k.nick FROM sikayet s LEFT JOIN karakter k ON k.hesap_id = s.edilen WHERE s.eden = ? AND s.zaman > ? ORDER BY s.zaman DESC`).bind(hesap.id, Date.now() - 7 * GUN).all();
  return {durum: 200, liste: r.results.map(x => ({id: x.id, kim: x.nick, ad: SEBEP[x.sebep][0], metin: x.metin.slice(0, 80), durum: x.durum, gerekce: x.gerekce, t: x.zaman}))};
}

// Moderatör: bekleyen şikâyetler (en eski önce)
export async function modListe(db) {
  const r = await db.prepare(`SELECT s.*, a.nick AS eden_nick, b.nick AS edilen_nick FROM sikayet s LEFT JOIN karakter a ON a.hesap_id = s.eden
    LEFT JOIN karakter b ON b.hesap_id = s.edilen WHERE s.durum = 'moderatorde' ORDER BY s.zaman LIMIT 50`).all();
  return {durum: 200, liste: r.results.map(x => ({id: x.id, eden: x.eden_nick, edilen: x.edilen_nick, yer: x.yer, ad: SEBEP[x.sebep][0], metin: x.metin, t: x.zaman}))};
}

export async function modKarar(env, db, hesap, ben, g) {
  const s = await db.prepare(`SELECT * FROM sikayet WHERE id = ? AND durum = 'moderatorde'`).bind(String((g && g.id) || '')).first();
  if (!s) return hata(404, 'Şikâyet bulunamadı ya da zaten karara bağlandı.');
  const ad = SEBEP[s.sebep][0], not = String(g.not || '').trim().slice(0, 200);
  let gerekce, kademe = null;
  if (g.hakli) {
    const cz = await cezaVer(db, s.edilen); kademe = cz.kademe;
    gerekce = `Moderatör haklı buldu (${ad}). Ceza kademe ${cz.kademe}: ${cz.ad}.${not ? ' ' + not : ''}`;
    await haberVer(env, s.edilen, {tip: 'ceza', metin: `Moderatör bir mesajını ihlal saydı (${ad}). Ceza: ${cz.ad}.${not ? ' Gerekçe: ' + not : ''}`});
  } else gerekce = `Moderatör inceledi: ihlal görülmedi. Şikâyet asılsız sayılmadı.${not ? ' ' + not : ''}`;
  await db.prepare(`UPDATE sikayet SET durum = ?, gerekce = ?, karar_zaman = ?, karar_veren = ?, kademe = ? WHERE id = ?`)
    .bind(g.hakli ? 'hakli' : 'haksiz', gerekce, Date.now(), ben.nick, kademe, s.id).run();
  await haberVer(env, s.eden, {tip: 'sikayet', metin: `Şikâyetin sonuçlandı: ${gerekce}`});
  return {durum: 200};
}
