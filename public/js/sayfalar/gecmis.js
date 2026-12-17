// ---------- Sohbet geçmişi (Kural 22) ----------
function sayfaCiz(main) {
  const mine = S.balloons.filter(b => b.msgs.some(m => m.from === S.me.nick)).sort((a, b) => lastT(b) - lastT(a));
  main.innerHTML = `<div class="pad"><div class="card"><h2>Sohbet geçmişi</h2><p class="note" style="margin:0 0 12px">Katıldığın ortak sohbetler ve balonlar. Bunu yalnızca sen görürsün. Kapanan balonlar 24 saat burada kalır.</p>
    ${mine.length ? `<ul class="list">${mine.map(b => { const my = b.msgs.filter(m => m.from === S.me.nick), last = my[my.length - 1];
      return `<li style="align-items:flex-start"><span style="flex:1"><b>${esc(b.title)}</b> <span class="note">· ${esc(gxOf(b.gx || 'ana')[1])}${b.closed ? ' · kapandı' : ''}</span><br><span class="note">${my.length} mesajın · son: “${esc(last.text.slice(0, 60))}” · ${hhmm(last.t)}</span></span>${b.closed ? '' : `<button class="rate" data-hb="${b.id}">Git</button>`}</li>`; }).join('')}</ul>` : '<p class="note">Henüz bir balona yazmadın. Meydanda ilk mesajını yaz.</p>'}
  </div></div>`;
  main.querySelectorAll('[data-hb]').forEach(x => x.onclick = () => { const b = bal(x.dataset.hb); if ((b.gx || 'ana') !== (S.gx || 'ana')) { const why = gxLocked(b.gx || 'ana'); if (why) { toast(esc(why), 'red'); return; } S.gx = b.gx || 'ana'; setSky(S.gx); } S.sel = b.id; S.view = b.id; S.tab = 'meydan'; save(); renderAll(); });
}
