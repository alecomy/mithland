// ---------- Kayıtlı nick: e-posta onay kodu + şifre (Ali kararı 2026-12-18) ----------
// Geçici nick'le giren kişi Profil'den e-postasını ve bir şifre yazar; e-postasına 6 haneli kod gider.
// Kodu girince nick kayıtlı olur: başkası bu nick'i alamaz, sahibi her cihazdan nick + şifreyle girer.
// Şifremi unuttum: nick + e-posta → kod → yeni şifre.
// Ali kararı (2026-12-18): e-posta onayı ŞİMDİLİK KAPALI. nickKaydet() nick'i hemen kaydeder, e-posta onaysız "kurtarma" olarak
// saklanır (hesap.kurtarma). Kurtarma isteyen çok olursa kodlu akış (nickKaydetKod/Onay, sifirla*) EMAIL bağlanarak açılır.
// E-posta, Cloudflare Email Service ile gider (wrangler.jsonc "send_email", adı EMAIL). Açık değilse 503 döner.
import {ozet} from './yardim.js';
import {epostaGecerli} from './eposta.js';
import {sifreKurali, sifreOzet} from './sifre.js';

const SURE = 15 * 60e3, DENEME = 5, SAATLIK = 3;
const kodUret = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
const nickAnahtar = n => String(n || '').trim().toLocaleLowerCase('tr');

async function kodGonder(env, db, hesapId, amac, eposta, sifre, nick) {
  if (!env.EMAIL) return {durum: 503, hata: 'E-posta gönderimi henüz açılmadı. Biraz sonra yeniden dene.'};
  const simdi = Date.now();
  const say = await db.prepare('SELECT COUNT(*) n FROM eposta_istek WHERE hesap_id = ? AND t > ?').bind(hesapId, simdi - 3600e3).first('n');
  if (say >= SAATLIK) return {durum: 429, hata: 'Çok sık kod istendi. Bir saat sonra yeniden dene.'};
  const kod = kodUret();
  await db.batch([
    db.prepare('DELETE FROM eposta_istek WHERE t < ?').bind(simdi - 3600e3),
    db.prepare('INSERT INTO eposta_istek (hesap_id, t) VALUES (?, ?)').bind(hesapId, simdi),
    db.prepare(`INSERT INTO eposta_onay (hesap_id, amac, eposta, kod, sifre, bitis, deneme, zaman) VALUES (?, ?, ?, ?, ?, ?, 0, ?)
      ON CONFLICT(hesap_id, amac) DO UPDATE SET eposta = excluded.eposta, kod = excluded.kod, sifre = excluded.sifre, bitis = excluded.bitis, deneme = 0, zaman = excluded.zaman`)
      .bind(hesapId, amac, eposta, await ozet(kod), sifre, simdi + SURE, simdi),
  ]);
  const baslik = amac === 'kayit' ? `Mithland: ${nick} nick'ini kaydetme kodun` : 'Mithland: şifre yenileme kodun';
  const neden = amac === 'kayit' ? `"${nick}" nick'ini kaydetmek için` : `"${nick}" hesabının şifresini yenilemek için`;
  try {
    await env.EMAIL.send({
      to: eposta, from: env.EPOSTA_GONDEREN || 'giris@mithland.com', subject: baslik,
      text: `${neden} onay kodun: ${kod}\n\nKod 15 dakika geçerli. Bunu sen istemediysen bu e-postayı yok say.`,
      html: `<p>${neden} onay kodun:</p><p style="font-size:28px;letter-spacing:6px;font-weight:700">${kod}</p><p style="color:#666">Kod 15 dakika geçerli. Bunu sen istemediysen bu e-postayı yok say.</p>`,
    });
  } catch (e) {
    console.log('kod e-postası gönderilemedi', e && (e.code || e.message));
    return {durum: 502, hata: 'E-posta gönderilemedi. Adresi kontrol edip yeniden dene.'};
  }
  return {durum: 200};
}

// Kod doğru mu? Yanlışsa deneme sayısı artar; 5 yanlıştan sonra kod geçersiz olur.
async function kodKontrol(db, hesapId, amac, kod) {
  const o = await db.prepare('SELECT * FROM eposta_onay WHERE hesap_id = ? AND amac = ?').bind(hesapId, amac).first();
  if (!o || o.bitis < Date.now() || o.deneme >= DENEME) return {hata: 'Kodun süresi dolmuş. Yeni kod iste.'};
  if (!/^\d{6}$/.test(String(kod || '').trim()) || (await ozet(String(kod).trim())) !== o.kod) {
    await db.prepare('UPDATE eposta_onay SET deneme = deneme + 1 WHERE hesap_id = ? AND amac = ?').bind(hesapId, amac).run();
    return {hata: o.deneme + 1 >= DENEME ? 'Kod 5 kez yanlış girildi. Yeni kod iste.' : 'Kod yanlış.'};
  }
  return {o};
}

