// ---------- Oyun: Asteroit koşusu ----------
GAME_RUN.kosu = function (g) {
  $('gStage').innerHTML = '<canvas id="cv" width="640" height="240" class="gcv" aria-label="Asteroit koşusu: dokun ya da boşluğa bas, zıpla"></canvas><p class="note" style="margin:4px 0 0;text-align:center">Dokun, tıkla ya da boşluk tuşuna bas: zıpla</p>';
  const cv = $('cv'), x = cv.getContext('2d'), [c, l] = HUES[S.me.av % 5];
  let y = 0, vy = 0, dist = 0, sp = 5, rocks = [], t = 0, run = true, raf;
  const stars = Array.from({length: 50}, () => [Math.random() * 640, Math.random() * 190, Math.random() * 1.5 + .3]);
  const jump = () => { if (y === 0 && run) vy = 11.5; };
  cv.onpointerdown = e => { e.preventDefault(); jump(); };
  const key = e => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } };
  document.addEventListener('keydown', key);
  const loop = () => {
    t++; dist += sp / 6; sp = Math.min(13, 5 + dist / 400);
    vy -= .6; y = Math.max(0, y + vy); if (y === 0) vy = 0;
    if (!rocks.length || rocks[rocks.length - 1].x < 640 - (220 + Math.random() * 260)) if (Math.random() < .04) rocks.push({x: 660, r: 12 + Math.random() * 12});
    rocks.forEach(r => r.x -= sp); rocks = rocks.filter(r => r.x > -40);
    const py = 200 - 18 - y;
    if (rocks.some(r => Math.hypot(r.x - 80, (200 - r.r) - py) < r.r + 14)) { run = false; }
    x.fillStyle = '#0E1330'; x.fillRect(0, 0, 640, 240);
    stars.forEach(s => { s[0] -= s[2] * sp / 6; if (s[0] < 0) s[0] = 640; x.fillStyle = '#ffffffaa'; x.fillRect(s[0], s[1], s[2], s[2]); });
    x.strokeStyle = '#8B7CF6'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 201); x.lineTo(640, 201); x.stroke();
    rocks.forEach(r => { x.fillStyle = '#6B6F9A'; x.beginPath(); for (let a = 0; a < 7; a++) { const rr = r.r * (a % 2 ? .82 : 1); x.lineTo(r.x + Math.cos(a / 7 * 6.28) * rr, 200 - r.r + Math.sin(a / 7 * 6.28) * rr); } x.closePath(); x.fill(); });
    x.fillStyle = c + '55'; for (let i = 1; i < 5; i++) { x.beginPath(); x.arc(80 - i * 8, py + 4, 10 - i * 2, 0, 6.28); x.fill(); }
    x.fillStyle = c; x.beginPath(); x.arc(80, py + 6, 14, 0, 6.28); x.fill(); x.fillStyle = l; x.beginPath(); x.arc(80, py - 4, 8, 0, 6.28); x.fill();
    const sc = Math.floor(dist); setInfo('Mesafe', sc + ' m');
    if (run) raf = requestAnimationFrame(loop); else { document.removeEventListener('keydown', key); finishGame('kosu', sc, sc >= 500, 'Bir asteroite çarptın. '); }
  };
  raf = requestAnimationFrame(loop);
  g.stop = () => { run = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); };
};
