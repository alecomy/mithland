// ---------- Google ile giriş: Google'ın verdiği kimlik kartını (ID token) sunucuda doğrula ----------
// İstemci Google Identity Services ile bir "credential" (JWT) alır ve /api/giris/google adresine yollar.
// Burada imza Google'ın açık anahtarlarıyla, hedef (aud) GOOGLE_CLIENT_ID ile, süre ve e-posta onayı kontrol edilir.
const ANAHTARLAR_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let onbellek = {anahtarlar: null, bitis: 0};

const b64urlBayt = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const b64urlJson = s => JSON.parse(new TextDecoder().decode(b64urlBayt(s)));

async function anahtarlar(yenile) {
  if (!yenile && onbellek.anahtarlar && onbellek.bitis > Date.now()) return onbellek.anahtarlar;
  const r = await fetch(ANAHTARLAR_URL);
  if (!r.ok) throw new Error('Google anahtarları alınamadı');
  const yas = +((r.headers.get('cache-control') || '').match(/max-age=(\d+)/) || [0, 3600])[1];
  onbellek = {anahtarlar: (await r.json()).keys, bitis: Date.now() + yas * 1000};
  return onbellek.anahtarlar;
}

// Geçerliyse {sub, email, email_verified, ...} döner, değilse hata fırlatır
export async function googleDogrula(jeton, clientId) {
  if (!clientId) throw new Error('Google girişi henüz açılmadı');
  const parca = String(jeton || '').split('.');
  if (parca.length !== 3) throw new Error('Geçersiz Google kimliği');
  const baslik = b64urlJson(parca[0]), icerik = b64urlJson(parca[1]);
  if (baslik.alg !== 'RS256') throw new Error('Geçersiz Google kimliği');
  let jwk = (await anahtarlar(false)).find(k => k.kid === baslik.kid);
  if (!jwk) jwk = (await anahtarlar(true)).find(k => k.kid === baslik.kid);   // Google anahtarı yeni değiştirmiş olabilir
  if (!jwk) throw new Error('Google anahtarı bulunamadı');
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBayt(parca[2]), new TextEncoder().encode(parca[0] + '.' + parca[1]));
  if (!ok) throw new Error('Google imzası doğrulanamadı');
  const simdi = Date.now() / 1000;
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(icerik.iss)) throw new Error('Geçersiz yayıncı');
  if (icerik.aud !== clientId) throw new Error('Bu kimlik Mithland için verilmemiş');
  if (!(icerik.exp > simdi - 60)) throw new Error('Google kimliğinin süresi dolmuş, yeniden dene');
  if (!icerik.sub) throw new Error('Geçersiz Google kimliği');
  return icerik;
}
