// ---------- XP ve level ----------
function addXP(nick, amt) {
  const p = person(nick), before = levelOf(p.xp);
  p.xp += amt;
  const after = levelOf(p.xp);
  if (after > before && p === S.me) {
    S.me.gp += (after - before) * GP_PER_LEVEL;
    const opened = UNLOCKS.filter(([l]) => l > before && l <= after);
    const [st] = stage(after), [st0] = stage(before);
    toast(`<b>Level ${after}!</b> +${(after-before)*GP_PER_LEVEL} gelişim puanı${st !== st0 ? ` · Yeni unvan: <b>${st}</b>` : ''}${levelSusu(after) ? `<br>Yeni süs: ${esc(levelSusu(after)[1])} mesaj tonu` : ''}${opened.length ? '<br>Açıldı: ' + opened.map(o => esc(o[1])).join(', ') : ''}`, 'gold');
  }
  return after > before ? after : 0;
}
