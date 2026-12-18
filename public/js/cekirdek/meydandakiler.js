// ---------- Meydandakiler listesi ----------
function lastBalloon(n) {
  let best = null, bt = 0;
  [genelB(), ...openB()].forEach(b => b.msgs.forEach(m => { if (m.from === n && !m.sys && m.t > bt) { bt = m.t; best = b; } }));
  return best;
}
function renderPeople() {
  const all = [S.me, ...(typeof CANLI !== 'undefined' && CANLI ? S.bots.filter(b => (S.canliKisiler || []).includes(b.nick)) : S.bots)], myL = levelOf(S.me.xp);
  $('pplBtn').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 20c.8-4 13.2-4 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.6 2.2 4 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>${all.length} kişi`;
  $('pplT').textContent = `Meydandakiler · ${all.length} kişi`;
  const rows = all.slice().sort((a, b) => b.xp - a.xp).map(p => {
    const L = levelOf(p.xp), me = p === S.me, bb = lastBalloon(p.nick), d = S.dm[p.nick];
    let dm = '';
    if (!me) {
      dm = d?.st === 'open' ? `<button class="rate" data-go="${p.nick}">Mesaja git</button>`
        : d?.st === 'pending' ? '<small class="note">Davet gönderildi</small>'
        : d?.st === 'blocked' ? ''
        : myL < DM_OPEN ? ''
        : `<button class="rate" data-dm="${p.nick}">Özel sohbet</button>`;
    }
    if (!me) dm += d?.st === 'blocked' ? `<button class="rate" data-unb="${p.nick}">Engeli kaldır</button>` : `<button class="rate" data-blk="${p.nick}">Engelle</button>`;
    const uz = !me && S.canliUzakta && S.canliUzakta[p.nick];   // kalıcı varlık: çıktı ama uzakta görünüyor
    const alt = uz ? `Uzakta · ${Math.max(1, Math.ceil((uz.bitis - Date.now()) / 60e3))} dk${uz.notu ? ' · “' + esc(uz.notu) + '”' : ''}` : (bb ? esc(bb.title) : 'Henüz yazmadı');
    return `<div class="pr${uz ? ' uzakta' : ''}"><button class="avb" data-card="${esc(p.nick)}" aria-label="${esc(p.nick)} kartını aç">${av(p.race, p.av, 40)}</button><div class="pi"><b>${esc(p.nick)}${me ? ' (sen)' : (p.canli ? '' : ' <span class="bot">bot</span>')}</b>${badge(L)}${p.unvan ? `<small class="unvan">${esc(p.unvan)}</small>` : ''}<small>${alt}</small></div><div class="pa">${me ? '' : `<button class="rate" data-call="${p.nick}">Seslen</button>`}${dm}</div></div>`;
  }).join('');
  $('pplList').innerHTML = (myL < DM_OPEN ? `<div class="sys">Özel sohbet daveti level ${DM_OPEN}'de açılır.</div>` : '') + rows;
  $('pplList').querySelectorAll('.avb').forEach(b => b.onclick = () => openCard(b.dataset.card));
  $('pplList').querySelectorAll('[data-dm]').forEach(b => b.onclick = () => inviteDM(b.dataset.dm));
  $('pplList').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.tab = 'mesaj'; S.dmSel = b.dataset.go; closePeople(); save(); renderAll(); });
  $('pplList').querySelectorAll('[data-blk]').forEach(b => b.onclick = () => { if (CANLI) return canliEngel(b.dataset.blk, 'engelle'); S.dm[b.dataset.blk] = {st: 'blocked', msgs: []}; if (S.fr) delete S.fr[b.dataset.blk]; save(); renderAll(); toast(`${esc(b.dataset.blk)} engellendi. Mesajlarını görmeyeceksin, sana yazamaz (Kural 10).`); });
  $('pplList').querySelectorAll('[data-unb]').forEach(b => b.onclick = () => { if (CANLI) return canliEngel(b.dataset.unb, 'kaldir'); delete S.dm[b.dataset.unb]; save(); renderAll(); toast(`${esc(b.dataset.unb)} engeli kaldırıldı.`); });
  $('pplList').querySelectorAll('[data-call]').forEach(b => b.onclick = () => {
    closePeople(); seslen(b.dataset.call);
  });
}
function openPeople() { $('people').classList.add('open'); $('pplBtn').setAttribute('aria-expanded', 'true'); $('pplX').focus(); }
function closePeople() { $('people').classList.remove('open'); $('pplBtn').setAttribute('aria-expanded', 'false'); }
$('pplBtn').onclick = openPeople;
$('pplX').onclick = closePeople;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePeople(); });
// Birine seslen: meydanda o kişinin balonunu seç ve yazma kutusuna adını koy
function seslen(n) {
  const bb = lastBalloon(n);
  S.tab = 'meydan'; if (bb) { S.sel = bb.id; S.view = bb.genel ? 'genel' : bb.id; } S.prefill = n + ', '; save(); renderAll();
}
