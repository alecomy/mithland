// ---------- Sunucu bağlantısı (Cloudflare Worker, /api/ adresleri) ----------
// Uygulama mithland.com gibi bir HTTPS adresinden açılınca sunucuyla konuşur.
// Çift tıklayarak açılan kopyada (file://) sunucu yoktur; o zaman giriş eski deneme akışıyla çalışır.
const SUNUCU_OLABILIR = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
let SUNUCU = null;   // null: henüz bakılmadı · false: sunucu yok · {google, eposta}: açık giriş yolları

async function api(yol, govde) {
  const ayar = govde === undefined ? {credentials: 'same-origin'}
    : {method: 'POST', credentials: 'same-origin', headers: {'content-type': 'application/json'}, body: JSON.stringify(govde)};
  let r;
  try { r = await fetch('/api/' + yol, ayar); } catch (e) { throw Object.assign(new Error('Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.'), {durum: 0}); }
  let v = {}; try { v = await r.json(); } catch (e) {}
  if (!r.ok) throw Object.assign(new Error(v.hata || 'Sunucuya ulaşılamadı.'), {durum: r.status, alan: v.alan, denetim: v.denetim});
  return v;
}

async function sunucuBak() {
  if (SUNUCU !== null) return SUNUCU;
  if (!SUNUCU_OLABILIR) return (SUNUCU = false);
  try { SUNUCU = await api('durum'); } catch (e) { SUNUCU = false; }
  return SUNUCU;
}

// Çıkışta sunucudaki oturumu da kapat (sayfa değişse de istek gider)
function sunucuCikis() {
  if (!SUNUCU_OLABILIR) return;
  try { fetch('/api/cikis', {method: 'POST', credentials: 'same-origin', keepalive: true, headers: {'content-type': 'application/json'}, body: '{}'}); } catch (e) {}
}
