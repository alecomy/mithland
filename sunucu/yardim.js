// ---------- Küçük yardımcılar: JSON yanıtı, rastgele anahtar, özet ----------
export const json = (veri, durum = 200, basliklar = {}) =>
  new Response(JSON.stringify(veri), {status: durum, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...basliklar}});
export const hata = (mesaj, durum = 400, ek = {}) => json({hata: mesaj, ...ek}, durum);

export const b64url = bayt => btoa(String.fromCharCode(...bayt)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const rastgele = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export const kimlik = () => crypto.randomUUID();

// Veritabanında anahtarların kendisi değil SHA-256 özeti saklanır: veritabanı sızsa da oturumlar ele geçirilemez
export async function ozet(metin) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function govdeAl(istek) {
  try { return await istek.json(); } catch (e) { return null; }
}

// Başka sitelerden gelen yazma isteklerini reddet (CSRF koruması)
export function kokenUygun(istek) {
  const k = istek.headers.get('origin');
  return !k || k === new URL(istek.url).origin;
}
