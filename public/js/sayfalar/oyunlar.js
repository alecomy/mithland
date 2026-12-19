// ---------- Oyunlar sayfası: oyun listesi ve skor tablosu ----------
function sayfaCiz(main) {
  const g = S.game || 'toz', rows = simBoard(g), gm = GAMES.find(x => x[0] === g), st = (S.me.g || {})[g];
  const others = rows.filter(r => !r.me);
  const groups = [['Traveler','t',1,10],['Settler','s',11,20],['Elder','e',21,30]].map(([n, c, a, z]) => { const xs = others.filter(r => r.L >= a && r.L <= z); return [n, c, xs.length ? Math.round(xs.reduce((t, r) => t + r.score, 0) / xs.length) : 0]; });
  const myScore = st && st.plays ? (g === 'pong' ? st.wins : st.best) : null;
  const mx = Math.max(...groups.map(x => x[2]), myScore || 0, 1);
  const beat = myScore == null ? null : groups.filter(x => myScore > x[2]).map(x => x[0]);
  const rank = rows.findIndex(r => r.me) + 1;
  const dustLeft = GAME_DUST_DAILY - (S.gd && S.gd.day === S.day ? S.gd.amt : 0);
  main.innerHTML = `<div class="pad">
    ${subNav()}
    <div class="sys">Oyunlar yıldız tozu kazandırır: oynamak ✦ ${GAME_DUST_PLAY}, kazanmak ✦ ${GAME_DUST_WIN}. Bugün oyunlardan kazanabileceğin: ✦ ${Math.max(0, dustLeft)}. XP ve level yalnızca sohbetle gelir. İki kişilik oyunlarda rakip, adında Gamer geçen hazır bekleyen bottur.</div>
    <div class="shop">${GAMES.map(([k, n, d, , , , two]) => { const s2 = (S.me.g || {})[k]; return `<div class="sk"><b>${n}</b><small>${d}</small><small style="color:var(--gold)">Oynama ✦ ${GAME_DUST_PLAY} · Kazanma ✦ ${GAME_DUST_WIN}</small><small>${s2 && s2.plays ? `En iyi: ${k === 'pong' ? s2.wins + ' galibiyet' : s2.best} · ${s2.plays} oyun` : 'Henüz oynamadın'}</small>${two
      ? `<button class="btn" data-play="${k}" data-opp="rnd">Rastgele rakiple oyna</button><small class="note">Hazır bekleyen botlar:</small><div class="seg" role="group" aria-label="Hazır bekleyen botlar">${OYUN_BOTLARI.map(o => `<button data-play="${k}" data-bot="${esc(o.nick)}" title="${o.zor}">${esc(o.nick)} · Lv ${o.L}</button>`).join('')}</div><button class="btn ghost" data-inv="${k}" aria-expanded="false">Arkadaşını davet et</button><div class="seg" data-invl="${k}" hidden></div><small class="note" data-msg="${k}"></small>`
      : `<button class="btn" data-play="${k}">Oyna</button>`}</div>`; }).join('')}</div>
    <div class="card"><h2>Skor tablosu</h2>
      <div class="seg" style="margin-bottom:12px">${GAMES.map(([k, n]) => `<button data-g="${k}" aria-pressed="${k === g}">${n}</button>`).join('')}</div>
      <div class="stats" style="margin-bottom:14px"><div class="stat"><span>Sıran</span><b>${rank ? rank + ' / ' + rows.length : '—'}</b></div><div class="stat"><span>${g === 'pong' ? 'Galibiyetin' : 'En iyi skorun'}</span><b>${myScore ?? '—'}</b></div><div class="stat"><span>Oynama sayın</span><b>${st ? st.plays : 0}</b></div><div class="stat"><span>Ortalama skorun</span><b>${st && st.plays ? nf(Math.round(st.sum / st.plays * 10) / 10) : '—'}</b></div></div>
      <h3 style="font-size:16px;margin:4px 0 8px">Level gruplarının ortalaması</h3>
      <div class="curve" style="margin-bottom:6px">${groups.map(([n, c, v]) => `<div><span class="badge ${c}" style="justify-self:start">${n}</span><i style="width:${v / mx * 100}%"></i><em>${v}</em></div>`).join('')}${myScore != null ? `<div><b style="font-size:13px;color:var(--gold)">Sen</b><i style="width:${myScore / mx * 100}%;background:var(--gold)"></i><em>${myScore}</em></div>` : ''}</div>
      <p class="note" style="margin:0 0 14px">${beat == null ? 'Oynadığında burada hangi level gruplarından daha iyi olduğun görünecek.' : beat.length ? `${beat.join(', ')} ortalamasını geçtin.` : 'Henüz hiçbir grubun ortalamasını geçmedin; bir tur daha?'}</p>
      <ol class="list">${rows.slice(0, 10).map((r, i) => `<li ${r.me ? 'style="color:var(--gold)"' : ''}><span class="lv">${i + 1}.</span>${av(r.race, r.av, 30)}<span style="flex:1">${esc(r.nick)}${r.me ? ' (sen)' : ''}</span>${badge(r.L)}<b style="width:48px;text-align:end">${r.score}</b></li>`).join('')}
        ${rank > 10 ? `<li style="border-top:1px solid var(--line);padding-top:8px;color:var(--gold)"><span class="lv">${rank}.</span>${av(S.me.race, S.me.av, 30)}<span style="flex:1">${esc(S.me.nick)} (sen)</span>${badge(levelOf(S.me.xp))}<b style="width:48px;text-align:end">${myScore}</b></li>` : ''}</ol>
      <p class="note" style="margin:10px 0 0">${esc(gm[1])} · ${rows.length} oyuncu · diğer oyuncuların skorları örnek veridir</p>
    </div>
  </div>`;
  bindSub();
  main.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.game = b.dataset.g; save(); renderMain(); });
  main.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
    const k = b.dataset.play;
    // Gerçek kişiyle eşleşme henüz yok: rakip, hazır bekleyen oyun botlarından biri (rakip-botlar.js)
    if (b.dataset.opp || b.dataset.bot) { const o = oyunBotu(b.dataset.bot) || rnd(OYUN_BOTLARI); toast(`Rakibin: ${esc(o.nick)} (Lv ${o.L} · ${o.zor})`); openGame(k, o.nick); }
    else openGame(k);
  });
  main.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => {
    if (CANLI) { toast('Arkadaşla canlı düello bir sonraki aşamada açılacak.'); return; }
    const k = b.dataset.inv, L = main.querySelector(`[data-invl="${k}"]`), open = L.hidden;
    L.hidden = !open; b.setAttribute('aria-expanded', open);
    if (!open) return;
    const fr = friends();
    const pool = (fr.length ? fr : S.bots.map(x => x.nick)).filter(n => S.dm[n]?.st !== 'blocked');
    L.innerHTML = `<small class="note" style="width:100%">${fr.length ? 'Arkadaşların:' : 'Henüz arkadaşın yok; meydandakiler:'}</small>` + pool.map(n => `<button data-duel="${esc(n)}">${esc(n)}</button>`).join('');
    L.querySelectorAll('[data-duel]').forEach(x => x.onclick = () => {
      const n = x.dataset.duel, msg = main.querySelector(`[data-msg="${k}"]`); L.hidden = true;
      msg.textContent = `${n} kişisine davet gönderildi…`;
      setTimeout(() => { if (!msg.isConnected) return; if (Math.random() < .8) { msg.textContent = `${n} daveti kabul etti.`; openGame(k, n); } else msg.textContent = `${n} şu an müsait değil, başka birini dene.`; }, 1400);
    });
  });
  if (S.gunlukToz) { delete S.gunlukToz; save(); openGame('toz'); G.gunluk = true; }   // Mağaza > Günlük yıldız tozu
}
