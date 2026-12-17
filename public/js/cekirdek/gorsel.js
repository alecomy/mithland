// ---------- Görseller: hepsi gorseller/ klasöründen yüklenir (aynı adla değiştirilebilir) ----------
const IMG = n => new URL('gorseller/' + n, location.href).href;   // tam adres: CSS içinden de doğru yüklensin
// Arka plan: ana galakside dikey ekranda Ali'nin dikey görseli (arkaplan-ana-dikey.jpg), yatayda arkaplan-ana.jpg
let SKY_ID = 'ana';
function arkaplanAyarla(id) {
  SKY_ID = id || 'ana';
  const dikey = SKY_ID === 'ana' && innerHeight > innerWidth;
  $('sky').style.backgroundImage = `url(${IMG(`arkaplan-${SKY_ID}${dikey ? '-dikey' : ''}.jpg`)})`;
}
arkaplanAyarla('ana'); addEventListener('resize', () => arkaplanAyarla(SKY_ID));

// ---------- Bildirim ----------
function toast(html, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = html;
  const T = $('toasts'); T.appendChild(d); while (T.children.length > 2) T.firstChild.remove(); setTimeout(() => d.remove(), 4200);
}
