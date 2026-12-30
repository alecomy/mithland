// ---------- Moderasyon, kademeli yaptırım ve galaktik mahkeme (Kural 5, 6, 13) ----------
const MUTE_MS = 10 * 60000;       // TAHMİN: kısa susturma 10 dk
const XP_CUT = 150;               // TAHMİN: XP kesintisi
const BAN_MS = 60 * 60000;        // TAHMİN: süreli uzaklaştırma 1 saat (denemede kısa)
const IHLAL_PENCERE = 10 * 60000;  // TAHMİN: 10 dk içinde
const IHLAL_SINIR = 3;             //   3. küçük ihlal (flood, tekrar, tek harf, anlamsız) bir üst ceza kademesine bağlanır
const YAS_INCELEME = 60 * 60000;   // TAHMİN: 18 yaş altı beyanında hesap 1 saat inceleme kilidinde (gerçekte karar insanla)
const KADEME = ['Uyarı','Kısa süreli susturma (10 dk)','XP kesintisi (150 XP)','Süreli uzaklaştırma (1 saat)'];
const blockedUntil = () => Math.max(S.me.mute || 0, S.me.ban || 0);
function blockReason(where) {
  const yeralti = where === 'meydan' && (S.gx || 'ana') === 'yeralti';   // yeraltında ceza sürerken de yazılır (Ali isteği 2026-12-20)
  if (S.me.misafir) return 'Misafirler yalnızca izleyebilir. Yazmak için kayıt ol (Kural 6).';
  if (S.me.kapali) return `Hesabın kapatıldı (Kural 6, çocukların korunması). Bu kopyada Giriş > "Bu karakter benim değil" ile yeni kayıt açabilirsin.`;
  if (!yeralti && (S.me.ban || 0) > now()) return `Uzaklaştırıldın: ${Math.ceil((S.me.ban - now()) / 60000)} dk daha yazamazsın (Kural 6, kademe 4).`;
  if (!yeralti && (S.me.mute || 0) > now()) return `Susturuldun: ${Math.ceil((S.me.mute - now()) / 60000)} dk daha yazamazsın (Kural 6, kademe 2).`;
  if ((S.me.lock || 0) > now()) return `Hesabında inceleme kilidi var: ${Math.ceil((S.me.lock - now()) / 60000)} dk (Kural 13.1).`;
  return '';
}
function applyPenalty(lv, who = S.me) {
  who.penT = now();                 // son ceza zamanı: temiz kalınca kademe düşer (cezaDus)
  if (lv === 2) who.mute = now() + MUTE_MS;
  if (lv === 3) { const before = who.xp; who.xp = Math.max(Math.min(who.xp, xpFor(1)), who.xp - XP_CUT); return before - who.xp; }
  if (lv === 4) who.ban = now() + BAN_MS;
  return 0;
}
// Mesaj kontrolü. true: gönderilebilir. where: 'meydan' | 'dm' | 'duel'.
// Canlıda (Ali isteği 2026-12-22) kelime listeleri ve denetim kuralları siteye gitmez: burada yalnızca ceza ve derbi kuralına bakılır,
// asıl denetimi sunucu yapar (sunucu/denetim.js) ve takılan mesaj ihlalIsle() ile işlenir. Deneme kopyasında kurallar denetim.js'de.
function moderate(t, where = 'meydan') {
  const br = blockReason(where); if (br) { toast(esc(br), 'red'); return false; }
  const ic = CANLI ? null : icerikBul(t);   // denetim-ek.js: çocuk koruma, yaş, tehdit, küfür, kişisel bilgi, link
  const kucuk = CANLI ? '' : akisKontrol(S.me, t) || (ic ? '' : anlamKontrol(t));   // flood, tekrar, tek harf, anlamsız
  if (kucuk) { kucukIhlal(kucuk); return false; }
  const derbi = (S.gx === 'derbi') && where === 'meydan';
  const shout = derbi && t.length >= 8 && t === t.toLocaleUpperCase('tr') && /\p{L}/u.test(t);
  if (shout) { toast('Moderasyon botu (derbi günü sıkı mod): büyük harfle bağırmak uyarı alır. Mesajın gönderilmedi.', 'red'); S.me.warn = (S.me.warn || 0) + 1; save(); return false; }
  if (ic) { ihlalIsle(ic, t, where); return false; }
  if (!CANLI) akisKaydet(S.me, t);
  return true;
}
// Sunucuya sor (canlı): {denetim: ihlal ya da null, yasak: küfür/cinsel içerik var mı}. Ulaşılamazsa hata fırlatır
const denetimSor = t => api('denetle', {metin: t});
// Yalnızca ekranda kalan sohbet (oyundaki bot sohbeti): canlıda metni önce sunucu denetler
async function moderateSor(t, where) {
  if (!moderate(t, where)) return false;
  if (!CANLI) return true;
  try { const {denetim} = await denetimSor(t); if (denetim) { ihlalIsle(denetim, t, where); return false; } return true; }
  catch (e) { toast(esc(e.message), 'red'); return false; }
}
// Kart sözü, şehir ve balon adı gibi kısa metinlerde küfür var mı? Varsa ya da bakılamadıysa uyarı çıkar, true döner
async function yasakSor(t, uyari) {
  let y; try { y = CANLI ? (await denetimSor(t)).yasak : !!yasakBul(t); } catch (e) { toast(esc(e.message), 'red'); return true; }
  if (y) toast(uyari, 'red');
  return y;
}
// Takılan mesajın sonucu. ic: {agir, tur, neden} (deneme kopyasında icerikBul(), canlıda sunucudan gelir)
function ihlalIsle(ic, t, where) {
  if (ic.agir === 'kucuk') { kucukIhlal(ic.neden); return; }
  if (ic.agir === 'engel') { toast(ic.tur === 'link' ? 'Moderasyon botu: ortak alanda ve özel sohbette link paylaşılmaz (Kural 5, reklam ve yanıltıcı bağlantı). Mesajın gönderilmedi.' : `Moderasyon botu: mesajında ${ic.neden} var. Kişisel bilgi paylaşılmaz (Kural 5, mahremiyet). Mesajın gönderilmedi.`, 'red'); return; }
  if (ic.agir === 'uyari') { kucukIhlal(`“${ic.neden}” kaba bir söz; kendine bile olsa kullanma (Kural 5, saygı).`); return; }
  if (ic.agir === 'kapat') {   // Kural 6 ve 13.2: mahkemeye gitmez, hesap doğrudan kapanır (gerçekte insan onayıyla kesinleşir, Kural 14)
    S.me.kapali = {t: now(), neden: ic.neden};
    S.log.unshift({t: now(), k: 'no', txt: 'Hesap kapatıldı: çocukların korunması kuralı', calc: 'Kural 6: bu ihlal mahkemeye gitmez'});
    save(); renderAll(); toast('Moderasyon botu: çocukların korunması kuralı ihlali. Hesabın kapatıldı (Kural 6).', 'red'); return;
  }
  if (ic.agir === 'inceleme') {   // Kural 20.1: 18 yaş altı olduğu anlaşılan hesap incelemeye alınır
    S.me.lock = now() + YAS_INCELEME;
    S.log.unshift({t: now(), k: 'no', txt: 'Hesap incelemeye alındı: 18 yaş altı beyanı', calc: 'Kural 20.1: uygulama 18 yaş ve üstü içindir; inceleme sonunda doğrulanırsa hesap kapanır'});
    save(); renderAll(); toast('Uygulama 18 yaş ve üstü içindir. Mesajın gönderilmedi, hesabın incelemeye alındı (Kural 20.1).', 'red'); return;
  }
  const y = {tur: ic.tur};
  toast(`Moderasyon botu: mesajın ${y.tur} filtresine takıldı, gönderilmedi.`, 'red');
  S.me.pen = S.me.pen || 0;
  if (where === 'dm') {   // Kural 13.2: özel sohbette karar kayıtlardan otomatik, tek itiraz hakkı
    const lv = Math.min(4, S.me.pen + 1); S.me.pen = lv; const cut = applyPenalty(lv);
    S.log.unshift({t: now(), k: 'no', txt: `Özel sohbette ihlal (${y.tur}): otomatik karar, kademe ${lv}`, calc: KADEME[lv - 1] + (cut ? ` · −${cut} XP` : '')});
    save(); renderAll(); openVerdict({auto: true, lv, cut, text: t, tur: y.tur}); return;
  }
  openCourt(t, y.tur); return;
}
// Küçük ihlal: uyarı verilir. 10 dakikada 3. ihlalde ceza kademesi bir artar (TAHMİN eşikler en üstte)
function kucukIhlal(neden) {
  const n0 = now(); S.me.ihlal = (S.me.ihlal || []).filter(x => n0 - x < IHLAL_PENCERE); S.me.ihlal.push(n0);
  const n = S.me.ihlal.length;
  if (n >= IHLAL_SINIR) {
    S.me.ihlal = []; const lv = Math.min(4, (S.me.pen || 0) + 1); S.me.pen = lv; const cut = applyPenalty(lv);
    S.log.unshift({t: n0, k: 'no', txt: `Moderasyon botu: tekrarlayan ihlal, kademe ${lv}`, calc: `${neden} · ${KADEME[lv - 1]}` + (cut ? ` · −${cut} XP` : '')});
    toast(`Moderasyon botu: ${esc(neden)} 10 dakikada ${IHLAL_SINIR}. ihlal. Ceza kademe ${lv}: ${KADEME[lv - 1]}.`, 'red');
    renderAll();
  } else toast(`Moderasyon botu: ${esc(neden)} Mesajın gönderilmedi. (Uyarı ${n}/${IHLAL_SINIR})`, 'red');
  save();
}
// Mahkeme ve otomatik karar pencereleri: mahkeme.js
// Ceza kademesi temiz kalınca düşer: son cezadan 30 gün sonra bir kademe (TAHMİN)
const CEZA_DUS = 30 * 24 * 3600e3;
function cezaDus() {
  if (!S.me || !(S.me.pen > 0)) return;
  S.me.penT = S.me.penT || now();
  if (now() - S.me.penT < CEZA_DUS) return;
  S.me.pen--; S.me.penT = now();
  S.log.unshift({t: now(), k: 'in', txt: `Ceza kademen ${S.me.pen}'e düştü`, calc: '30 gün kural ihlali yapmadın'}); save();
}
const botSilenced = n => { const p = bot(n); return p && Math.max(p.lock || 0, p.mute || 0, p.ban || 0) > now(); };
