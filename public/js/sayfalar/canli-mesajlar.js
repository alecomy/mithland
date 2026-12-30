// ---------- Mesajlar sayfası, canlı (mithland.com): gerçek kişilerle özel sohbet (Kural 10, 10.1) ----------
// Davet etmek için Lv11 gerekir; davet edilen her levelda kabul edip yazabilir. Resim (Lv15), okundu ve yazıyor bilgisi 2026-12-22'de eklendi; hediye yok.
function canliMesajlarCiz(main) {
  const L = levelOf(S.me.xp), d = S.dmSel && S.dm[S.dmSel];
  if (d && d.st === 'open') return canliSohbetCiz(main, S.dmSel, d);
  const satir = (n, act) => { const p = person(n) || {race: 'insan', av: 0, xp: 0}; return `<li>${av(p.race, p.av, 36)}<span style="flex:1">${esc(n)} ${badge(levelOf(p.xp))}${S.dm[n]?.ok ? ` <span class="dot" style="position:static">${S.dm[n].ok}</span>` : ''}</span>${act}</li>`; };
  const dm = Object.keys(S.dm).filter(n => S.dm[n].id);
  const gelen = dm.filter(n => S.dm[n].st === 'davet'), acik = dm.filter(n => S.dm[n].st === 'open'), bekleyen = dm.filter(n => S.dm[n].st === 'pending');
  const aday = [...new Set([...friends(), ...(S.canliKisiler || [])])].filter(n => n !== S.me.nick && !S.dm[n]);
  const lim = dmLimit(L), acikSay = acik.length + bekleyen.length;
  main.innerHTML = `<div class="pad"><div class="card"><h2>Mesajlar</h2>
    <p class="note" style="margin:0 0 12px">Özel sohbet, karşı taraf daveti kabul edince başlar. Davet etmek level ${DM_OPEN}'de açılır; davet edilenin levelı önemli değil. Aynı anda ${lim === Infinity ? 'sınırsız (Elder)' : lim + ' sohbet'} · şu an ${acikSay}.</p>
    ${gelen.length ? `<h3 style="font-size:15px;margin:6px 0">Sana gelen davetler</h3><ul class="list">${gelen.map(n => satir(n, `<button class="btn" data-kabul="${esc(n)}">Kabul et</button><button class="btn ghost" data-red="${esc(n)}">Reddet</button>`)).join('')}</ul>` : ''}
    ${acik.length ? `<h3 style="font-size:15px;margin:10px 0 6px">Sohbetlerin</h3><ul class="list">${acik.map(n => satir(n, `<button class="btn" data-ac="${esc(n)}">Aç</button>`)).join('')}</ul>` : ''}
    ${bekleyen.length ? `<h3 style="font-size:15px;margin:10px 0 6px">Gönderdiğin davetler</h3><ul class="list">${bekleyen.map(n => satir(n, '<span class="note">Bekliyor…</span>')).join('')}</ul>` : ''}
    <h3 style="font-size:15px;margin:10px 0 6px">Davet et</h3>
    ${L < DM_OPEN ? `<p class="note">Davet göndermek level ${DM_OPEN}'de açılır. Şu an level ${L}'sin; ${nf(xpFor(DM_OPEN) - S.me.xp)} XP kaldı. Sana gelen davetleri yine kabul edebilirsin.</p>`
      : aday.length ? `<ul class="list">${aday.map(n => satir(n, `<button class="btn ghost" data-davet="${esc(n)}" ${acikSay >= lim ? 'disabled' : ''}>Davet et</button>`)).join('')}</ul>` : '<p class="note">Arkadaşların ve meydanda çevrimiçi olanlar burada görünür.</p>'}
    </div></div>`;
  const dmOf = n => S.dm[n];
  main.querySelectorAll('[data-kabul]').forEach(b => b.onclick = () => sosyalIs('ozel/yanit', {id: dmOf(b.dataset.kabul).id, kabul: true}, 'Özel sohbet başladı.'));
  main.querySelectorAll('[data-red]').forEach(b => b.onclick = () => sosyalIs('ozel/yanit', {id: dmOf(b.dataset.red).id, kabul: false}, 'Davet reddedildi.'));
  main.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { S.dmSel = b.dataset.ac; save(); renderMain(); });
  main.querySelectorAll('[data-davet]').forEach(b => b.onclick = () => canliDavet(b.dataset.davet));
}

