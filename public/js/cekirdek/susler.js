// ---------- Meydan süsleri (Ali isteği, 2026-12-22): herkesin gördüğü balon çerçevesi, nick rengi, galaksi süsü ----------
// Yıldız tozuyla Mağaza'dan alınır. Canlıda alma ve takma sunucuda (sunucu/toz.js, sunucu/kurallar.js MAGAZA);
// fiyatlar ve level sınırları orada da AYNI olmalı. Fiyatlar TAHMİN, Ali onayı bekler.
// [id, yer, ad, açıklama, fiyat, level, değer]  yer: balon (mesaj kutusu kenarı), nick (nick rengi), sus (nick yanında simge)
const SHOP_SUS = [
  ['bc-altin', 'balon', 'Altın çerçeve', 'Mesaj kutunun kenarı altın', 50, 0, '#E8B75A'],
  ['bc-nebula', 'balon', 'Nebula çerçeve', 'Mor ve mavi ışıltılı kenar', 70, 0, '#8F7CFF'],
  ['bc-buz', 'balon', 'Buz çerçeve', 'Açık mavi, serin kenar', 50, 0, '#9FE3F7'],
  ['bc-ates', 'balon', 'Ateş çerçeve', 'Turuncu ve kızıl kenar', 70, 0, '#FF7043'],
  ['nr-gul', 'nick', 'Gül rengi nick', 'Nick\'in meydanda pembe görünür', 40, 0, '#F07FA8'],
  ['nr-zumrut', 'nick', 'Zümrüt nick', 'Nick\'in meydanda yeşil görünür', 40, 0, '#2EBF7F'],
  ['nr-safir', 'nick', 'Safir nick', 'Nick\'in meydanda mavi görünür', 40, 0, '#7C9CFF'],
  ['nr-altin', 'nick', 'Altın nick', 'Nick\'in meydanda altın görünür', 80, 11, '#FFD54F'],
  ['gs-ay', 'sus', 'Ay', 'Nick\'inin yanında küçük bir ay', 30, 0, '🌙'],
  ['gs-gezegen', 'sus', 'Gezegen', 'Nick\'inin yanında halkalı gezegen', 30, 0, '🪐'],
  ['gs-kuyruk', 'sus', 'Kuyruklu yıldız', 'Nick\'inin yanında kuyruklu yıldız', 45, 0, '☄️'],
  ['gs-kristal', 'sus', 'Kristal', 'Nick\'inin yanında parlayan kristal', 60, 11, '💎'],
];
const SUS_YER = {balon: 'Balon çerçevesi', nick: 'Nick rengi', sus: 'Galaksi süsü'};
const susBul = id => SHOP_SUS.find(x => x[0] === id);
// Bir kişinin meydandaki süsleri: kendin için takılı olanlar, başkası için sunucudan gelenler (mesajla ya da kişi listesiyle)
function susOf(m, p) {
  if (m && m.from === S.me.nick) { const e = eq(), o = inv(); const v = {}; for (const y of ['balon', 'nick', 'sus']) if (e[y] && o[e[y]]) v[y] = e[y]; return v; }
  return (m && m.sus) || (p && p.sus) || {};
}
// Mesaj satırına giden parçalar: kutu çerçevesi rengi, nick rengi, nick'in önündeki simge
function susParca(v) {
  const b = susBul(v.balon), n = susBul(v.nick), s = susBul(v.sus);
  return {kutu: b ? `--bc:${b[6]}` : '', kutuSinif: b ? ' bc' : '', nick: n ? ` style="color:${n[6]}"` : '', simge: s ? `<span class="gsus" aria-hidden="true">${s[6]}</span>` : ''};
}
