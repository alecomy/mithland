// ---------- Puanlama (Kural 1) ----------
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
