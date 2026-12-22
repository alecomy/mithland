// ---------- Kişiler sayfası: arkadaşlar, istekler, arkadaş edin, klanlar (Kural 15, 22) ----------
function sayfaCiz(main) {
  const sub = S.ksub || 'fr', L = levelOf(S.me.xp), F = fr();
  const met = [...new Set(S.balloons.filter(b => b.msgs.some(m => m.from === S.me.nick)).flatMap(b => b.msgs.map(m => m.from)))].filter(n => bot(n) && !F[n]);
  const sug = met.length ? met : (CANLI ? (S.canliKisiler || []) : S.bots.map(b => b.nick)).filter(n => !F[n] && n !== S.me.nick && S.dm[n]?.st !== 'blocked');
  const row = (n, acts) => { const p = bot(n); return `<li>${`<button class="avb" data-card="${esc(n)}" aria-label="${esc(n)} kartını aç">${av(p.race, p.av, 36)}</button>`}<span style="flex:1">${esc(n)} ${badge(levelOf(p.xp))}${F[n] === 'friend' ? arkadasDurum(p) : ''}${clanOf(n) ? `<br><span class="note">${esc(clanOf(n))} klanı</span>` : ''}</span>${acts}</li>`; };
  const nIn = Object.values(F).filter(v => v === 'in').length;
  let body = '';
  if (sub === 'fr') body = friends().length ? `<ul class="list">${friends().map(n => row(n, `<button class="rate" data-call="${n}">Seslen</button><button class="rate" data-rm="${n}">Çıkar</button>`)).join('')}</ul>` : `<p class="note">Henüz arkadaşın yok. “Arkadaş edin” bölümüne bak${CANLI ? '' : ' ya da meydanda sohbet et; sohbet ettiğin kişiler istek gönderebilir'}.</p>`;
  if (sub === 'req') { const ins = Object.keys(F).filter(n => F[n] === 'in'), outs = Object.keys(F).filter(n => F[n] === 'out');
    body = (ins.length ? `<ul class="list">${ins.map(n => row(n, `<button class="btn" data-acc="${n}">Kabul et</button><button class="btn ghost" data-rej="${n}">Reddet</button>`)).join('')}</ul>` : '<p class="note">Bekleyen istek yok. Aynı balonda sohbet ettiğin kişiler istek gönderebilir.</p>')
      + (outs.length ? `<h3 style="font-size:15px;margin:14px 0 6px">Gönderdiklerin</h3><ul class="list">${outs.map(n => row(n, '<span class="note">Bekliyor…</span>')).join('')}</ul>` : ''); }
  if (sub === 'sug') body = `<p class="note" style="margin:0 0 10px">${met.length ? 'Aynı balonlarda sohbet ettiğin kişiler:' : 'Henüz kimseyle aynı balonda yazmadın; meydandakiler:'}</p>` + (sug.length ? `<ul class="list">${sug.map(n => row(n, `<button class="btn ghost" data-add="${n}">İstek gönder</button>`)).join('')}</ul>` : '<p class="note">Önerilecek kimse kalmadı.</p>');
  if (sub === 'clan' && CANLI) body = '<p class="note">Klanlar bir sonraki adımda gerçek kişilerle açılacak. Klanı Elder (Lv 21+) kurar, Settler (Lv 11+) başvurur.</p>';
  else if (sub === 'clan') {
    const cl = clanList(), mine = clanOf(S.me.nick), ranked = cl.map(c => ({c, s: clanScore(c)})).sort((a, b) => b.s.total - a.s.total);
    const d = new Date(), left = new Date(d.getFullYear(), d.getMonth() + 1, 1) - d;
    body = `<p class="note" style="margin:0 0 10px">Kural 15: klanı Elder kurar, Settler (Lv 11+) başvurur, Traveler izler. Aynı anda tek klan. Aynı klandan gelen puan yarı ağırlıkta sayılır (tahmin). Ana meydan herkese açık kalır.</p>
      <h3 style="font-size:15px;margin:6px 0">Aylık sezon sıralaması · bitimine ${Math.ceil(left / 864e5)} gün</h3>
      <ol class="list">${ranked.map(({c, s}, i) => `<li style="align-items:flex-start"><span class="lv">${i + 1}.</span><span class="flag" style="background:${c.color}"></span><span style="flex:1;min-width:0"><b>${esc(c.name)}</b> · <b style="color:var(--gold)">${s.total} puan</b><br><span class="note">${esc(c.planet)} · kurucu ${esc(c.founder)} · ${c.members.length + (c.members.includes(c.founder) ? 0 : 1)} üye · başvuru Lv ${c.min}+<br>katkı ve çekim ${s.kc} · meydana çektiği yeni kişi ${s.nw}</span></span></li>`).join('')}</ol>
      <p class="note" style="margin:6px 0 14px">Kazanan klan bir ay özel bayrak ve ✦ 200 yıldız tozu alır (tahmin). Klan savaşı ve toplu şikâyet Kural 5 ihlalidir.</p>
      ${cl.map(c => { const isMine = mine === c.name, app = c.apps.includes(S.me.nick), founder = c.founder === S.me.nick;
        const act = isMine ? (founder ? '' : `<button class="btn ghost" data-leave="${esc(c.name)}">Klandan ayrıl</button>`) : app ? '<span class="note">Başvurun inceleniyor…</span>'
          : L < 11 ? '<span class="note">Başvuru Lv 11\'de açılır; şimdilik izleyebilirsin.</span>' : mine ? '<span class="note">Zaten bir klandasın.</span>' : L < c.min ? `<span class="note">Bu klan Lv ${c.min}+ istiyor.</span>` : `<button class="btn" data-apply="${esc(c.name)}">Başvur</button>`;
        return `<div class="card" style="margin:0 0 10px;padding:12px;border-color:${c.color}66"><b>${esc(c.name)}</b>${isMine ? ' <span class="badge e">Klanın</span>' : ''}<div class="note" style="margin:4px 0 8px">Üyeler: ${esc([c.founder, ...c.members.filter(m => m !== c.founder)].join(', '))}</div>
          ${founder && c.apps.length ? `<div class="sys">Başvurular: ${c.apps.map(n => `${esc(n)} <button class="rate" data-ok="${esc(c.name)}|${esc(n)}">Onayla</button><button class="rate" data-no="${esc(c.name)}|${esc(n)}">Reddet</button>`).join(' ')}</div>` : ''}${act}</div>`; }).join('')}
      ${L >= 21 && !mine ? `<div class="card" style="margin:0;padding:12px"><b>Klan kur (Elder)</b><div class="field" style="margin:8px 0"><label for="cName">Klan adı</label><input type="text" id="cName" maxlength="20"></div><div class="field" style="margin:0 0 8px"><label for="cMin">En düşük başvuru levelı (11+)</label><input type="number" id="cMin" min="11" max="30" value="11"></div><button class="btn" id="cNew">Klanı kur</button></div>` : L < 21 && !mine ? '<p class="note">Klan kurmak Lv 21\'de (Elder) açılır.</p>' : ''}`;
  }
  main.innerHTML = `<div class="pad"><div class="seg" role="group" aria-label="Kişiler bölümleri">${[['fr','Arkadaşlar'],['req', 'İstekler' + (nIn ? ` (${nIn})` : '')],['sug','Arkadaş edin'],['clan','Klanlar']].map(([k, n]) => `<button data-ks="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>
    <div class="card">${body}</div></div>`;
  main.querySelectorAll('[data-ks]').forEach(b => b.onclick = () => { S.ksub = b.dataset.ks; save(); renderMain(); });
  main.querySelectorAll('.avb').forEach(b => b.onclick = () => openCard(b.dataset.card));
  main.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { if (CANLI) return canliArkadas(b.dataset.acc, 'kabul', `${esc(b.dataset.acc)} artık arkadaşın.`); F[b.dataset.acc] = 'friend'; save(); renderAll(); toast(`${esc(b.dataset.acc)} artık arkadaşın.`); });
  main.querySelectorAll('[data-rej],[data-rm]').forEach(b => b.onclick = () => { if (CANLI) return canliArkadas(b.dataset.rej || b.dataset.rm, b.dataset.rej ? 'red' : 'sil'); delete F[b.dataset.rej || b.dataset.rm]; save(); renderAll(); });
  main.querySelectorAll('[data-call]').forEach(b => b.onclick = () => seslen(b.dataset.call));
  main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const n = b.dataset.add; if (CANLI) return canliArkadas(n, 'istek', `${esc(n)} kişisine istek gönderildi.`); F[n] = 'out'; save(); renderMain(); toast(`${esc(n)} kişisine istek gönderildi.`);
    setTimeout(() => { if (F[n] !== 'out') return; if (Math.random() < .8) { F[n] = 'friend'; toast(`${esc(n)} arkadaşlık isteğini kabul etti.`, 'gold'); } else { delete F[n]; toast(`${esc(n)} isteği reddetti.`, 'red'); } save(); renderAll(); }, 1500 + Math.random() * 1500); });
  const cOf = name => clanList().find(c => c.name === name);
  main.querySelectorAll('[data-apply]').forEach(b => b.onclick = () => { const c = cOf(b.dataset.apply); c.apps.push(S.me.nick); save(); renderMain(); toast(`${esc(c.name)} klanına başvurdun. Kurucu ${esc(c.founder)} inceliyor.`);
    setTimeout(() => { c.apps = c.apps.filter(n => n !== S.me.nick); if (Math.random() < .8) { c.members.push(S.me.nick); S.me.clan = c.name; toast(`${esc(c.founder)} başvurunu onayladı: artık ${esc(c.name)} üyesisin.`, 'gold'); } else toast(`${esc(c.founder)} başvurunu şimdilik reddetti.`, 'red'); save(); renderAll(); }, 2500); });
  main.querySelectorAll('[data-leave]').forEach(b => b.onclick = () => { const c = cOf(b.dataset.leave); c.members = c.members.filter(n => n !== S.me.nick); S.me.clan = null; save(); renderAll(); toast('Klandan ayrıldın.'); });
  main.querySelectorAll('[data-ok],[data-no]').forEach(b => b.onclick = () => { const [cn, n] = (b.dataset.ok || b.dataset.no).split('|'), c = cOf(cn); c.apps = c.apps.filter(x => x !== n); if (b.dataset.ok) { clanList().forEach(o => o.members = o.members.filter(x => x !== n)); c.members.push(n); } save(); renderMain(); toast(b.dataset.ok ? `${esc(n)} klanına katıldı.` : `${esc(n)} başvurusu reddedildi.`); });
  if ($('cNew')) $('cNew').onclick = async () => { const name = $('cName').value.trim(), min = Math.max(11, Math.min(30, +$('cMin').value || 11));
    if (name.length < 3 || clanList().some(c => c.name === name)) { toast('Klan adı en az 3 harf olmalı ve benzersiz olmalı.', 'red'); return; }
    if (await yasakSor(name, 'Klan adı filtreye takıldı.')) return;
    const c = {name, founder: S.me.nick, min, planet: name + ' gezegeni', color: '#F07FA8', members: [S.me.nick], apps: []}; clanList().push(c); S.me.clan = name; save(); renderMain(); toast(`${esc(name)} klanını kurdun.`, 'gold');
    setTimeout(() => { const cand = S.bots.find(x => levelOf(x.xp) >= min && !clanOf(x.nick)); if (cand) { c.apps.push(cand.nick); save(); toast(`${esc(cand.nick)} klanına başvurdu. Kişiler > Klanlar'dan onaylayabilirsin.`, 'gold'); if (S.tab === 'kisiler') renderMain(); } }, 3000); };
}
