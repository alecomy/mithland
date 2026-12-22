// ---------- Konu anahtar kelimeleri (Kural 8): sistemin mesajı okurken aradığı kelimeler ----------
// SİTEYE GİTMEZ (Ali isteği 2026-12-22): canlıda konuyu sunucu okur (sunucu/meydan.js konuBul). Bu dosyayı yalnızca deneme kopyası yükler
// (deneme-yukle.js); sunucu kopyası her yayında arac/denetim-uret.mjs ile üretilir.
// Kelime başı eşleşir, küçük harf. Kısa kelimede sondaki boşluk tam kelime demek ("din " dinle'yi tutmaz). Konu kimlikleri: konular.js ve galaksiler.js.
const KONU_KW = {
  b1:['yemek','çorba','tarif','pişir','tatlı','börek','makarna','mutfak','sofra','salata','menemen','pilav','karnıyarık','sütlaç','fırın','acıktım','afiyet','mercimek','patlıcan','yufka','tencere','pirinç','misafir'],
  b2:['galaksi','evren','tema','kapı','ışınlan','gezegen','oylama','oy '],
  b3:['hoş geldi','yeni gel','level','puan','traveler','kural','ilk mesaj','öğren','tavsiye','rehber','ırk','avatar','yıldız tozu','şikâyet','klan','elder'],
  b4:['müzik','şarkı','dinl','caz','konser','albüm','akustik','gitar','piyano','plak','türkü','bağlama','melodi','kulaklık','enstrüman'],
  b5:['gece','uyku','uyuy','uykusuz','sabaha','rüya','alarm','esni','papatya','yorgun','iyi geceler','ay ışığı','yıldız izle'],
  b6:['hafta sonu','plan','yürüyüş','gezi','piknik','tatil','kamp','cumartesi','pazar ','doğa','bisiklet','deniz','müze','sergi','film gecesi','dinlen'],
  b7:['allah','tanrı','muhammed','peygamber','hz ','hazreti','din ','dini','dinin','dinler','dine ','dinde','inanç','iman','islam','müslüman','hristiyan','yahudi','ateist','ateizm','agnostik','namaz','oruç','ramazan','kuran','kur an','ayet','hadis','cami','kilise','dua','ibadet','cennet','cehennem','ahiret','günah','sevap','kandil','hac ','hacı','umre','mezhep','tasavvuf'],
  b8:['spor','maç','gol','futbol','basketbol','basket ','voleybol','tenis','lig','şampiyon','hakem','penaltı','ofsayt','transfer','teknik direktör','forvet','kaleci','taraftar','tribün','derbi','milli takım','olimpiyat','formula','antrenman','fitness','koşu','yüzme','güreş','boks'],
  b9:['gündem','haber','siyaset','siyasi','seçim','parti','hükümet','iktidar','muhalefet','meclis','milletvekil','cumhurbaşkan','belediye','bakan ','bakanlık','yasa','kanun','ekonomi','enflasyon','dolar','asgari ücret','vergi','zam ','deprem'],
  b10:['aşk','aşık','sevgili','sevgilim','sevdiğim','ilişki','flört','hoşlan','kıskan','evlen','evlilik','nişan','düğün','ayrıldı','ayrılık','eşim','karım','kocam','buluşma','kalbim','platonik'],
  b11:['iş ','işe ','işten','işim','mesai','maaş','patron','müdür','çalışıyor','okul','okula','ders','sınav','ödev','öğretmen','hoca','üniversite','bölüm','yks','lgs','kpss','staj','mezun','emekli','kira','borç','kredi','para','harçlık'],
  b12:['telefon','bilgisayar','laptop','tablet','internet','modem','wifi','yapay zek','uygulama','yazılım','kod ','kodlama','oyun','konsol','ekran kartı','şarj','güncelleme','site ','sosyal medya'],
  b13:['memleket','hemşehri','nereli','nerden','nereden','şehir','köy','kasaba','ilçe','istanbul','izmir','ankara','antalya','bursa','trafik','hava ','havalar','yağmur','kar ','kış','soğuk','sıcak','bunaldım'],
  // Diğer galaksiler; ilk kelime genel tepki cümlelerinde de kullanılır
  m1:['şarkı','plak','albüm','piyano','dinl'], m2:['konser','festival','sahne'], m3:['enstrüman','gitar','bağlama'],
  y1:['akşam yemeği','menemen','tarif','sebze','bulaşık','pişir'], y2:['tatlı','sütlaç','kazandibi','helva','kurabiye'], y3:['kahvaltı','simit','poğaça','sucuk','yumurta'],
  s1:['film','bilimkurgu','dizi','izle'], s2:['sinema','perde','patlamış mısır','seans'], s3:['belgesel','okyanus'],
  f1:['maç','hakem','gol','takım'], f2:['halı saha','kaleci','mahalle maç'], f3:['taktik','stoper','pres','kontra','orta saha'],
  k1:['meclis','elder','rehberlik','jüri','klan'], k2:['eski günler','ilk geldiğim','kanat','level 21'], k3:['oda'],
  d1:['kırmızı tribün','bizim gece'], d2:['mavi tribün','savunma','uzatma'], d3:['futbol','tarafsız'],
  u1:['otobüs','trafik','durak','kulaklık'], u2:['tren','uçak','yolculuk','cam kenarı'], g1:['uyku','uykusuz','papatya','gece'], g2:['kitap','okuma','sesli kitap'],
  c1:['kahve','mola','yudum','filtre'], c2:['ofis','toplantı','öğle arası'], n1:['nöbet','vardiya'], n2:['uyanık kalmak','ayakta','yürüyüş','çay']
};
