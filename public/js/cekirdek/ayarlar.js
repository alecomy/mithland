// ---------- Kurallar ve ayarlar (tahmini değerler işaretli) ----------
const K = 1.6;                       // Kural 4
const xpFor = L => L <= 0 ? 0 : Math.round(100 * L ** K);
const MAXL = 30;
const DAILY = 20;                    // TAHMİN: kişi başı günlük puan verme sınırı
const PAIR = 3;                      // TAHMİN: aynı kişiye günlük en fazla puan
const MUTUAL = 2;                    // TAHMİN: karşı taraf sana bugün 2+ puan verdiyse ağırlık yarıya
// Ali isteği (2026-12-19): Puanla penceresi yerine mesajın altında iki emoji. Biri seçilir, kalp daha değerli (TAHMİN). Ağırlıkla çarpılır.
const PUAN_EMOJI = {onay: ['✅', 'Onayla', 10], kalp: ['❤️', 'Kalp', 25]};
const PER = 10;                      // TAHMİN: işaretlenen her ölçüt = 10 XP (ağırlıkla çarpılır)
const weight = L => 1 + L / 20;      // TAHMİN: Lv1 ×1,05 · Lv20 ×2 · Lv30 ×2,5
const FIRST_DUST = 50;               // TAHMİN: ilk mesaj yıldız tozu
const GP_PER_LEVEL = 1;              // TAHMİN: level başına gelişim puanı
// Ali isteği (2026-12-20): uzun süre gelmeyen kişi geri dönünce doğrudan sohbete girmez, giriş ekranından geçer.
const ZAMAN_ASIMI = 3 * 24 * 3600e3;   // TAHMİN: son etkinlikten 3 gün sonra oturum düşer (durum.js oturumVar)
const CRIT = [
  ['kat','Katılım','Sohbete dahil oldu'],
  ['kib','Kibarlık','Nazik bir dil'],
  ['say','Saygı','Kişiye saldırmadı'],
  ['aki','Akıcılık','Sohbeti sürdürdü'],
  ['akt','Aktiflik','Ortamda canlı']
];
const UNLOCKS = [[1,'Ortak alanda yazı ve emoji'],[5,'Kartına basit görsel efekt'],[11,'Özel sohbet, hediye ve sanal eşya'],[15,'Resim gönderme'],[21,'Kendi balonunu ya da odanı kurma, özel kart efektleri']];
const RACES = {
  insan:{ad:'İnsan',d:'Her galaksiye çabuk alışan gezginler'},
  elf:{ad:'Elf',d:'Sakin, uzun ömürlü yıldız yolcuları'},
  kadim:{ad:'Kadim',d:'Eski bir uygarlığın son temsilcileri'}
};
const HUES = [['#8B7CF6','#C9C3FF'],['#4FC3D9','#BFEFF7'],['#E8B75A','#F7E2B5'],['#F07FA8','#FBD0E0'],['#7FD68A','#D2F2D6']];
const POLITE = ['lütfen','teşekkür','sağol','sağ ol','merhaba','selam','hoş geldin','rica','harika','güzel','katılıyorum','iyi akşam','kolay gelsin'];

const stage = L => L <= 0 ? ['Yeni','z'] : L <= 10 ? ['Traveler','t'] : L <= 20 ? ['Settler','s'] : ['Elder','e'];
const levelOf = xp => { let L = 0; while (L < MAXL && xp >= xpFor(L + 1)) L++; return L; };
const nf = n => n.toLocaleString('tr-TR', {maximumFractionDigits: 2});
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Düzenli ifadeye (RegExp) konacak metindeki özel karakterleri kaçırır. IRC nick'lerinde \ [ ] { } ^ | olabilir;
// kaçırılmazsa 'u' bayraklı ifade hata verir ve meydan çizilemez, mesaj gönderilemez (2026-12-20, "n\a" nick'i).
const reKac = s => String(s).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const $ = id => document.getElementById(id);
const rnd = a => a[Math.floor(Math.random() * a.length)];
let OFF = 0;                          // Test: zamanı ileri sarma
const now = () => Date.now() + OFF;
const hhmm = t => new Date(t).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'});
