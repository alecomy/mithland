// ---------- Görseller: hepsi gorseller/ klasöründen yüklenir (aynı adla değiştirilebilir) ----------
const IMG = n => new URL('gorseller/' + n, location.href).href;   // tam adres: CSS içinden de doğru yüklensin
$('sky').style.backgroundImage = `url(${IMG('arkaplan-ana.jpg')})`;

// ---------- Bildirim ----------
function toast(html, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = html;
  const T = $('toasts'); T.appendChild(d); while (T.children.length > 2) T.firstChild.remove(); setTimeout(() => d.remove(), 4200);
}
