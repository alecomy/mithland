// ---------- İlerleme modülü: tanımlar (Ali'nin düzenleyeceği dosya) ----------
// Günlük ve haftalık görevler, unvanlar, başarım rozetleri ve yetenekler burada. Sayıların hepsi TAHMİN, Ali'nin onayını bekler.
// Kural: görevler ve rozetler yalnızca YILDIZ TOZU verir, XP vermez (level yalnızca sohbet kalitesiyle artar, Kural 1 ve 16).
//
// İkonlar: her öğenin ikonu public/gorseller/ikonlar/<ikon>.png dosyasıdır (şimdilik yer tutucu).
// İkonu değiştirmek için aynı adla yeni bir PNG koy (128×128 önerilir). Yeni öğe eklersen ikon dosyasını da ekle.
//
// Sayaçlar (görev ve rozetlerin saydığı şeyler), sunucu bunları kendisi artırır:
//   mesaj        meydanda yazılan her mesaj
//   balon_mesaj  bir balonun içine yazılan mesaj (Genel akış değil)
//   seslen       birine ismiyle (@nick ya da "nick,") seslenen ya da yanıtlayan mesaj
//   puan_ver     bir mesajı puanlamak
//   puan_al      mesajının puanlanması
//   ozel_mesaj   özel sohbette yazılan mesaj
//   gun          o gün uygulamaya girmek (günde en fazla 1 sayılır)
//   gorev        biten günlük ya da haftalık görev

// Günlük görevler: her gün havuzdan GUNLUK_SAYI tanesi seçilir. [sayaç, hedef, ad, toz, ikon]
export const GUNLUK_SAYI = 3;
export const GUNLUK = {
  'g-mesaj':  {sayac: 'mesaj', hedef: 5, ad: 'Meydanda 5 mesaj yaz', toz: 10, ikon: 'gorev-mesaj'},
  'g-balon':  {sayac: 'balon_mesaj', hedef: 3, ad: 'Bir balonda 3 mesaj yaz', toz: 10, ikon: 'gorev-balon'},
  'g-seslen': {sayac: 'seslen', hedef: 2, ad: '2 kez birine ismiyle seslen', toz: 10, ikon: 'gorev-seslen'},
  'g-puan':   {sayac: 'puan_ver', hedef: 2, ad: '2 mesajı puanla', toz: 10, ikon: 'gorev-puan'},
  'g-begen':  {sayac: 'puan_al', hedef: 1, ad: 'Bir mesajın puan alsın', toz: 15, ikon: 'gorev-begen'},
};
// Haftalık görevler (hafta pazartesi başlar, Türkiye saati)
export const HAFTALIK_SAYI = 2;
export const HAFTALIK = {
  'h-mesaj':  {sayac: 'mesaj', hedef: 60, ad: 'Bu hafta 60 mesaj yaz', toz: 50, ikon: 'gorev-mesaj'},
  'h-gun':    {sayac: 'gun', hedef: 4, ad: 'Bu hafta 4 farklı gün uğra', toz: 40, ikon: 'gorev-gun'},
  'h-puan':   {sayac: 'puan_ver', hedef: 15, ad: 'Bu hafta 15 mesajı puanla', toz: 40, ikon: 'gorev-puan'},
  'h-begen':  {sayac: 'puan_al', hedef: 10, ad: 'Bu hafta 10 puan al', toz: 60, ikon: 'gorev-begen'},
  'h-gorev':  {sayac: 'gorev', hedef: 10, ad: 'Bu hafta 10 günlük görev bitir', toz: 50, ikon: 'gorev-seri'},
};