// 1. adım: geçici nick'li kişi e-posta ve şifre yazar, koda e-posta gider
export async function nickKaydetKod(env, db, hesap, g) {
  const k = await db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 400, hata: 'Önce karakterini kur.'};
  if (k.kayitli) return {durum: 409, hata: 'Nick\'in zaten kayıtlı.'};
  const eposta = String((g && g.eposta) || '').trim().toLowerCase();
  if (!epostaGecerli(eposta)) return {durum: 400, alan: 'eposta', hata: 'Geçerli bir e-posta yaz.'};
  const sh = sifreKurali(g.sifre); if (sh) return {durum: 400, alan: 'sifre', hata: sh};
  if (await db.prepare('SELECT 1 FROM karakter WHERE nick_k = ? AND kayitli = 1').bind(k.nick_k).first())
    return {durum: 409, hata: 'Bu nick\'i başka biri kaydetmiş. Başka bir nick\'le yeni hesap açman gerekir.'};
  if (await db.prepare('SELECT 1 FROM hesap WHERE eposta = ? AND id != ?').bind(eposta, hesap.id).first())
    return {durum: 409, alan: 'eposta', hata: 'Bu e-posta başka bir nick\'e bağlı.'};
  return kodGonder(env, db, hesap.id, 'kayit', eposta, await sifreOzet(g.sifre), k.nick);
}

// 2. adım: kod doğruysa e-posta ve şifre hesaba yazılır, nick kayıtlı olur
export async function nickKaydetOnay(db, hesap, g) {
  const r = await kodKontrol(db, hesap.id, 'kayit', g && g.kod);
  if (r.hata) return {durum: 400, alan: 'kod', hata: r.hata};
  try {
    await db.batch([
      db.prepare('UPDATE hesap SET eposta = ?, sifre = ? WHERE id = ?').bind(r.o.eposta, r.o.sifre, hesap.id),
      db.prepare('UPDATE karakter SET kayitli = 1 WHERE hesap_id = ?').bind(hesap.id),
      db.prepare('DELETE FROM eposta_onay WHERE hesap_id = ? AND amac = ?').bind(hesap.id, 'kayit'),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return {durum: 409, hata: 'Bu nick ya da e-posta az önce başka biri tarafından kaydedildi.'};
    throw e;
  }
  return {durum: 200};
}

// Şifremi unuttum, 1. adım: nick + e-posta eşleşirse koda e-posta gider. Eşleşmese de aynı yanıt (kim kayıtlı belli olmasın).
export async function sifirlaKod(env, db, g) {
  const nk = nickAnahtar(g && g.nick), eposta = String((g && g.eposta) || '').trim().toLowerCase();
  if (!nk || !epostaGecerli(eposta)) return {durum: 400, hata: 'Nick\'ini ve kayıtlı e-postanı yaz.'};
  const h = await db.prepare('SELECT h.id, k.nick FROM karakter k JOIN hesap h ON h.id = k.hesap_id WHERE k.nick_k = ? AND k.kayitli = 1 AND h.eposta = ?').bind(nk, eposta).first();
  if (!h) return {durum: 200};
  const r = await kodGonder(env, db, h.id, 'sifirla', eposta, null, h.nick);
  return r.durum === 429 || r.durum === 503 ? r : {durum: 200};
}

// Şifremi unuttum, 2. adım: kod doğruysa yeni şifre yazılır, oturum açılır (hesapId döner)
export async function sifirlaOnay(db, g) {
  const nk = nickAnahtar(g && g.nick);
  const sh = sifreKurali(g && g.sifre); if (sh) return {durum: 400, alan: 'sifre', hata: sh};
  const h = await db.prepare('SELECT hesap_id FROM karakter WHERE nick_k = ? AND kayitli = 1').bind(nk).first();
  if (!h) return {durum: 400, alan: 'kod', hata: 'Kodun süresi dolmuş. Yeni kod iste.'};
  const r = await kodKontrol(db, h.hesap_id, 'sifirla', g.kod);
  if (r.hata) return {durum: 400, alan: 'kod', hata: r.hata};
  await db.batch([
    db.prepare('UPDATE hesap SET sifre = ? WHERE id = ?').bind(await sifreOzet(g.sifre), h.hesap_id),
    db.prepare('DELETE FROM eposta_onay WHERE hesap_id = ? AND amac = ?').bind(h.hesap_id, 'sifirla'),
    db.prepare('DELETE FROM oturum WHERE hesap_id = ?').bind(h.hesap_id),   // eski oturumlar kapanır
  ]);
  return {durum: 200, hesapId: h.hesap_id};
}

// Onaysız kayıt (şu an kullanılan): e-posta kurtarma adresi olarak saklanır, nick hemen kayıtlı olur
export async function nickKaydet(db, hesap, g) {
  const k = await db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (!k) return {durum: 400, hata: 'Önce karakterini kur.'};
  if (k.kayitli) return {durum: 409, hata: 'Nick\'in zaten kayıtlı.'};
  const eposta = String((g && g.eposta) || '').trim().toLowerCase();
  if (!epostaGecerli(eposta)) return {durum: 400, alan: 'eposta', hata: 'Geçerli bir e-posta yaz.'};
  const sh = sifreKurali(g.sifre); if (sh) return {durum: 400, alan: 'sifre', hata: sh};
  try {
    await db.batch([
      db.prepare('UPDATE hesap SET kurtarma = ?, sifre = ? WHERE id = ?').bind(eposta, await sifreOzet(g.sifre), hesap.id),
      db.prepare('UPDATE karakter SET kayitli = 1 WHERE hesap_id = ?').bind(hesap.id),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return {durum: 409, hata: 'Bu nick\'i başka biri kaydetmiş. Başka bir nick\'le yeni hesap açman gerekir.'};
    throw e;
  }
  return {durum: 200};
}
