// ---------- Emojiyle puan (Ali isteği 2026-12-19) ----------
// Emoji seçicideki ✅ ya da ❤️ (Ali isteği 2026-12-20): bir mesaja bir kez, tepki emojisiyle birlikte tek emoji sayılır. Önce mesaj yazmak gerekmez. Kimin verdiği gizli kalır (Kural 1).
// true dönerse puan gönderildi (yıldız tozu efekti yalnızca o zaman patlar)
function emojiPuan(id, tur) {
  if (S.me.misafir) { toast('Puan vermek için kayıt ol.', 'bad'); return false; }
  if ((S.gx || 'ana') === 'yeralti') { toast('Yeraltı evreninde puan verilmez.', 'red'); return false; }
  const m = mesajBul(id), me = S.me.nick;
  if (!m || m.from === me || S.rated[id + '|' + me] || !PUAN_EMOJI[tur]) return false;
  if (Object.values(m.tep || {}).some(ns => ns.includes(me))) { toast('Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.', 'red'); return false; }   // tek emoji kuralı (Ali isteği 2026-12-20)
  const [e, ad] = PUAN_EMOJI[tur];
  if (CANLI) {
    S.rated[id + '|' + me] = tur; renderMain();   // hemen işaretli görünsün; olmazsa geri alınır
    api('puan', {mesaj: id, emoji: tur}).then(r => { cinc(me); cinc(me, m.from); toast(`${e} ${esc(m.from)} kişisine iletildi. Kimin verdiğini görmez.`); gorevIsle('puan'); })
      .catch(er => { delete S.rated[id + '|' + me]; toast(esc(er.message), 'red'); }).finally(() => { save(); renderAll(); });
    return true;
  }
  const res = applyRating(me, m.from, [tur], id, PUAN_XP[tur]);
  if (res.ok) { S.rated[id + '|' + me] = tur; toast(`${e} ${esc(m.from)} kişisine iletildi. Kimin verdiğini görmez.`); gorevIsle('puan'); }
  else toast(esc(res.why), 'red');
  save(); renderAll();
  return !!res.ok;
}
// Yıldız tozu (Ali isteği 2026-12-20): puan verince düğmenin üstünde küçük sarı ASCII parçacıklar dağılır.
// Yalnızca CSS animasyonu (transform + opacity): sunucuya ve veritabanına hiçbir şey gitmez, 0,8 sn sonra silinir.
// Düğme puan verince yeniden çizildiği için efekt sayfanın üstüne, düğmenin konumuna konur. "Hareketi azalt" ayarında çıkmaz.
const TOZ = ['*', '+', '·', '✦', '*', '.', '+', '✧'];
function yildizTozu(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'toz'; d.setAttribute('aria-hidden', 'true');
  d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px';
  d.innerHTML = TOZ.map((c, i) => { const a = (i / TOZ.length) * 6.283 + Math.random() * .5, u = 18 + Math.random() * 16;
    return `<i style="--dx:${(Math.cos(a) * u).toFixed(1)}px;--dy:${(Math.sin(a) * u).toFixed(1)}px">${c}</i>`; }).join('');
  document.body.appendChild(d); setTimeout(() => d.remove(), 800);
}
// ---------- Alt pencere (sheet) ----------
let sheet = null;   // açık puan penceresi (yalnızca deneme kopyası, puan.js)
function closeSheet() { if (typeof MAHKEME !== 'undefined' && MAHKEME) return; $('veil').hidden = true; sheet = null; }
$('veil').onclick = e => { if (e.target.id === 'veil') closeSheet(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });
