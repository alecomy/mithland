// ---------- Galaksiler, etkinlik ve anlık durum evrenleri (Kural 3, 18, 19) ----------
const GX = [   // [id, ad, açıklama, gereken level, renk, tür]
  ['ana','Ana galaksi','Herkesin indiği merkez meydan',0,'#2A2370','kalici'],
  ['muzik','Müzik galaksisi','Ne dinlediğini anlat, öneri al',1,'#123A5C','kalici'],
  ['yemek','Yemek galaksisi','Tarifler ve mutfak deneyimleri',1,'#4A2A14','kalici'],
  ['sinema','Sinema galaksisi','Film ve dizi sohbeti',3,'#3A1530','kalici'],
  ['futbol','Futbol galaksisi','Maçlar ve takımlar (logo ve görüntü yok)',5,'#123F25','kalici'],
  ['kadim','Kadim bahçe','Yalnızca Elder kapısı',21,'#3E3410','kalici'],
  ['derbi','Derbi akşamı','Etkinlik evreni: iki tribün, sıkı moderasyon',0,'#3B0F14','etkinlik'],
  ['yolda','Yoldakiler','Otobüste, trende, uçakta olanlar',0,'#1E2A44','durum'],
  ['gece','Gece kuşları','Uyuyamayanlar',0,'#0E0F2E','durum'],
  ['kahve','Kahve molası','Kısa bir ara verenler',0,'#3A2618','durum'],
  ['nobet','Nöbetteyim','Gece nöbeti tutanlar',0,'#14303A','durum'],
  // Yeraltı evreni (Ali isteği 2026-12-20): küfür vb. yüzünden susturulan ya da uzaklaştırılan kişi atılmaz, buraya ışınlanır.
  // Ceza bitene kadar burada kalır, buradakilerle konuşabilir, puan verilmez. Kendi isteğiyle girilmez, çıkılmaz.
  ['yeralti','Yeraltı evreni','Cezası bitene kadar bekleyenler',0,'#0B0508','ceza']
];
const gxOf = id => GX.find(g => g[0] === id) || GX[0];
// Her galaksinin kendine ait parlak vurgu rengi ve simgesi: başlık şeridi, arka plan tonu, Genel sekmesi ve varış ekranı bununla boyanır.
// Ali kararı (2026-12-19): her galaksinin rengi diğerlerinde olmayan, birbirinden farklı bir renk.
const GX_RENK = {ana:'#8B7CF6', muzik:'#3FA9F5', yemek:'#FF8A3D', sinema:'#E05BD0', futbol:'#3DDC84', kadim:'#E8C547',
  derbi:'#FF4D5E', yolda:'#2EC4B6', gece:'#C9D4EE', kahve:'#C8925A', nobet:'#B5E655', yeralti:'#B3263A'};
