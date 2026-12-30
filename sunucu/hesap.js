// ---------- Hesap ve karakter ----------
import {yasakVar} from './denetim.js';
import {kimlik} from './yardim.js';
import {IRKLAR, TERMS_V, SAKLI_NICK, botNickMi, levelOf, xpFor, yas, avatarCinsiyet} from './kurallar.js';

const nickAnahtar = n => n.toLocaleLowerCase('tr');

// E-postayla gelen kişiyi bul ya da yeni hesap aç
export async function epostaHesap(db, eposta) {
  const e = eposta.toLowerCase();
  const h = await db.prepare('SELECT id FROM hesap WHERE eposta = ?').bind(e).first();
  if (h) return h.id;
  const id = kimlik();
  await db.prepare('INSERT INTO hesap (id, eposta, olusma) VALUES (?, ?, ?)').bind(id, e, Date.now()).run();
  return id;
}

// Google ile gelen kişiyi bul; aynı onaylı e-postayla açılmış hesap varsa ona bağla; yoksa yeni hesap aç
export async function googleHesap(db, g) {
  const h = await db.prepare('SELECT id FROM hesap WHERE google = ?').bind(g.sub).first();
  if (h) return h.id;
  const e = g.email_verified && g.email ? String(g.email).toLowerCase() : null;
  if (e) {
    const he = await db.prepare('SELECT id, google FROM hesap WHERE eposta = ?').bind(e).first();
    if (he && !he.google) { await db.prepare('UPDATE hesap SET google = ? WHERE id = ?').bind(g.sub, he.id).run(); return he.id; }
    if (he) return he.id;
  }
  const id = kimlik();
  await db.prepare('INSERT INTO hesap (id, eposta, google, olusma) VALUES (?, ?, ?, ?)').bind(id, e, g.sub, Date.now()).run();
  return id;
}

// İstemciye giden karakter (gerçek cinsiyet ve doğum tarihi yalnızca sahibine gider)
export const karakterGorunum = k => k && ({
  nick: k.nick, irk: k.irk, avatar: k.avatar, cinsiyet: avatarCinsiyet(k.irk, k.avatar),
  dogum: k.dogum, dil: k.dil, onaySurum: k.onay_surum, xp: k.xp, level: levelOf(k.xp), sonrakiXp: xpFor(levelOf(k.xp) + 1), toz: k.toz, gp: k.gp, kayitli: !!k.kayitli,
});

export async function ben(db, hesap) {
  const k = await db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  return {hesap: {eposta: hesap.eposta || null, google: !!hesap.google, sifreli: !!hesap.sifreli}, karakter: karakterGorunum(k), sartSurum: TERMS_V};
}

// Kayıt sonunda karakteri oluştur. Hatalıysa {durum, hata, alan} döner.
export async function karakterKur(db, hesap, g) {
  if (!g || typeof g !== 'object') return {durum: 400, hata: 'Eksik bilgi'};
  const nick = String(g.nick || '').trim();
  if (!/^[\p{L}0-9_]{3,16}$/u.test(nick)) return {durum: 400, alan: 'nick', hata: 'Nick 3–16 karakter olmalı; harf, rakam ve _ kullanılabilir.'};
  if (SAKLI_NICK.some(x => nickAnahtar(x) === nickAnahtar(nick))) return {durum: 409, alan: 'nick', hata: 'Bu nick alınmış, başka bir tane dene.'};
  if (yasakVar(nick.toLocaleLowerCase('tr').replace(/_/g, ' '))) return {durum: 400, alan: 'nick', hata: 'Bu nick sohbet ahlakı filtresine takıldı.'};
  if (botNickMi(nick)) return {durum: 409, alan: 'nick', hata: 'Gamer ile başlayan nickler oyun botlarına ayrıldı, başka bir tane dene.'};
  if (!IRKLAR.includes(g.irk)) return {durum: 400, hata: 'Irk seç.'};
  const avatar = Number(g.avatar);
  if (!Number.isInteger(avatar) || avatar < 0 || avatar > 4) return {durum: 400, hata: 'Avatar seç.'};
  if (!/^\d{4}(-\d{2}-\d{2})?$/.test(g.dogum || '')) return {durum: 400, alan: 'dogum', hata: 'Doğum yılını seçmeden kayıt tamamlanmaz.'};
  const a = yas(g.dogum);
  if (a < 18) return {durum: 403, alan: 'dogum', hata: 'Uygulama 18 yaş ve üstü içindir; kayıt tamamlanamaz.'};
  if (a > 120) return {durum: 400, alan: 'dogum', hata: 'Geçerli bir tarih gir.'};
  if (g.onaySurum !== TERMS_V || !g.sartlar || !g.gizlilik) return {durum: 400, alan: 'sartlar', hata: 'Zorunlu kutuları işaretlemeden kayıt tamamlanmaz.'};
  // Geçici nick tekil değil; ama kayıtlı bir nick'i başkası alamaz (Ali kararı 2026-12-18)
  if (await db.prepare('SELECT 1 FROM karakter WHERE nick_k = ? AND kayitli = 1').bind(nickAnahtar(nick)).first())
    return {durum: 409, alan: 'nick', hata: 'Bu nick kayıtlı, başka biri kullanıyor. Başka bir nick dene.'};
  const var_ = await db.prepare('SELECT 1 FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
  if (var_) return {durum: 409, hata: 'Bu hesabın zaten bir karakteri var.'};
  try {
    await db.prepare(`INSERT INTO karakter (hesap_id, nick, nick_k, irk, avatar, cinsiyet, gercek_cinsiyet, ayni, dogum, dil, onay_surum, onay_zaman, olusma)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(hesap.id, nick, nickAnahtar(nick), g.irk, avatar, avatarCinsiyet(g.irk, avatar), null,
      0, g.dogum, g.dil === 'en' ? 'en' : 'tr', TERMS_V, Date.now(), Date.now()).run();
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) return {durum: 409, alan: 'nick', hata: 'Bu nick alınmış, başka bir tane dene.'};
    throw e;
  }
  return {durum: 200, ...(await ben(db, hesap))};
}

// Hizmet metinleri değişince yeniden onay (Kural 20.2)
export async function onayYenile(db, hesap, g) {
  if (!g || g.onaySurum !== TERMS_V || !g.sartlar || !g.gizlilik) return {durum: 400, hata: 'Zorunlu kutuları işaretle.'};
  await db.prepare('UPDATE karakter SET onay_surum = ?, onay_zaman = ? WHERE hesap_id = ?').bind(TERMS_V, Date.now(), hesap.id).run();
  return {durum: 200};
}
