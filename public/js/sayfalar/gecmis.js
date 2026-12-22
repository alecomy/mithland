// ---------- Sohbet geçmişi (Kural 22) ----------
function sayfaCiz(main) {
  if (CANLI && !S.me.misafir) return canliGecmisCiz(main);   // canlıda geçmiş sunucudan gelir, her cihazda aynı (Ali isteği 2026-12-22)
  const mine = S.balloons.filter(b => b.msgs.some(m => m.from === S.me.nick)).sort((a, b) => lastT(b) - lastT(a));
  main.innerHTML = `<div class="pad"><div class="card"><h2>Sohbet geçmişi</h2><p class="note" style="margin:0 0 12px">Katıldığın ortak sohbetler ve balonlar. Bunu yalnızca sen görürsün. Kapanan balonlar 24 saat burada kalır.</p>
    ${mine.length ? `<ul class="list">${mine.map(b => { const my = b.msgs.filter(m => m.from === S.me.nick), last = my[my.length - 1];
      return `<li style="align-items:flex-start"><span style="flex:1"><b>${esc(b.title)}</b> <span class="note">· ${esc(gxOf(b.gx || 'ana')[1])}${b.closed ? ' · kapandı' : ''}</span><br><span class="note">${my.length} mesajın · son: “${esc(last.text.slice(0, 60))}” · ${hhmm(last.t)}</span></span>${b.closed ? '' : `<button class="rate" data-hb="${b.id}">Git</button>`}</li>`; }).join('')}</ul>` : '<p class="note">Henüz bir balona yazmadın. Meydanda ilk mesajını yaz.</p>'}
  </div></div>`;
  main.querySelectorAll('[data-hb]').forEach(x => x.onclick = () => { const b = bal(x.dataset.hb); if ((b.gx || 'ana') !== (S.gx || 'ana')) { const why = gxLocked(b.gx || 'ana'); if (why) { toast(esc(why), 'red'); return; } S.gx = b.gx || 'ana'; setSky(S.gx); } S.sel = b.id; S.view = b.id; S.tab = 'meydan'; save(); renderAll(); });
}
// Canlı: son 30 günde yazdığın yerler (galaksi + balon), en yeni önce (sunucu/gecmis.js)
async function canliGecmisCiz(main) {
  main.innerHTML = '<div class="pad"><div class="card"><h2>Sohbet geçmişi</h2><p class="note">Yükleniyor…</p></div></div>';
  let r; try { r = await api('gecmis'); } catch (e) { main.querySelector('.note').textContent = e.message; return; }
  if (SAYFA !== 'gecmis.html' || !main.isConnected) return;
  const gun = t => new Date(t).toLocaleDateString('tr-TR', {day: 'numeric', month: 'long'});
  main.innerHTML = `<div class="pad"><div class="card"><h2>Sohbet geçmişi</h2><p class="note" style="margin:0 0 12px">Son 30 günde yazdığın galaksiler ve balonlar. Bunu yalnızca sen görürsün; her cihazında aynı.</p>
    ${r.yerler.length ? `<ul class="list">${r.yerler.map(y => { const acik = S.balloons.some(b => b.id === y.balon && !b.closed) || y.balon === 'genel';
      return `<li style="align-items:flex-start"><span style="flex:1"><b>${esc(y.baslik)}</b> <span class="note">· ${esc(gxOf(y.gx || 'ana')[1])}</span><br><span class="note">${y.n} mesajın · son: “${esc(String(y.sonMetin || '').slice(0, 60))}” · ${gun(y.son)} ${hhmm(y.son)}</span></span>${acik ? `<button class="rate" data-cgx="${esc(y.gx)}" data-cb="${esc(y.balon)}">Git</button>` : ''}</li>`; }).join('')}</ul>`
      : '<p class="note">Son 30 günde meydanda yazmadın. Meydanda ilk mesajını yaz.</p>'}
  </div></div>`;
  main.querySelectorAll('[data-cgx]').forEach(x => x.onclick = () => {
    const gx = x.dataset.cgx, why = gx !== (S.gx || 'ana') ? gxLocked(gx) : '';
    if (why) { toast(esc(why), 'red'); return; }
    S.gx = gx; S.sel = x.dataset.cb === 'genel' ? null : x.dataset.cb; S.view = S.sel || 'genel'; S.tab = 'meydan'; save(); renderAll();
  });
}
