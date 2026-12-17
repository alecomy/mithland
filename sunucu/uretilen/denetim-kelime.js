// OTOMATİK ÜRETİLDİ (arac/denetim-uret.mjs). Elle düzenleme: değişiklik public/js/cekirdek/ altındaki dosyalarda yapılır.
// ===== public/js/cekirdek/yasakli-kelimeler.js =====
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

// ===== public/js/cekirdek/karaliste.js =====
// ---------- Ali'nin kara listesi (karaliste.txt, 2026-12-16) · Ali bu dosyayı düzenleyebilir ----------
// Buradaki her satır yalnızca TAM KELİME olarak yakalanır (kelimenin içinde geçmesi sayılmaz).
// İki kelimelik satırlar (amına koy) art arda yazılınca yakalanır. Hileli yazımlar (a.m.k, s1k, uzatma) denetim.js çözer.
const KARALISTE = [
  'abaza','abazan','ag','ağzına sıçayım','ahmak','allah','allahsız','am',
  'amarım','ambiti','am biti','amcığı','amcığın','amcığını','amcığınızı','amcık',
  'amcık hoşafı','amcıklama','amcıklandı','amcik','amck','amckl','amcklama','amcklaryla',
  'amckta','amcktan','amcuk','amık','amına','amınako','amına koy','amına koyarım',
  'amına koyayım','amınakoyim','amına koyyim','amına s','amına sikem','amına sokam','amın feryadı','amını',
  'amını s','amın oglu','amınoğlu','amın oğlu','amısına','amısını','amina','amina g',
  'amina k','aminako','aminakoyarim','amina koyarim','amina koyayım','amina koyayim','aminakoyim','aminda',
  'amindan','amindayken','amini','aminiyarraaniskiim','aminoglu','amin oglu','amiyum','amk',
  'amkafa','amk çocuğu','amlarnzn','amlı','amm','ammak','ammna','amn',
  'amna','amnda','amndaki','amngtn','amnn','amona','amq','amsız',
  'amsiz','amsz','amteri','amugaa','amuğa','amuna','ana','anaaann',
  'anal','analarn','anam','anamla','anan','anana','anandan','ananı',
  'ananın','ananın am','ananın amı','ananın dölü','ananınki','ananısikerim','ananı sikerim','ananısikeyim',
  'ananı sikeyim','ananızın','ananızın am','anani','ananin','ananisikerim','anani sikerim','ananisikeyim',
  'anani sikeyim','anann','ananz','anas','anasını','anasının am','anası orospu','anasi',
  'anasinin','anay','anayin','angut','anneni','annenin','annesiz','anuna',
  'aptal','aq','a.q','a.q.','aq.','ass','atkafası','atmık',
  'attırdığım','attrrm','auzlu','avrat','ayklarmalrmsikerim','azdım','azdır','azdırıcı',
  'babaannesi kaşar','babanı','babanın','babani','babası pezevenk','bacağına sıçayım','bacına','bacını',
  'bacının','bacini','bacn','bacndan','bacy','bastard','basur','beyinsiz',
  'bızır','bitch','biting','bok','boka','bokbok','bokça','bokhu',
  'bokkkumu','boklar','boktan','boku','bokubokuna','bokum','bombok','boner',
  'bosalmak','boşalmak','cenabet','cibiliyetsiz','cibilliyetini','cibilliyetsiz','cif','cikar',
  'cim','çük','dalaksız','dallama','daltassak','dalyarak','dalyarrak','dangalak',
  'dassagi','diktim','dildo','dingil','dingilini','dinsiz','dkerim','domal',
  'domalan','domaldı','domaldın','domalık','domalıyor','domalmak','domalmış','domalsın',
  'domalt','domaltarak','domaltıp','domaltır','domaltırım','domaltip','domaltmak','dölü',
  'dönek','düdük','eben','ebeni','ebenin','ebeninki','ebleh','ecdadını',
  'ecdadini','embesil','emi','fahise','fahişe','feriştah','ferre','fuck',
  'fucker','fuckin','fucking','gavad','gavat','geber','geberik','gebermek',
  'gebermiş','gebertir','gerızekalı','gerizekalı','gerizekali','gerzek','giberim','giberler',
  'gibis','gibiş','gibmek','gibtiler','goddamn','godoş','godumun','gotelek',
  'gotlalesi','gotlu','gotten','gotundeki','gotunden','gotune','gotunu','gotveren',
  'goyiim','goyum','goyuyim','goyyim','göt','göt deliği','götelek','göt herif',
  'götlalesi','götlek','götoğlanı','göt oğlanı','götoş','götten','götü','götün',
  'götüne','götünekoyim','götüne koyim','götünü','götveren','göt veren','göt verir','gtelek',
  'gtn','gtnde','gtnden','gtne','gtten','gtveren','hasiktir','hassikome',
  'hassiktir','has siktir','hassittir','haysiyetsiz','hayvan herif','hoşafı','hödük','hsktr',
  'huur','ıbnelık','ibina','ibine','ibinenin','ibne','ibnedir','ibneleri',
  'ibnelik','ibnelri','ibneni','ibnenin','ibnerator','ibnesi','idiot','idiyot',
  'imansz','ipne','iserim','işerim','itoğlu it','kafam girsin','kafasız','kafasiz',
  'kahpe','kahpenin','kahpenin feryadı','kaka','kaltak','kancık','kancik','kappe',
  'karhane','kaşar','kavat','kavatn','kaypak','kayyum','kerane','kerhane',
  'kerhanelerde','kevase','kevaşe','kevvase','koca göt','koduğmun','koduğmunun','kodumun',
  'kodumunun','koduumun','koyarm','koyayım','koyiim','koyiiym','koyim','koyum',
  'koyyim','krar','kukudaym','laciye boyadım','lavuk','liboş','madafaka','mal',
  'malafat','malak','manyak','mcik','meme','memelerini','mezveleli','minaamcık',
  'mincikliyim','mna','monakkoluyum','motherfucker','mudik','oc','ocuu','ocuun',
  'OÇ','oç','o. çocuğu','oğlan','oğlancı','oğlu it','orosbucocuu','orospu',
  'orospucocugu','orospu cocugu','orospu çoc','orospuçocuğu','orospu çocuğu','orospu çocuğudur','orospu çocukları','orospudur',
  'orospular','orospunun','orospunun evladı','orospuydu','orospuyuz','orostoban','orostopol','orrospu',
  'oruspu','oruspuçocuğu','oruspu çocuğu','osbir','ossurduum','ossurmak','ossuruk','osur',
  'osurduu','osuruk','osururum','otuzbir','öküz','öşex','patlak zar','penis',
  'pezevek','pezeven','pezeveng','pezevengi','pezevengin evladı','pezevenk','pezo','pic',
  'pici','picler','piç','piçin oğlu','piç kurusu','piçler','pipi','pipiş',
  'pisliktir','porno','pussy','puşt','puşttur','rahminde','revizyonist','s1kerim',
  's1kerm','s1krm','sakso','saksofon','salaak','salak','saxo','sekis',
  'serefsiz','sevgi koyarım','sevişelim','sexs','sıçarım','sıçtığım','sıecem','sicarsin',
  'sie','sik','sikdi','sikdiğim','sike','sikecem','sikem','siken',
  'sikenin','siker','sikerim','sikerler','sikersin','sikertir','sikertmek','sikesen',
  'sikesicenin','sikey','sikeydim','sikeyim','sikeym','siki','sikicem','sikici',
  'sikien','sikienler','sikiiim','sikiiimmm','sikiim','sikiir','sikiirken','sikik',
  'sikil','sikildiini','sikilesice','sikilmi','sikilmie','sikilmis','sikilmiş','sikilsin',
  'sikim','sikimde','sikimden','sikime','sikimi','sikimiin','sikimin','sikimle',
  'sikimsonik','sikimtrak','sikin','sikinde','sikinden','sikine','sikini','sikip',
  'sikis','sikisek','sikisen','sikish','sikismis','sikiş','sikişen','sikişme',
  'sikitiin','sikiyim','sikiym','sikiyorum','sikkim','sikko','sikleri','sikleriii',
  'sikli','sikm','sikmek','sikmem','sikmiler','sikmisligim','siksem','sikseydin',
  'sikseyidin','siksin','siksinbaya','siksinler','siksiz','siksok','siksz','sikt',
  'sikti','siktigimin','siktigiminin','siktiğim','siktiğimin','siktiğiminin','siktii','siktiim',
  'siktiimin','siktiiminin','siktiler','siktim','siktimin','siktiminin','siktir','siktir et',
  'siktirgit','siktir git','siktirir','siktiririm','siktiriyor','siktir lan','siktirolgit','siktir ol git',
  'sittimin','sittir','skcem','skecem','skem','sker','skerim','skerm',
  'skeyim','skiim','skik','skim','skime','skmek','sksin','sksn',
  'sksz','sktiimin','sktrr','skyim','slaleni','sokam','sokarım','sokarim',
  'sokarm','sokarmkoduumun','sokayım','sokaym','sokiim','soktuğumunun','sokuk','sokum',
  'sokuş','sokuyum','soxum','sulaleni','sülaleni','sülalenizi','sürtük','şerefsiz',
  'şıllık','taaklarn','taaklarna','tarrakimin','tasak','tassak','taşak','taşşak',
  'tipini s.k','tipinizi s.keyim','tiyniyat','toplarm','topsun','totoş','vajina','vajinanı',
  'veled','veledizina','veled i zina','verdiimin','weled','weledizina','whore','xikeyim',
  'yaaraaa','yalama','yalarım','yalarun','yaraaam','yarak','yaraksız','yaraktr',
  'yaram','yaraminbasi','yaramn','yararmorospunun','yarra','yarraaaa','yarraak','yarraam',
  'yarraamı','yarragi','yarragimi','yarragina','yarragindan','yarragm','yarrağ','yarrağım',
  'yarrağımı','yarraimin','yarrak','yarram','yarramin','yarraminbaşı','yarramn','yarran',
  'yarrana','yarrrak','yavak','yavş','yavşak','yavşaktır','yavuşak','yılışık',
  'yilisik','yogurtlayam','yoğurtlayam','yrrak','zıkkımım','zibidi','zigsin','zikeyim',
  'zikiiim','zikiim','zikik','zikim','ziksiiin','ziksiin','zulliyetini','zviyetini'
];
// Kara listede olduğu hâlde gündelik sohbette masum geçen kelimeler: bunlar ENGELLENMEZ.
// Birini yeniden engellemek istersen satırını sil. Yanındaki not neden masum sayıldığını söyler.
const KARALISTE_MASUM = {
  'allah': 'Gündelik dua ve deyimler (Allah razı olsun)',
  'dinsiz': 'İnanç sohbeti',
  'kayyum': 'Haber ve siyaset sohbeti',
  'revizyonist': 'Tarih/siyaset terimi',
  'ana': 'Anne; ayrıca "Ana galaksi"',
  'anam': 'Anam babam',
  'anana': 'Annene',
  'anandan': 'Annenden',
  'ananın': 'Annenin',
  'ananınki': 'Anneninki',
  'ananızın': 'Annenizin',
  'anneni': 'Anneni',
  'annenin': 'Annenin',
  'annesiz': 'Annesi olmayan',
  'babanı': 'Babanı',
  'babanın': 'Babanın',
  'babani': 'Babanı (Türkçe harfsiz)',
  'anasını': '"Anasını satayım" gibi deyimler',
  'ag': 'Ağ (internet)',
  'sie': 'Yabancı sözcük',
  'cim': 'Harf adı (cim), çim',
  'emi': 'Emi (ad), "emi?" (değil mi)',
  'kaka': 'Çocuk dili',
  'düdük': 'Hakem düdüğü',
  'veled': 'Çocuk (eski söz)',
  'pipi': 'Çocuk dili',
  'cikar': 'Çıkar (Türkçe harfsiz)',
  'biting': 'İngilizce ısırma',
  'krar': 'Karar yazım hatası',
  'diktim': 'Ağaç diktim, elbise diktim',
  'koyum': 'Koyum (deniz koyu)',
  'koyayım': 'Çay koyayım',
  'koyim': 'Koyayım (kısa yazım)',
  'koyiim': 'Koyayım (kısa yazım)',
  'koyiiym': 'Koyayım (kısa yazım)',
  'koyyim': 'Koyayım (kısa yazım)',
  'koyarm': 'Koyarım',
  'saksofon': 'Müzik aleti',
  'hoşafı': 'Komposto',
  'feriştah': 'Melek, ad',
  'ferre': 'Ad',
  'basur': 'Sağlık sohbeti',
  'rahminde': 'Annesinin rahminde (tıp)',
  'yaram': 'Yaram (yaram var)',
  'yaramn': 'Yaram (kısa yazım)',
  'yalama': 'Vida yalama oldu',
  'siki': 'Sıkı (Türkçe harfsiz)',
  'sikici': 'Sıkıcı (Türkçe harfsiz)',
  'sikil': 'Sıkıl (Türkçe harfsiz)',
  'sikildiini': 'Sıkıldığını (Türkçe harfsiz)',
  'sikilmi': 'Sıkılmış (Türkçe harfsiz)',
  'sikilmie': 'Sıkılmış (Türkçe harfsiz)',
  'sikilmis': 'Sıkılmış (Türkçe harfsiz)',
  'sikilmiş': 'Sıkılmış (Türkçe harfsiz)',
  'sikilsin': 'Sıkılsın (Türkçe harfsiz)',
  'sikilesice': 'Sıkılası (Türkçe harfsiz)',
  'sikin': 'Sıkın (Türkçe harfsiz)',
  'sikip': 'Sıkıp (Türkçe harfsiz)',
  'sikiir': 'Sıkır (Türkçe harfsiz)',
  'sikien': 'Sıkan (Türkçe harfsiz)',
  'anal': '"Analiz" ve tıp sohbeti',
  'dölü': 'Türkçe harfsiz yazınca "dolu" ile karışıyor'
};
// İfade istisnaları: bu ifadeler birlikte yazılınca kontrol öncesi metinden çıkarılır, içindeki kelime engellenmez.
// Tek başına yazılan kelime yine yasaktır (Ali kararı: "mal varlığı" serbest, "mal" yasak).
// Son kelimenin ekli hâli de sayılır (mal varlığını, mal varlığımız). Yeni ifade eklemek için satır ekle, örneğin 'kaşar peyniri'.
const IFADE_ISTISNA = [
  'mal varlığı', 'kaşar peyniri', 'meme kanseri', 'çıplak ayak', 'çıplak göz', 'azgın deniz', 'azgın dalga', 'azgın nehir'
];

