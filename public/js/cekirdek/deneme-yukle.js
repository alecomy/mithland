// ---------- Bot dosyaları yalnızca deneme kopyasında (Ali isteği, 2026-12-22) ----------
// mithland.com'da (canlı) bot yok: bot sohbetleri (sohbetler/), bot zamanlayıcısı (botlar.js) ve bot zekâsı (bot-zeka.js) hiç indirilmez.
// Çift tıklayarak açılan deneme kopyasında (file://) eskisi gibi yüklenirler: bu dosya onları, durduğu yere sırasıyla ekler.
// Yeni bir bot dosyası eklersen BOT_DOSYALARI listesine yaz (her sayfanın HTML'ine değil).
(function () {
  const sunucuda = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);   // sunucu.js SUNUCU_OLABILIR ile aynı
  if (sunucuda) {
    // Canlıda bot yok; kabuk.js'in çağırdığı zamanlayıcı boş kalır
    window.schedule = function () {};
    window.timer = undefined;
    return;
  }
  const BOT_DOSYALARI = ['js/sohbetler/b1-yemek.js', 'js/sohbetler/b2-galaksi.js', 'js/sohbetler/b3-hosgeldin.js', 'js/sohbetler/b4-muzik.js',
    'js/sohbetler/b5-gece.js', 'js/sohbetler/b6-haftasonu.js', 'js/cekirdek/botlar.js', 'js/cekirdek/bot-zeka.js'];
  for (const f of BOT_DOSYALARI) document.write('<script src="' + f + '"><\/script>');
})();