// Başarım rozetleri: bir kez kazanılır, kartta ve profilde görünür. sart: {sayac, hedef} toplam sayaç ya da {level}
export const ROZETLER = {
  'ilk-soz':     {ad: 'İlk söz', aciklama: 'Meydanda ilk mesajını yazdın', sart: {sayac: 'mesaj', hedef: 1}, toz: 5, ikon: 'rozet-ilk-soz'},
  'sohbetci':    {ad: 'Sohbetçi', aciklama: '100 mesaj', sart: {sayac: 'mesaj', hedef: 100}, toz: 20, ikon: 'rozet-sohbetci'},
  'meydan-sesi': {ad: 'Meydanın sesi', aciklama: '1.000 mesaj', sart: {sayac: 'mesaj', hedef: 1000}, toz: 60, ikon: 'rozet-meydan-sesi'},
  'adil-goz':    {ad: 'Adil göz', aciklama: '50 mesajı puanladın', sart: {sayac: 'puan_ver', hedef: 50}, toz: 30, ikon: 'rozet-adil-goz'},
  'sevilen':     {ad: 'Sevilen', aciklama: '25 puan aldın', sart: {sayac: 'puan_al', hedef: 25}, toz: 30, ikon: 'rozet-sevilen'},
  'yildiz-dili': {ad: 'Yıldız dili', aciklama: '250 puan aldın', sart: {sayac: 'puan_al', hedef: 250}, toz: 80, ikon: 'rozet-yildiz-dili'},
  'sadik':       {ad: 'Sadık yolcu', aciklama: '30 farklı gün uğradın', sart: {sayac: 'gun', hedef: 30}, toz: 50, ikon: 'rozet-sadik'},
  'gorevci':     {ad: 'Görev adamı', aciklama: '50 görev bitirdin', sart: {sayac: 'gorev', hedef: 50}, toz: 50, ikon: 'rozet-gorevci'},
  'lv5':         {ad: 'Yükselen', aciklama: 'Level 5', sart: {level: 5}, toz: 20, ikon: 'rozet-lv5'},
  'lv11':        {ad: 'Yakın dost', aciklama: 'Level 11', sart: {level: 11}, toz: 50, ikon: 'rozet-lv11'},
  'lv21':        {ad: 'Elder', aciklama: 'Level 21', sart: {level: 21}, toz: 100, ikon: 'rozet-lv21'},
};

// Unvanlar: kullanıcı açılmış olanlardan birini seçer, nick'inin altında görünür. sart: {level} ya da {rozet}
export const UNVANLAR = {
  'yolcu':     {ad: 'Yolcu', sart: {level: 0}, ikon: 'unvan-yolcu'},
  'gezgin':    {ad: 'Gezgin', sart: {level: 3}, ikon: 'unvan-gezgin'},
  'kasif':     {ad: 'Kâşif', sart: {level: 8}, ikon: 'unvan-kasif'},
  'yol-gosteren': {ad: 'Yol gösteren', sart: {level: 15}, ikon: 'unvan-yol-gosteren'},
  'elder':     {ad: 'Elder', sart: {level: 21}, ikon: 'unvan-elder'},
  'soz-ustasi':{ad: 'Söz ustası', sart: {rozet: 'meydan-sesi'}, ikon: 'unvan-soz-ustasi'},
  'hakem':     {ad: 'Adil hakem', sart: {rozet: 'adil-goz'}, ikon: 'unvan-hakem'},
  'sevilen':   {ad: 'Gönüllerin yıldızı', sart: {rozet: 'yildiz-dili'}, ikon: 'unvan-sevilen'},
};

// Yetenekler: "Geliştir"e basınca bir sonraki kademe süre dolunca açılır (Ali kararı 2026-12-18: sayılı kullanım hakkı yok).
// Her kademe: lv = geliştirmeye başlamak için gereken karakter leveli, gelistirme = bekleme süresi (dakika), toz = maliyet (şimdilik 0),
// ve yeteneğin o kademedeki değerleri.
export const YETENEKLER = {
  'kalici-varlik': {
    ad: 'Kalıcı varlık',
    aciklama: 'Çıktıktan sonra karakterin meydanda bir süre "uzakta" olarak kalır. Sana yazılanlar döndüğünde seni bekler.',
    ikon: 'yetenek-kalici-varlik',
    // uzakta = çıktıktan sonra kaç dakika görünürsün, bekleyen = en fazla kaç mesaj saklanır, not = uzakta notu yazabilir mi
    kademeler: [
      {lv: 1,  gelistirme: 1,        toz: 0, uzakta: 15,   bekleyen: 10,  not: false, metin: 'Çıkınca 15 dk uzakta görünürsün, 10 mesaj seni bekler'},   // 1 dakika (Ali'nin örneği)
      {lv: 3,  gelistirme: 8,        toz: 0, uzakta: 60,   bekleyen: 20,  not: false, metin: '1 saat uzakta, 20 mesaj bekler'},   // 8 dakika
      {lv: 5,  gelistirme: 50,       toz: 0, uzakta: 240,  bekleyen: 40,  not: true,  metin: '4 saat uzakta, 40 mesaj bekler, uzakta notu yazabilirsin'},   // 50 dakika
      {lv: 11, gelistirme: 3 * 1440, toz: 0, uzakta: 1440, bekleyen: 100, not: true,  metin: '1 gün uzakta, 100 mesaj bekler, uzakta notu'},   // 3 gün
    ],
  },
};
