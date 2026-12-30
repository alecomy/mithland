// ---------- Yalnızca deneme kopyasında yüklenen dosyalar (Ali isteği, 2026-12-22) ----------
// mithland.com'a (canlı) GİTMEZLER: yasaklı kelimeler ve denetim kuralları, puan hesabı, konu kelimeleri, bot sohbetleri. Canlıda bu işleri sunucu yapar.
// Çift tıklayarak açılan deneme kopyasında (file://) hepsi eskisi gibi yüklenir: bu dosya onları, durduğu yere sırasıyla ekler.
// Yeni bir gizli kural ya da bot dosyası eklersen DENEME_DOSYALARI listesine yaz, sayfaların HTML'ine yazma (yayın aracı arac/yayin-uret.mjs denetler ve durur).
(function () {
  const sunucuda = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);   // sunucu.js SUNUCU_OLABILIR ile aynı
  if (sunucuda) {
    // Canlıda bot yok; kabuk.js'in çağırdığı zamanlayıcı boş kalır
    window.schedule = function () {};
    window.timer = undefined;
    return;
  }
  const DENEME_DOSYALARI = ['js/cekirdek/yasakli-kelimeler.js', 'js/cekirdek/karaliste.js', 'js/cekirdek/denetim.js', 'js/cekirdek/denetim-ek.js',
    'js/cekirdek/puan.js', 'js/cekirdek/konu-kelimeler.js', 'js/cekirdek/konu-deneme.js',
    'js/sohbetler/b1-yemek.js', 'js/sohbetler/b2-galaksi.js', 'js/sohbetler/b3-hosgeldin.js', 'js/sohbetler/b4-muzik.js',
    'js/sohbetler/b5-gece.js', 'js/sohbetler/b6-haftasonu.js', 'js/cekirdek/botlar.js', 'js/cekirdek/bot-zeka.js'];
  for (const f of DENEME_DOSYALARI) document.write('<script src="' + f + '"><\/script>');
})();