const GX_SIMGE = {ana:'✦', muzik:'♪', yemek:'◉', sinema:'▶', futbol:'⚽', kadim:'❖', derbi:'⚑', yolda:'➜', gece:'☾', kahve:'☕', nobet:'✚', yeralti:'▼'};
const gxRenk = id => GX_RENK[id] || GX_RENK.ana;
const GX_TOPICS = [
  {id:'m1', gx:'muzik', title:'Bu akşamın şarkısı', who:['Orun','Selin','Nova'], lines:['Bu akşam eski plaklara döndüm.','{x}, önerdiğin albümü baştan sona dinledim.','Yağmurda piyano dinlemek gibisi yok.','Herkes bir şarkı yazsın, liste yapalım.']},
  {id:'m2', gx:'muzik', title:'Konser anıları', who:['Kaan','Mira'], lines:['İlk konserini hatırlıyor musun?','{x}, açık hava konseri mi kapalı salon mu?','Ön sırada durmak bambaşka.','Bu yaz festivale gidecek olan?']},
  {id:'m3', gx:'muzik', title:'Enstrüman çalanlar', who:['Tarvos','Selin'], lines:['Gitara yeni başladım, parmaklarım acıyor.','{x}, sen ne çalıyorsun?','Bağlama öğrenmek istiyorum.','Her gün 15 dakika yetiyor bence.']},
  {id:'y1', gx:'yemek', title:'Pratik akşam yemekleri', who:['Selin','Kaan'], lines:['20 dakikada ne pişer?','{x}, menemen her zaman kurtarır.','Fırında sebze tarifim var, isteyen?','Bulaşık az olsun yeter :)']},
  {id:'y2', gx:'yemek', title:'Tatlı köşesi', who:['Mira','Nova'], lines:['Sütlaç mı kazandibi mi?','{x}, irmik helvası yaptım, mis gibi koktu.','Şekersiz tatlı bilen var mı?','Bu akşam kurabiye günü.']},
  {id:'y3', gx:'yemek', title:'Kahvaltı sofrası', who:['Orun','Kaan'], lines:['Pazar kahvaltısı kutsaldır.','{x}, simit mi poğaça mı?','Ben sucuklu yumurtasız olmaz.','Kahvaltıya yeni bir şey ekleyelim.']},
  {id:'s1', gx:'sinema', title:'Bu hafta ne izledik?', who:['Nova','Tarvos'], lines:['Dün gece bir bilimkurgu izledim, kafam karıştı.','{x}, sonunu anlatma lütfen!','Eski filmler daha güzeldi sanki.','Dizi önerisi alayım.']},
  {id:'s2', gx:'sinema', title:'Sinema mı ev mi?', who:['Mira','Selin'], lines:['Büyük perde başka.','{x}, evde battaniye ve patlamış mısır yeter.','Sinemada telefon açanlara kızıyorum.','Hafta içi seansları boş oluyor.']},
  {id:'s3', gx:'sinema', title:'Belgesel kulübü', who:['Orun','Kaan'], lines:['Uzay belgeselleri favorim.','{x}, okyanus belgeseli izledin mi?','Belgesel uyutur diyenlere katılmıyorum.','Bu ay bir tane seçip birlikte konuşalım.']},
  {id:'f1', gx:'futbol', title:'Hafta sonu maçları', who:['Kaan','Tarvos'], lines:['Bu hafta çok kritik maçlar var.','{x}, sence kim kazanır?','Hakem kararlarını konuşmayalım, yine kavga çıkar :)','Gol krallığı yarışı kızıştı.']},
  {id:'f2', gx:'futbol', title:'Mahalle maçları', who:['Nova','Mira'], lines:['Halı saha ekibi arıyorum.','{x}, kaleci misin?','Pazar sabahı en iyi saat.','Dizim hâlâ ağrıyor geçen maçtan.']},
  {id:'f3', gx:'futbol', title:'Taktik tahtası', who:['Orun','Selin'], lines:['Üç stoper sistemi geri döndü.','{x}, pres mi kontra mı?','Orta saha her şeydir.','Genç oyunculara şans verilmeli.']},
  {id:'k1', gx:'kadim', title:'Elder meclisi', who:['Tarvos','Nova'], lines:['Yeni gelenlere nasıl daha iyi rehberlik ederiz?','{x}, mahkeme jürisinde bu hafta sen varsın.','Klan sezonu bu ay çok çekişmeli.','Meydanda kibarlık arttı, güzel.']},
  {id:'k2', gx:'kadim', title:'Eski zamanlar', who:['Orun','Tarvos'], lines:['İlk geldiğim günü hatırlıyorum.','{x}, sen hangi balonda başlamıştın?','Level 21 uzun yol.','Kanat almak için çok bekledim :)']},
  {id:'k3', gx:'kadim', title:'Oda fikirleri', who:['Nova','Orun'], lines:['Kendi odamı astronomi üstüne kuracağım.','{x}, senin odanın konusu ne olacak?','Oda kurallarını birlikte yazalım.','Odaya kimleri çağıracağız?']},
  {id:'d1', gx:'derbi', title:'Kırmızı tribün', who:['Kaan','Mira'], lines:['Bu akşam bizim gecemiz!','{x}, ilk yarı golsüz biter bence.','Tribün sesi buradan duyuluyor :)','Saygı çerçevesinde bağıralım.']},
  {id:'d2', gx:'derbi', title:'Mavi tribün', who:['Tarvos','Selin'], lines:['Hazırız, sahada görüşürüz.','{x}, savunma sağlam olursa kazanırız.','Rakibe saygı, takıma sevgi.','Uzatmaları kim sever?']},
  {id:'d3', gx:'derbi', title:'Tarafsız bölge', who:['Orun','Nova'], lines:['Ben sadece güzel futbol izlemeye geldim.','{x}, sen kimi tutuyorsun?','Kazanan futbol olsun.','Maç sonu kimse kimseye kırılmasın.']},
  {id:'u1', gx:'yolda', title:'Otobüstekiler', who:['Kaan','Selin'], lines:['Trafik yine kilit.','{x}, sen de mi yoldasın?','Kulaklık takıp camdan bakmak terapi.','İndiğim durağı kaçırmasam bari.']},
  {id:'u2', gx:'yolda', title:'Tren ve uçak', who:['Mira','Orun'], lines:['Tren yolculuğu en sevdiğim.','{x}, cam kenarı mı koridor mu?','Uçakta hiç uyuyamıyorum.','Yolda kitap bitirdim.']},
  {id:'g1', gx:'gece', title:'Uykusuzlar kulübü', who:['Tarvos','Kaan'], lines:['Saat geç ama uyku yok.','{x}, papatya çayı dene.','Gece şehir başka güzel.','Yarın pişman olacağım biliyorum :)']},
  {id:'g2', gx:'gece', title:'Gece okumaları', who:['Nova','Selin'], lines:['Gece okunan kitap başka.','{x}, ne okuyorsun?','Bir bölüm daha derken sabah oluyor.','Sesli kitap da sayılır mı?']},
  {id:'c1', gx:'kahve', title:'Beş dakikalık mola', who:['Selin','Mira'], lines:['Kahvemi aldım, beş dakikam var.','{x}, filtre mi Türk kahvesi mi?','Mola vermeyen tükenir.','Bir sohbet, bir yudum.']},
  {id:'c2', gx:'kahve', title:'Ofis halleri', who:['Kaan','Nova'], lines:['Toplantıdan toplantıya koşuyorum.','{x}, seninki nasıl geçiyor?','Öğle arası kısa geldi.','Akşam olsa da çıksak.']},
  {id:'n1', gx:'nobet', title:'Gece vardiyası', who:['Orun','Tarvos'], lines:['Nöbetteyim, sabaha çok var.','{x}, sen de mi nöbettesin?','Gece vardiyası insanı değiştiriyor.','Herkese kolay gelsin.']},
  {id:'n2', gx:'nobet', title:'Uyanık kalma taktikleri', who:['Mira','Kaan'], lines:['Ayakta durmak işe yarıyor.','{x}, çay mı kahve mi?','Kısa yürüyüş şart.','Sabah güneşi görünce bitiyor.']}
];
// Konuları okurken aranan anahtar kelimeler; ilk kelime genel tepki cümlelerinde de kullanılır
const GX_KW = {m1:['şarkı','plak','albüm','piyano','dinl'], m2:['konser','festival','sahne'], m3:['enstrüman','gitar','bağlama'],
  y1:['akşam yemeği','menemen','tarif','sebze','bulaşık','pişir'], y2:['tatlı','sütlaç','kazandibi','helva','kurabiye'], y3:['kahvaltı','simit','poğaça','sucuk','yumurta'],
  s1:['film','bilimkurgu','dizi','izle'], s2:['sinema','perde','patlamış mısır','seans'], s3:['belgesel','okyanus'],
  f1:['maç','hakem','gol','takım'], f2:['halı saha','kaleci','mahalle maç'], f3:['taktik','stoper','pres','kontra','orta saha'],
  k1:['meclis','elder','rehberlik','jüri','klan'], k2:['eski günler','ilk geldiğim','kanat','level 21'], k3:['oda'],
  d1:['kırmızı tribün','bizim gece'], d2:['mavi tribün','savunma','uzatma'], d3:['futbol','tarafsız'],
  u1:['otobüs','trafik','durak','kulaklık'], u2:['tren','uçak','yolculuk','cam kenarı'], g1:['uyku','uykusuz','papatya','gece'], g2:['kitap','okuma','sesli kitap'],
  c1:['kahve','mola','yudum','filtre'], c2:['ofis','toplantı','öğle arası'], n1:['nöbet','vardiya'], n2:['uyanık kalmak','ayakta','yürüyüş','çay']};
