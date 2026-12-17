// ---------- Oyun: Yıldız tozu toplama ----------
GAME_RUN.toz = function (g) {
  const st = $('gStage'); st.innerHTML = '<div class="toz" id="tozA"><button class="tstar" id="tStar" aria-label="Yıldız"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 13h14l-11 8 4 14-12-8-12 8 4-14L1 15h14z" fill="#F7E2B5"/></svg></button></div>';
  let score = 0, alive = true; const area = $('tozA'), star = $('tStar');
  const move = () => { star.style.left = (5 + Math.random() * 80) + '%'; star.style.top = (5 + Math.random() * 78) + '%'; };
  move(); const mv = setInterval(move, 950);
  star.onpointerdown = e => { e.preventDefault(); if (!alive) return; score++; setInfo(left + ' sn', score + ' yıldız'); move(); };
  let left = 20; setInfo('20 sn', '0 yıldız');
  const stopT = timerLoop(20, l => { left = l; setInfo(l + ' sn', score + ' yıldız'); }, () => { alive = false; clearInterval(mv); finishGame('toz', score, score >= 15); });
  g.stop = () => { alive = false; clearInterval(mv); stopT(); };
};
