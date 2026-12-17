// ---------- Sohbet denetimi: küfür ve cinsellik filtresi, flood, tek harf, anlamsız mesaj (Kural 5) ----------
// Kelime listesi: yasakli-kelimeler.js. Sayılar TAHMİN, Ali'nin onayını bekliyor.
const FLOOD_ARA = 2000;            // TAHMİN: iki mesaj arasında en az 2 sn
const FLOOD_PENCERE = 30000;       // TAHMİN: 30 sn içinde
const FLOOD_SAYI = 5;              //   en fazla 5 mesaj
const TEKRAR_PENCERE = 2 * 60000;  // TAHMİN: aynı mesaj 2 dk içinde tekrar yazılamaz
const IHLAL_PENCERE = 10 * 60000;  // TAHMİN: 10 dk içinde
const IHLAL_SINIR = 3;             //   3. küçük ihlal (flood, tekrar, tek harf, anlamsız) bir üst ceza kademesine bağlanır
const SESLI = /[aeıioöuüâîû]/;
const KATLA = {'ç':'c','ş':'s','ğ':'g','ö':'o','ü':'u','â':'a','î':'i','û':'u'};
const LEET = {'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','€':'e'};
const katla = s => s.toLocaleLowerCase('tr').replace(/[çşğöüâîû]/g, c => KATLA[c]).replace(/(.)\1+/g, '$1');
const uyar = (w, k) => w.on ? k.startsWith(w.k[0]) : k === w.k[0];
const LISTE = (() => {
  const yap = (arr, tur) => arr.map(w => ({tur, ham: w.replace('*', ''), on: w.endsWith('*'), k: w.replace('*', '').split(' ').map(x => katla(x.replace(/[^\p{L}]/gu, ''))).filter(Boolean)}));
  const masum = Object.keys(typeof KARALISTE_MASUM === 'object' ? KARALISTE_MASUM : {});
  const hafif = yap(typeof HAFIF === 'object' ? HAFIF : [], 'hafif');
  const kara = (typeof KARALISTE === 'object' ? KARALISTE : []).filter(w => !masum.includes(w)).map(w => w.replace(/\*/g, ''))
    .filter(w => !hafif.some(h => uyar(h, katla(w.replace(/[^\p{L}]/gu, '')))));   // hafif sözler kara listede olsa da yalnızca uyarı alır
  return {yasak: [...hafif, ...yap(KUFUR, 'küfür'), ...yap(CINSEL, 'cinsel içerik'), ...yap(kara, 'kara liste')], ist: [...yap(ISTISNA, 'istisna'), ...yap(masum, 'masum')]};
})();
// Metni kelimelere böl: rakam hilesi çözülür, harf arasındaki semboller atılır, tek tek yazılmış harfler birleştirilir
// Kiril ve Yunan harfleri Latin benzerine çevrilir, görünmez karakterler silinir (а→a, о→o, с→c…)
const HOMOGLIF = {'а':'a','в':'b','е':'e','ё':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','у':'y','х':'x','і':'i','ј':'j','ѕ':'s','ԁ':'d','һ':'h','ӏ':'l',
  'α':'a','β':'b','ε':'e','ι':'i','κ':'k','ο':'o','ρ':'p','τ':'t','υ':'u','χ':'x','ν':'v'};
