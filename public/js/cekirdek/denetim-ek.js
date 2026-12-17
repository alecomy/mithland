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
