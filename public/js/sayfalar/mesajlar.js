// ---------- Mesajlar sayfası: özel sohbetler (Kural 10, 10.1, 11) ----------
function sayfaCiz(main) {
  const L = levelOf(S.me.xp);
  if (L < DM_OPEN) {
    main.innerHTML = `<div class="pad"><div class="card"><h2>Mesajlar kilitli</h2><p style="margin:0 0 12px;color:var(--mut)">Özel sohbet level ${DM_OPEN}'de (Settler) açılır. Şu an level ${L}'sin; ${nf(xpFor(DM_OPEN) - S.me.xp)} XP kaldı.</p><p class="note" style="margin:0">Meydanda kibar ve akıcı sohbet ettikçe XP kazanırsın.</p></div></div>`;
    return;
  }
  const lim = dmLimit(L);
  const d = S.dmSel && S.dm[S.dmSel];
  if (d && d.st === 'open') {
    const p = bot(S.dmSel); d.ok = 0;   // okunmamış sayacı sıfırlanır
    main.innerHTML = `<div class="pad" style="gap:12px">
      <div style="display:flex;align-items:center;gap:10px"><button class="rate" id="dmBack" aria-label="Mesajlara dön">‹ Geri</button>${av(p.race, p.av, 36)}<b style="flex:1">${esc(p.nick)}</b><button class="rate" id="dmEnd">Kapat</button><button class="rate" id="dmBlock">Engelle</button><button class="rate" id="dmRep">Şikâyet</button></div>
      <div class="msgs" style="padding:0">${d.msgs.map(m => { const q = person(m.from); return `<div class="msg ${m.from === S.me.nick ? 'mine' : ''}">${av(q.race, q.av, 32)}<div class="body"><div class="top"><b>${esc(m.from)}</b><time>${hhmm(m.t)}</time></div>${m.gift ? `<p class="gift">${m.gift}</p>` : ''}${m.text ? `<p>${esc(m.text)}</p>` : ''}${m.img ? `<img class="mimg" src="${m.img}" alt="Gönderilen resim">` : ''}</div></div>`; }).join('') || '<div class="sys">Özel sohbet başladı. Sohbet ahlakı kuralları burada da geçerli.</div>'}</div>
      <div class="seg" id="giftL" hidden>${GIFTS.map(([k, n, ic, c]) => `<button data-gift="${k}" ${S.me.dust < c ? 'disabled' : ''}>${ic} ${n} · ✦ ${c}</button>`).join('')}<small class="note" style="width:100%">Yıldız tozun: ✦ ${S.me.dust}</small></div>
      <form id="dmF" class="composer" style="border:0;padding:0;background:none" autocomplete="off"><div style="display:flex;gap:8px"><button type="button" class="imgb" id="dmGift" aria-expanded="false">Hediye</button><button type="button" class="imgb" id="dmImg">Resim</button><input id="dmT" maxlength="280" placeholder="Özel mesaj yaz…" aria-label="Özel mesaj" style="flex:1;font-size:16px;padding:11px 14px;border-radius:999px;border:1px solid var(--line);background:var(--pan2)"><button class="send" type="submit">Gönder</button></div></form>
    </div>`;
    $('dmBack').onclick = () => { S.dmSel = null; save(); renderMain(); };
    $('dmEnd').onclick = () => { delete S.dm[S.dmSel]; S.dmSel = null; save(); renderMain(); toast('Özel sohbet kapandı.'); };
    $('dmBlock').onclick = () => { S.dm[S.dmSel] = {st:'blocked', msgs:[]}; S.dmSel = null; save(); renderMain(); toast(`${esc(p.nick)} engellendi.`); };
    $('dmF').onsubmit = e => {
      e.preventDefault(); const t = $('dmT').value.trim(); if (!t) return;
      const low = ' ' + t.toLocaleLowerCase('tr') + ' ';
      if (!moderate(t, 'dm')) return;
      const who = S.dmSel;
      d.msgs.push({from: S.me.nick, text: t, t: now()}); hatirla(t); save(); renderMain();
      setTimeout(() => { if (S.dm[who]?.st !== 'open') return; const yt = Math.random() < .7 ? botCevap(t, who) : rnd(DM_REPLIES).replace('{me}', S.me.nick); if (!botTemiz(who, yt)) return; S.dm[who].msgs.push({from: who, text: yt, t: now()}); yeniDM(who); }, 1800 + Math.random() * 2000);
    };
    const who0 = S.dmSel;
    $('dmRep').onclick = () => dmSikayet(who0, d);
    $('dmGift').onclick = () => { if (levelOf(S.me.xp) < GIFT_LV) { toast(`Hediye göndermek level ${GIFT_LV}'de açılır.`, 'red'); return; } const g = $('giftL'); g.hidden = !g.hidden; $('dmGift').setAttribute('aria-expanded', !g.hidden); };
    main.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => { const [k, n, ic, c] = GIFTS.find(x => x[0] === b.dataset.gift); if (S.me.dust < c) return; S.me.dust -= c;
      d.msgs.push({from: S.me.nick, gift: `${ic} ${n} hediye etti`, text: '', t: now()}); const bp = bot(who0); bp.gifts = (bp.gifts || 0) + 1;
      S.log.unshift({t: now(), k: 'out', txt: `${who0} kişisine hediye: ${n}`, calc: `✦ ${c} yıldız tozu harcandı (Kural 16)`}); save(); renderAll();
      setTimeout(() => { if (S.dm[who0]?.st !== 'open') return; S.dm[who0].msgs.push({from: who0, text: `Çok teşekkür ederim ${S.me.nick}! ${ic}`, t: now()}); yeniDM(who0); }, 1500); });
    $('dmImg').onclick = () => pickImage(src => { d.msgs.push({from: S.me.nick, text: '', img: src, t: now()}); save(); renderMain(); });
    main.scrollTop = main.scrollHeight;
    setTimeout(() => $('dmT')?.focus(), 0);
    return;
  }
  const open = dmOpenCount();
  main.innerHTML = `<div class="pad"><div class="card"><h2>Mesajlar</h2>
    <p class="note" style="margin:0 0 12px">Özel sohbet, karşı taraf daveti kabul edince başlar. Aynı anda ${lim === Infinity ? 'sınırsız (Elder)' : lim + ' kişi'} · şu an ${open}. Davet edilenin levelı önemli değil, yalnızca davet edenin level ${DM_OPEN} olması yeterli.</p>
    <ul class="list">${S.bots.map(b => {
      const x = S.dm[b.nick], bl = levelOf(b.xp);
      const act = x?.st === 'open' ? `<button class="btn" data-o="${b.nick}">Aç</button>`
        : x?.st === 'pending' ? '<span class="note">Davet gönderildi…</span>'
        : x?.st === 'blocked' ? `<button class="btn ghost" data-u="${b.nick}">Engeli kaldır</button>`
        : `<button class="btn ghost" data-i="${b.nick}" ${open >= lim ? 'disabled' : ''}>Davet et</button>`;
      return `<li>${av(b.race, b.av, 36)}<span style="flex:1">${esc(b.nick)} ${badge(bl)}${x?.ok ? ` <span class="dot" style="position:static">${x.ok}</span>` : ''}${x?.st === 'declined' ? '<br><span class="note">Son daveti reddetti</span>' : ''}</span>${act}</li>`;
    }).join('')}</ul></div></div>`;
  main.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { S.dmSel = b.dataset.o; save(); renderMain(); });
  main.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { delete S.dm[b.dataset.u]; save(); renderMain(); });
  main.querySelectorAll('[data-i]').forEach(b => b.onclick = () => inviteDM(b.dataset.i));
}
// Kural 13.2: özel sohbette delil kayıtlardır. Karşı tarafın son mesajları botlarca taranır; açık ihlal varsa karar otomatiktir.
function dmSikayet(who, d) {
  toast('Şikâyetin alındı. Özel sohbette delil kayıtlardır; botlar inceliyor (Kural 13.2)…');
  setTimeout(() => {
    const bul = d.msgs.filter(m => m.from === who && m.text).slice(-30).map(m => icerikBul(m.text)).find(Boolean), p = bot(who);
    if (bul && p) { p.pen = (p.pen || 0) + 1; const lv = Math.min(4, p.pen), cut = applyPenalty(lv, p);
      S.log.unshift({t: now(), k: 'no', txt: `Özel sohbet şikâyeti: ${who}, otomatik karar kademe ${lv}`, calc: `Kayıtta ${bul.tur} bulundu · ${KADEME[lv - 1]}` + (cut ? ` · −${cut} XP` : '')});
      toast(`İlk inceleme kayıtta ${esc(bul.tur)} buldu: ${esc(who)} için otomatik karar, kademe ${lv}.`, 'gold');
    } else { S.log.unshift({t: now(), k: 'out', txt: `Özel sohbet şikâyeti moderatörlerde: ${who}`, calc: 'Kayıtta açık ihlal görünmedi; insan incelemesine gönderildi, hesap kilitlenmedi (Kural 14)'});
      toast(`Kayıtlarda açık bir ihlal görünmedi. Şikâyetin moderatörlere iletildi; ${esc(who)} beklerken kilitlenmez.`); }
    save();
  }, 1800);
}
