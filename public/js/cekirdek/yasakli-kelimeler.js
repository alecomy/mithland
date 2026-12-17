// ---------- Sohbet ahlakı kelime listesi (Kural 5) · Ali bu dosyayı düzenleyebilir ----------
// Ali'nin uzun kara listesi ayrı dosyada: karaliste.js (tam kelime eşleşir, masum kelimeler orada ayrıca yazılı).
// Yazım kuralı: küçük harf, Türkçe harfler serbest (ç ş ğ ö ü kendiliğinden c s g o u sayılır; ı ile i ayrıdır).
// Sonu * ile biten kelime "bu kökle başlayan her kelime" demektir (siktir* → siktirgit, siktiriniz...).
// * yoksa yalnızca tam kelime yakalanır (mal → mal yakalanır, malzeme yakalanmaz).
// Harf arasına nokta/çizgi/boşluk koymak (s.i.k.t.i.r, a m k), harf uzatmak (salaaak) ve rakamla yazmak (s1kt1r) da yakalanır.
const KUFUR = [
  'amk','amq','aq','mk','amina*','amına*','aminakoy*','amınakoy*','amcik*','siktir*','hassiktir*','sikerim','sikeyim','sikiyim','sokayim',
  'orospu*','pic','picler','piclik','şerefsiz*','dangalak*','lan',
  'yavşak*','kahpe*','pezevenk*','göt','götveren*','ibne*','kaltak*','sürtük*','oç','haysiyetsiz*','puşt*','avradını*'
];
const CINSEL = [
  'sik','sikiş*','sikim*','sikik*','yarrak*','yarak','dalyarak*','seks*','sex*','porno*','porn*','çıplak*','nude*',
  'erotik*','sakso*','orgazm*','mastürb*','fahişe*','genelev*','escort*','vajina*','penis*','azgın*','yatalım mı'
];
// Yasaklı bir kökle başlasa da masum olan kelimeler (yanlış alarm olmasın).
// Dikkat: çift harf teke iner (sikke → sike), bu yüzden kara listedeki bir kelimeye dönüşen istisna yazma.
const ISTISNA = ['şikayet*','şikâyet*','seksen*','seksek*','amaç*','amcam','analiz*','malzeme*','salakta','penisilin*','sikke*','sikkeler*'];
// Kısaltmalar: sesli harfsiz olsa da anlamsız sayılmaz
const KISALTMA = ['slm','mrb','tşk','tsk','nbr','hmm','hm','tmm','kib','bb','gn','ii','sn','dk','tl','km','cm','kg','xd','kk','pff','brb','np','gg','wp'];
// Hafif kaba sözler: mahkemeye gitmez, yalnızca uyarı alır (kişi çoğu zaman kendine söyler: "aptallık ettim").
// Kara listede de olsalar buradaki kural geçerlidir. 10 dakikada 3. uyarı ceza kademesini artırır (küçük ihlal).
const HAFIF = ['aptal*','salak*','ahmak*','gerizekal*','beyinsiz*','enayi*'];
// Tehdit ve gözdağı (Kural 5: taciz yok). Kelime başı eşleşir; mahkemeye gider.
const TEHDIT = ['öldürürüm','öldüreceğim','öldürcem','gebertirim','gebertecem','geberteceğim','keserim','keseceğim','döverim','döveceğim','dövcem',
  'seni bulurum','seni bulacağım','evini bulurum','evini biliyorum','kafanı kırarım','canını yakarım','ağzını burnunu kırarım','bıçaklarım','vururum','vuracağım'];
