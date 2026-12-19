// ---------- Oyun: Meteor düellosu (iki kişilik) ----------
GAME_RUN.pong = function (g) {
  $('gStage').innerHTML = '<canvas id="cv" width="640" height="360" class="gcv" aria-label="Meteor düellosu: kalkanını parmağınla ya da yukarı aşağı oklarla oynat"></canvas><p class="note" style="margin:4px 0 0;text-align:center">Kalkanını parmağınla ya da ↑ ↓ tuşlarıyla oynat. 5 sayı alan kazanır.</p>';
  const cv = $('cv'), x = cv.getContext('2d'), oL = levelOf(rakipBul(g.opp).xp);
  let me = 150, op = 150, bx = 320, by = 180, vx = 5, vy = 2.5, a = 0, b = 0, run = true, raf, keys = {};
  const aiSp = 3 + oL / 10;   // rakibin hızı leveline göre
  const toY = e => { const r = cv.getBoundingClientRect(); me = Math.max(0, Math.min(300, (e.clientY - r.top) / r.height * 360 - 30)); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); toY(e); }; cv.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') toY(e); };
  const kd = e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); keys[e.key] = e.type === 'keydown'; } };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', kd);
  const serve = d => { bx = 320; by = 180; vx = 5 * d; vy = (Math.random() * 4 - 2) || 1.5; };
  setInfo(`${S.me.nick} ${a} : ${b} ${g.opp}`, 'İlk 5 kazanır');
  const loop = () => {
    if (keys.ArrowUp) me = Math.max(0, me - 7); if (keys.ArrowDown) me = Math.min(300, me + 7);
    const tgt = by - 30 + (Math.sin(Date.now() / 300) * 18); op += Math.max(-aiSp, Math.min(aiSp, tgt - op)); op = Math.max(0, Math.min(300, op));
    bx += vx; by += vy; if (by < 8 || by > 352) vy *= -1;
    if (bx < 34 && bx > 18 && by > me - 6 && by < me + 66) { vx = Math.abs(vx) * 1.05; vy += (by - (me + 30)) / 12; }
    if (bx > 606 && bx < 622 && by > op - 6 && by < op + 66) { vx = -Math.abs(vx) * 1.05; vy += (by - (op + 30)) / 12; }
    vx = Math.max(-11, Math.min(11, vx));
    if (bx < -10) { b++; if (Math.random() < .5) duelSay(g.opp, rnd(['Sayı benim!','Bu meteoru göremedin :)','Kalkan biraz geç kaldı!'])); serve(1); }
    if (bx > 650) { a++; if (Math.random() < .5) duelSay(g.opp, rnd(['Güzel atış!','Vay, hızlısın.','Tamam, bu seferlik senin.'])); serve(-1); }
    x.fillStyle = '#0E1330'; x.fillRect(0, 0, 640, 360);
    x.strokeStyle = '#3A3F74'; x.setLineDash([6, 8]); x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 360); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#4FC3D9'; x.fillRect(20, me, 12, 60); x.fillStyle = '#E8B75A'; x.fillRect(608, op, 12, 60);
    x.fillStyle = '#C9C3FF55'; x.beginPath(); x.arc(bx - vx * 2, by - vy * 2, 7, 0, 6.28); x.fill();
    x.fillStyle = '#ECEBF5'; x.beginPath(); x.arc(bx, by, 9, 0, 6.28); x.fill();
    x.font = '700 28px Cinzel, serif'; x.fillStyle = '#ECEBF5'; x.textAlign = 'center'; x.fillText(a + '   ' + b, 320, 40);
    setInfo(`${S.me.nick} ${a} : ${b} ${g.opp}`, 'İlk 5 kazanır');
    if (a >= 5 || b >= 5) { run = false; document.removeEventListener('keydown', kd); document.removeEventListener('keyup', kd); finishGame('pong', a >= 5 ? 1 : 0, a >= 5, `${a} : ${b}. `); return; }
    if (run) raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  g.stop = () => { run = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', kd); };
};
