// ---------- Oyun: Çiz ve bil (iki kişilik) ----------
GAME_RUN.cizim = function (g) {
  let round = 0, score = 0, stopT = () => {}; const rounds = ['ben', 'o', 'ben', 'o'];
  const opts4 = w => [w, ...DRAW_WORDS.filter(x => x !== w).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5);
  const next = () => {
    if (round >= 4) { finishGame('cizim', score, score >= 3, `4 turda ${score} puan. `); return; }
    const who = rounds[round], w = rnd(DRAW_WORDS);
    setInfo(`Tur ${round + 1} / 4 · ${who === 'ben' ? 'sen çiziyorsun' : g.opp + ' çiziyor'}`, score + ' puan');
    if (who === 'ben') {
      $('gStage').innerHTML = `<p class="qq">Çiz: <b style="color:var(--gold)">${w}</b> <span class="note">· 12 sn</span></p><canvas id="cv" width="400" height="300" class="gcv draw" aria-label="Çizim alanı"></canvas><div class="bar"><i id="qT" style="width:100%"></i></div><button class="btn" id="cDone">Bitirdim</button>`;
      const cv = $('cv'), x = cv.getContext('2d'); let ink = 0, last = null;
      x.fillStyle = '#0E1330'; x.fillRect(0, 0, 400, 300); x.strokeStyle = '#F7E2B5'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
      const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 300]; };
      cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); last = pt(e); };
      cv.onpointermove = e => { if (!last) return; const p = pt(e); x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); ink += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; };
      cv.onpointerup = cv.onpointercancel = () => { last = null; };
      const done = () => {
        stopT(); cv.onpointerdown = cv.onpointermove = null; $('cDone').disabled = true;
        const oL = levelOf((rakipBul(g.opp) || {xp: 0}).xp), ok = Math.random() < (ink > 250 ? .72 : ink > 60 ? .36 : .08) + oL / 300;   // deneyimli bot biraz daha iyi bilir
        const guess = ok ? w : rnd(DRAW_WORDS.filter(x => x !== w));
        setTimeout(() => { duelSay(g.opp, ok ? `Bence bu bir ${guess.toLocaleLowerCase('tr')}!` : `Hmm… ${guess.toLocaleLowerCase('tr')} mi?`); if (ok) score++; toast(ok ? `${esc(g.opp)} çizimini bildi: +1` : `${esc(g.opp)} bilemedi (${esc(guess)} dedi).`); round++; setTimeout(next, 900); }, 1500);
      };
      $('cDone').onclick = done;
      stopT = timerLoop(12, l => { const t = $('qT'); if (t) t.style.width = (l / 12 * 100) + '%'; }, done);
    } else {
      const ops = opts4(w);
      $('gStage').innerHTML = `<p class="qq">${esc(g.opp)} çiziyor, ne olduğunu bil! <span class="note">· 8 sn</span></p><svg viewBox="0 0 200 200" class="gcv draw" aria-label="Rakibin çizimi"><rect width="200" height="200" fill="#0E1330"/><path class="drawp" d="${DRAW_ITEMS[w]}" fill="none" stroke="#F7E2B5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg><div class="crit">${ops.map(o => `<button data-a="${o}">${o}</button>`).join('')}</div><div class="bar"><i id="qT" style="width:100%"></i></div>`;
      const pick = a => { stopT(); $('gStage').querySelectorAll('[data-a]').forEach(b => { b.disabled = true; if (b.dataset.a === w) b.setAttribute('aria-pressed', 'true'); }); if (a === w) { score++; toast('Doğru bildin: +1'); } round++; setTimeout(next, 1000); };
      $('gStage').querySelectorAll('[data-a]').forEach(b => b.onclick = () => pick(b.dataset.a));
      stopT = timerLoop(8, l => { const t = $('qT'); if (t) t.style.width = (l / 8 * 100) + '%'; }, () => pick(null));
    }
  };
  next(); g.stop = () => stopT();
};
