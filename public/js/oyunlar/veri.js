// ---------- Oyun içerikleri: kelimeler, sorular, çizimler ----------
const WORDS = ['YILDIZ','GALAKSİ','NEBULA','METEOR','GEZEGEN','ASTEROİT','YÖRÜNGE','KARADELİK','SÜPERNOVA','ROKET','UYDU','KUYRUKLU','TAKIMYILDIZ','IŞIKYILI','AY','GÜNEŞ','EVREN','KOZMOS','ATMOSFER','TELESKOP'];
const QUIZ = [
  ['Özel sohbet hangi levelda açılır?', ['5','11','15','21'], 1],
  ['Resim gönderme hangi levelda açılır?', ['5','11','15','21'], 2],
  ['Yıldız tozu XP\'ye dönüşür mü?', ['Evet','Hayır','Sadece Elder için','Hafta sonu'], 1],
  ['Klanı kimler kurabilir?', ['Traveler','Settler','Elder','Herkes'], 2],
  ['Hiç yazılmayan bir balon kaç saatte kapanır?', ['1','2','4','8'], 2],
  ['Elder aşaması hangi levelda başlar?', ['11','15','21','30'], 2],
  ['Güneş sistemindeki en büyük gezegen hangisi?', ['Mars','Jüpiter','Satürn','Venüs'], 1],
  ['"Kızıl gezegen" diye bilinen hangisi?', ['Mars','Merkür','Neptün','Jüpiter'], 0],
  ['Işık yılı neyin ölçüsüdür?', ['Uzaklık','Zaman','Hız','Parlaklık'], 0],
  ['Ay, Dünya\'nın neyidir?', ['Uydusu','Gezegeni','Yıldızı','Kuyruklu yıldızı'], 0],
  ['Gelişim eşyaları neyle alınır?', ['Yıldız tozu','Gelişim puanı','Para','Oyun skoru'], 1],
  ['Aynı anda kaç kişiyle özel sohbet edebilir bir Settler?', ['3','5','10','Sınırsız'], 2]
];
const DRAW_ITEMS = {   // botun çizdiği şekiller (SVG yolu) ve adları
  'Yıldız': 'M100 20 L122 80 L185 80 L134 118 L154 180 L100 142 L46 180 L66 118 L15 80 L78 80 Z',
  'Ay': 'M130 30 A75 75 0 1 0 130 170 A58 58 0 1 1 130 30 Z',
  'Roket': 'M100 15 C130 45 135 95 128 140 L72 140 C65 95 70 45 100 15 Z M72 120 L45 165 L75 145 M128 120 L155 165 L125 145 M90 140 L100 185 L110 140',
  'Gezegen': 'M100 55 A45 45 0 1 1 99.9 55 Z M20 115 C40 80 160 70 180 85 C195 100 60 140 20 115 Z',
  'Kalp': 'M100 170 C30 120 20 70 55 50 C80 36 95 55 100 70 C105 55 120 36 145 50 C180 70 170 120 100 170 Z',
  'Ev': 'M40 100 L100 40 L160 100 M55 90 L55 170 L145 170 L145 90 M88 170 L88 125 L112 125 L112 170'
};
const DRAW_WORDS = Object.keys(DRAW_ITEMS);