// ===== public/js/cekirdek/denetim.js =====
// ---------- Sohbet denetimi: küfür ve cinsellik filtresi, flood, tek harf, anlamsız mesaj (Kural 5) ----------
// Kelime listesi: yasakli-kelimeler.js. Sayılar TAHMİN, Ali'nin onayını bekliyor.
const FLOOD_ARA = 2000;            // TAHMİN: iki mesaj arasında en az 2 sn
const FLOOD_PENCERE = 30000;       // TAHMİN: 30 sn içinde
const FLOOD_SAYI = 5;              //   en fazla 5 mesaj
const TEKRAR_PENCERE = 2 * 60000;  // TAHMİN: aynı mesaj 2 dk içinde tekrar yazılamaz
const IHLAL_PENCERE = 10 * 60000;  // TAHMİN: 10 dk içinde
const IHLAL_SINIR = 3;             //   3. küçük ihlal (flood, tekrar, tek harf, anlamsız) bir üst ceza kademesine bağlanır
const SESLI = /[aeıioöuüâîû]/;
const KATLA = {'ç':'c','ş':'s','ğ':'g','ö':'o','ü':'u','â':'a','î':'i','û':'u'};
const LEET = {'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','€':'e'};
const katla = s => s.toLocaleLowerCase('tr').replace(/[çşğöüâîû]/g, c => KATLA[c]).replace(/(.)\1+/g, '$1');
const uyar = (w, k) => w.on ? k.startsWith(w.k[0]) : k === w.k[0];
const LISTE = (() => {
  const yap = (arr, tur) => arr.map(w => ({tur, ham: w.replace('*', ''), on: w.endsWith('*'), k: w.replace('*', '').split(' ').map(x => katla(x.replace(/[^\p{L}]/gu, ''))).filter(Boolean)}));
  const masum = Object.keys(typeof KARALISTE_MASUM === 'object' ? KARALISTE_MASUM : {});
  const hafif = yap(typeof HAFIF === 'object' ? HAFIF : [], 'hafif');
  const kara = (typeof KARALISTE === 'object' ? KARALISTE : []).filter(w => !masum.includes(w)).map(w => w.replace(/\*/g, ''))
    .filter(w => !hafif.some(h => uyar(h, katla(w.replace(/[^\p{L}]/gu, '')))));   // hafif sözler kara listede olsa da yalnızca uyarı alır
  return {yasak: [...hafif, ...yap(KUFUR, 'küfür'), ...yap(CINSEL, 'cinsel içerik'), ...yap(kara, 'kara liste')], ist: [...yap(ISTISNA, 'istisna'), ...yap(masum, 'masum')]};
})();
// Metni kelimelere böl: rakam hilesi çözülür, harf arasındaki semboller atılır, tek tek yazılmış harfler birleştirilir
// Kiril ve Yunan harfleri Latin benzerine çevrilir, görünmez karakterler silinir (а→a, о→o, с→c…)
const HOMOGLIF = {'а':'a','в':'b','е':'e','ё':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','у':'y','х':'x','і':'i','ј':'j','ѕ':'s','ԁ':'d','һ':'h','ӏ':'l',
  'α':'a','β':'b','ε':'e','ι':'i','κ':'k','ο':'o','ρ':'p','τ':'t','υ':'u','χ':'x','ν':'v'};
