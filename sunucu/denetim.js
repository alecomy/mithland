// ---------- Sunucuda sohbet denetimi (Kural 5) ----------
// Canlıda denetim yalnızca burada yapılır: kelime listeleri siteye gönderilmez (Ali isteği 2026-12-22). İstemci sonucu alıp
// uyarıyı, mahkemeyi ya da cezayı gösterir (moderasyon.js ihlalIsle). Listeler public/js/cekirdek/ kaynaklarından üretilir (uretilen/).
import {icerikBul, anlamKontrol, yasakBul} from './uretilen/denetim-kelime.js';

const NEDEN = {
  'kişisel bilgi': 'Telefon, e-posta ya da adres paylaşılamaz.',
  'link': 'Meydanda link paylaşılamaz.',
};
// Sorun yoksa null. Varsa {metin: kullanıcıya kısa neden, denetim: istemcinin göstereceği sonuç {agir, tur, neden}}
// Hangi kelimenin takıldığı yalnızca hafif sözde (uyarı metni için) söylenir; ötekilerde listeden bir şey sızmaz.
export function denetimSonuc(metin) {
  const i = icerikBul(metin);
  if (i) return {metin: NEDEN[i.tur] || 'Bu mesaj sohbet ahlakı kurallarına takıldı (Kural 5).', denetim: {agir: i.agir, tur: i.tur, neden: i.agir === 'mahkeme' ? '' : i.neden}};
  const a = anlamKontrol(metin);
  return a ? {metin: a, denetim: {agir: 'kucuk', tur: 'anlam', neden: a}} : null;
}
// Sorun yoksa '' döner, varsa kullanıcıya gösterilecek kısa neden
export const denetle = metin => (denetimSonuc(metin) || {metin: ''}).metin;
// Küfür ya da cinsel içerik var mı (nick, kart sözü, şehir, balon adı)
export const yasakVar = metin => !!yasakBul(metin);
