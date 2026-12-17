// ---------- Oturum: güvenli çerez + veritabanındaki özet ----------
import {rastgele, ozet} from './yardim.js';

const CEREZ = 'mith_oturum';
const GUN = 24 * 3600e3;
const HATIRLA_SURE = 30 * GUN;   // "Beni hatırla" işaretliyse 30 gün
const KISA_SURE = 12 * 3600e3;   // işaretli değilse tarayıcı kapanınca, en geç 12 saatte biter
const KALICI_SURE = 400 * GUN;   // yalnızca rumuzla açılan hesap: hesap bu çereze bağlı, tarayıcıların izin verdiği en uzun süre

export async function oturumAc(db, hesapId, hatirla) {
  const sure = hatirla === 'kalici' ? KALICI_SURE : hatirla ? HATIRLA_SURE : KISA_SURE;
  const anahtar = rastgele(32), bitis = Date.now() + sure;
  await db.batch([
    db.prepare('INSERT INTO oturum (anahtar, hesap_id, bitis) VALUES (?, ?, ?)').bind(await ozet(anahtar), hesapId, bitis),
    db.prepare('UPDATE hesap SET son_giris = ? WHERE id = ?').bind(Date.now(), hesapId),
    db.prepare('DELETE FROM oturum WHERE hesap_id = ? AND bitis < ?').bind(hesapId, Date.now()),
  ]);
  const omur = hatirla ? `; Max-Age=${sure / 1000}` : '';
  return `${CEREZ}=${anahtar}; Path=/; HttpOnly; Secure; SameSite=Lax${omur}`;
}

function cerezOku(istek) {
  const c = istek.headers.get('cookie') || '';
  const m = c.match(new RegExp(`(?:^|;\\s*)${CEREZ}=([A-Za-z0-9_-]+)`));
  return m ? m[1] : null;
}

// Oturum açık mı? Açıksa hesabı döndürür, değilse null
export async function oturumHesap(db, istek) {
  const a = cerezOku(istek);
  if (!a) return null;
  const h = await db.prepare(
    `SELECT h.id, h.eposta, h.google, h.durum, h.sifre IS NOT NULL AS sifreli FROM oturum o JOIN hesap h ON h.id = o.hesap_id WHERE o.anahtar = ? AND o.bitis > ?`
  ).bind(await ozet(a), Date.now()).first();
  if (!h || h.durum !== 'aktif') return null;
  return h;
}

export async function oturumKapat(db, istek) {
  const a = cerezOku(istek);
  if (a) await db.prepare('DELETE FROM oturum WHERE anahtar = ?').bind(await ozet(a)).run();
  return `${CEREZ}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
