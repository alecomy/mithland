// ---------- Mithland çevrimdışı önbellek (service worker) ----------
// Yalnızca uygulama kendi HTTPS adresinden açıldığında çalışır (claude.ai önizlemesinde çalışmaz).
// Dosyalar önce önbellekten gelir, arkada yenisi indirilir: bir dosyayı değiştirirsen uygulamayı iki kez açınca yenisi görünür.
// Cloudflare Pages 'meydan.html' gibi adresleri '/meydan'a yönlendirir. Yönlendirilmiş yanıt önbellekten
// sayfa açılışına verilirse tarayıcı sayfayı açmaz; bu yüzden yanıtlar 'temiz' ile yönlendirme izinden arındırılır
// ve hem istenen adres hem son adres altında saklanır.
// Dosya ekleyip çıkarırsan DOSYALAR listesini ve SURUM'u güncelle.
// Görseller (kapak hariç) ilk açılışta indirilmez; ekranda göründükçe önbelleğe girer (telefonda ilk açılış ~11 MB yerine ~1 MB).
const SURUM = 'mithland-v38';
const DOSYALAR = ["./", "css/giris.css", "css/yorunge.css", "css/kart.css", "css/meydan.css", "css/oyunlar-ve-yeni.css", "css/paneller.css", "css/slot.css", "css/temel.css", "gecmis.html", "giris.html", "gorseller/kapak-yatay.jpg", "gorseller/kapak-dikey.jpg", "index.html", "js/cekirdek/avatar.js", "js/cekirdek/ayarlar.js", "js/cekirdek/botlar.js", "js/cekirdek/denetim-ek.js", "js/cekirdek/denetim.js", "js/cekirdek/durum.js", "js/cekirdek/galaksiler.js", "js/cekirdek/gorev.js", "js/cekirdek/bot-zeka.js", "js/cekirdek/gorsel.js", "js/cekirdek/kabuk.js", "js/cekirdek/karaliste.js", "js/cekirdek/kart-gorunum.js", "js/cekirdek/kart.js", "js/cekirdek/katki-hediye.js", "js/cekirdek/kisiler.js", "js/cekirdek/konu-oku.js", "js/cekirdek/konular.js", "js/cekirdek/mesaj.js", "js/cekirdek/meydandakiler.js", "js/cekirdek/moderasyon.js", "js/cekirdek/mahkeme.js", "js/cekirdek/oyun-veri.js", "js/cekirdek/ozel-sohbet.js", "js/cekirdek/puan.js", "js/cekirdek/puanla.js", "js/cekirdek/pwa.js", "js/cekirdek/sunucu.js", "js/cekirdek/canli.js", "js/cekirdek/canli-sosyal.js", "js/cekirdek/sikayet.js", "js/cekirdek/sikayetlerim.js", "js/cekirdek/xp.js", "js/cekirdek/yasakli-kelimeler.js", "js/oyunlar/bilmece.js", "js/oyunlar/rakip-botlar.js", "js/oyunlar/cerceve.js", "js/oyunlar/cizim.js", "js/oyunlar/kelime.js", "js/oyunlar/kosu.js", "js/oyunlar/kirici.js", "js/oyunlar/cark.js", "js/oyunlar/pong.js", "js/oyunlar/slot-kural.js", "js/oyunlar/slot-sembol.js", "js/oyunlar/slot-makara.js", "js/oyunlar/slot-ses.js", "js/oyunlar/slot-gorunum.js", "js/oyunlar/slot.js", "js/oyunlar/toz.js", "js/oyunlar/veri.js", "js/sayfalar/canli-mesajlar.js", "js/sayfalar/gecmis.js", "js/sayfalar/giris-hesap.js", "js/sayfalar/giris-sunucu.js", "js/sayfalar/giris.js", "js/sayfalar/ilerleme.js", "ilerleme.html", "js/sayfalar/kayit.js", "js/sayfalar/kesfet.js", "js/sayfalar/kisiler.js", "js/sayfalar/magaza.js", "js/sayfalar/mesajlar.js", "js/sayfalar/meydan-etkilesim.js", "js/sayfalar/meydan-yaz.js", "js/sayfalar/meydan-tamamla.js", "js/sayfalar/meydan.js", "js/sayfalar/oyunlar.js", "js/sayfalar/profil.js", "js/sohbetler/b1-yemek.js", "js/sohbetler/b2-galaksi.js", "js/sohbetler/b3-hosgeldin.js", "js/sohbetler/b4-muzik.js", "js/sohbetler/b5-gece.js", "js/sohbetler/b6-haftasonu.js", "kayit.html", "kesfet.html", "kisiler.html", "magaza.html", "manifest.json", "mesajlar.html", "meydan.html", "oyunlar.html", "profil.html", "simge/apple-touch-icon.png", "simge/favicon-32.png", "simge/simge-192.png", "simge/simge-512.png", "simge/simge-maskable-512.png"];
// Yönlendirilmiş yanıtı aynı içerikli düz bir yanıta çevirir
const temiz = async r => r.redirected
  ? new Response(await r.blob(), {status: r.status, statusText: r.statusText, headers: r.headers})
  : r;
const sakla = async (c, istek, r) => {
  const t = await temiz(r);
  await c.put(istek, t.clone());
  if (r.redirected) await c.put(r.url, t.clone());
  return t;
};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => Promise.all(DOSYALAR.map(async f => {
    const r = await fetch(f, {cache: 'reload'});
    if (!r.ok) throw new Error(f + ' indirilemedi: ' + r.status);
    await sakla(c, f, r);
  }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // başka sitelerin dosyalarına (ör. Cloudflare sayacı, Google girişi) karışma
  if (u.pathname.startsWith('/api/')) return; // sunucu yanıtları (giriş, karakter, puan) hiç önbelleğe girmez
  e.respondWith(caches.open(SURUM).then(async c => {
    const eski = await c.match(e.request, {ignoreSearch: true});
    const yeni = fetch(e.request).then(async r => {
      if (r && r.ok) return sakla(c, e.request, r);
      return r; // sayfa yönlendirmesi (opaqueredirect) olduğu gibi tarayıcıya gider
    }).catch(() => eski);
    return eski || yeni;
  }));
});