GX_TOPICS.forEach(t => t.kw = GX_KW[t.id]);
TOPICS.forEach(t => t.gx = t.gx || 'ana');
TOPICS.push(...GX_TOPICS);
const DERBI_LEN = 3 * 3600e3;          // TAHMİN: etkinlik evreni 3 saat açık kalır
const STATUS_LEN = 3 * 3600e3;         // TAHMİN: anlık durum 3 saat sonra kalkar
// Etkinlik evreni her gün değil, haftada bir açılır: cumartesi 20.00'de başlar, 3 saat sürer (TAHMİN; gerçekte maç takvimine göre)
const DERBI_GUN = 6, DERBI_SAAT = 20;
function derbiBaslangic() {   // bu haftanın (ya da sonraki) derbi başlangıcı
  const d = new Date(now()); d.setHours(DERBI_SAAT, 0, 0, 0); d.setDate(d.getDate() + ((DERBI_GUN - d.getDay() + 7) % 7));
  if (d.getTime() + DERBI_LEN <= now()) d.setDate(d.getDate() + 7);
  return d.getTime();
}
const derbiOpen = () => { const b = derbiBaslangic(); S.derbi = {start: b}; return now() >= b && now() < b + DERBI_LEN; };
// Yeraltında mı? (ceza süresi sunucudan gelir: canli.js)
const yeraltinda = () => !!(S.yeralti && S.yeralti.bitis > now());
function gxLocked(id) {
  const g = gxOf(id), L = levelOf(S.me.xp);
  if (g[5] === 'ceza') return yeraltinda() ? '' : 'Buraya yalnızca cezası sürenler düşer';
  if (yeraltinda()) return `Cezan bitene kadar yeraltındasın (${Math.ceil((S.yeralti.bitis - now()) / 60000)} dk)`;
  if (L < g[3]) return `Level ${g[3]}'de açılır`;
  if (g[5] === 'etkinlik' && !derbiOpen()) return 'Etkinlik bitti, evren kapandı';
  if (g[5] === 'durum' && !(S.me.status && S.me.status.id === id && S.me.status.until > now())) return 'Önce bu durumu seç';
  return '';
}
function setSky(id) {
  const g = gxOf(id);
  arkaplanAyarla(g[0] === 'yeralti' ? 'gece' : g[0]);   // gorsel.js: dikey ekranda -dikey görsel (varsa), yoksa yatay. Yeraltı: gece görseli, CSS ile karartılır
  // Galaksi teması: body'ye renk değişkenleri, başlığa simge rozeti
  const b = document.body; b.dataset.gx = g[0];
  b.style.setProperty('--gx', gxRenk(g[0])); b.style.setProperty('--gxkoyu', g[4]);
  const w = document.querySelector('.where b'); if (!w) return;
  w.textContent = g[1];
  let r = document.querySelector('header .gxrozet');
  if (!r) { r = document.createElement('span'); r.className = 'gxrozet'; r.setAttribute('aria-hidden', 'true'); w.parentNode.before(r); }
  r.innerHTML = `<img src="gorseller/amblem-galaksi-${g[0]}.png" alt="" width="40" height="40" onerror="this.remove()"><i>${GX_SIMGE[g[0]] || '✦'}</i>`;
}
// Galaksiye geçince birkaç saniye görünen büyük varış ekranı: nerede olduğun bir bakışta belli olsun
function varisGoster(id) {
  const g = gxOf(id); document.querySelector('.varis')?.remove();
  const d = document.createElement('div'); d.className = 'varis'; d.setAttribute('role', 'status');
  d.style.setProperty('--gx', gxRenk(g[0]));
  d.innerHTML = `<div class="vk"><span class="vs">${GX_SIMGE[g[0]] || '✦'}</span><small>Şu an buradasın</small><b>${esc(g[1])}</b><span class="vd">${esc(g[2])}</span></div>`;
  d.onclick = () => d.remove(); document.body.appendChild(d); setTimeout(() => d.remove(), 2200);
}
// Yeraltına in ya da çık (yalnızca canlı meydanda; sunucu da aynı kuralı uygular, index.js canli())
function yeraltiGec(gx, ceza, text) {
  if (gx === 'yeralti') S.yeralti = {bitis: ceza.bitis, ad: ceza.ad, onceki: (S.gx || 'ana') === 'yeralti' ? ((S.yeralti || {}).onceki || 'ana') : (S.gx || 'ana')};
  else { gx = gx === 'ana' && S.yeralti && S.yeralti.onceki ? S.yeralti.onceki : gx; S.yeralti = null; }
  const degisti = (S.gx || 'ana') !== gx;
  S.gx = gx; S.sel = 'g-' + gx; S.view = 'genel';
  if (degisti) { setSky(gx); varisGoster(gx); }
  if (text) toast(esc(text), gx === 'yeralti' ? 'red' : 'gold');
  if (typeof canliBaglan === 'function') canliBaglan();
  save(); renderAll();
}
function travel(id) {
  const why = gxLocked(id); if (why) { toast(esc(why), 'red'); return; }
  S.gxSel = S.gxSel || {};
  S.gxSel[S.gx || 'ana'] = S.sel;                 // Kural 3: kaldığın yeri hatırla
  S.gx = id; S.sel = S.gxSel[id] || null; S.view = null;
  genelB(id);                                     // galaksinin Genel akışı ve bot sohbetleri (konu-oku.js)
  if (!S.sel || !bal(S.sel) || bal(S.sel).closed) { S.sel = genelB(id).id; S.view = 'genel'; }
  S.tab = 'meydan'; save(); setSky(id); renderAll(); varisGoster(id);
  toast(`${esc(gxOf(id)[1])} evrenine ışınlandın${S.gxSel[id] && !bal(S.gxSel[id])?.genel ? ', kaldığın balondan devam' : ''}.`);
}
