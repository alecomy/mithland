// ---------- Görseller: hepsi gorseller/ klasöründen yüklenir (aynı adla değiştirilebilir) ----------
const IMG = n => new URL('gorseller/' + n, location.href).href;   // tam adres: CSS içinden de doğru yüklensin
// Arka plan: her galaksinin kendi görseli. Dikey ekranda arkaplan-<id>-dikey.jpg varsa o, yoksa yatay arkaplan-<id>.jpg kullanılır.
let SKY_ID = 'ana';
const DIKEY_VAR = {};   // id -> true/false (dikey görsel bir kez denenir)
function arkaplanAyarla(id) {
  SKY_ID = id || 'ana';
  const sky = $('sky'), yatay = IMG(`arkaplan-${SKY_ID}.jpg`), dikeyAd = IMG(`arkaplan-${SKY_ID}-dikey.jpg`), my = SKY_ID;
  const koy = u => { if (my === SKY_ID) sky.style.backgroundImage = `url(${u})`; };
  if (innerHeight <= innerWidth || DIKEY_VAR[my] === false) return koy(yatay);
  if (DIKEY_VAR[my]) return koy(dikeyAd);
  const im = new Image();
  im.onload = () => { DIKEY_VAR[my] = true; if (innerHeight > innerWidth) koy(dikeyAd); };
  im.onerror = () => { DIKEY_VAR[my] = false; koy(yatay); };
  im.src = dikeyAd;
}
arkaplanAyarla('ana'); addEventListener('resize', () => arkaplanAyarla(SKY_ID));

// ---------- Bildirim ----------
function toast(html, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = html;
  const T = $('toasts'); T.appendChild(d); while (T.children.length > 2) T.firstChild.remove(); setTimeout(() => d.remove(), 4200);
}
