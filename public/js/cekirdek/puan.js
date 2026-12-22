// ---------- Deneme kopyasının puan hesabı (Kural 1) ----------
// SİTEYE GİTMEZ (Ali isteği 2026-12-22): canlıda puanı yalnızca sunucu hesaplar (sunucu/puan.js, sayılar sunucu/kurallar.js).
// Bu dosyayı yalnızca çift tıklayarak açılan kopya yükler (deneme-yukle.js). Sayıları kurallar.js ile aynı tut.
const PAIR = 3;                      // TAHMİN: aynı kişiye günlük en fazla puan
const MUTUAL = 2;                    // TAHMİN: karşı taraf sana bugün 2+ puan verdiyse ağırlık yarıya
const PER = 10;                      // TAHMİN: işaretlenen her ölçüt = 10 XP (ağırlıkla çarpılır)
const weight = L => 1 + L / 20;      // TAHMİN: Lv1 ×1,05 · Lv20 ×2 · Lv30 ×2,5
const PUAN_XP = {onay: 10, kalp: 25};   // TAHMİN: emojiyle puanın XP'si, ağırlıkla çarpılır
const CLAN_SAME_W = .5;              // TAHMİN: aynı klandan gelen puan yarı ağırlıkta
// sonuç: {ok, xp, w, why}
function rateCheck(giver, recv) {
  if (cget(giver) >= DAILY) return {ok:false, why:`${giver} bugünkü ${DAILY} puanlık sınırını doldurdu`};
  if (cget(giver, recv) >= PAIR) return {ok:false, why:`${giver} bugün ${recv} kişisine ${PAIR} kez puan verdi, aynı kişi sınırı doldu`};
  return {ok:true};
}
function applyRating(giver, recv, keys, msgId, taban) {   // taban: emojiyle puanda emojinin XP'si (PUAN_EMOJI)
  const chk = rateCheck(giver, recv);
  if (!chk.ok) { S.log.unshift({t:now(), k: recv === S.me.nick ? 'no' : 'no', txt: chk.why}); return chk; }
  const gl = lvl(giver);
  let w = weight(gl), notes = [];
  if (cget(recv, giver) >= MUTUAL) { w /= 2; notes.push('karşılıklı puanlaşma: ağırlık yarıya indi'); }
  if (clanOf(giver) && clanOf(giver) === clanOf(recv)) { w *= CLAN_SAME_W; notes.push('aynı klan: ağırlık yarıya indi'); }
  const xp = Math.round((taban || keys.length * PER) * w);
  cinc(giver); cinc(giver, recv);
  const up = addXP(recv, xp);
  { const tg = person(recv); tg.crit = tg.crit || {}; keys.forEach(k => tg.crit[k] = (tg.crit[k] || 0) + 1); tg.rcv = (tg.rcv || 0) + 1; tg.pts = (tg.pts || 0) + xp; }
  if (giver === S.me.nick) S.me.given = (S.me.given || 0) + 1;
  if (recv === S.me.nick) S.me.recv++;
  const names = keys.map(k => (CRIT.find(c => c[0] === k) || [k, (PUAN_EMOJI[k] || [k, k])[1]])[1].toLocaleLowerCase('tr')).join(', ');
  S.log.unshift({t:now(), k: recv === S.me.nick ? 'in' : 'out',
    txt: recv === S.me.nick ? `Bir izleyici → sen: ${names}` : `${giver} (Lv ${gl}) → ${recv}: ${names}`,
    calc: `${keys.length} ölçüt × ${PER} × ağırlık ${nf(w)} = ${xp} XP${notes.length ? ' · ' + notes.join(', ') : ''}${up && recv !== S.me.nick ? ` · ${recv} level ${up} oldu` : ''}`});
  if (S.log.length > 200) S.log.length = 200;
  if (msgId) S.rated[msgId + '|' + giver] = keys.length;
  return {ok:true, xp, w};
}
// ---------- Puanla penceresi (eski; düğmesi kaldırıldı) ----------
function openRate(msgId) {
  if (S.me.misafir) return toast('Puanlamak için kayıt ol.', 'bad');
  const m = S.balloons.flatMap(b => b.msgs).find(x => x.id === msgId);
  sheet = {m, keys: []};
  drawSheet(); $('veil').hidden = false;
  setTimeout(() => $('sheet').querySelector('button')?.focus(), 30);
}
function drawSheet() {
  const {m, keys} = sheet, me = S.me.nick, L = levelOf(S.me.xp);
  const chk = rateCheck(me, m.from);
  const mutual = cget(m.from, me) >= MUTUAL;
  const w = weight(L) / (mutual ? 2 : 1);
  $('sheet').innerHTML = `
    <h2 id="shT">${esc(m.from)} kişisini puanla</h2>
    <div class="quote">“${esc(m.text)}”</div>
    <div class="crit">${CRIT.map(([k, n, d]) => `<button data-k="${k}" aria-pressed="${keys.includes(k)}">${n}<small>${d}</small></button>`).join('')}</div>
    <div class="row"><span>Senin ağırlığın: ×${nf(w)}${mutual ? ' (karşılıklı, yarıya indi)' : ''}</span><span>Vereceği XP: <b style="color:var(--gold)">${Math.round(keys.length * PER * w)}</b></span></div>
    <div class="row"><span>Bugün kalan puanın: ${DAILY - cget(me)} / ${DAILY}</span><span>${esc(m.from)} için kalan: ${PAIR - cget(me, m.from)} / ${PAIR}</span></div>
    ${chk.ok ? '' : `<div class="sys warn">${esc(chk.why)}</div>`}
    <div class="btns"><button class="btn ghost" id="shX">Vazgeç</button><button class="btn" id="shG" ${chk.ok && keys.length ? '' : 'disabled'}>Puanı gönder</button></div>`;
  $('sheet').querySelectorAll('.crit button').forEach(b => b.onclick = () => {
    const k = b.dataset.k; sheet.keys = keys.includes(k) ? keys.filter(x => x !== k) : [...keys, k]; drawSheet();
    $('sheet').querySelector(`[data-k="${k}"]`).focus();
  });
  $('shX').onclick = closeSheet;
  $('shG').onclick = () => {
    const res = applyRating(me, m.from, keys, m.id);
    if (res.ok) { toast(`Teşekkürün iletildi. ${esc(m.from)} puanı kimin verdiğini görmez.`); gorevIsle('puan'); }
    closeSheet(); save(); renderAll();
  };
}
