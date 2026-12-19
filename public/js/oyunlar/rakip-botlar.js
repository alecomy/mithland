// ---------- Oyun botları: iki kişilik oyunlarda hazır bekleyen rakipler ----------
// Yalnızca oyunlar.html'de yüklenir. S.bots listesine girmezler: meydana, balonlara, özel sohbete yazmazlar,
// Meydandakiler listesinde görünmezler. Ali kararı: adlarında "Gamer" geçer, böylece adından tanınırlar.
// L: botun leveli (görünüm ve zorluk için; botlar XP kazanmaz). Meteor düellosunda kalkan hızı levele göre artar,
// Çiz ve bil'de bilme olasılığına küçük bir level payı eklenir.
const OYUN_BOTLARI = [
  {nick: 'Gamer_Vega',   race: 'elf',   av: 0, L: 3,  zor: 'Kolay'},
  {nick: 'Gamer_Lumen',  race: 'insan', av: 3, L: 6,  zor: 'Kolay'},
  {nick: 'Gamer_Atlas',  race: 'kadim', av: 2, L: 11, zor: 'Orta'},
  {nick: 'Gamer_Defne',  race: 'insan', av: 4, L: 15, zor: 'Orta'},
  {nick: 'Gamer_Rigel',  race: 'elf',   av: 3, L: 22, zor: 'Zor'},
  {nick: 'Gamer_Kuzgun', race: 'kadim', av: 4, L: 28, zor: 'Zor'}
].map(b => ({...b, xp: xpFor(b.L), oyunBotu: true}));
const oyunBotu = n => OYUN_BOTLARI.find(b => b.nick === n);
// Oyunda rakibi bul: önce oyun botları, sonra (deneme kopyasında) meydan botları
const rakipBul = n => oyunBotu(n) || bot(n);
