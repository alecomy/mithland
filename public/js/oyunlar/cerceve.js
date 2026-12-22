// ---------- Oyun çerçevesi ----------
let G = null;              // çalışan oyun: {k, opp, stop()}
let duelMsgs = [];
const HAZIR = ['Merhaba!', 'İyi şanslar!', 'Güzel hamle!', 'Az kaldı!', 'İyi oyundu!', 'Rövanş?'];   // Lv 11 altı düello sohbeti
const DUEL_LINES = ['Hazır mısın {me}? Bu sefer ben kazanacağım :)','İyi şanslar {me}!','Az kalsın kaçırıyordum!','Bir el daha atalım mı {me}?','Çok hızlısın {me}.','Haha, bu nereden geldi?','Güzel hamle {me}!'];
function openGame(k, opp) {
  if (G) G.stop();
  const gm = GAMES.find(x => x[0] === k), v = $('cardv'), two = !!opp, o = opp && rakipBul(opp);   // rakip: hazır bekleyen oyun botu (rakip-botlar.js)
  const serbest = levelOf(S.me.xp) >= DM_OPEN;   // Kural 10: Lv 11 altında düello sohbeti yalnızca hazır cümlelerle
  duelMsgs = two ? [{from: opp, text: rnd(DUEL_LINES).replace('{me}', S.me.nick), t: now()}] : [];
  v.innerHTML = `<div class="big gm" style="max-width:640px;gap:10px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-family:Cinzel,serif;font-size:20px">${gm[1]}</b><button class="rate" id="gX">Çık</button></div>
    ${two ? `<div class="row" style="font-size:14px;color:var(--ink)"><span>${esc(S.me.nick)} ${badge(levelOf(S.me.xp))}</span><span>${badge(levelOf(o.xp))} ${esc(opp)} <span class="bot">bot</span></span></div>` : ''}
    <div class="row" style="font-size:15px;color:var(--ink)"><span id="gInfo"></span><b id="gScore"></b></div>
    <div id="gStage" class="stage"></div>
    ${two ? `<div style="font-size:13px;color:var(--mut)">Oyun sırasında sohbet · yalnızca ikiniz görürsünüz</div>
    <div id="dMsgs" style="display:flex;flex-direction:column;gap:8px;max-height:170px;overflow-y:auto"></div>
    ${serbest ? `<form id="dF" autocomplete="off" style="display:flex;gap:8px"><input id="dT" maxlength="200" placeholder="${esc(opp)} kişisine yaz…" aria-label="Oyun sohbeti" style="flex:1;font-size:16px;padding:11px 14px;border-radius:999px;border:1px solid var(--line);background:var(--pan2)"><button class="btn" type="submit">Gönder</button></form>`
      : `<div class="seg" role="group" aria-label="Hazır mesajlar">${HAZIR.map((h, i) => `<button data-hz="${i}">${esc(h)}</button>`).join('')}</div><small class="note">Serbest yazı level ${DM_OPEN}'de açılır (Kural 10: Traveler yalnızca ortak alanda konuşur).</small>`}` : ''}
  </div>`;
  v.hidden = false;
  $('gX').onclick = closeCard;
  if (two) {
    drawDuel();
    const cevap = () => setTimeout(() => { if ($('cardv').hidden || !G) return; duelSay(opp, rnd(DUEL_LINES).replace('{me}', S.me.nick)); }, 1500 + Math.random() * 1500);
    v.querySelectorAll('[data-hz]').forEach(b => b.onclick = () => { if (S.me.misafir) { toast(esc(blockReason()), 'red'); return; } duelMsgs.push({from: S.me.nick, text: HAZIR[+b.dataset.hz], t: now()}); drawDuel(); cevap(); });
    if ($('dF')) $('dF').onsubmit = async e => {
      e.preventDefault(); const t = $('dT').value.trim(); if (!t) return;
      if (!(await moderateSor(t, 'dm')) || !$('dT')) return;
      $('dT').value = ''; duelMsgs.push({from: S.me.nick, text: t, t: now()}); drawDuel();
      setTimeout(() => { if ($('cardv').hidden || !G) return; duelSay(opp, rnd(DUEL_LINES).replace('{me}', S.me.nick)); }, 1500 + Math.random() * 1500);
    };
  }
  G = {k, opp, stop() {}};
  GAME_RUN[k](G);
}
function drawDuel() { const box = $('dMsgs'); if (!box) return; box.innerHTML = duelMsgs.map(m => { const p = m.from === S.me.nick ? S.me : rakipBul(m.from) || {race: 'insan', av: 0}; return `<div class="msg ${m.from === S.me.nick ? 'mine' : ''}">${av(p.race, p.av, 28)}<div class="body" style="padding:6px 10px"><div class="top"><b>${esc(m.from)}</b><time>${hhmm(m.t)}</time></div><p>${esc(m.text)}</p></div></div>`; }).join(''); box.scrollTop = box.scrollHeight; }
function duelSay(n, t) { if (!CANLI && !botTemiz(n, t)) return; duelMsgs.push({from: n, text: t, t: now()}); drawDuel(); }
const setInfo = (a, b) => { if ($('gInfo')) $('gInfo').textContent = a; if ($('gScore')) $('gScore').textContent = b; };
function finishGame(k, score, win, extra = '') {
  const st = gStat(k); st.plays++; st.sum += score; if (win) st.wins++; st.best = Math.max(st.best, score);
  S.gd = S.gd && S.gd.day === S.day ? S.gd : {day: S.day, amt: 0};
  const sunucu = typeof TOZ_SUNUCUDA === 'function' && TOZ_SUNUCUDA();   // canlıda toz ve haftalık skor sunucuda (cuzdan.js)
  let got = 0;
  if (sunucu) { canliOyunBitti(k, score, win, !!(G && G.gunluk && S.me.dustDay !== S.day)); gorevIsle('oyun'); }
  else if (G && G.gunluk && S.me.dustDay !== S.day) {   // Kural 16: günlük toplama ödülü, oyun tozundan ayrı
    const gt = Math.min(DAILY_DUST, score * TOPLAMA_YILDIZ); S.me.dust += gt; S.me.dustDay = S.day;
    S.log.unshift({t: now(), k: 'in', txt: 'Günlük yıldız tozu toplama', calc: `${score} yıldız × ${TOPLAMA_YILDIZ} = +${gt} yıldız tozu (en fazla ${DAILY_DUST})`});
    extra = `Günlük toplama: <b>+✦ ${gt}</b>. ` + extra;
  }
  if (!sunucu) {
    const want = GAME_DUST_PLAY + (win ? GAME_DUST_WIN : 0); got = Math.max(0, Math.min(want, GAME_DUST_DAILY - S.gd.amt));
    S.gd.amt += got; S.me.dust += got; gorevIsle('oyun');
    S.log.unshift({t: now(), k: 'in', txt: `${GAMES.find(x => x[0] === k)[1]}: skor ${score}${win ? ' · kazandın' : ''}`, calc: got ? `+${got} yıldız tozu` : 'Bugünkü oyun tozu sınırı doldu'});
  }
  save();
  const rows = sunucu ? [] : simBoard(k), rank = rows.findIndex(r => r.me) + 1;
  const stg = $('gStage');
  if (stg) stg.innerHTML = `<div class="gend"><h2>${win ? 'Kazandın!' : 'Oyun bitti'}</h2><p>${extra}Skor: <b>${score}</b>${sunucu ? '' : ` · Sıran: ${rank} / ${rows.length}`}</p><p style="color:var(--gold)" id="gTozSonuc">${sunucu ? 'Yıldız tozu hesabına yazılıyor…' : got ? `+✦ ${got} yıldız tozu` : 'Bugünkü oyun tozu sınırına ulaştın'}</p><div class="btns" style="justify-content:center"><button class="btn" id="gAgain">Tekrar oyna</button><button class="btn ghost" id="gBoard">Skor tablosu</button></div></div>`;
  $('gAgain').onclick = () => openGame(k, G && G.opp);
  $('gBoard').onclick = () => { closeCard(); S.tab = 'profil'; S.sub = 'games'; S.game = k; save(); renderAll(); };
  if (G && G.opp) duelSay(G.opp, win ? `Tebrikler ${S.me.nick}, iyi oyundu!` : `Bu sefer ben aldım ${S.me.nick} :) Rövanş?`);
  renderHead();
}
function timerLoop(sec, onTick, onEnd) {
  const end = Date.now() + sec * 1000;
  const id = setInterval(() => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); onTick(left); if (left <= 0) { clearInterval(id); onEnd(); } }, 100);
  return () => clearInterval(id);
}


const GAME_RUN = {};   // her oyun kendi dosyasında: js/oyunlar/<ad>.js