function canliSohbetCiz(main, who, d) {
  const p = person(who) || {race: 'insan', av: 0};
  if (!d.yuklendi) {   // ilk açılışta mesajlar sunucudan gelir (ve okundu sayılır)
    d.yuklendi = true;
    api('ozel/mesajlar?id=' + d.id).then(r => { d.msgs = r.mesajlar; d.karsiOkudu = r.karsiOkudu || 0; d.ok = 0; save(); renderTabs(); if (S.dmSel === who) renderMain(); }).catch(e => toast(esc(e.message), 'red'));
  }
  d.ok = 0;
  main.innerHTML = `<div class="pad" style="gap:12px">
    <div style="display:flex;align-items:center;gap:10px"><button class="rate" id="dmBack" aria-label="Mesajlara dön">‹ Geri</button>${av(p.race, p.av, 36)}<b style="flex:1">${esc(who)}</b><button class="rate" id="dmEnd">Kapat</button><button class="rate" id="dmBlock">Engelle</button><button class="rate" id="dmRep">Şikâyet</button></div>
    <div class="msgs" style="padding:0">${d.msgs.map(m => { const q = person(m.from) || p; return `<div class="msg ${m.from === S.me.nick ? 'mine' : ''}">${av(q.race, q.av, 32)}<div class="body"><div class="top"><b>${esc(m.from)}</b><time>${hhmm(m.t)}</time></div>${m.text ? `<p>${esc(m.text)}</p>` : ''}${m.resim ? `<img class="mimg" src="/api/ozel/resim?id=${encodeURIComponent(m.id)}" alt="${esc(m.from)} kişisinin gönderdiği resim" loading="lazy">` : ''}</div></div>`; }).join('') || '<p class="note">Henüz mesaj yok. İlk mesajı sen yaz.</p>'}</div>
    ${dmAlt(d, who)}
    <form id="dmF" class="composer" style="border:0;padding:0;background:none" autocomplete="off"><div style="display:flex;gap:8px"><input id="dmT" maxlength="280" placeholder="Özel mesaj yaz…" aria-label="Özel mesaj" style="flex:1;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--bg2);color:var(--ink)">${levelOf(S.me.xp) >= IMG_LV ? '<button type="button" class="btn ghost" id="dmImg" aria-label="Resim gönder">🖼</button>' : ''}<button class="btn">Gönder</button></div></form>
  </div>`;
  $('dmBack').onclick = () => { S.dmSel = null; save(); renderMain(); };
  $('dmEnd').onclick = async () => { if (await sosyalIs('ozel/kapat', {id: d.id}, 'Özel sohbet kapandı.')) { S.dmSel = null; renderMain(); } };
  $('dmBlock').onclick = async () => { S.dmSel = null; await canliEngel(who, 'engelle'); renderMain(); };
  $('dmRep').onclick = () => { const son = d.msgs.filter(m => m.from === who).pop(); if (!son) { toast('Şikâyet edilecek bir mesajı yok.'); return; } report(son.id, son); };
  $('dmF').onsubmit = async e => {
    e.preventDefault(); const t = $('dmT').value.trim(); if (!t) return;
    if (!moderate(t, 'dm')) return;
    $('dmT').value = '';
    try { const r = await api('ozel/yaz', {id: d.id, metin: t}); if (!d.msgs.some(m => m.id === r.m.id)) d.msgs.push(r.m); save(); renderMain(); setTimeout(() => $('dmT')?.focus(), 0); }
    catch (er) { if ($('dmT')) $('dmT').value = t; if (er.denetim) ihlalIsle(er.denetim, t, 'dm'); else toast(esc(er.message), 'red'); }   // denetim sunucuda
  };
  // Yazıyor bilgisi: yazarken en çok 3 saniyede bir karşı tarafa haber gider (hiçbir şey saklanmaz)
  $('dmT').oninput = () => { if ($('dmT').value.trim() && now() - (d.yazdimT || 0) > 3000) { d.yazdimT = now(); api('ozel/yaziyor', {id: d.id}).catch(() => {}); } };
  // Resim (Ali isteği 2026-12-22): yalnızca özel sohbette, level 15'te. Meydanda kapalı (MEYDAN_RESIM, katki-hediye.js)
  if ($('dmImg')) $('dmImg').onclick = () => pickImage(async src => {
    try { const r = await api('ozel/yaz', {id: d.id, resim: src}); if (!d.msgs.some(m => m.id === r.m.id)) d.msgs.push(r.m); save(); renderMain(); }
    catch (er) { toast(esc(er.message), 'red'); }
  }, true);
  main.scrollTop = main.scrollHeight;
}
// Sohbetin altı: son mesajın senseyse ve karşı taraf okuduysa "Görüldü"; karşı taraf yazıyorsa "yazıyor…"
function dmAlt(d, who) {
  const son = d.msgs[d.msgs.length - 1];
  if (d.yaziyor && now() - d.yaziyor < 4000) return `<p class="note dm-alt">${esc(who)} yazıyor…</p>`;
  if (son && son.from === S.me.nick && d.karsiOkudu >= son.t) return '<p class="note dm-alt" style="text-align:end">Görüldü</p>';
  return '';
}
