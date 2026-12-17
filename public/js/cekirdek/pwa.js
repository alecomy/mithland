// ---------- Telefona uygulama gibi kurulum (PWA) ----------
// Service worker yalnızca uygulama kendi HTTPS adresinde, çerçeve içinde değilken kaydedilir.
(function () {
  let ust = true; try { ust = window.top === window; } catch (e) { ust = false; }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && ust) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // Klavye açılınca uygulama yüksekliği görünen alana uysun (yazı kutusu klavyenin altında kalmasın)
  const vv = window.visualViewport; if (!vv) return;
  const uydur = () => {
    const h = Math.round(vv.height), acik = innerHeight - h > 120;
    document.documentElement.style.setProperty('--app-h', h + 'px');
    document.documentElement.classList.toggle('klavye', acik);
    if (acik && document.activeElement?.id === 'txt') { const m = document.getElementById('main'); if (m) m.scrollTop = m.scrollHeight; }
  };
  vv.addEventListener('resize', uydur); uydur();
})();
