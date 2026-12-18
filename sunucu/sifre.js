// ---------- Rumuzla kayıt (Ali kararı 2026-12-17: kişisel veri toplanmasın, e-posta ve Google gizli) ----------
// Ali kararı (2026-12-18): herkes önce geçici nick'le girer (cihaza bağlı, aynı nick'i başkası da alabilir).
// İsteyen Profil'den e-posta + onay kodu + şifreyle nick'ini kaydeder (kayitli.js); sonra her cihazdan nick + şifreyle girer.
// Şifre sunucuda düz saklanmaz: PBKDF2-SHA256 (100.000 tur, Workers'ın üst sınırı) + kişiye özel tuz.
// Kaba kuvvet koruması: aynı rumuza 15 dakikada en çok 8 yanlış deneme.
import {kimlik, b64url} from './yardim.js';
import {karakterKur} from './hesap.js';
import {epostaGecerli} from './eposta.js';

const TUR = 100000, DENEME_SINIR = 8, DENEME_PENCERE = 15 * 60e3;
const nickAnahtar = n => String(n || '').trim().toLocaleLowerCase('tr');

export function sifreKurali(s) {
  s = String(s || '');
  if (s.length < 8) return 'Şifre en az 8 karakter olmalı.';
  if (s.length > 72) return 'Şifre en fazla 72 karakter olabilir.';
  return '';
}

async function turet(sifre, tuz, tur) {
  const anahtar = await crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: tur}, anahtar, 256));
}
const b64c = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

export async function sifreOzet(sifre) {
  const tuz = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${TUR}$${b64url(tuz)}$${b64url(await turet(sifre, tuz, TUR))}`;
}

export async function sifreDogru(sifre, kayit) {
  const [tip, tur, tuz, ozet] = String(kayit || '').split('$');
  if (tip !== 'pbkdf2' || !tuz || !ozet) return false;
  const a = await turet(String(sifre || ''), b64c(tuz), +tur), b = b64c(ozet);
  if (a.length !== b.length) return false;
  let fark = 0; for (let i = 0; i < a.length; i++) fark |= a[i] ^ b[i];   // sabit süreli karşılaştırma
  return fark === 0;
}

// Yeni kayıt: hesap + karakter birlikte açılır. Karakter kurulamazsa (nick alınmış vb.) hesap geri silinir.
// Ali kararı (2026-12-18): şifre isteğe bağlı. Şifre yazan e-posta da yazar (onaysız kurtarma adresi) ve nick hemen kayıtlı olur;
// şifre yazmayan geçici nick'le girer.
export async function rumuzKayit(db, g) {
  const sifreVar = !!(g && g.sifre);
  let eposta = null;
  if (sifreVar) {
    const sh = sifreKurali(g.sifre); if (sh) return {durum: 400, alan: 'sifre', hata: sh};
    eposta = String(g.eposta || '').trim().toLowerCase();
    if (!epostaGecerli(eposta)) return {durum: 400, alan: 'eposta', hata: 'Şifre koyduysan e-posta adresini de yaz (hesap kurtarma için).'};
  }
  const id = kimlik();
  await db.prepare('INSERT INTO hesap (id, sifre, kurtarma, olusma) VALUES (?, ?, ?, ?)').bind(id, sifreVar ? await sifreOzet(g.sifre) : null, eposta, Date.now()).run();
  let r;
  try {
    r = await karakterKur(db, {id}, g);
    if (r.durum === 200 && sifreVar) {
      try { await db.prepare('UPDATE karakter SET kayitli = 1 WHERE hesap_id = ?').bind(id).run(); r.karakter.kayitli = true; }
      catch (e) { if (!/UNIQUE/i.test(String(e && e.message))) throw e; await db.prepare('DELETE FROM karakter WHERE hesap_id = ?').bind(id).run(); r = {durum: 409, alan: 'nick', hata: 'Bu nick az önce kaydedildi. Başka bir nick dene.'}; }
    }
  } catch (e) { r = {durum: 500, hata: 'Kayıt tamamlanamadı, yeniden dene.'}; }
  if (r.durum !== 200) { await db.prepare('DELETE FROM hesap WHERE id = ?').bind(id).run(); return r; }
  return {...r, hesapId: id};
}

// Nick kayıtlı mı? (giriş ekranı: kayıtlıysa şifre istenir, değilse geçici nick'le kayda geçilir)
export async function nickDurum(db, nick) {
  const nk = String(nick || '').trim().toLocaleLowerCase('tr');
  if (!nk) return {durum: 400, hata: 'Nick yaz.'};
  return {durum: 200, kayitli: !!(await db.prepare('SELECT 1 FROM karakter WHERE nick_k = ? AND kayitli = 1').bind(nk).first())};
}

// Giriş: rumuz + şifre. Hangi bilginin yanlış olduğu söylenmez.
export async function rumuzGiris(db, g) {
  const nk = nickAnahtar(g && g.nick), simdi = Date.now();
  if (!nk || !g.sifre) return {durum: 400, hata: 'Rumuzunu ve şifreni yaz.'};
  const say = await db.prepare('SELECT COUNT(*) n FROM giris_deneme WHERE nick_k = ? AND t > ?').bind(nk, simdi - DENEME_PENCERE).first('n');
  if (say >= DENEME_SINIR) return {durum: 429, hata: 'Çok fazla yanlış deneme. 15 dakika sonra yeniden dene.'};
  const h = await db.prepare('SELECT h.id, h.sifre, h.durum FROM karakter k JOIN hesap h ON h.id = k.hesap_id WHERE k.nick_k = ? AND k.kayitli = 1').bind(nk).first();
  if (!h || !h.sifre || !(await sifreDogru(g.sifre, h.sifre))) {
    await db.batch([
      db.prepare('INSERT INTO giris_deneme (nick_k, t) VALUES (?, ?)').bind(nk, simdi),
      db.prepare('DELETE FROM giris_deneme WHERE t < ?').bind(simdi - DENEME_PENCERE),
    ]);
    return {durum: 401, hata: h && !h.sifre ? 'Bu hesabın şifresi yok. Eski giriş yolunla girip Profil\'den şifre belirle.' : 'Nick ya da şifre yanlış. Yalnızca kayıtlı nick\'lerle şifreyle girilir.'};
  }
  if (h.durum !== 'aktif') return {durum: 403, hata: 'Bu hesap kapalı.'};
  await db.prepare('DELETE FROM giris_deneme WHERE nick_k = ?').bind(nk).run();
  return {durum: 200, hesapId: h.id};
}

// Girişliyken şifre belirle ya da değiştir. Şifre zaten varsa eskisi istenir.
export async function sifreDegistir(db, hesap, g) {
  if (!hesap) return {durum: 401, hata: 'Önce giriş yap.'};
  const sh = sifreKurali(g && g.sifre);
  if (sh) return {durum: 400, alan: 'sifre', hata: sh};
  const h = await db.prepare('SELECT sifre FROM hesap WHERE id = ?').bind(hesap.id).first();
  if (h && h.sifre && !(await sifreDogru(g.eski, h.sifre))) return {durum: 403, alan: 'eski', hata: 'Mevcut şifren yanlış.'};
  await db.prepare('UPDATE hesap SET sifre = ? WHERE id = ?').bind(await sifreOzet(g.sifre), hesap.id).run();
  return {durum: 200};
}

