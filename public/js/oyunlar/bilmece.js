// ---------- Oyun: Galaksi bilmecesi ----------
GAME_RUN.bilmece = function (g) {
  const qs = [...QUIZ].sort(() => Math.random() - .5).slice(0, 6); let i = 0, score = 0, stopT = () => {};
  const ask = () => {
    if (i >= qs.length) { finishGame('bilmece', score, score >= 4, `${qs.length} sorudan ${score} doğru. `); return; }
    const [q, opts, ok] = qs[i];
    $('gStage').innerHTML = `<div class="quiz"><p class="qq">${i + 1}. ${esc(q)}</p><div class="crit">${opts.map((o, j) => `<button data-a="${j}">${esc(o)}</button>`).join('')}</div><div class="bar"><i id="qT" style="width:100%"></i></div></div>`;
    const pick = j => { stopT(); const bs = $('gStage').querySelectorAll('[data-a]'); bs.forEach(b => { b.disabled = true; if (+b.dataset.a === ok) b.setAttribute('aria-pressed', 'true'); }); if (j === ok) score++; setInfo(`Soru ${i + 1} / ${qs.length}`, score + ' doğru'); i++; setTimeout(ask, 900); };
    $('gStage').querySelectorAll('[data-a]').forEach(b => b.onclick = () => pick(+b.dataset.a));
    setInfo(`Soru ${i + 1} / ${qs.length}`, score + ' doğru');
    stopT = timerLoop(12, l => { const t = $('qT'); if (t) t.style.width = (l / 12 * 100) + '%'; }, () => pick(-1));
  };
  ask(); g.stop = () => stopT();
};