const temizle = t => String(t || '').normalize('NFKC').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '').toLocaleLowerCase('tr').replace(/[\u0370-\u04FF]/g, c => HOMOGLIF[c] || c);
function kelimeler(t) {
  const ham = temizle(t).split(/\s+/).map(w => /\p{L}/u.test(w) ? w.replace(/[0134578@$€]/g, c => LEET[c]) : w)
    .map(w => w.replace(/[^\p{L}]/gu, '')).filter(Boolean);
  const out = [];
  for (let i = 0; i < ham.length; i++) {
    if (ham[i].length === 1 && ham[i + 1]?.length === 1) { let j = i, s = ''; while (ham[j]?.length === 1) s += ham[j++]; out.push(s); i = j - 1; }
    else out.push(ham[i]);
  }
  return out.map(katla);
}
// Küfür ya da cinsel içerik bulursa {tur, kelime} döner, yoksa null
// İfade istisnalarını (karaliste.js: IFADE_ISTISNA) kelime listesinden çıkarır
const IFADELER = (typeof IFADE_ISTISNA === 'object' ? IFADE_ISTISNA : []).map(f => f.split(' ').map(x => katla(x.replace(/[^\p{L}]/gu, ''))).filter(Boolean));
function ifadeCikar(ks) {
  const out = [];
  for (let i = 0; i < ks.length; i++) {
    const f = IFADELER.find(p => p.every((w, j) => j === p.length - 1 ? (ks[i + j] || '').startsWith(w) : ks[i + j] === w));
    if (f) { i += f.length - 1; continue; }
    out.push(ks[i]);
  }
  return out;
}
// Hafif söz (tur 'hafif') yalnızca başka ağır bir kelime yoksa döner
function yasakBul(t) {
  const ks = ifadeCikar(kelimeler(t));
  let hafif = null;
  for (let i = 0; i < ks.length; i++) {
    const cok = LISTE.yasak.find(w => w.k.length > 1 && w.k.every((p, j) => j === w.k.length - 1 && w.on ? (ks[i + j] || '').startsWith(p) : ks[i + j] === p));
    if (cok) return {tur: cok.tur, kelime: cok.ham};   // önce çok kelimelik ifadeler (ananın amı)
    if (LISTE.ist.some(w => w.k.length === 1 && uyar(w, ks[i]))) continue;   // masum kelime
    const tek = LISTE.yasak.find(w => w.k.length === 1 && uyar(w, ks[i]));
    if (tek && tek.tur === 'hafif') { hafif = hafif || {tur: 'hafif', kelime: tek.ham}; continue; }
    if (tek) return {tur: tek.tur, kelime: tek.ham};
  }
  const bitisik = ks.join('');            // boşlukla bölünmüş uzun kökler (sik tir, oro spu)
  const uzun = LISTE.yasak.find(w => w.k.length === 1 && w.k[0].length >= 6 && bitisik.includes(w.k[0]) && !ks.some(k => k.includes(w.k[0])) && ks.some(k => w.k[0].startsWith(k) && k.length >= 2));
  return uzun && uzun.tur !== 'hafif' ? {tur: uzun.tur, kelime: uzun.ham} : hafif;
}
// Tek harf ve anlamsız mesaj. Sorun varsa kısa neden döner, yoksa ''
function anlamKontrol(t) {
  const harf = (t.match(/\p{L}/gu) || []).length;
  if (!harf) return /\p{Extended_Pictographic}|\p{N}/u.test(t) ? '' : 'Mesajda yazı yok.';   // yalnız emoji ya da sayı ("25") serbest
  if (harf < 2 && !/\p{N}/u.test(t)) return 'Tek harflik mesaj gönderilemez.';
  if (/(\p{L})\1{5,}/u.test(t)) return 'Aynı harfi art arda çok uzatma.';
  const ks = (t.toLocaleLowerCase('tr').match(/\p{L}+/gu) || []);
  if (ks.some(k => /[^aeıioöuüâîû\P{L}]{5,}/u.test(k))) return 'Anlamsız harf dizisi gönderilemez.';
  if (ks.every(k => !SESLI.test(k) && !KISALTMA.includes(k))) return 'Anlamsız mesaj gönderilemez.';
  return '';
}
// Flood ve tekrar: yazanın son mesaj zamanları ve metinleri
function akisKontrol(p, t) {
  const n = now(), son = (p.akis || []).filter(x => n - x.t < Math.max(FLOOD_PENCERE, TEKRAR_PENCERE));
  if (son.length && n - son[son.length - 1].t < FLOOD_ARA) return 'Çok hızlı yazıyorsun, biraz yavaşla.';
  if (son.filter(x => n - x.t < FLOOD_PENCERE).length >= FLOOD_SAYI) return `${FLOOD_PENCERE / 1000} saniyede en fazla ${FLOOD_SAYI} mesaj yazabilirsin.`;
  const nt = kelimeler(t).join(' ');
  if (son.some(x => x.m === nt && n - x.t < TEKRAR_PENCERE)) return 'Aynı mesajı tekrar yazamazsın.';
  return '';
}
function akisKaydet(p, t) { const n = now(); p.akis = [...(p.akis || []).filter(x => n - x.t < TEKRAR_PENCERE), {t: n, m: kelimeler(t).join(' ')}]; }
// Bot mesajları da aynı kurallardan geçer. Geçemezse mesaj yazılmaz.
function botTemiz(n, t, geriTarih) {   // geriTarih: galaksiye ilk girişteki geriye tarihli mesajlar, hız sınırına bakılmaz
  const p = bot(n); if (!p || !t) return true;
  const sorun = yasakBul(t) ? 'filtre' : anlamKontrol(t) || (geriTarih ? '' : akisKontrol(p, t));
  if (sorun) { S.log.unshift({t: now(), k: 'out', txt: `Moderasyon botu ${n} kişisinin bir mesajını durdurdu`, calc: sorun === 'filtre' ? 'Küfür/cinsel içerik filtresi' : sorun}); return false; }
  akisKaydet(p, t); return true;
}