const temizle = t => String(t || '').normalize('NFKC').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '').toLocaleLowerCase('tr').replace(/[\u0370-\u04FF]/g, c => HOMOGLIF[c] || c);
function kelimeler(t) {
  const ham = temizle(t).split(/\s+/).map(w => /\p{L}/u.test(w) ? w.replace(/[0134578@$€]/g, c => LEET[c]) : w)
    .map(w => w.replace(/[^\p{L}]/gu, '')).filter(Boolean);
  const out = [];
  for (let i = 0; i < ham.length; i++) {
    if (ham[i].length === 1 && ham[i + 1]?.length === 1) { let j = i, s = ''; while (ham[j]?.length === 1) s += ham[j++]; out.push(s); i = j - 1; }
    else out.push(ham[i]);
  }
  return out.map(katla);
}
// Küfür ya da cinsel içerik bulursa {tur, kelime} döner, yoksa null
// İfade istisnalarını (karaliste.js: IFADE_ISTISNA) kelime listesinden çıkarır
const IFADELER = (typeof IFADE_ISTISNA === 'object' ? IFADE_ISTISNA : []).map(f => f.split(' ').map(x => katla(x.replace(/[^\p{L}]/gu, ''))).filter(Boolean));
function ifadeCikar(ks) {
  const out = [];
  for (let i = 0; i < ks.length; i++) {
    const f = IFADELER.find(p => p.every((w, j) => j === p.length - 1 ? (ks[i + j] || '').startsWith(w) : ks[i + j] === w));
    if (f) { i += f.length - 1; continue; }
    out.push(ks[i]);
  }
  return out;
}
// Hafif söz (tur 'hafif') yalnızca başka ağır bir kelime yoksa döner
function yasakBul(t) {
  const ks = ifadeCikar(kelimeler(t));
  let hafif = null;
  for (let i = 0; i < ks.length; i++) {
    const cok = LISTE.yasak.find(w => w.k.length > 1 && w.k.every((p, j) => j === w.k.length - 1 && w.on ? (ks[i + j] || '').startsWith(p) : ks[i + j] === p));
    if (cok) return {tur: cok.tur, kelime: cok.ham};   // önce çok kelimelik ifadeler (ananın amı)
    if (LISTE.ist.some(w => w.k.length === 1 && uyar(w, ks[i]))) continue;   // masum kelime
    const tek = LISTE.yasak.find(w => w.k.length === 1 && uyar(w, ks[i]));
    if (tek && tek.tur === 'hafif') { hafif = hafif || {tur: 'hafif', kelime: tek.ham}; continue; }
    if (tek) return {tur: tek.tur, kelime: tek.ham};
  }
  const bitisik = ks.join('');            // boşlukla bölünmüş uzun kökler (sik tir, oro spu)
  const uzun = LISTE.yasak.find(w => w.k.length === 1 && w.k[0].length >= 6 && bitisik.includes(w.k[0]) && !ks.some(k => k.includes(w.k[0])) && ks.some(k => w.k[0].startsWith(k) && k.length >= 2));
  return uzun && uzun.tur !== 'hafif' ? {tur: uzun.tur, kelime: uzun.ham} : hafif;
}
// Tek harf ve anlamsız mesaj. Sorun varsa kısa neden döner, yoksa ''
function anlamKontrol(t) {
  const harf = (t.match(/\p{L}/gu) || []).length;
  if (!harf) return /\p{Extended_Pictographic}|\p{N}/u.test(t) ? '' : 'Mesajda yazı yok.';   // yalnız emoji ya da sayı ("25") serbest
  if (harf < 2 && !/\p{N}/u.test(t)) return 'Tek harflik mesaj gönderilemez.';
  if (/(\p{L})\1{5,}/u.test(t)) return 'Aynı harfi art arda çok uzatma.';
  const ks = (t.toLocaleLowerCase('tr').match(/\p{L}+/gu) || []);
  if (ks.some(k => /[^aeıioöuüâîû\P{L}]{5,}/u.test(k))) return 'Anlamsız harf dizisi gönderilemez.';
  if (ks.every(k => !SESLI.test(k) && !KISALTMA.includes(k))) return 'Anlamsız mesaj gönderilemez.';
  return '';
}
// Flood ve tekrar: yazanın son mesaj zamanları ve metinleri
function akisKontrol(p, t) {
  const n = now(), son = (p.akis || []).filter(x => n - x.t < Math.max(FLOOD_PENCERE, TEKRAR_PENCERE));
  if (son.length && n - son[son.length - 1].t < FLOOD_ARA) return 'Çok hızlı yazıyorsun, biraz yavaşla.';
  if (son.filter(x => n - x.t < FLOOD_PENCERE).length >= FLOOD_SAYI) return `${FLOOD_PENCERE / 1000} saniyede en fazla ${FLOOD_SAYI} mesaj yazabilirsin.`;
  const nt = kelimeler(t).join(' ');
  if (son.some(x => x.m === nt && n - x.t < TEKRAR_PENCERE)) return 'Aynı mesajı tekrar yazamazsın.';
  return '';
}
function akisKaydet(p, t) { const n = now(); p.akis = [...(p.akis || []).filter(x => n - x.t < TEKRAR_PENCERE), {t: n, m: kelimeler(t).join(' ')}]; }
// Bot mesajları da aynı kurallardan geçer. Geçemezse mesaj yazılmaz.
function botTemiz(n, t, geriTarih) {   // geriTarih: galaksiye ilk girişteki geriye tarihli mesajlar, hız sınırına bakılmaz
  const p = bot(n); if (!p || !t) return true;
  const sorun = yasakBul(t) ? 'filtre' : anlamKontrol(t) || (geriTarih ? '' : akisKontrol(p, t));
  if (sorun) { S.log.unshift({t: now(), k: 'out', txt: `Moderasyon botu ${n} kişisinin bir mesajını durdurdu`, calc: sorun === 'filtre' ? 'Küfür/cinsel içerik filtresi' : sorun}); return false; }
  akisKaydet(p, t); return true;
}
