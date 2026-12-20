// ---------- Botlar ve ana galaksinin sohbet konuları ----------
const KEY = 'gso-motor-v1';
const BOTS0 = [
  ['Nova','elf',0,24],['Kaan','insan',1,13],['Selin','insan',3,7],['Orun','kadim',2,18],['Mira','elf',4,3],['Tarvos','kadim',0,28]
];
// Her konunun 50 adımlık sohbeti js/sohbetler/ klasöründe: SENARYO.<id> = [...]
// kw: sistemin mesajı okurken aradığı anahtar kelimeler (kelime başı eşleşir, küçük harf)
const SENARYO = {};
const TOPICS = [
  {id:'b1', title:'Akşam ne pişiriyoruz?', who:['Selin','Kaan'], kw:['yemek','çorba','tarif','pişir','tatlı','börek','makarna','mutfak','sofra','salata','menemen','pilav','karnıyarık','sütlaç','fırın','acıktım','afiyet','mercimek','patlıcan','yufka','tencere','pirinç','misafir']},
  {id:'b2', title:'Hangi galaksi önce açılsın?', who:['Nova','Orun'], kw:['galaksi','evren','tema','kapı','ışınlan','gezegen','oylama','oy ']},
  {id:'b3', title:'Yeni gelenlere hoş geldin', who:['Tarvos','Mira'], kw:['hoş geldi','yeni gel','level','puan','traveler','kural','ilk mesaj','öğren','tavsiye','rehber','ırk','avatar','yıldız tozu','şikâyet','klan','elder']},
  {id:'b4', title:'Bu akşam ne dinliyoruz?', who:['Orun','Selin'], kw:['müzik','şarkı','dinl','caz','konser','albüm','akustik','gitar','piyano','plak','türkü','bağlama','melodi','kulaklık','enstrüman']},
  {id:'b5', title:'Gece kuşları', who:['Tarvos','Kaan'], kw:['gece','uyku','uyuy','uykusuz','sabaha','rüya','alarm','esni','papatya','yorgun','iyi geceler','ay ışığı','yıldız izle']},
  {id:'b6', title:'Hafta sonu planları', who:['Mira','Nova'], kw:['hafta sonu','plan','yürüyüş','gezi','piknik','tatil','kamp','cumartesi','pazar ','doğa','bisiklet','deniz','müze','sergi','film gecesi','dinlen']},
  // Ortak başlıklar (Ali isteği 2026-12-20): her sohbete uyan genel konular. Yazılmış senaryoları yok; deneme kopyasında botlar
  // "lines" cümleleri ve genel tepkilerle konuşur. Kısa kelimelerde sondaki boşluk tam kelime demek ("din " dinle'yi tutmaz).
  {id:'b7', title:'Din ve inanç', lines:['Bugün cumaya gittim, cami doluydu.','{x}, sence inanç insana ne katıyor?','Ramazan yaklaşınca bambaşka bir hava oluyor.','Herkesin inancına saygı duyarak konuşalım.'],
    kw:['allah','tanrı','muhammed','peygamber','hz ','hazreti','din ','dini','dinin','dinler','dine ','dinde','inanç','iman','islam','müslüman','hristiyan','yahudi','ateist','ateizm','agnostik','namaz','oruç','ramazan','kuran','kur an','ayet','hadis','cami','kilise','dua','ibadet','cennet','cehennem','ahiret','günah','sevap','kandil','hac ','hacı','umre','mezhep','tasavvuf']},
  {id:'b8', title:'Spor', lines:['Dünkü maçı izleyen var mı?','{x}, sen hangi takımı tutuyorsun?','Hakem o pozisyonda penaltı vermeliydi bence.','Ben de bu hafta koşuya başladım.'],
    kw:['spor','maç','gol','futbol','basketbol','basket ','voleybol','tenis','lig','şampiyon','hakem','penaltı','ofsayt','transfer','teknik direktör','forvet','kaleci','taraftar','tribün','derbi','milli takım','olimpiyat','formula','antrenman','fitness','koşu','yüzme','güreş','boks']},
  {id:'b9', title:'Gündem ve siyaset', lines:['Akşam haberlerini izleyen oldu mu?','{x}, sence bu konu nereye varır?','Tartışalım ama birbirimizi kırmadan.','Ekonomi herkesin cebini etkiliyor.'],
    kw:['gündem','haber','siyaset','siyasi','seçim','parti','hükümet','iktidar','muhalefet','meclis','milletvekil','cumhurbaşkan','belediye','bakan ','bakanlık','yasa','kanun','ekonomi','enflasyon','dolar','asgari ücret','vergi','zam ','deprem']},
  {id:'b10', title:'Aşk ve ilişkiler', lines:['Uzak mesafe ilişkisi yürür mü sizce?','{x}, ilk buluşmada nereye gidilir?','Kıskançlık biraz olmalı mı?','Evlilik teklifi nasıl yapılmalı?'],
    kw:['aşk','aşık','sevgili','sevgilim','sevdiğim','ilişki','flört','hoşlan','kıskan','evlen','evlilik','nişan','düğün','ayrıldı','ayrılık','eşim','karım','kocam','buluşma','kalbim','platonik']},
  {id:'b11', title:'İş, okul ve para', lines:['Bugün mesai bitmek bilmedi.','{x}, sınavlar ne zaman başlıyor?','Maaşlar yetmiyor, herkes ek iş arıyor.','Üniversitede hangi bölümü okuyorsun?'],
    kw:['iş ','işe ','işten','işim','mesai','maaş','patron','müdür','çalışıyor','okul','okula','ders','sınav','ödev','öğretmen','hoca','üniversite','bölüm','yks','lgs','kpss','staj','mezun','emekli','kira','borç','kredi','para','harçlık']},
  {id:'b12', title:'Teknoloji ve oyunlar', lines:['Yeni telefon almayı düşünüyorum, öneri?','{x}, sen hangi oyunu oynuyorsun?','Yapay zekâ her şeyi değiştirecek gibi.','Bilgisayarım çok yavaşladı.'],
    kw:['telefon','bilgisayar','laptop','tablet','internet','modem','wifi','yapay zek','uygulama','yazılım','kod ','kodlama','oyun','konsol','ekran kartı','şarj','güncelleme','site ','sosyal medya']},
  {id:'b13', title:'Memleket, şehir ve hava', lines:['Nerelisiniz arkadaşlar?','{x}, oralarda hava nasıl?','Bizde bugün kar yağıyor.','Memleketin yemeği bir başka oluyor.'],
    kw:['memleket','hemşehri','nereli','nerden','nereden','şehir','köy','kasaba','ilçe','istanbul','izmir','ankara','antalya','bursa','trafik','hava ','havalar','yağmur','kar ','kış','soğuk','sıcak','bunaldım']}
];
// Balonun doğma kuralı (Ali kararı): Genel akışta aynı konuyu KONU_ESIK (şimdilik 2) farklı kişi konuşunca o konunun balonu açılır
const KONU_ESIK = 2;                     // Ali kararı (2026-12-17, deneme süresi): 2 farklı kişi yeterli (önce 5)
const KONU_PENCERE = 60 * 60e3;          // TAHMİN: son 60 dakikadaki mesajlar sayılır
const SOHBET_ADIM = 50;                  // Ali kararı: her bot sohbeti 50 mesaj sürer
const PARALEL = 2;                       // TAHMİN: bir galakside aynı anda 2 bot sohbeti yürür
const KATILMA = 4;                       // TAHMİN: sohbete her 4 adımda bir yeni bot katılır
const BALLOON_BASE = 4 * 3600e3;        // Ali kararı: hiç yazılmazsa 4 saatte kapanır
const topicOf = b => TOPICS.find(t => t.id === (b.topic || b.id));
const konuAd = id => (TOPICS.find(t => t.id === id) || {}).title || '';
const openAll = () => S.balloons.filter(b => !b.closed && !b.genel);
const openB = () => openAll().filter(b => (b.gx || 'ana') === (S.gx || 'ana'));
const lastT = b => Math.max(b.opened || 0, ...b.msgs.filter(m => !m.sys).map(m => m.t));
// Ömür: son mesajdan sonra 4 saat; son 1 saatte çok yazıldıysa (akıcılık, aktiflik) 8 saate kadar uzar (TAHMİN)
function life(b) {
  const t = now(), recent = b.msgs.filter(m => !m.sys && t - m.t < 3600e3);
  const voices = new Set(recent.map(m => m.from)).size;
  const total = BALLOON_BASE * (1 + Math.min(1, recent.length / 20 + Math.max(0, voices - 1) / 10));
  const end = lastT(b) + total;
  return {total, end, p: Math.max(0, Math.min(1, (end - t) / total))};
}
function ago(t) {
  const m = Math.max(0, Math.round((now() - t) / 60000));
  return m < 1 ? 'az önce açıldı' : m < 60 ? `${m} dk önce açıldı` : `${Math.floor(m / 60)} sa ${m % 60} dk önce açıldı`;
}
const DM_OPEN = 11;                  // Kural 10
const dmLimit = L => L >= 21 ? Infinity : 10;   // Kural 10.1
const DM_REPLIES = ['Selam {me}, burada daha rahat konuşuruz.','{me}, meydanda dediğin şeye katılıyorum aslında.','Hangi galaksiye gitmeyi düşünüyorsun {me}?','Ben bu akşam müzik dinliyorum, sen ne yapıyorsun?','Haha {me}, çok iyi.','Klan kurulunca haber ver bana {me}.'];
const REPLIES = ['{me}, güzel dedin!','{me} katılıyorum.','{me}, bunu biraz açar mısın?','Haha {me}, iyi yakaladın.','{me} sen ne düşünüyorsun peki?','Aynen {me}, ben de öyle düşünüyorum.','{me} hoş geldin, iyi ki geldin.'];
