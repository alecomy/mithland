# Mithland: dosya haritası

Bu dosya `public/` klasörünü anlatır. Sunucu (Cloudflare Worker) kodu `sunucu/` klasöründe; en alttaki "Sunucu" bölümüne bak.

Uygulama her bölümü ayrı bir HTML sayfasında açar. Kod kısa JavaScript dosyalarına bölündü; hiçbiri 120 satırı geçmez. Bir değişiklik için çoğu zaman tek bir dosyayı açman yeter.

## Nasıl açılır
- **index.html** dosyasına çift tıkla. Oturum açıksa Meydan'a, değilse Giriş sayfasına gider.
- Uygulama sunucusuz da açılır. Dosyalar klasik `<script src>` etiketleriyle yüklenir. Bu yüzden `import`/`export` (ES modülleri) **kullanma**. Sunucuyla konuşmak için yalnızca `js/cekirdek/sunucu.js` içindeki `api()` fonksiyonunu kullan; o, çift tıklayarak açınca (file://) sunucuyu hiç denemez.
- Bütün dosyalar aynı ortak alanı (global) paylaşır. Bir dosyada tanımlanan fonksiyon, ondan **sonra** yüklenen dosyalarda kullanılabilir.

## İlerleme sayfalar arasında nasıl korunuyor
- Karakter, XP, mesajlar ve her şey tarayıcının `localStorage` alanında **gso-motor-v1** anahtarıyla, tek bir `S` nesnesi olarak durur (`js/cekirdek/durum.js`).
- `save()` 0,2 sn sonra kaydeder. `saveNow()` hemen kaydeder. Sayfa değişirken `saveNow()` kendiliğinden çalışır.
- Oturum `sessionStorage` alanında **gso-oturum** anahtarıyla durur. Tarayıcı kapanınca biter, karakter silinmez.

## Telefon ve ana ekrana kurulum (PWA)
- `manifest.json`: uygulama adı, renkler, simgeler. `simge/` klasörü: Mithland simgeleri (192, 512, maskable, apple-touch-icon, favicon). Görseller klasöründen ayrıdır.
- `sw.js`: çevrimdışı önbellek. Dosya ekler ya da çıkarırsan içindeki `DOSYALAR` listesini güncelle. `SURUM` yayında içerikten kendiliğinden hesaplanır (arac/yayin-uret.mjs).
- `js/cekirdek/pwa.js`: service worker kaydı (yalnızca HTTPS ya da localhost, çerçeve dışında) ve klavye açılınca ekran yüksekliğini ayarlama. Her sayfada ilk script.
- `index.html`: 0,9 sn Mithland açılış ekranı, sonra yönlendirme.
- Ana ekrana uygulama olarak kurmak için klasör bir HTTPS adresinde yayında olmalı (ör. GitHub Pages, Netlify). claude.ai önizlemesinde ve çift tıklayarak açınca kurulum ve çevrimdışı çalışmaz, uygulama yine çalışır.

## Sayfalar
| Sayfa | Ne gösterir | Kendi dosyaları |
|---|---|---|
| index.html | Yönlendirme | yok |
| giris.html | Kapak ekranı (gorseller/giris-kapak.jpg + "Evrene katıl"), dil, giriş yolu, doğum tarihi, şartlar, nick, ırk, avatar, cinsiyet, tekrar giriş | sayfalar/giris-hesap.js, sayfalar/giris.js |
| meydan.html | Genel akış, sohbetten doğan balon sekmeleri, yazma kutusu, yatay mod | sayfalar/meydan.js, sayfalar/meydan-yaz.js, sayfalar/meydan-tamamla.js (@ ile isim önerisi) |
| kesfet.html | Galaksiler, derbi, anlık durum evrenleri | sayfalar/kesfet.js |
| gecmis.html | Sohbet geçmişi | sayfalar/gecmis.js |
| kisiler.html | Arkadaşlar, istekler, arkadaş edin, klanlar | sayfalar/kisiler.js |
| mesajlar.html | Özel sohbet, hediye, resim | sayfalar/mesajlar.js |
| profil.html | Level, istatistik, açılan özellikler, çıkış | sayfalar/profil.js |
| magaza.html | Yıldız tozu ve gelişim puanı mağazası | sayfalar/magaza.js |
| oyunlar.html | Oyun listesi, skor tablosu, 9 oyun (Şanslı Yonca skorsuz) | sayfalar/oyunlar.js ve js/oyunlar/ klasörü |
| kayit.html | Puan kaydı | sayfalar/kayit.js |

Her uygulama sayfasının yapısı aynı: üstte ortak kabuk HTML'i, sonra `const SAYFA = '...html'`, sonra çekirdek dosyalar, sonra sayfanın kendi dosyaları, **en son** `cekirdek/kabuk.js`. Her sayfa dosyası tek bir `sayfaCiz(main)` fonksiyonu tanımlar; kabuk onu çağırır.

## Çekirdek dosyalar (js/cekirdek/, her sayfada bu sırayla yüklenir)
| Dosya | Ne yapar | Kural |
|---|---|---|
| ayarlar.js | Sabitler ve sayılar (XP eğrisi, günlük sınırlar, ölçütler, ırklar), küçük yardımcılar (`$`, `esc`, `now`) | 1, 4, 11 |
| yasakli-kelimeler.js | **Siteye gitmez.** **Ali'nin düzenleyeceği liste**: `KUFUR`, `CINSEL`, `ISTISNA` (masum kelimeler), `KISALTMA` (slm, tşk gibi) | 5 |
| karaliste.js | **Siteye gitmez.** **Ali'nin kara listesi** (karaliste.txt, 696 kelime, tam kelime eşleşir) ve `KARALISTE_MASUM`: listede olup engellenmeyen masum kelimeler, nedenleriyle. Yalnızca veri olduğu için 120 satırı geçer | 5 |
| denetim.js | **Siteye gitmez.** `yasakBul()`: küfür/cinsel içerik (hileli yazımlar dahil), `anlamKontrol()`: tek harf ve anlamsız mesaj, `akisKontrol()`: flood ve tekrar, `botTemiz()`: bot mesajlarının denetimi; eşik sayıları en üstte | 5 |
| denetim-ek.js | **Siteye gitmez.** `icerikBul()`: her mesajın içerik kontrolü. Telefon, e-posta, adres (`kisiselBul`), link (`linkBul`), tehdit (`tehditBul`), 18 yaş altı beyanı ve çocukların korunması. Sonuç: kapat, inceleme, mahkeme, uyarı ya da yalnızca engel | 5, 6, 20.1 |
| avatar.js | `av()`: avatar resmi, `badge()`: level rozeti | 2, 7 |
| konular.js | Botlar, ana galaksinin konuları ve anahtar kelimeleri, balon eşiği (5 kişi), balon ömrü | 8 |
| js/sohbetler/*.js | Ana galaksinin 6 konusunun 50 adımlık bot sohbetleri (`SENARYO.<id>`), konular.js'den hemen sonra yüklenir | 8 |
| durum.js | `S` nesnesi: oluşturma, yükleme, kaydetme; balon yaşam döngüsü, günlük sıfırlama | 8 |
| gorsel.js | `IMG()`: gorseller/ klasöründen resim adresi, `arkaplanAyarla()` (dikeyde -dikey.jpg varsa o), `toast()` bildirimi | - |
| xp.js | `addXP()`: XP ekleme, level atlama, gelişim puanı | 4, 17 |
| puan.js | **Siteye gitmez.** Deneme kopyasında `applyRating()`: ağırlıklı puan, günlük, kişi, karşılıklı ve klan sınırları ve sayıları. Canlıda `sunucu/puan.js` | 1, 15 |
| botlar.js | Zamanlayıcı: her tıkta bir bot sohbeti bir adım ilerler, botlar birbirini puanlar | - |
| mesaj.js | `ekle()`: mesajı koyar ve konusunu okutur, `post()`: ekler ve ekranı yeniler | - |
| konu-oku.js | `genelB()`: galaksinin Genel akışı, `hedefB()`: konusu açık balon | 8 |
| konu-deneme.js | **Siteye gitmez.** Deneme kopyasında `konuOku()`: mesajın konusunu bulur, `balonKontrol()`: eşik ve balon açma, `sohbetAdim()`: bot sohbeti. Canlıda `sunucu/meydan.js` `konuBul()` | 8 |
| konu-kelimeler.js | **Siteye gitmez.** `KONU_KW`: konuların anahtar kelimeleri (sunucu buradan kopyalar) | 8 |
| puanla.js | "Puanla" penceresi | 1 |
| kart-gorunum.js | Kart resmi, sahne, eşya fiyatları, başarımlar | 11, 16, 17 |
| kart.js | Tam ekran karakter kartını açma/kapama | - |
| oyun-veri.js | Oyun listesi, toz ödülleri, skor tablosu verisi | 16 |
| galaksiler.js | Galaksiler, kapılar, ışınlanma, galaksi konuları (anahtar kelimeleri: konu-kelimeler.js); her galaksinin rengi/simgesi (`GX_RENK`, `GX_SIMGE`), tema (`setSky`) ve varış ekranı (`varisGoster`) | 3, 18, 19 |
| kisiler.js | Arkadaşlık ve klan verisi | 15, 22 |
| moderasyon.js | `moderate()`: her mesajın kapısı, `kucukIhlal()`: uyarı ve 3. ihlalde ceza, galaktik mahkeme, kademeli yaptırım | 5, 6, 13 |
| sikayet.js | `report()`: şikâyet, ilk inceleme; şikâyet sınırları, yaygın şikâyetçi, asılsız şikâyet cezası (sayılar en üstte, TAHMİN) | 13.1 |
| katki-hediye.js | Katkı ve çekim gücü XP'si, hediyeler, resim küçültme | 9, 11 |
| ozel-sohbet.js | Özel sohbet daveti ve sınırı | 10, 10.1 |
| meydandakiler.js | Sağdaki kişi listesi (Seslen düğmesi yok), `seslen()` (arkadaşlar listesinden) | 10 |
| kabuk.js | Üst bilgi, alt menü, sayfalar arası geçiş (`git()`), çıkış, sayfayı başlatma | 22 |

## Oyunlar (js/oyunlar/, yalnızca oyunlar.html)
| Dosya | Ne yapar |
|---|---|
| rakip-botlar.js | Hazır bekleyen oyun botları (`OYUN_BOTLARI`, adları Gamer_…). Yalnızca iki kişilik oyunlarda rakip olurlar; S.bots'a girmez, meydana yazmazlar |
| kirici.js | Nebula kırıcı: tek kişilik tuğla kırma türü oyun (8×6 kristal, 3 can, skor = kırılan kristal, kazanma 30) |
| slot.js | Şanslı Yonca (Ali'nin slot-3900 oyunu, 2026-12-21): asıl oyun `public/oyunlar/slot-3900.html` sayfasında, burada çerçeveyle açılır. Kredi yok: günde 10 çevirme (Türkiye günü), sonuç ve ödül sunucuda (`sunucu/slot.js`, `/api/slot`, `/api/slot/cevir`), kazanç kadar yıldız tozu `karakter.toz`'a yazılır, sayfa `postMessage` ile ekrandaki tozu artırır. Misafir ve cezası süren çeviremez. Çevirme başına ortalama ~4,8 toz. Şerit/ödeme tablosu iki dosyada aynı olmalı. XP ve skor tablosu yok (`GAMES` 8. alan skorsuz). Oyun penceresine kaydırmasız sığacak şekilde ölçeklenir. `_headers` bu sayfaya yalnızca aynı siteden çerçeve izni verir (uzantısız `/oyunlar/slot-3900` yolunda; .html adresi oraya yönlenir) |
| cark.js | Yörünge çarkı: tek kişilik zamanlama oyunu (çarkı doğru anda durdur, 5 tur, kazanma 25). Şans/bahis değil, bir şey yatırılmaz |
| cerceve.js | Oyun penceresi, düello sohbeti, bitiş ekranı, toz ödülü, `GAME_RUN` nesnesi |
| veri.js | Kelimeler, bilmece soruları, çizim şekilleri |
| toz.js, kelime.js, bilmece.js, kosu.js, pong.js, cizim.js | Her oyun kendi dosyasında: `GAME_RUN.<ad> = function (g) { ... }` |

## Stil (css/, her sayfada bu sırayla)
temel.css (renkler, kabuk, menü) · kart.css (tam ekran kart, mağaza) · meydan.css (balonlar, mesajlar) · paneller.css (kartlar, listeler, pencere) · giris.css (giriş ekranları) · oyunlar-ve-yeni.css (oyunlar, galaksi kartları, sütunlar)

## Görseller
gorseller/ klasörü. Adlar ve ölçüler: **gorseller/GORSELLER-BENIOKU.md**. Bir görseli aynı adla değiştirmen yeter.

## Sık yapılan işler
- **Yasaklı kelime eklemek/çıkarmak**: kökle yakalanacaklar `js/cekirdek/yasakli-kelimeler.js`, tam kelime listesi `js/cekirdek/karaliste.js`. Masum bir kelime yanlışlıkla takılıyorsa `KARALISTE_MASUM` ya da `ISTISNA` listesine ekle. Not: Türkçe harfsiz yazınca iki kelime aynı olabilir (dölü = dolu), bu yüzden dölü masum listesinde. Ali kararı: am, kaşar, oğlan, oğlancı, meme, mal, anan yasak. Birlikte yazılınca serbest kalan ifadeler (mal varlığı) `karaliste.js` içindeki `IFADE_ISTISNA` listesinde.
- **Bir sayıyı değiştirmek** (örneğin günlük puan sınırı): `js/cekirdek/ayarlar.js`; denetim eşikleri `js/cekirdek/denetim.js`. TAHMİN yazan satırlar Ali'nin onayını bekler.
- **Yeni sohbet konusu (ana galaksi)**: `konular.js` içindeki `TOPICS` listesine `{id, title, who}` ekle, anahtar kelimelerini `konu-kelimeler.js`'e yaz, `js/sohbetler/<id>-ad.js` dosyasına `SENARYO.<id> = [ ...50 cümle... ]` yaz, dosyayı her sayfanın script listesine (öteki sohbet dosyalarının yanına) ekle. Cümlelerde konunun anahtar kelimelerinden biri geçsin ki sistem okuyabilsin.
- **Yeni sohbet konusu (diğer galaksiler)**: `galaksiler.js` içinde `GX_TOPICS`, anahtar kelimeleri `konu-kelimeler.js` `KONU_KW`. Yazılmış senaryo yoksa konunun 4 cümlesi ve genel tepkilerle 50 adım kendiliğinden kurulur.
- **Balon eşiğini değiştirmek**: `konular.js` içinde `KONU_ESIK` (5, Ali kararı), `KONU_PENCERE`, `PARALEL`, `KATILMA` (TAHMİN).
- **Yeni oyun**: `js/oyunlar/yeni.js` dosyasında `GAME_RUN.yeni = function (g) {...}` yaz, `oyun-veri.js` içindeki `GAMES` listesine ekle, `oyunlar.html` dosyasına script etiketini ekle.
- **Yeni sayfa**: bir sayfa HTML'ini kopyala, `SAYFA` değerini ve son script satırlarını değiştir, `js/sayfalar/` altına `sayfaCiz(main)` yazan bir dosya ekle, `kabuk.js` içindeki `SAYFALAR` ve `TABS` listesine ekle.
- **Değişiklikten sonra**: tarayıcıda ilgili sayfayı yenile. F12 ile açılan konsolda kırmızı hata olmamalı.

## Sohbet denetimi nasıl çalışır (Ali isteği, 2026-12-16)
Her mesaj (meydan, özel sohbet, düello sohbeti) gönderilmeden önce bu sırayla kontrol edilir. Takılan mesaj gönderilmez, kısa bir uyarı çıkar.
1. **Flood**: iki mesaj arası en az 2 sn, 30 sn içinde en fazla 5 mesaj (TAHMİN).
2. **Tekrar**: aynı mesaj 2 dk içinde tekrar yazılamaz (TAHMİN).
3. **Tek harf ve anlamsız mesaj**: tek harf, yazısız mesaj, aynı harfi 6+ kez uzatma, 5+ ünsüz yan yana (sdfgh), hiç sesli harf olmayan mesaj (kısaltmalar hariç). Yalnız emoji serbest.
4. Bu üçü "küçük ihlal"dir: 10 dk içinde 3. küçük ihlalde ceza kademesi bir artar (uyarı → 10 dk susturma → XP kesintisi → 1 saat uzaklaştırma).
5. **Küfür, cinsel içerik ve tehdit**: `yasakli-kelimeler.js` (KUFUR, CINSEL, TEHDIT) ve `karaliste.js`. s.i.k, a m k, s1kt1r, salaaak gibi hileler de yakalanır. Meydanda galaktik mahkemeye, özel sohbette otomatik karara gider. Mahkeme penceresi karar verilene kadar kapanmaz; sayfa yenilense de yeniden açılır (`S.mahkemeBek`).
5a. **Hafif kaba sözler** (`HAFIF`: aptal, salak, ahmak...): mahkemeye gitmez, küçük ihlal olarak uyarı alır. Aynı mesajda ağır bir kelime varsa ağır olan sayılır.
5b. **Kişisel bilgi ve link**: telefon numarası, e-posta, adres ve link gönderilmez, uyarı çıkar (ceza yok).
5c. **Çocukların korunması**: cinsel söz ile 5-17 yaş ya da çocuk göndermesi birlikteyse hesap doğrudan kapanır (Kural 6, mahkeme yok). "15 yaşındayım" gibi beyan hesabı 1 saat incelemeye alır (Kural 20.1, TAHMİN).
5d. Yalnız sayıdan oluşan mesaj ("25") serbesttir. Takılan mesaj yazı kutusunda kalır, kullanıcı düzeltebilir.
5e. **Ceza kademesi** son cezadan 30 gün sonra bir düşer (`cezaDus()`, TAHMİN).
6. Aynı kurallar bot mesajlarına da uygulanır; takılan bot mesajı yazılmaz, Puan kaydına not düşülür. Nick, klan adı, şehir, kart sözü ve balon adı da aynı listeyle kontrol edilir.

## Şikâyet sebebi ve ilk inceleme (2026-12-16)
- Şikâyet edince önce sebep seçilir (`SEBEPLER`, sikayet.js). Küfür, cinsel içerik, kişisel bilgi ve link botlarca kesin bakılır: ihlal yoksa şikâyet asılsız sayılır.
- Tehdit, ayrımcılık, yaş şüphesi ve diğer sebepler insan incelemesine gider: asılsız sayılmaz, beklerken kimse kilitlenmez (Kural 14).
- Özel sohbet şikâyeti karşı tarafın son 30 mesajını tarar (`dmSikayet`, mesajlar.js).

## Şikâyet sınırı (Ali isteği, 2026-12-16)
- Günde en fazla 5 şikâyet; aynı kişi günde 1 kez şikâyet edilebilir (TAHMİN).
- 24 saatte 4 ya da daha fazla farklı kişiyi şikâyet eden "yaygın şikâyetçi" sayılır: şikâyeti kayda alınır ama hesaba inceleme kilidi konmaz (TAHMİN).
- İlk incelemede ihlal yoksa şikâyet asılsız sayılır. 24 saatte 3 asılsız şikâyet olursa şikâyet hakkı 24 saat kapanır ve şikâyet edenin ceza kademesi bir artar (TAHMİN).

## Meydanda balonlar nasıl doğar (Ali kararı, 2026-12-16)
1. Meydanda hazır balon yoktur. Herkes önce galaksinin **Genel** akışında konuşur.
2. Botlar 50 mesajlık sohbetler yürütür. Bir galakside aynı anda 2 sohbet akar (TAHMİN). Her 4 mesajda bir sohbete yeni bir bot katılır (TAHMİN).
3. Sistem her mesajı okur: en çok anahtar kelimesi geçen konuya bağlar. Kelime yoksa ya da berabereyse, seslenilen kişinin ya da yazanın son konusuna bağlar.
4. Genel akışta son 60 dakikada (TAHMİN) aynı konuyu **5 farklı kişi** konuşunca o konunun balonu açılır. O konudaki mesajlar balona taşınır. Sen de bu 5 kişiden biri olabilirsin.
5. Balon açıkken o konudaki yeni mesajlar balona gider. Genel sekmesi tüm mesajları yine zamana göre gösterir.
6. Balon ömrü değişmedi: hiç yazılmazsa 4 saatte kapanır, kenardaki ışık çizgisi kalan ömrü gösterir. Kapanan konu yeniden 5 kişiye ulaşırsa yeni balon açılır.

## İnceleme sonrası eklenenler (2026-12-16)
- **Beni hatırla**: girişte ve kayıtta kutu. İşaretliyse oturum `localStorage` içinde **gso-hatirla** anahtarıyla kalır (`oturumVar()`, durum.js). Profil > Ayarlar'dan da açılıp kapanır. Çıkış yap ikisini de siler.
- **Ayarlar** (Profil sayfası, kart üstündeki dişli de buraya gelir): ekran yerleşimi (otomatik, dikey, yatay), dil, beni hatırla.
- **Yatay mod** (Kural 21): tablet, bilgisayar ve yan çevrilmiş telefonda varsayılan. `yatayOlur()` meydan.js'de.
- **Mesajı başka balona taşıma** (Kural 8): kendi mesajında "Başka balona taşı" (`tasiAc`, meydan-yaz.js).
- **Engelleme**: Meydandakiler listesinde Engelle. Engellenen kişinin meydandaki mesajları gizlenir.
- **Okunmamış özel mesaj** sayacı alt menüde (`yeniDM`, ozel-sohbet.js).
- **Günlük yıldız tozu** (Kural 16): Mağaza'daki düğme 20 saniyelik toplama oyununu açar; yıldız başına 2, en fazla 40 toz (TAHMİN).
- **Düello sohbeti**: level 11 altında yalnızca hazır cümleler (`HAZIR`, cerceve.js; Kural 10).
- **Katkı payı** (Kural 9): yalnızca 4+ kelimelik mesaja ve aynı balonda 10 dakikada bir (`katkiUygun`, TAHMİN).
- **Derbi** etkinlik evreni haftada bir: cumartesi 20.00, 3 saat (`DERBI_GUN`, `DERBI_SAAT`, galaksiler.js, TAHMİN).
- **Kayıt**: depo dolarsa eski resimler ve uzun özel sohbetler kırpılır, olmazsa uyarı çıkar. Uygulama iki sekmede açılırsa eski sekme kaydetmeyi bırakır.
- **Şartlar** (2026-12-17, Ali isteği): yalnızca 2 zorunlu kutu var (`#c1` hizmet şartları, `#c2` gizlilik/KVKK). Bildirim, kampanya e-postası ve açık rıza kutuları kaldırıldı. `TERMS_V` değişirse girişte yeniden onay istenir.
- Bot "Tarkan" adı "Tarvos" oldu (gerçek ünlü kişinin adı). Eski kayıtlar açılırken kendiliğinden çevrilir.
- Çevrimdışı önbellek görselleri ilk açılışta indirmez, gördükçe alır (sw.js, SURUM mithland-v3).

## Akıcılık güncellemesi (v23, Ali'nin 6 maddelik listesi)
- **js/cekirdek/bot-zeka.js**: botlar mesaja göre cevap verir (soru, konu, genel), son 3 mesajını hatırlar (`S.me.son`), "X yazıyor…" (`yaziyor`) ve 1-3 sn gecikme, %40 alıntılı yanıt. İlk mesaja 3 bot karşılar (`karsila`). Cevap havuzları dosyanın başında, Türkçe cümle ekleyebilirsin.
- **js/sayfalar/meydan-etkilesim.js**: mesaj kutusu (`mesajHTML`), emoji tepkisi, Yanıtla (alıntı), ⋯ menüsü (Yanıtla, Puanla, Şikâyet, Taşı), uzun basınca menü, @nick vurgusu, "aşağıda N yeni mesaj" çubuğu, balon birleştirme önerisi.
- **Puanlama (Ali kararı: Kural 1 kalır)**: Puanla düğmesi mesaj altında yok; uzun bas ya da ⋯ menüsü. Puan alan kişi kimin verdiğini görmez ("Bir izleyici → sen").
- **Misafir**: kapakta "Misafir olarak izle". Yalnızca izler (Kural 6), yazamaz, puanlayamaz, tepki veremez. "Yazmak için kayıt ol" girişe götürür (`misafirKayit`, kabuk.js).
- **Giriş 5 adım**: ırk seçimi avatar adımında.
- **js/cekirdek/gorev.js**: her level bir mesaj kenarı tonu açar (`TONLAR`, Profil > Süslerin), günlük 3 görev (görev başı 10 toz), üçü bitince seri (+5 × seri, en fazla 7 gün). XP vermez. Sayılar TAHMİN.
- **Denetim**: Kiril/Yunan benzer harfler Latin'e çevrilir, görünmez karakterler silinir (`HOMOGLIF`, `temizle`, denetim.js).
- **js/cekirdek/mahkeme.js**: mahkeme ve özel sohbet kararı moderasyon.js'den buraya taşındı. Jüri nasıl seçildiği yazar (Lv21+, son 30 dk aynı balonda yazmamış), savunma süresi 120 sn, oy süresi 15 sn, her jüri oyunu gerekçesiyle verir, karar gerekçesi ihlal türüne göre (`GEREKCE`), tek itiraz yeni jüriye gider ve cezayı bir kademe düşürebilir.
- **js/cekirdek/sikayetlerim.js**: Profil > Şikâyetlerim. Her şikâyet: inceleniyor → moderatörde → sonuçlandı, gerekçesiyle. Deneme kopyasında moderatör kararı 60 sn sonra gelir.
- sw.js SURUM mithland-v6: Cloudflare Pages .html → temiz adres yönlendirmesi önbellekte düz yanıta çevriliyor (eski sürümde kurulu uygulamada sayfalar açılmıyordu).
- **Kayıtta Google/Facebook/Apple** (2026-12-17): gerçek OAuth bağlanana kadar düğmeler "yakında" yazar, basınca e-postaya yönlendiren not çıkar (`ob.sosyal`). Tekrar giriş ekranındaki düğmeler değişmedi. sw.js SURUM mithland-v7.
- **index.html**: açılış ekranı artık kapak görseli (gorseller/giris-kapak.jpg). Oturum açıksa 1,2 sn sonra meydana geçer; değilse "Evrene katıl" (gso-kayit → giriş adım 1) ve "Misafir olarak izle" (gso-misafir → giris.js misafirGir) düğmeleri çıkar. Karakteri olan ama oturumu kapalı kullanıcıda düğme "Giriş yap" olur.

## Bozulmaması gereken kurallar
- Her mesaj `moderate()` kapısından geçer; bot mesajları `botTemiz()` ile. Yeni bir yazma kutusu eklersen bunu unutma.
- Mahkeme penceresi karar verilmeden kapanmamalı (`MAHKEME` bayrağı, mahkeme.js; puanla.js `closeSheet`). İtiraz sürerken de kapanmaz.
- Level 11 altında serbest özel yazışma açılmaz; düello sohbeti dahil (Kural 10).
- Balon yalnızca Genel akışta aynı konuyu 5 farklı kişi konuşunca açılır (Lv 21 kendi balonu hariç).
- Level yalnızca sohbet puanıyla artar. Oyunlar ve mağaza XP vermez (Kural 16).
- Özel sohbet için yalnızca davet edenin Lv 11 olması yeterli (Ali kararı).
- Diğer kullanıcılar bottur; ekranda bu hep yazmalı.
- Gerçek oyun, kulüp ya da marka adı ve logosu kullanılmaz.
- Kural kitabı tek doğru kaynaktır, Ali'nin onayı olmadan değiştirilmez.

## Sunucu (Cloudflare Worker + D1, 1. aşama, 2026-12-17)
Uygulama mithland.com'dan açılınca giriş ve karakter sunucuda saklanır; çift tıklayarak açılan kopya eskisi gibi deneme akışıyla çalışır.
| Dosya | Ne yapar |
|---|---|
| wrangler.jsonc | Worker adı (`ali`, paneldekiyle aynı olmalı), `public/` klasörü, D1 veritabanı (`DB`), `GOOGLE_CLIENT_ID`, e-posta bağlantısı (`send_email`, şimdilik kapalı) |
| sunucu/index.js | `/api/` yönlendirici ve uç noktaların listesi |
| sunucu/veritabani.js | Tablolar. İlk istekte kendiliğinden kurulur. Değiştirirsen `SEMA_SURUM`'u artır, adımı listenin sonuna ekle |
| sunucu/oturum.js | Güvenli çerez (`mith_oturum`, HttpOnly). Beni hatırla: 30 gün, değilse 12 saat |
| sunucu/google.js | Google kimlik kartını (ID token) Google'ın anahtarlarıyla doğrular |
| sunucu/eposta.js | E-postaya 15 dakikalık tek kullanımlık giriş bağlantısı (şifre yok), saatte 3 bağlantı sınırı (TAHMİN) |
| sunucu/hesap.js | Hesap bulma/açma, karakter kurma (nick benzersiz, 18 yaş, şartlar), yeniden onay |
| sunucu/puan.js | Kural 1 puanlama sunucuda: günlük 20, aynı kişiye 3, karşılıklı puanda ağırlık yarıya. Puanlanan mesaj `mesaj` tablosunda olmalı (2. aşamada canlı meydan yazacak) |
| sunucu/kurallar.js | Sayılar. `js/cekirdek/ayarlar.js` ve `puan.js` ile aynı tutulmalı |
| js/cekirdek/sunucu.js | İstemci: `api()`, `sunucuBak()` (yalnızca giris.html'de yüklenir) |
| js/sayfalar/giris-sunucu.js | Gerçek Google düğmesi, e-posta bağlantısı, girişten sonra karakteri sunucudan yükleme, kayıt sonunda karakteri sunucuda kurma |
- 1. aşamada meydan, botlar, oyunlar ve XP hâlâ tarayıcıda çalışır. Botlardan gelen XP yerel kalır; ekranda yerel ile sunucudaki XP'den büyüğü görünür. 2. aşamada (canlı meydan, Durable Objects) XP'nin tek kaynağı sunucu olur.
- `sw.js` `/api/` isteklerini önbelleğe almaz.

## Canlı meydan (2. aşama, 2026-12-17, Ali isteği: botlar kalksın, herkes aynı yerde)
mithland.com'da giriş yapan herkes (ve misafirler, yalnızca izleyerek) galaksinin aynı canlı odasına bağlanır. Bot yoktur.
| Dosya | Ne yapar |
|---|---|
| sunucu/meydan.js | Durable Object `Meydan`: her galaksi bir oda (WebSocket). Son mesajlar ve balonlar odanın SQLite'ında; mesajlar D1 `mesaj` tablosuna da yazılır (puanlama için). Balon: Genel akışta aynı konuyu 60 dk'da 5 farklı kişi konuşunca açılır. Flood/tekrar sınırı, ilk mesajda Level 1 (Kural 7), puan alan kişiye anında XP bildirimi |
| sunucu/denetim.js | Sunucuda küfür/kişisel bilgi/link/anlamsız mesaj denetimi. Listeler istemcidekilerin aynısı: `arac/denetim-uret.mjs` her yayında `public/js/cekirdek/` dosyalarından `sunucu/uretilen/denetim-kelime.js` üretir. Yani karaliste.js'i değiştirmek sunucuyu da günceller |
| js/cekirdek/canli.js | İstemci: `CANLI` (sunucudan açıldıysa açık), `canliBaglan()`, `canliGonder()`, gelen mesaj/balon/kişi/puan olayları. Canlı kişiler `S.bots` listesinde `canli: true` ile tutulur (avatar ve level gösterimi için); bot değildirler |
- Canlıda kapalı olanlar (3. aşama): özel sohbet ve arkadaşlık/klan sayfaları ("yakında" yazısı), rakiple/arkadaşla oyun. Galaktik mahkeme hâlâ canlandırmadır.
- Canlıda XP'nin tek kaynağı sunucu: puanı gerçek kişiler verir (`/api/puan`). Yıldız tozu, görevler ve oyun skorları henüz tarayıcıda.
- Çift tıklayarak açılan deneme kopyasında her şey eskisi gibi botlarla çalışır.

## Arkadaşlık ve özel sohbet (3a, 2026-12-17)
| Dosya | Ne yapar |
|---|---|
| sunucu/sosyal.js | Arkadaşlık (istek, kabul, red, sil), engelleme, özel sohbet (davet yalnızca Lv11+, davet edilen her levelda kabul eder; aynı anda 10, Lv21+ sınırsız), özel mesajlar (D1, denetimden geçer) |
| sunucu/kutu.js | Durable Object `Kutu`: her hesabın kişisel bildirim odası (WebSocket /api/kutu). Yeni özel mesaj, davet ve istekleri anında iletir, bir şey saklamaz |
| js/cekirdek/canli-sosyal.js | İstemci: kutuya bağlanır, `/api/sosyal` durumunu `S.fr` ve `S.dm`'ye aynalar (S.dm st: open, pending, davet, blocked), `canliArkadas`, `canliEngel`, `canliDavet` |
| js/sayfalar/canli-mesajlar.js | Canlıda Mesajlar sayfası: gelen davetler, sohbetler, davet et, sohbet ekranı. Hediye ve resim henüz yok |
- Canlıda Kişiler sayfası aynı dosyayla çalışır; düğmeler sunucuya gider. Klanlar sekmesi "yakında" der (3c).

## Nick modeli (2026-12-18, Ali kararı)
- Giriş ekranı tek form (2026-12-18): nick + isteğe bağlı şifre. `/api/nick-durum` kayıtlı derse şifreyle giriş; değilse şifre boşsa **geçici nick**le kayıt (cihaza bağlı, 400 gün, tekil değil), şifre varsa e-posta da istenir ve `/api/kayit` nick'i hemen **kayıtlı** açar.
- **Kayıtlı nick**: Profil > "Nick'ini kaydet" → kurtarma e-postası (onaysız, hesap.kurtarma) + şifre → nick hemen kayıtlı (`/api/nick-kaydet`, `sunucu/kayitli.js`). Kayıtlı nick tekildir (`karakter_kayitli_nick` kısmi tekil dizin), sahibi her cihazdan `/api/giris/rumuz` ile girer. Kodlu akış (`/api/nick-kaydet/kod`, `/onay`) Ali kararıyla şimdilik kapalı.
- Şifremi unuttum (`/api/sifirla/*`) şimdilik ekranda gizli; e-posta gönderimi açılınca /api/durum kurtarma:true ile görünür.
- Kod e-postası Cloudflare Email Service (`send_email` EMAIL) ister; wrangler.jsonc'de kapalıysa 503 döner.

## İlerleme modülü (MMO tarzı, 2026-12-18, Ali isteği)
Profil > **Gelişim** sayfası (`ilerleme.html`, `js/sayfalar/ilerleme.js`). Yalnızca canlıda (mithland.com) çalışır; deneme kopyasında eski günlük görevler (gorev.js) sürer.
| Dosya | Ne yapar |
|---|---|
| sunucu/ilerleme-tanim.js | **Ali'nin düzenleyeceği tanımlar**: günlük ve haftalık görev havuzları, başarım rozetleri, unvanlar, yetenekler ve kademeleri. Bütün sayılar TAHMİN |
| sunucu/ilerleme.js | Sayaçlar (günlük/haftalık/toplam), görev ve rozet ödülü (yalnızca yıldız tozu, XP yok), unvan seçimi, yetenek geliştirme |
| public/gorseller/ikonlar/ | Yer tutucu ikonlar (128×128 PNG). Aynı adla yeni PNG koyunca ikon değişir. Ad = tanımdaki `ikon` değeri; galaksiler `galaksi-<id>.png` |
- Sayaçları sunucu kendisi artırır: meydan mesajı, balon mesajı, seslenme/yanıt (meydan.js), puan verme/alma (index.js `/api/puan`), özel mesaj, günlük giriş. Oyunlar sayılmaz (tarayıcıda çalışıyorlar).
- Görevler her gün/hafta kişiye göre sabit seçilir. Biten görevin ve kazanılan rozetin tozu "Ödülleri al" ile alınır (`/api/ilerleme/topla`).
- Unvan meydandakiler listesinde nick'in altında görünür (meydana yeniden girince).
- Galaksiler sekmesi galaksiler.js'deki `GX` listesindeki level kilitlerini gösterir.
- Tablolar (şema 9): `sayac`, `odul`, `rozet`, `yetenek`; `karakter.unvan`.

### Kalıcı varlık (ilk yetenek, Ali kararı: sayılı hak yok, süreli "Geliştir")
- Geliştir'e basınca sonraki kademe süre dolunca açılır: 1 dk, 8 dk, 50 dk, 3 gün (Ali'nin örneği; `kademeler[].gelistirme`, dakika). Her kademe bir karakter leveli ister (`lv`) ve isteğe bağlı toz (`toz`, şimdilik 0). Aynı anda tek geliştirme.
- Kademe açıkken kişi meydandan son sekmesini kapatınca karakteri o kademenin süresi kadar (`uzakta`, dakika) listede "Uzakta" görünür. Ona "@nick", "nick," ya da Yanıtla ile yazılan mesajlar (en fazla `bekleyen` tane) odada saklanır; o galaksiye dönünce "Sen yokken sana yazılanlar" olarak gelir (Gelişim sayfasının üstünde).
- 3. kademeden itibaren uzakta notu yazılabilir (`not`). Not denetimden geçer.
- Sınır: uzakta kaydı ve bekleyen mesajlar galaksi odası başınadır; başka galaksiye dönen kişi o odadakileri oraya döndüğünde alır.

## IRC köprüsü (Ali isteği, 2026-12-19)
- `kopru/server.js` (Ali'nin IRC→web aynası + Mithland eki): Zurna #sohbet kanalını okur, http://localhost:8080'de gösterir, `anahtar.txt` varsa mesajları ve kanaldaki kişileri `/api/irc`'ye yollar. Kullanımı `kopru/BENIOKU.md`.
- Sunucu: `sunucu/index.js` `ircAl()` (anahtar: gizli değişken `IRC_ANAHTAR`, yoksa uç kapalı) → `sunucu/meydan.js` `irc()`: Genel akışa IRC nick'iyle (ek yok) yazar, `denetle()` kapısından geçmeyen mesajı atar, kanaldakileri kişi listesine koyar (`irc_kisi`, 15 dk haber gelmezse düşer).
- IRC kişilerinin level'i (Ali isteği 2026-12-19): kayıtlılarla aynı kural. İlk mesajda Level 1, sonra Mithland'dakilerin puanıyla (Kural 1). Mesajları D1 `mesaj`'a `irc:<nick>` kimliğiyle yazılır, XP D1 `irc_xp`'de (şema 11), `puan.js` `ircMi()` dalı; odada kopyası `irc_xp`, `bildir()` günceller. Gelişim puanı almazlar.
- IRC mesajlarında konu (gruplama) ve balon: istemcinin `konuOku()` kuralını sunucu `konuBul()` ile uygular; konu listesi her yayında `arac/denetim-uret.mjs` ile `sunucu/uretilen/konular.js`'e kopyalanır. Konusu açık balonsa mesaj oraya gider, değilse Genel'de `balonKontrol()` çalışır. Kişi listesinde IRC kişilerinin ünvanı boş (Ali kararı).
- Avatar (Ali isteği): `ircKisi()` nick'ten ırk ve avatar seçer (insan/elf/kadim × 5), hep aynı sonuç.

## Emojiyle puan (Ali isteği, 2026-12-19)
- "Puanla" penceresi yerine her mesajın altında ✅ (Onayla, 10 XP) ve ❤️ (Kalp, 25 XP); ikisi de verenin level ağırlığıyla çarpılır (TAHMİN). Bir mesaja bir kez, ikisinden biri. Önce mesaj yazmak gerekmez; misafir veremez, kendi mesajına verilmez.
- İstemci: `PUAN_EMOJI` (ayarlar.js), `emojiPuan()` (puanla.js), düğmeler `mesajHTML()` (meydan-etkilesim.js). Sunucu: `PUAN_EMOJI` (kurallar.js), `puanVer()` `{mesaj, emoji}` alır. IRC mesajlarında da çalışır.
- ❤️ serbest tepki listesinden çıktı (yerine 🔥). sw.js SURUM mithland-v25.

## IRC botlarını ayıklama (Ali isteği, 2026-12-19)
- Köprü (`kopru/server.js` `botMu`): WHO B bayrağı, servis/bot adları, gerçek adda "bot", `IRC_BOTLAR`. Botların mesajları ve NOTICE siteye gitmez, kişi listesine girmez.
- Sunucu (`sunucu/meydan.js` `IRC_SERVIS`): servis ve bot adlarını bir daha süzer (güvenlik ağı).
- **Oyun botları** (2026-12-19, Ali isteği): Meteor düellosu ve Çiz ve bil'de "Rastgele rakiple oyna" canlıda da çalışır; rakip `js/oyunlar/rakip-botlar.js` içindeki hazır bekleyen botlardan biridir (adında Gamer, Lv 3–28, kolay/orta/zor). Rakip oyun başlayınca rastgele gelir; seçme listesi 2026-12-19'da kaldırıldı (Ali isteği, ekran düzenini bozuyordu), iki kişilik oyunlarda tek "Oyna" düğmesi var. Botlar meydanda, Meydandakiler'de ve özel sohbette yoktur. sw.js SURUM mithland-v29, sunucu 3.6.3. Aynı gün yeni oyun: Nebula kırıcı (js/oyunlar/kirici.js, tuğla kırma türü) ve Yörünge çarkı (js/oyunlar/cark.js, çark durdurma), ikisi de Ali isteği, özgün ad. "Gamer" ile başlayan nick alınamaz (kurallar.js `botNickMi`, istemcide giris.js ve giris-sunucu.js).
- **Oyun kartları** (2026-12-19, Ali isteği): Oyunlar sayfasındaki kartlarda açıklama yok; yalnızca görsel (`gorseller/oyunlar/oyun-<id>.jpg`, 640×360 yer tutucu) + oyunun adı + düğmeler. Açıklama görselin alt/title metninde. sw v30.

## Dört sohbet değişikliği (Ali isteği, 2026-12-20)
- **Kendi mesajına emoji yok**: kendi mesajında ☺+ ve Yanıtla düğmesi çıkmaz, var olan tepkiler basılamaz; `tepki()` kendi mesajını reddeder (meydan-etkilesim.js). Kendi mesajına puan zaten verilemiyordu.
- **Puan düğmeleri sağda**: ✅ ve ❤️ satırın en sağında ayrı bir grupta (`.puanlar`), emoji tepkileri, Yanıtla ve ⋯ solda. Puan verince **yıldız tozu**: düğmenin üstünde 8 küçük sarı ASCII parçacık (* + · ✦) dağılır (`yildizTozu`, puanla.js; `.toz` ve `@keyframes toz`, meydan.css). Yalnızca CSS transform/opacity, 0,8 sn, sunucuya bir şey gitmez; telefonda "hareketi azalt" açıksa çıkmaz.
- **Ortak balon başlıkları**: ana galaksiye 7 yeni konu (konular.js b7–b13): Din ve inanç, Spor, Gündem ve siyaset, Aşk ve ilişkiler, İş okul ve para, Teknoloji ve oyunlar, Memleket şehir ve hava. Eski 6 konu duruyor. Anahtar kelime eklemek için `konu-kelimeler.js`'e yaz; kısa kelimede sona boşluk koy ("din " dinle'yi tutmasın). Sunucu kopyası yayında `arac/denetim-uret.mjs` ile kendiliğinden güncellenir (IRC mesajları da bu başlıklarla balona gider).
- **Yeraltı evreni** (`yeralti`, galaksiler.js `GX` türü `ceza`): susturma (kademe 2) ya da uzaklaştırma (kademe 4) süren kişi meydandan atılmaz, yeraltına ışınlanır. Kararlar (Ali onayı bekleyen varsayılanlar): süre cezanın kendi süresi (10 dk / 1 saat); yeraltındakiler birbiriyle konuşabilir, küfür denetimi orada da çalışır ve şikâyet edilebilir; yeraltında puan, ilk mesaj ödülü, görev sayacı, balon ve "uzakta" yok; özel mesaj ceza bitene kadar kapalı; Keşfet'te görünmez, isteyen giremez, cezalı çıkamaz.
  - Sunucu: `cezaSuresi()` ve `cezaliIrc()` (ceza.js). `/api/canli` cezalıyı hangi galaksiyi isterse istesin yeraltı odasına bağlar, cezasızı yeraltından ana galaksiye çevirir (index.js `canli()`). Oda yazarken cezayı yeniden kontrol eder: ceza yeni geldiyse `{tip: 'isinla', gx: 'yeralti'}`, yeraltında bittiyse `{tip: 'isinla', gx: 'ana'}` gönderir (meydan.js). `puan.js` yeraltı mesajına puanı reddeder.
  - İstemci: `yeraltiGec()` (galaksiler.js) galaksiyi değiştirir ve yeniden bağlanır; `canli.js` sunucunun `durum.gx`/`ceza` ve `isinla` mesajına uyar; şikâyetle ceza bildirimi gelince `benYenile()` hemen yeraltına indirir (canli-sosyal.js); süre bitince `lifecycle()` (15 sn'de bir) eski galaksiye döndürür (durum.js). Karanlık tema: gece görseli CSS ile karartılır (temel.css `body[data-gx="yeralti"]`); `gorseller/arkaplan-yeralti.jpg` eklenirse setSky'daki `'gece'` satırı değiştirilebilir.
  - IRC: şikâyetle cezası süren IRC nick'inin mesajları ana galaksiye değil yeraltı odasına düşer (index.js `ircAl`, tek D1 okuması). IRC kanalının kendisinde yazmaya devam eder; onu Mithland yönetmez. Köprüde değişiklik gerekmez.
- sw.js SURUM mithland-v32, sunucu 3.7.0.

## Tek emoji ve oturum zaman aşımı (Ali isteği, 2026-12-20)
- **Tek emoji**: bir mesaja her kişi yalnızca bir emoji verir; verilen emoji geri alınmaz, değiştirilmez (`tepki()`, meydan-etkilesim.js; `emojiPuan()`, puanla.js). Puan emojisi (✅/❤️) de bu tek emojiye sayılır.
- **Zaman aşımı**: son etkinlikten `ZAMAN_ASIMI` (ayarlar.js, 3 gün, TAHMİN) sonra oturum düşer. Son etkinlik `gso-son` anahtarında (localStorage), dokunuş ve tuşla dakikada en fazla bir kez yenilenir; sunucuya yazmaz. Düşünce `gso-zamanasimi` işareti konur ve giriş sayfası kendiliğinden meydana geçmez (`uyanisGoster`, giris-sunucu.js): şifreli/Google/e-postalı hesapta sunucu oturumu da kapanır, yeniden giriş istenir; şifresiz nick'te "Devam et" ekranı çıkar (çerez silinirse hesap kaybolacağı için oturum kapatılmaz). IRC köprüsü bundan etkilenmez.
- **Tek satır mesaj** (Ali isteği, 2026-12-20): mesaj kutusu tek satır: avatar, `nick: metin`, sağda emoji düğmesi (😅+), Yanıtla, ⋯, saat. Uzun metinde sağ kısım alt satıra iner (`.satir`, meydan.css). Ayrı ✅/❤️ düğmeleri kalktı; emoji seçicinin ilk ikisi ✅ ve ❤️ (puan, XP verir, yeraltında yok), sonra tepki emojileri. Puan ve tepki birlikte tek emoji sayılır. Seçimden sonra düğme verdiğin emojiyi gösterir, kapanır. Level rozeti satırda yok: nick'in üstüne gelince ve kişinin kartında görünür.

## Kullanıcı kartındaki düğmeler ve meydanda resim (Ali isteği, 2026-12-20)
- Başkasının kartında (`kart.js`, `kartIslerHTML` / `kartIslerBagla`): **Mesaj gönder** (özel sohbet açıksa oraya, değilse meydanda "isim, " ile seslenir), **Özel mesaj daveti** (Lv 11; bekleyen davet, gelen davet ve yeraltı durumuna göre değişir), **Engelle / Engeli kaldır** (sunucuda: mesajları gizlenir, özel sohbet ve arkadaşlık kapanır). Kendi kartında görünmez.
- IRC kişileri (`irc: true`, sunucu/meydan.js): köprü tek yönlü olduğu için Mesaj gönder ve davet kapalı; Engelle yalnızca bu tarayıcıda mesajlarını gizler (`S.ircEngel`).
- Meydanda resim gönderme kapalı, özel mesajda açık: `katki-hediye.js` içinde `MEYDAN_RESIM = false`. Açmak için `true` yap.

## Yol haritası işleri (Ali isteği, 2026-12-22)
- **Yıldız tozu tek kaynak sunucu** (`sunucu/toz.js`, istemci `js/cekirdek/cuzdan.js`): canlıda toz, gelişim puanı, Mağaza eşyaları ve takılanlar sunucuda (`karakter.toz`, `gp`, `giyim`; tablolar `toz_kayit`, `esya`). Her sayfa açılışında `/api/ben` cüzdanı getirir, `cuzdanIsle()` ekrana yazar. Oyun sonu `/api/oyun/bitti` (oyun tozu günde 60, günlük toplama 40), Mağaza `/api/magaza/al` ve `/api/magaza/giy`, ilk mesaj tozu `meydan.js ilkOdul`. Tarayıcıdaki eski toz bir kez, en fazla 300 (TAHMİN, `AKTARIM_UST`), `/api/toz/aktar` ile hesaba geçer. Fiyatlar `sunucu/kurallar.js` `MAGAZA` ile istemcideki `SHOP_DUST`, `SHOP_GP`, `SHOP_SUS` aynı olmalı. Deneme kopyasında ve misafirde eski yerel akış sürer.
- **Haftalık skor tablosu** (`skor` tablosu, `/api/skor`, istemci `js/sayfalar/oyun-skor.js`): canlıda örnek veri yok, gerçek oyuncuların bu haftaki en iyi skoru. Pazartesi 00:00 (Türkiye) yenilenir.
- **Küçük avatarlar**: `gorseller/avatar-kucuk/*.webp` (128 px, ~7 KB). `av()` 128 px'e kadar bunları kullanır, kart asıl PNG'yi.
- **Emojiler herkese** (`sunucu/meydan.js` `tepki` tablosu, `tepkiAl`, `puanTepki`): tepki odaya gider, herkes görür; ✅ ❤️ puanı anonim sayaç olarak görünür. Tek emoji kuralı sunucuda da var.
- **Şu an kaç kişi** (`/api/sayilar`, 60 sn önbellek): açılış sayfasında "Şu an meydanda N kişi", Keşfet'te her galaksinin sayısı. Galaksi listesi `sunucu/index.js` `SAYILAN_GX` (galaksiler.js `GX` ile aynı tut).
- **Bot dosyaları canlıda yüklenmez**: sayfalar `js/cekirdek/deneme-yukle.js`'i yükler; o, yalnızca deneme kopyasında (file://) `botlar.js`, `bot-zeka.js` ve `sohbetler/` dosyalarını ekler. Yeni bot dosyası bu listeye yazılır. `alintiAl()` `mesaj.js`'e taşındı.
- **Kökte simgeler**: `favicon.ico`, `apple-touch-icon.png`, `apple-touch-icon-precomposed.png` (saatte yüzlerce 404'ün olası kaynağı).
- **CSP** (`_headers`): yalnızca site, Google yazı tipleri ve Google girişi. Yeni bir dış adres eklenirse oraya da yazılmalı.
- **Arkadaş durumu** (`cevrimici` tablosu, `meydan.js` bağlanınca yazar, son sekme kapanınca siler): Kişiler'de arkadaşın çevrimiçi mi ve hangi galakside. Yeraltındaysa yalnızca "Çevrimiçi".
- **Özel sohbet**: resim (Lv 15, `ozel_resim` tablosu, `/api/ozel/resim`, meydanda resim yine kapalı), "Görüldü" (`/api/ozel/okudu`, `karsiOkudu`), "yazıyor…" (`/api/ozel/yaziyor`, kutu üzerinden anlık, saklanmaz).
- **Geçmiş sunucudan** (`sunucu/gecmis.js`, `/api/gecmis`): son 30 günde yazdığın galaksi ve balonlar, her cihazda aynı. D1 `mesaj` tablosuna `balon`, `baslik` sütunları eklendi.
- **Meydan süsleri** (`js/cekirdek/susler.js`): balon çerçevesi, nick rengi, galaksi süsü; Mağaza'dan tozla. Meydanda herkes görür (mesajla ve kişi listesiyle `sus` gider).
- **Profil kartını paylaş** (`js/sayfalar/profil-kart.js`): kartın 1200×630 resmi tarayıcıda çizilir; telefonda paylaşım menüsü, bilgisayarda indirme.
- **Şifremi unuttum**: `/api/durum` artık `kurtarma` döner; e-posta gönderimi (`wrangler.jsonc` `send_email`) açılınca düğme kendiliğinden görünür.
- Şema 12 (`veritabani.js`), sunucu 3.9.0, sw.js mithland-v43.

## Kodun kopyalanmaya karşı korunması (Ali isteği, 2026-12-22)
Siteye `public/` olduğu gibi gitmez. Her yayında `arac/yayin-uret.mjs` ondan `yayin/` klasörünü üretir, Cloudflare onu yayınlar. **Hep `public/`'i düzenle**; `yayin/` depoya girmez, elle değiştirilmez.
- **Karıştırma**: açıklama notları silinir, js dosyaları iki pakette (ortak çekirdek + sayfa) birleşir, fonksiyon ve değişken adları kısaltılır, html ve css notları temizlenir. Bir sorun olursa üretim durur, sitede eski sürüm kalır.
- **Siteye hiç gitmeyenler**: `deneme-yukle.js` içindeki `DENEME_DOSYALARI` (yasaklı kelimeler, kara liste, denetim, puan hesabı, konu kelimeleri, botlar). Deneme kopyası (çift tıklama) bunları yükler; canlıda işi sunucu yapar. Bir sayfa bunlardan birini `<script>` ile yüklerse yayın durur. Yeni gizli kuralı bu listeye ekle.
- **Mesaj denetimi**: mesaj sunucuya gider, takılırsa `denetim: {agir, tur, neden}` döner, `ihlalIsle()` (moderasyon.js) uyarı, mahkeme ya da cezayı gösterir. Meydana gitmeyen metinler (kart sözü, şehir, balon adı, oyun sohbeti) `/api/denetle`'ye sorulur (dakikada 30). Nick'i kayıtta `hesap.js` denetler.
- **Konu ve balon**: mesajın konusunu ve balon başlığını sunucu belirler (`konuBul`, meydan.js).
- **Sitede kalanlar**: ekranda görünmesi gereken sayılar (level eğrisi, mağaza fiyatları, oyun tozu) ve oyunların kendisi.
- Yerelde deneme: `npx wrangler dev` iki üretimi de kendisi çalıştırır. Sunucu 3.10.0.
