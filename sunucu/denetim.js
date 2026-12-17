// ---------- Sunucuda sohbet denetimi (Kural 5) ----------
// İstemci mesajı göndermeden önce zaten denetler (moderasyon, mahkeme). Sunucu aynı kuralları bir daha uygular,
// böylece kurallar atlatılıp herkese giden bir mesaj yazılamaz. Kelime listeleri istemcidekiyle aynı (uretilen/).
import {icerikBul, anlamKontrol} from './uretilen/denetim-kelime.js';

const NEDEN = {
  'kişisel bilgi': 'Telefon, e-posta ya da adres paylaşılamaz.',
  'link': 'Meydanda link paylaşılamaz.',
};
// Sorun yoksa '' döner, varsa kullanıcıya gösterilecek kısa neden
export function denetle(metin) {
  const a = anlamKontrol(metin);
  if (a) return a;
  const i = icerikBul(metin);
  if (!i) return '';
  return NEDEN[i.tur] || 'Bu mesaj sohbet ahlakı kurallarına takıldı (Kural 5).';
}
