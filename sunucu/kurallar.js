// ---------- Oyun kuralları (sunucu tarafı) ----------
// Bu sayılar istemcideki js/cekirdek/ayarlar.js ile aynı olmalı. Birini değiştirirsen ötekini de değiştir.
// TAHMİN yazanlar Ali'nin onayını bekler.
export const K = 1.6;                        // Kural 4: XP = 100 × level^1.6
export const MAXL = 30;
export const xpFor = L => (L <= 0 ? 0 : Math.round(100 * L ** K));
export const levelOf = xp => { let L = 0; while (L < MAXL && xp >= xpFor(L + 1)) L++; return L; };

export const DAILY = 20;   // TAHMİN: kişi başı günlük puan verme sınırı
export const PAIR = 3;     // TAHMİN: aynı kişiye günlük en fazla puan
export const MUTUAL = 2;   // TAHMİN: karşı taraf sana bugün 2+ puan verdiyse ağırlık yarıya
export const PUAN_EMOJI = {onay: 10, kalp: 25};   // Ali isteği (2026-12-19), TAHMİN: istemcideki ayarlar.js PUAN_EMOJI ile aynı
export const PER = 10;     // TAHMİN: işaretlenen her ölçüt = 10 XP (ağırlıkla çarpılır)
export const weight = L => 1 + L / 20;      // TAHMİN: Lv1 ×1,05 · Lv20 ×2 · Lv30 ×2,5
export const GP_PER_LEVEL = 1;               // TAHMİN: level başına gelişim puanı
export const CRIT = ['kat', 'kib', 'say', 'aki', 'akt'];   // Katılım, Kibarlık, Saygı, Akıcılık, Aktiflik

export const IRKLAR = ['insan', 'elf', 'kadim'];
export const TERMS_V = '2026-12';            // istemcideki giris-hesap.js TERMS_V ile aynı
export const OZEL_SOHBET_LV = 11;            // Kural 10: özel sohbete yalnızca Lv11+ davet eder

// Botların ve örnek oyuncuların adları nick olarak alınamaz (Kural 20.3)
export const SAKLI_NICK = ['Vega', 'Altair', 'Rigel', 'Yolcu_17', 'Sirius', 'Atlas', 'Lumen', 'Kuzgun', 'Defne', 'Ece_42',
  'Orion', 'Lara', 'Deniz', 'Pusula', 'Kayra', 'Nehir', 'Zehra', 'Tuna', 'Tarkan', 'Tarvos', 'Mithland', 'Admin', 'Moderator', 'Moderatör'];

// "Gamer" ile başlayan nickler oyun botlarına ayrıldı (public/js/oyunlar/rakip-botlar.js); Ali botları adından tanır
export const botNickMi = nick => /^gamer/i.test(String(nick || ''));

// Günlük sınırlar Türkiye gününe göre sıfırlanır (UTC+3, yaz saati yok)
export const gun = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);

export const yas = dogum => {
  if (/^\d{4}$/.test(dogum || '')) return new Date(Date.now() + 3 * 3600e3).getUTCFullYear() - +dogum;   // Ali isteği (2026-12-19): yalnızca doğum yılı
  const d = new Date(dogum + 'T00:00:00Z'), t = new Date(Date.now() + 3 * 3600e3);
  if (isNaN(d)) return -1;
  let a = t.getUTCFullYear() - d.getUTCFullYear();
  if (t.getUTCMonth() < d.getUTCMonth() || (t.getUTCMonth() === d.getUTCMonth() && t.getUTCDate() < d.getUTCDate())) a--;
  return a;
};

// Ali kararı (2026-12-18): cinsiyet sorulmaz; karakterin cinsiyeti seçilen avatardan belli olur (istemcide avatar.js AVATAR_CINSIYET ile aynı)
export const AVATAR_CINSIYET = {insan: ['e', 'e', 'e', 'k', 'k'], elf: ['k', 'k', 'k', 'e', 'e'], kadim: ['k', 'k', 'e', 'e', 'k']};
export const avatarCinsiyet = (irk, av) => (AVATAR_CINSIYET[irk] || [])[av] || null;

