// ---------- Slot: makaraların ve kazanan hatların çizimi (canvas 680 × 460) ----------
(() => {
  const CW = 200, CH = 170, PAD = 3, ARA = 14, KENAR = 26, W = 680, H = 460, YARICAP = 327;   // silindir: pencereye 3 sembol sığar
  const RENK = ['#FF5A4F', '#E8B75A', '#5FD38A', '#4FC3D9', '#B79BFF'];                          // hat renkleri
  const tuval = SLOT.tuval = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
  let seritler = null;   // ilk açılışta bir kez üretilir: [net, orta bulanık, çok bulanık]

  function seritYap(m) {
    const net = tuval(CW, (SLOT.DURAK + PAD * 2) * CH), c = net.getContext('2d'), k = c.createLinearGradient(0, 0, CW, 0);
    [[0, '#CFCBE6'], [.16, '#FBFAFF'], [.84, '#FBFAFF'], [1, '#C9C5E2']].forEach(([o, r]) => k.addColorStop(o, r));
    c.fillStyle = k; c.fillRect(0, 0, CW, net.height);
    for (let i = 0; i < SLOT.DURAK + PAD * 2; i++) {
      c.save(); c.translate(CW / 2, (i + .5) * CH); c.scale(1.12, 1.12);
      c.beginPath(); c.ellipse(4, 64, 46, 6, 0, 0, 7); c.fillStyle = 'rgba(30,25,80,.13)'; c.fill();
      SLOT.CIZ[SLOT.sembol(m, i - PAD)](c); c.restore();
    }
    return [net, ...[44, 96].map(yay => {   // hareket bulanıklığı: dikey kaydırılmış kopyaların ortalaması
      const b = tuval(CW, net.height), x = b.getContext('2d'), n = 36;
      x.drawImage(net, 0, 0);
      for (let i = 0; i < n; i++) { x.globalAlpha = 1 / (i + 1); x.drawImage(net, 0, (i / (n - 1) - .5) * yay); }
      return b;
    })];
  }
  const mx = i => KENAR + i * (CW + ARA), sy = r => H / 2 + YARICAP * Math.sin(r * CH / YARICAP);

  // vurgu: {hatlar, gecen} ya da null
  SLOT.ciz = (ctx, makaralar, vurgu) => {
    seritler = seritler || [0, 1, 2].map(seritYap);
    ctx.fillStyle = '#070A16'; ctx.fillRect(0, 0, W, H);
    makaralar.forEach((r, i) => {
      const src = seritler[i][r.v > 17 ? 2 : r.v > 7 ? 1 : 0], orta = (SLOT.mod(r.pos, SLOT.DURAK) + PAD + .5) * CH;
      let once = YARICAP * Math.asin(-H / 2 / YARICAP);
      for (let y = -H / 2; y < H / 2; y += 2) {   // silindir izdüşümü: 2 piksellik dilimler
        const son = YARICAP * Math.asin((y + 2) / YARICAP);
        ctx.drawImage(src, 0, orta + once, CW, son - once, mx(i), y + H / 2, CW, 2); once = son;
      }
    });
    const g = ctx.createLinearGradient(0, 0, 0, H);
    [[0, .85], [.2, .25], [.4, 0], [.6, 0], [.8, .25], [1, .85]].forEach(([o, a]) => g.addColorStop(o, `rgba(7,10,22,${a})`));
    ctx.fillStyle = g; for (let i = 0; i < 3; i++) ctx.fillRect(mx(i), 0, CW, H);
    let acik = [];
    if (vurgu) {
      const t = vurgu.gecen, w = vurgu.hatlar;
      acik = t < .9 ? w : [w[Math.floor((t - .9) / 1.1) % w.length]];   // önce hepsi, sonra sırayla
      ctx.fillStyle = 'rgba(7,10,22,.6)';
      for (let i = 0; i < 3; i++) for (const r of [-1, 0, 1]) if (!acik.some(a => a.yer.includes(i) && SLOT.HAT[a.hat][i] === r)) ctx.fillRect(mx(i), sy(r) - 80, CW, 160);
      for (const a of acik) {
        const h = SLOT.HAT[a.hat], p = h.map((r, i) => [mx(i) + CW / 2, sy(r)]), parla = .65 + .35 * Math.sin(t * 9);
        ctx.save(); ctx.strokeStyle = ctx.shadowColor = RENK[a.hat]; ctx.shadowBlur = 16; ctx.lineWidth = 6; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(KENAR, p[0][1]); p.forEach(q => ctx.lineTo(...q)); ctx.lineTo(W - KENAR, p[2][1]);
        ctx.globalAlpha = parla * .55; ctx.stroke(); ctx.globalAlpha = parla;
        a.yer.forEach(i => { const b = h[i] ? 62 : 78; ctx.strokeRect(mx(i) + 6, p[i][1] - b, CW - 12, b * 2); });
        ctx.restore();
      }
    }
    ctx.font = '700 16px Inter,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [230, 80, 380, 36, 424].forEach((y, l) => [13, W - 13].forEach(x => {   // hat numaraları
      const yy = x > 100 && l > 2 ? H - y : y;
      ctx.globalAlpha = !vurgu || acik.some(a => a.hat === l) ? 1 : .3;
      ctx.fillStyle = RENK[l]; ctx.beginPath(); ctx.arc(x, yy, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#070A16'; ctx.fillText(l + 1, x, yy + 1);
    }));
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,.05)';   // cam yansıması
    ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(250, 0); ctx.lineTo(70, H); ctx.lineTo(-120, H); ctx.fill();
  };
})();
