// ---------- Oyun: Kelime yağmuru ----------
GAME_RUN.kelime = function (g) {
  const st = $('gStage'); let score = 0, w = rnd(WORDS);
  st.innerHTML = `<div class="kel"><div class="kw" id="kW">${w}</div><input id="kI" autocomplete="off" autocapitalize="characters" aria-label="Kelimeyi yaz" placeholder="Kelimeyi yaz"><button class="btn ghost" id="kS">Geç</button></div>`;
  const inp = $('kI'); inp.focus();
  const next = () => { let n; do n = rnd(WORDS); while (n === w); w = n; $('kW').textContent = w; inp.value = ''; inp.focus(); };
  inp.oninput = () => { if (inp.value.trim().toLocaleUpperCase('tr') === w) { score++; setInfo(left + ' sn', score + ' kelime'); next(); } };
  $('kS').onclick = next;
  let left = 30; setInfo('30 sn', '0 kelime');
  const stopT = timerLoop(30, l => { left = l; setInfo(l + ' sn', score + ' kelime'); }, () => finishGame('kelime', score, score >= 8));
  g.stop = stopT;
};