// ---------- Yıldız tozu, oyunlar ve Mağaza (sunucu/toz.js, Ali isteği 2026-12-22: toz yalnızca sunucuda) ----------
// İstemcideki karşılıkları: oyun-veri.js (GAMES, GAME_DUST_*), kart-gorunum.js (DAILY_DUST, TOPLAMA_YILDIZ, SHOP_DUST, SHOP_GP, SUS_*), ayarlar.js (FIRST_DUST).
export const ILK_TOZ = 50;                                   // TAHMİN: ilk mesaj yıldız tozu (istemcide FIRST_DUST)
export const OYUN_TOZ = {oyna: 5, kazan: 15, gunluk: 60};    // Ali onayı: oyunlar toz verir, günde en fazla 60
export const TOPLAMA = {yildiz: 2, ust: 40};                 // TAHMİN: günlük toplama, yıldız başına 2, en fazla 40
export const AKTARIM_UST = 300;                              // TAHMİN: tarayıcıdaki eski tozdan hesaba bir kez en fazla bu kadar geçer
export const EFFECT_LV = 5;                                  // Kural 11: kart efektleri level 5'te açılır
// Oyunlar: ust = kabul edilen en yüksek skor, kazanma = kazanma eşiği, ikili = iki kişilik (sıralama kazanılan düelloya göre)
export const OYUNLAR = {
  toz: {ust: 60, kazanma: 15}, kelime: {ust: 30, kazanma: 8}, bilmece: {ust: 6, kazanma: 4}, kosu: {ust: 5000, kazanma: 500},
  kirici: {ust: 48, kazanma: 30}, cark: {ust: 50, kazanma: 25}, pong: {ust: 99, kazanma: 1, ikili: true}, cizim: {ust: 4, kazanma: 3, ikili: true},
};
// Mağaza (fiyatlar TAHMİN). tur = takıldığı yer. toz: yıldız tozuyla, gp: gelişim puanıyla (Kural 17), lv: level sınırı
export const MAGAZA = {
  parilti: {tur: 'fx', toz: 40}, kar: {tur: 'fx', toz: 30}, nebula: {tur: 'fx', toz: 60}, kuyruk: {tur: 'fx', toz: 80},
  kanat: {tur: 'kanat', gp: 3}, aura: {tur: 'aura', gp: 2}, cerceve: {tur: 'cerceve', gp: 2}, oda: {tur: 'oda', gp: 5, lv: 21},
  // Ali isteği (2026-12-22): meydanda herkesin gördüğü süsler. Balon çerçevesi (mesaj kutusu kenarı), nick rengi, galaksi süsü (nick yanında simge)
  'bc-altin': {tur: 'balon', toz: 50}, 'bc-nebula': {tur: 'balon', toz: 70}, 'bc-buz': {tur: 'balon', toz: 50}, 'bc-ates': {tur: 'balon', toz: 70},
  'nr-gul': {tur: 'nick', toz: 40}, 'nr-zumrut': {tur: 'nick', toz: 40}, 'nr-safir': {tur: 'nick', toz: 40}, 'nr-altin': {tur: 'nick', toz: 80, lv: 11},
  'gs-ay': {tur: 'sus', toz: 30}, 'gs-gezegen': {tur: 'sus', toz: 30}, 'gs-kuyruk': {tur: 'sus', toz: 45}, 'gs-kristal': {tur: 'sus', toz: 60, lv: 11},
};
// Takılma yerleri: tek = o yerde bir eşya seçilir, acik = açık/kapalı
export const GIYIM_YERLERI = {fx: 'tek', kanat: 'acik', aura: 'acik', cerceve: 'acik', balon: 'tek', nick: 'tek', sus: 'tek'};
// Meydanda başkalarının gördüğü süsler (mesajla ve kişi listesiyle gider)
export const gorunenSus = gy => {
  const v = {};
  for (const y of ['balon', 'nick', 'sus']) if (gy && typeof gy[y] === 'string' && MAGAZA[gy[y]] && MAGAZA[gy[y]].tur === y) v[y] = gy[y];
  return Object.keys(v).length ? v : null;
};
