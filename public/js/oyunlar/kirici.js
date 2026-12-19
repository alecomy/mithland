// ---------- Oyun: Nebula kırıcı (tek kişilik, tuğla kırma türü) ----------
// Kalkanınla kuyruklu yıldızı sektir, nebuladaki kristal asteroitleri kır. 3 canın var.
// Skor = kırılan kristal sayısı (en fazla KR_SUTUN × KR_SATIR). Hepsini kırarsan oyun hemen biter.
const KR_SUTUN = 8, KR_SATIR = 6, KR_CAN = 3;
const KR_RENK = ['#E8B75A', '#F08A5D', '#C86BFA', '#8B7CF6', '#4FC3D9', '#6EE7B7'];   // üst sıradan alta
GAME_RUN.kirici = function (g) {
  const W = 480, H = 560;
  $('gStage').innerHTML = `<canvas id="cv" width="${W}" height="${H}" class="gcv" style="max-height:62vh;width:auto;max-width:100%;margin:0 auto" aria-label="Nebula kırıcı: kalkanını parmağınla ya da sol sağ oklarla oynat, kristalleri kır"></canvas><p class="note" style="margin:4px 0 0;text-align:center">Kalkanını parmağınla ya da ← → tuşlarıyla oynat. Dokun ya da boşluğa bas: kuyruklu yıldızı fırlat.</p>`;
  const cv = $('cv'), x = cv.getContext('2d');
  const PW = 84, PH = 12, PY = H - 40, R = 7;
  const bw = (W - 20) / KR_SUTUN, bh = 22, top = 60;
  const bricks = [];
  for (let r = 0; r < KR_SATIR; r++) for (let c = 0; c < KR_SUTUN; c++) bricks.push({x: 10 + c * bw + 2, y: top + r * (bh + 4), w: bw - 4, h: bh, renk: KR_RENK[r], var: true});
  const stars = Array.from({length: 60}, () => [Math.random() * W, Math.random() * H, Math.random() * 1.4 + .3]);
  let px = W / 2 - PW / 2, bx, by, vx = 0, vy = 0, yapisik = true, can = KR_CAN, kirik = 0, run = true, raf, keys = {}, bekle = 0;
  const hiz = () => 5.2 + kirik * .06;   // kırdıkça biraz hızlanır
  const yerles = () => { yapisik = true; bekle = 90; bx = px + PW / 2; by = PY - R - 1; vx = vy = 0; };
  const firlat = () => { if (!yapisik || !run) return; yapisik = false; const a = (Math.random() * .6 - .3); vx = hiz() * Math.sin(a); vy = -hiz() * Math.cos(a); };
  const toX = e => { const r = cv.getBoundingClientRect(); px = Math.max(0, Math.min(W - PW, (e.clientX - r.left) / r.width * W - PW / 2)); };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); toX(e); firlat(); };
  cv.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') toX(e); };
  const kd = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); keys[e.key] = e.type === 'keydown'; }
    if (e.type === 'keydown' && (e.code === 'Space' || e.key === 'ArrowUp')) { e.preventDefault(); firlat(); }
  };
  document.addEventListener('keydown', kd); document.addEventListener('keyup', kd);
  const temizle = () => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', kd); };
  const bitir = hepsi => {
    run = false; temizle();
    finishGame('kirici', kirik, kirik >= GAMES.find(q => q[0] === 'kirici')[5], hepsi ? 'Bütün kristalleri kırdın! ' : 'Kuyruklu yıldızların bitti. ');
  };
  const adim = () => {   // topu yarım adımlarla ilerlet, hızlıyken kristalin içinden geçmesin
    for (let s = 0; s < 2; s++) {
      const ox = bx, oy = by; bx += vx / 2; by += vy / 2;
      if (bx < R) { bx = R; vx = Math.abs(vx); } if (bx > W - R) { bx = W - R; vx = -Math.abs(vx); } if (by < R) { by = R; vy = Math.abs(vy); }
      if (vy > 0 && by + R >= PY && by + R <= PY + PH + 8 && bx > px - R && bx < px + PW + R) {   // kalkan: değdiği yere göre açı
        const o = Math.max(-1, Math.min(1, (bx - (px + PW / 2)) / (PW / 2))), a = o * 1.05, v = hiz();
        vx = v * Math.sin(a); vy = -v * Math.cos(a); by = PY - R;
      }
      for (const b of bricks) {
        if (!b.var || bx + R < b.x || bx - R > b.x + b.w || by + R < b.y || by - R > b.y + b.h) continue;
        b.var = false; kirik++;
        if (ox + R <= b.x || ox - R >= b.x + b.w) vx = -vx; else vy = -vy;
        break;
      }
      if (by > H + 20) return 'dustu';
    }
    return '';
  };
  const ciz = () => {
    x.fillStyle = '#0E1330'; x.fillRect(0, 0, W, H);
    stars.forEach(s => { x.fillStyle = '#ffffff88'; x.fillRect(s[0], s[1], s[2], s[2]); });
    bricks.forEach(b => {
      if (!b.var) return;
      x.fillStyle = b.renk; x.beginPath(); x.moveTo(b.x + 6, b.y); x.lineTo(b.x + b.w - 6, b.y); x.lineTo(b.x + b.w, b.y + b.h / 2); x.lineTo(b.x + b.w - 6, b.y + b.h); x.lineTo(b.x + 6, b.y + b.h); x.lineTo(b.x, b.y + b.h / 2); x.closePath(); x.fill();
      x.fillStyle = '#ffffff40'; x.fillRect(b.x + 8, b.y + 4, b.w - 16, 3);
    });
    x.fillStyle = '#4FC3D9'; x.beginPath(); x.roundRect ? x.roundRect(px, PY, PW, PH, 6) : x.rect(px, PY, PW, PH); x.fill();
    if (!yapisik) { x.fillStyle = '#C9C3FF44'; x.beginPath(); x.arc(bx - vx * 2, by - vy * 2, R - 1, 0, 6.28); x.fill(); x.fillStyle = '#C9C3FF22'; x.beginPath(); x.arc(bx - vx * 4, by - vy * 4, R - 2, 0, 6.28); x.fill(); }
    x.fillStyle = '#ECEBF5'; x.beginPath(); x.arc(bx, by, R, 0, 6.28); x.fill();
    x.font = '600 16px Inter, sans-serif'; x.fillStyle = '#ECEBF5'; x.textAlign = 'left'; x.fillText('Kristal ' + kirik, 12, 30);
    x.textAlign = 'right'; x.fillText('✦'.repeat(can), W - 12, 30);
    if (yapisik && kirik === 0 && can === KR_CAN) { x.textAlign = 'center'; x.fillStyle = '#C9C3FF'; x.fillText('Dokun ya da boşluğa bas', W / 2, H / 2 + 60); }
    setInfo(`Can ${can} / ${KR_CAN}`, kirik + ' kristal');
  };
  yerles();
  const loop = () => {
    if (!run) return;
    if (keys.ArrowLeft) px = Math.max(0, px - 8); if (keys.ArrowRight) px = Math.min(W - PW, px + 8);
    if (yapisik) { bx = px + PW / 2; by = PY - R - 1; if (kirik + (KR_CAN - can) > 0 && --bekle <= 0) firlat(); }   // ilk atış oyuncunun, sonrakiler kendiliğinden de gider
    else if (adim() === 'dustu') { can--; if (can <= 0) { ciz(); bitir(false); return; } yerles(); }
    if (kirik >= bricks.length) { ciz(); bitir(true); return; }
    ciz();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  g.stop = () => { run = false; cancelAnimationFrame(raf); temizle(); };
};