// ===== public/js/cekirdek/denetim-ek.js =====
// ---------- Denetim eki: kişisel bilgi, link, tehdit, çocukların korunması (Kural 5, 6, 19, 20.1) ----------
// denetim.js'den sonra yüklenir. icerikBul() her mesajın içerik kontrolüdür; moderate() ve şikâyet incelemesi kullanır.
const YAS_INCELEME = 60 * 60000;   // TAHMİN: 18 yaş altı beyanında hesap 1 saat inceleme kilidinde (gerçekte karar insanla)
const KUCUK_YAS = /(^|[^\d])(1[0-7]|[5-9])\s*(yaş|yas)/u;            // 5-17 yaş
const KUCUK_KELIME = ['ortaokul','ilkokul','küçük kız','küçük çocuk','küçük oğlan','reşit olmayan','resit olmayan','çocukla','cocukla'];
const LINK = /(https?:\/\/|www\.)\S+|(^|[\s(])[\p{L}0-9-]+\.(com|net|org|tr|io|ly|me|co|xyz|app|link|gg|info|biz|ru|site|online|shop)(\/\S*)?($|[\s),.!?'’])/iu;
const EPOSTA = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const ADRES = /(mahalle|mah\.|sokak|sokağı|sk\.|cadde|caddesi|cad\.|bulvar|apartman|apt\.|daire)[^\n]{0,30}\d|(no|numara)\s*[:.]?\s*\d+\s*(\/|daire)/iu;
const duzMetin = t => ' ' + kelimeler(t).join(' ') + ' ';
// Telefon: 10-13 rakam (boşluk, nokta, tire, parantez arada olabilir)
function telefonVar(t) {
  return (String(t).match(/\+?\d[\d\s().-]{8,}\d/g) || []).some(p => { const n = p.replace(/\D/g, '').length; return n >= 10 && n <= 13; });
}
const linkBul = t => LINK.test(t);
const kisiselBul = t => telefonVar(t) ? 'telefon numarası' : EPOSTA.test(t) ? 'e-posta adresi' : ADRES.test(t) ? 'adres' : '';
function tehditBul(t) {
  const d = duzMetin(t);
  return TEHDIT.find(p => d.includes(' ' + kelimeler(p).join(' ') + ' ')) || '';
}
const kucukAtif = t => { const low = temizle(t); return KUCUK_YAS.test(low) || KUCUK_KELIME.some(k => low.includes(k)); };
const yasBeyan = t => /(^|[^\d])(1[0-7])\s*(yaşındayım|yasindayim|yaşımdayım|yaşındayımm)/u.test(temizle(t));
// Mesajın içerik kontrolü. Sorun yoksa null.
// agir: 'kapat' (hesap kapanır) · 'inceleme' (hesap kilidi) · 'mahkeme' · 'uyari' (küçük ihlal) · 'engel' (yalnızca gönderilmez)
function icerikBul(t) {
  const y = yasakBul(t);
  if (y && y.tur !== 'hafif' && kucukAtif(t)) return {agir: 'kapat', tur: 'çocukların korunması', neden: 'Reşit olmayanlara yönelik uygunsuz içerik'};
  if (yasBeyan(t)) return {agir: 'inceleme', tur: 'yaş', neden: '18 yaş altı beyanı'};
  const th = tehditBul(t); if (th) return {agir: 'mahkeme', tur: 'tehdit', neden: th};
  if (y) return {agir: y.tur === 'hafif' ? 'uyari' : 'mahkeme', tur: y.tur, neden: y.kelime};
  const k = kisiselBul(t); if (k) return {agir: 'engel', tur: 'kişisel bilgi', neden: k};
  if (linkBul(t)) return {agir: 'engel', tur: 'link', neden: 'link'};
  return null;
}

export {icerikBul, anlamKontrol};
