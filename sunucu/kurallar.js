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
