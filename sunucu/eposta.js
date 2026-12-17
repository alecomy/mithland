// ---------- E-posta ile giriş: tek kullanımlık onay bağlantısı (şifre yok) ----------
// Gönderim Cloudflare Email Service ile yapılır (wrangler.jsonc içindeki "send_email" bağlantısı, adı EMAIL).
// Bağlantı açılmamışsa /api/giris/eposta "henüz açılmadı" yanıtı verir; uygulama yine Google ile çalışır.
import {rastgele, ozet} from './yardim.js';

const SURE = 15 * 60e3;          // bağlantı 15 dakika geçerli
const SAATLIK_SINIR = 3;         // TAHMİN: aynı adrese saatte en fazla 3 bağlantı
export const epostaGecerli = e => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function baglantiGonder(env, db, eposta, hatirla, koken) {
  if (!env.EMAIL) return {durum: 503, hata: 'E-posta ile giriş henüz açılmadı. Şimdilik Google ile giriş yapabilirsin.'};
  const simdi = Date.now();
  const say = await db.prepare('SELECT COUNT(*) AS n FROM eposta_kod WHERE eposta = ? AND zaman > ?').bind(eposta, simdi - 3600e3).first('n');
  if (say >= SAATLIK_SINIR) return {durum: 429, hata: 'Bu adrese çok sık bağlantı istendi. Bir saat sonra yeniden dene.'};
  const anahtar = rastgele(32);
  await db.batch([
    db.prepare('DELETE FROM eposta_kod WHERE zaman < ?').bind(simdi - 24 * 3600e3),
    db.prepare('INSERT INTO eposta_kod (anahtar, eposta, hatirla, bitis, zaman) VALUES (?, ?, ?, ?, ?)').bind(await ozet(anahtar), eposta, hatirla ? 1 : 0, simdi + SURE, simdi),
  ]);
  const link = `${koken}/api/giris/eposta/onay?t=${anahtar}`;
  try {
    await env.EMAIL.send({
      to: eposta, from: env.EPOSTA_GONDEREN || 'giris@mithland.com', subject: 'Mithland giriş bağlantın',
      text: `Mithland'a girmek için bu bağlantıya dokun (15 dakika geçerli, tek kullanımlık):\n${link}\n\nBunu sen istemediysen bu e-postayı yok say.`,
      html: `<p>Mithland'a girmek için aşağıdaki düğmeye dokun. Bağlantı 15 dakika geçerli ve tek kullanımlık.</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#8B7CF6;color:#fff;border-radius:10px;text-decoration:none">Mithland'a gir</a></p><p style="color:#666">Bunu sen istemediysen bu e-postayı yok say.</p>`,
    });
  } catch (e) {
    console.log('eposta gönderilemedi', e && (e.code || e.message));
    return {durum: 502, hata: 'E-posta gönderilemedi. Biraz sonra yeniden dene.'};
  }
  return {durum: 200};
}

// Bağlantı açılınca önce küçük bir sayfa gösterilir; giriş, sayfadaki düğmeyle (POST) tamamlanır.
// Böylece e-posta programlarının bağlantıları önceden açan tarayıcıları anahtarı harcayamaz.
export const onaySayfasi = anahtar => new Response(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Giriş · Mithland</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0B0F1E;color:#E8E6F5;font:16px system-ui,sans-serif}form{text-align:center;padding:24px}button{font:inherit;padding:14px 24px;border:0;border-radius:12px;background:#8B7CF6;color:#fff}</style></head>
<body><form method="post" action="/api/giris/eposta/onay"><p>Mithland'a giriş yapılıyor…</p><input type="hidden" name="t" value="${String(anahtar).replace(/[^A-Za-z0-9_-]/g, '')}"><button>Girişi tamamla</button></form>
<script>document.forms[0].submit()</script></body></html>`, {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin'}});

// Anahtar geçerliyse e-posta adresini ve "beni hatırla" seçimini döndürür, anahtarı siler (tek kullanım)
export async function anahtarKullan(db, anahtar) {
  if (!/^[A-Za-z0-9_-]{20,}$/.test(anahtar || '')) return null;
  const o = await ozet(anahtar);
  const k = await db.prepare('DELETE FROM eposta_kod WHERE anahtar = ? RETURNING eposta, hatirla, bitis').bind(o).first();
  if (!k || k.bitis < Date.now()) return null;
  return k;
}
