// ---------- Bot diyaloğu: kullanıcının yazdığına bağlamlı cevap (Ali isteği, 2026-12-16) ----------
// Bot, mesajdaki anahtar kelimeyi, soruyu ve kullanıcının son 3 mesajını kullanır; bazen cümlesinden alıntı yapar, soru sorar.
// Cevaptan önce "yazıyor…" görünür (1-3 sn). Bütün cümleler botTemiz() denetiminden geçer.
const SORU_CEVAP = ['{me}, bence {kw} konusunda en iyisi denemek. Sen neyi merak ediyorsun tam olarak?', 'Güzel soru {me}. Ben {kw} işinde biraz acemiyim ama benim tecrübem şöyle: küçük başlamak iyi geliyor.',
  '{me}, {kw} deyince benim aklıma hemen birkaç şey geliyor. Sen hangisini düşünüyorsun?', 'Hmm {me}, bunu {who} daha iyi bilir galiba. {who}, ne dersin?'];
const KONU_CEVAP = ['{me}, {kw} demişken ben de tam bunu düşünüyordum.', '“{alinti}” dedin ya {me}, çok katılıyorum.', '{me}, {kw} konusunda sen de mi meraklısın? Ne zamandır?',
  'Aa {me}, {kw} benim de favorim. En son ne zaman denedin?', '{me}, bunu biraz daha anlatsana, {kw} kısmı ilgimi çekti.', '“{alinti}” kısmı güzel {me}. Sen olsan nasıl yapardın?'];
const GENEL_CEVAP = ['{me}, güzel dedin! Sen başka ne yapıyorsun bu akşam?', '“{alinti}” dedin ya {me}, bunu biraz açar mısın?', 'Haha {me}, iyi yakaladın.', 'Aynen {me}, ben de öyle düşünüyorum. Sen nereden aklına geldi?',
  '{me}, hoş geldin, iyi ki yazdın. Bugün nasıl geçti?'];
const HATIRLA_CEVAP = ['{me}, az önce {eski} demiştin, o iş ne oldu?', 'Bu arada {me}, {eski} konusunu merak ettim, anlatacak mısın?'];
const KARSILAMA = ['Hoş geldin {me}! Burada herkes çok tatlıdır, rahat ol.', '{me}, aramıza hoş geldin! Ne konuşmak istersin?', 'Selam {me}! İlk mesaj en zoru, gerisi kolay. Hangi konular ilgini çeker?',
  'Mithland\'a hoş geldin {me}! Ben de yeni sayılırım, birlikte keşfederiz.'];
// Mesajdan anahtar kelime: konunun eşleşen kelimesi, yoksa en uzun kelime
function anahtarKelime(text) {
  const low = normal(text);
  for (const t of TOPICS) { const k = (t.kw || []).find(k => low.includes(' ' + k)); if (k) return k.trim(); }
  const ks = (text.toLocaleLowerCase('tr').match(/\p{L}{4,}/gu) || []).sort((a, b) => b.length - a.length);
  return ks[0] || '';
}
const alintiAl = text => { const w = text.replace(/\s+/g, ' ').trim().split(' '); return w.slice(0, Math.min(w.length, 6)).join(' ').replace(/[?!.,]+$/, '') + (w.length > 6 ? '…' : ''); };
// Kullanıcının son mesajlarını hatırla (en fazla 3)
function hatirla(text) {
  S.me.son = [{text, kw: anahtarKelime(text), t: now()}, ...(S.me.son || [])].slice(0, 3);
}
function botCevap(text, who) {
  const kw = anahtarKelime(text), soru = /\?|(^|\s)(mi|mı|mu|mü|misin|mısın|nasıl|neden|ne zaman|hangi|kim|nerede)($|[\s.,!])/iu.test(text);
  const eski = (S.me.son || []).slice(1).find(x => x.kw && x.kw !== kw && now() - x.t < 30 * 60000);
  const diger = rnd(S.bots.filter(b => b.nick !== who)).nick;
  let havuz = soru && kw ? SORU_CEVAP : kw && Math.random() < .75 ? KONU_CEVAP : GENEL_CEVAP;
  if (eski && Math.random() < .3) havuz = HATIRLA_CEVAP;
  if (text.trim().split(/\s+/).length < 3) havuz = havuz.filter(c => !c.includes('{alinti}'));
  return rnd(havuz.length ? havuz : GENEL_CEVAP).replace(/\{me\}/g, S.me.nick).replace(/\{kw\}/g, kw || 'bu').replace(/\{alinti\}/g, alintiAl(text))
    .replace(/\{eski\}/g, eski ? eski.kw : '').replace(/\{who\}/g, diger);
}
// "X yazıyor…" göstergesi; süre bitince cevap yazılır
function yaziyor(who, sure, sonra) {
  const el = $('yaziyor'); if (el) { el.textContent = `${who} yazıyor…`; el.hidden = false; }
  setTimeout(() => { if (el && el.textContent === `${who} yazıyor…`) el.hidden = true; sonra(); }, sure);
}
function botYanit(b, who, text, gecikme, kaynak) {
  setTimeout(() => {
    if (botSilenced(who) || S.dm[who]?.st === 'blocked') return;
    yaziyor(who, 1000 + Math.random() * 2000, () => {
      const isNew = !b.msgs.some(x => x.from === who && x.t > now() - 3600e3);   // Kural 9: balona yeni katılan
      const m = post(b, {from: who, text: botCevap(text, who), yanit: kaynak && Math.random() < .4 ? {id: kaynak.id, from: S.me.nick, text: alintiAl(text)} : null});
      if (m && (isNew ? text.trim().split(/\s+/).length >= 3 : katkiUygun(b, text))) kcBonus(isNew ? 'cekim' : 'katki', b, who);
      friendReq(who); save(); renderHead();
    });
  }, gecikme);
}
// Kural 7: ilk mesajda 3 farklı kişi karşılar
function karsila(b) {
  const kim = S.bots.filter(x => !botSilenced(x.nick) && S.dm[x.nick]?.st !== 'blocked').sort(() => Math.random() - .5).slice(0, 3);
  kim.forEach((x, i) => setTimeout(() => yaziyor(x.nick, 1200, () => { post(b, {from: x.nick, text: KARSILAMA[i % KARSILAMA.length].replace('{me}', S.me.nick)}); friendReq(x.nick); }), 900 + i * 2600));
}
