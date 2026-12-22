// ---------- Cüzdan: yıldız tozu, gelişim puanı ve eşyalar sunucuda (Ali isteği, 2026-12-22) ----------
// Canlıda (mithland.com) tozun tek kaynağı sunucudur (sunucu/toz.js). Tarayıcıdaki S.me.dust yalnızca ekranda gösterilen kopyadır;
// her sayfa açılışında /api/ben ile gelen cüzdandan yeniden yazılır. Kazanma ve harcama hep sunucuya sorulur.
// Çift tıklayarak açılan deneme kopyasında (CANLI değil) ve misafirde eski yerel akış sürer.
const TOZ_SUNUCUDA = () => typeof CANLI !== 'undefined' && CANLI && S.me && !S.me.misafir;
let CUZDAN_AKTARIM = false;   // aynı sayfada iki kez aktarım denenmesin

// Sunucudan gelen cüzdanı ekrana yansıt. Eşyalar ve takılanlar da sunucudan gelir (Mağaza, kart, meydandaki süsler).
async function cuzdanIsle(c) {
  if (!c || !TOZ_SUNUCUDA()) return;
  // Bir kerelik: bu değişiklikten önce tarayıcıda biriken toz ve tozla alınmış süsler hesaba geçer (en fazla 300, TAHMİN)
  if (!c.aktarildi && !CUZDAN_AKTARIM) {
    CUZDAN_AKTARIM = true;
    const esk = Object.keys(S.me.inv || {}).filter(k => SHOP_DUST.some(x => x[0] === k));
    try {
      const r = await api('toz/aktar', {toz: S.me.dust || 0, esyalar: esk});
      if (r.aktarilan) toast(`Tarayıcında biriken yıldız tozun hesabına geçti: <b>+✦ ${r.aktarilan}</b>`, 'gold');
      const b = await api('ben'); if (b.cuzdan) c = b.cuzdan;
    } catch (e) { if (e.durum !== 409) return; }
  }
  S.me.dust = c.toz; S.me.gp = c.gp;
  S.me.inv = Object.fromEntries((c.esyalar || []).map(k => [k, 1]));
  const g = c.giyim || {};
  S.me.eq = {fx: g.fx || null, kanat: !!g.kanat, aura: !!g.aura, cerceve: !!g.cerceve, balon: g.balon || null, nick: g.nick || null, sus: g.sus || null};
  S.me.tozBugun = c.bugun || null;
  S.me.dustDay = c.bugun && c.bugun.toplama ? S.day : (S.me.dustDay === S.day ? null : S.me.dustDay);
  save();
  if (typeof renderHead === 'function') renderHead();
  if (typeof renderMain === 'function' && ['magaza.html', 'profil.html', 'oyunlar.html'].includes(typeof SAYFA !== 'undefined' ? SAYFA : '')) renderMain();
}

// Sunucunun verdiği yeni toz/gp sayısını yaz (her toz işleminin cevabında gelir)
function cuzdanYaz(r) {
  if (!r) return;
  if (typeof r.toz === 'number') S.me.dust = r.toz;
  if (typeof r.gp === 'number') S.me.gp = r.gp;
  if (r.bugun) { S.me.tozBugun = r.bugun; if (r.bugun.toplama) S.me.dustDay = S.day; }
  if (r.giyim) { const g = r.giyim; S.me.eq = {fx: g.fx || null, kanat: !!g.kanat, aura: !!g.aura, cerceve: !!g.cerceve, balon: g.balon || null, nick: g.nick || null, sus: g.sus || null}; }
  if (r.esya) (S.me.inv = S.me.inv || {})[r.esya] = 1;
  save();
}

// Bugün oyunlardan daha ne kadar toz kazanılabilir (Oyunlar sayfasındaki not)
function oyunTozKalan() {
  if (TOZ_SUNUCUDA() && S.me.tozBugun) return Math.max(0, S.me.tozBugun.oyunSinir - S.me.tozBugun.oyun);
  return Math.max(0, GAME_DUST_DAILY - (S.gd && S.gd.day === S.day ? S.gd.amt : 0));
}

// Oyun bitti (canlı): toz ve haftalık skor sunucuda. Sonuç gelince bitiş ekranındaki toz satırı güncellenir.
async function canliOyunBitti(k, score, win, gunluk) {
  try {
    const r = await api('oyun/bitti', {oyun: k, skor: score, kazandi: !!win, gunluk: !!gunluk});
    cuzdanYaz(r);
    const parca = [];
    if (r.toplamaToz) parca.push(`Günlük toplama: +✦ ${r.toplamaToz}`);
    parca.push(r.oyunToz ? `+✦ ${r.oyunToz} yıldız tozu` : r.not || 'Bugünkü oyun tozu sınırına ulaştın');
    S.log.unshift({t: now(), k: 'in', txt: `${(GAMES.find(x => x[0] === k) || [, k])[1]}: skor ${score}${win ? ' · kazandın' : ''}`, calc: parca.join(' · ')});
    save();
    const el = $('gTozSonuc'); if (el) el.textContent = parca.join(' · ');
    renderHead();
  } catch (e) {
    const el = $('gTozSonuc'); if (el) el.textContent = e.message;
  }
}

// Mağaza (canlı): satın al ve tak/çıkar sunucuda
async function canliMagazaAl(id) {
  try { const r = await api('magaza/al', {esya: id}); cuzdanYaz(r); return r; }
  catch (e) { toast(esc(e.message), 'red'); return null; }
}
async function canliGiy(yer, esya) {
  try { const r = await api('magaza/giy', {yer, esya: esya || null}); cuzdanYaz(r); return r; }
  catch (e) { toast(esc(e.message), 'red'); return null; }
}
