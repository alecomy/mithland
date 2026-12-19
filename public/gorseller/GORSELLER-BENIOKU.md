# Görseller klasörü

Uygulamadaki bütün görseller bu klasörden yükleniyor. Bir görseli değiştirmek için yeni görseli **aynı adla ve aynı uzantıyla** bu klasöre koy. Kod değiştirmen gerekmez.

- Arka planlar ve kart sahnesi **.jpg** olmalı. Saydamlık gerekmiyor.
- Avatar, kanat, aura ve amblemler **.png** olmalı, arka planı saydam olmalı.
- Dosya adları küçük harfle ve Türkçe karakter kullanmadan yazılmalı. Aşağıdaki listede nasıl yazıldıysa öyle kalmalı.
- Önerilen boyuttan büyük görsel de olur ama oran aynı kalmalı. Her dosya 1 MB'ın altında kalırsa sayfa hızlı açılır.

| Dosya | Nerede görünüyor | Boyut (piksel) | Oran | Not |
|---|---|---|---|---|
| arkaplan-ana.jpg | Ana galaksi arka planı, yatay ekran (Ali'nin Üç Evren görseli) | 1600 × 900 | 16:9 | Ekranı kaplar |
| arkaplan-ana-dikey.jpg | Ana galaksi arka planı, dikey ekran | 900 × 1600 | 9:16 | Telefonda dik tutunca kullanılır |
| arkaplan-muzik.jpg | Müzik galaksisi | 1920 × 1080 | 16:9 | Aynı kural; Keşfet kartında küçük hâli de görünür |
| arkaplan-yemek.jpg | Yemek galaksisi | 1920 × 1080 | 16:9 | |
| arkaplan-sinema.jpg | Sinema galaksisi | 1920 × 1080 | 16:9 | |
| arkaplan-futbol.jpg | Futbol galaksisi | 1920 × 1080 | 16:9 | Kulüp logosu ve gerçek maç görüntüsü kullanma (Kural 18) |
| arkaplan-kadim.jpg | Kadim bahçe (Elder) | 1920 × 1080 | 16:9 | |
| arkaplan-derbi.jpg | Derbi etkinlik evreni | 1920 × 1080 | 16:9 | Logo yok |
| arkaplan-yolda.jpg | Yoldakiler | 1920 × 1080 | 16:9 | |
| arkaplan-gece.jpg | Gece kuşları | 1920 × 1080 | 16:9 | |
| arkaplan-kahve.jpg | Kahve molası | 1920 × 1080 | 16:9 | |
| arkaplan-nobet.jpg | Nöbetteyim | 1920 × 1080 | 16:9 | |
| kart-sahne-insan.jpg | İnsan karakterlerin tam ekran kartı ve mağazadaki kart önizlemesi | 1200 × 800 | 3:2 | Sol üçte bir avatarın yeri, orayı sade bırak. Sağ tarafa isim ve level yazısı biner. Telefonda sol kısım görünür |
| kart-sahne-elf.jpg | Elf karakterlerin kartı | 1200 × 800 | 3:2 | Aynı kural |
| kapak-yatay.jpg | Açılış kapağı, yatay ekran (Ali'nin 16:9 Mithland · Üç Evren görseli, 1920×1080) |
| kapak-dikey.jpg | Açılış kapağı, dikey ekran/telefon (9:16, 1080×1920) |
| kart-sahne-kadim.jpg | Kadim karakterlerin kartı | 1200 × 800 | 3:2 | Aynı kural |
| avatar-insan-1.png … avatar-insan-5.png | İnsan ırkının 5 avatarı | 512 × 512 | 1:1 | Her yerde daire içinde kırpılır. Yüz ortada olsun |
| avatar-elf-1.png … avatar-elf-5.png | Elf ırkının 5 avatarı | 512 × 512 | 1:1 | Aynı kural |
| avatar-kadim-1.png … avatar-kadim-5.png | Kadim ırkının 5 avatarı | 512 × 512 | 1:1 | Aynı kural |
| kanat.png | Kanat eşyası (gelişim puanıyla alınır) | 1024 × 512 | 2:1 | Saydam. İki kanat ortada birleşir, ortada avatar durur |
| aura.png | Aura eşyası | 512 × 512 | 1:1 | Saydam. Ortası parlak, kenarları tamamen saydam olmalı |
| amblem-insan.png | Kartta ismin yanındaki ırk amblemi | 256 × 256 | 1:1 | Saydam |
| amblem-elf.png | Aynı | 256 × 256 | 1:1 | Saydam |
| amblem-kadim.png | Aynı | 256 × 256 | 1:1 | Saydam |

Kart, karakterin ırkına göre kendi sahnesini yükler. Yeni bir ırk eklenirse aynı adlandırmayla (kart-sahne-ırkadı.jpg) bir sahne daha gerekir.

Şu an klasördeki görseller, uygulamanın kendi basit çizimlerinden üretilmiş yer tutucular.

Kodda kalanlar: menü ve düğme simgeleri, kart efektleri (parıltı, kar, kuyruklu yıldız: hareketli oldukları için) ve level rozetleri. Bunları da görsele çevirmek istersen ayrıca yapılabilir.

## İkonlar (ilerleme modülü, `ikonlar/` klasörü)
Görev, rozet, unvan, yetenek ve galaksi ikonları. Şu an yer tutucu (renkli çerçeve + baş harfler). 128×128 PNG, köşeleri yuvarlak gösterilir.
Değiştirmek için aynı adla yeni PNG koy. Adlar `sunucu/ilerleme-tanim.js` içindeki `ikon` değerleridir: `gorev-*`, `rozet-*`, `unvan-*`, `yetenek-kalici-varlik`, `galaksi-<id>`.

## Galaksi arka planları ve amblemleri (her galaksi kendi görünümüyle)
Her galaksinin kendi rengi kodda (`galaksiler.js` → `GX_RENK`), görsel yoksa da renk ve simge görünür. Şu an ana galaksi dışındaki 10 arka plan koyu yer tutucu.
Konacak dosyalar (adlar aynen böyle, `gorseller/` klasörüne):
- Yatay arka plan, 1920×1080 (16:9): `arkaplan-muzik.jpg`, `arkaplan-yemek.jpg`, `arkaplan-sinema.jpg`, `arkaplan-futbol.jpg`, `arkaplan-kadim.jpg`, `arkaplan-derbi.jpg`, `arkaplan-yolda.jpg`, `arkaplan-gece.jpg`, `arkaplan-kahve.jpg`, `arkaplan-nobet.jpg`
- Dikey arka plan (telefon), 1080×1920 (9:16): aynı adlar `-dikey` ekiyle, ör. `arkaplan-muzik-dikey.jpg`. Yoksa telefonda yatay görsel ortadan kırpılır.
- Galaksi amblemi (başlıkta adın solundaki yuvarlak), 256×256 saydam PNG: `amblem-galaksi-ana.png`, `amblem-galaksi-muzik.png`, … `amblem-galaksi-nobet.png` (11 adet). Yoksa simge (♪, ⚽, ☾ …) görünür.
Renkler: ana mor, müzik mavi, yemek turuncu, sinema pembe-mor, futbol yeşil, kadim altın, derbi kırmızı, yolda turkuaz, gece gümüş, kahve kahverengi, nöbet fıstık yeşili. Görselleri bu renge yakın tutmak geçişi daha belli eder.
