// ---------- Oyun: Şanslı Yonca (slot-3900, tek kişilik slot makinesi) ----------
// Ali'nin hazır oyunu (2026-12-21, Drive'dan slot-3900.html). Kendi sayfasında çalışır: oyunlar/slot-3900.html, burada çerçeve içinde açılır.
// Adres uzantısız (oyunlar/slot-3900): .html ile istenince Cloudflare yönlendirir ve _headers çerçeve izni yönlendirilen adrese uymazsa sayfa açılmaz.
// Yalnızca sanal kredi: gerçek para yok, yıldız tozu, XP ve skor tablosuna bağlı değil (finishGame çağrılmaz). Krediler tarayıcıda (localStorage: slotBalance, slotBet).
// Bağlamak istenirse Ali'ye sorulacak (GAMES içindeki 8. alan "skorsuz" true).
GAME_RUN.slot = function (g) {
  $('gStage').innerHTML = `<iframe src="oyunlar/slot-3900" title="Şanslı Yonca slot makinesi" style="display:block;width:100%;height:min(78vh,900px);border:0;border-radius:14px;background:#1d0e15"></iframe>`;
  setInfo('Sanal kredi, gerçek para yok', '');
  g.stop = () => { const f = $('gStage') && $('gStage').querySelector('iframe'); if (f) f.remove(); };
};
