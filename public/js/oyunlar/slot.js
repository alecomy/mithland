// ---------- Oyun: Şanslı Yonca (slot-3900, tek kişilik slot makinesi) ----------
// Ali'nin hazır oyunu (2026-12-21, Drive'dan slot-3900.html). Kendi sayfasında çalışır: oyunlar/slot-3900.html, burada çerçeve içinde açılır.
// Adres uzantısız (oyunlar/slot-3900): .html ile istenince Cloudflare yönlendirir ve _headers çerçeve izni yönlendirilen adrese uymazsa sayfa açılmaz.
// Ali isteği (2026-12-21): kredi yok, günde 10 çevirme; sonuç ve ödül sunucuda (sunucu/slot.js, /api/slot/cevir), kazanç kadar yıldız tozu
// hesaba (karakter.toz) yazılır. Oyun sayfası kazancı buraya bildirir, ekrandaki yıldız tozu (S.me.dust) da artar. Skor tablosunda yok, XP vermez.
GAME_RUN.slot = function (g) {
  $('gStage').innerHTML = `<iframe src="oyunlar/slot-3900" title="Şanslı Yonca slot makinesi" style="display:block;width:100%;height:clamp(320px,calc(100dvh - 190px),900px);border:0;border-radius:14px;background:#1d0e15"></iframe>`;
  $('gStage').style.padding = '0';
  setInfo('Günde 10 çevirme · kazanç yıldız tozuna', '');
  const f = $('gStage').querySelector('iframe');
  const dinle = e => {
    if (e.origin !== location.origin || e.source !== f.contentWindow || !e.data || e.data.tur !== 'slot-toz') return;
    const toz = Math.max(0, Math.floor(+e.data.toz || 0));
    if (!toz) return;
    S.me.dust += toz;
    S.log.unshift({t: now(), k: 'in', txt: 'Şanslı Yonca', calc: `+${toz} yıldız tozu`});
    save(); renderHead();
  };
  addEventListener('message', dinle);
  g.stop = () => { removeEventListener('message', dinle); if (f) f.remove(); };
};
