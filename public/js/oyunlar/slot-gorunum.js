// ---------- Slot: ekran iskeleti, LED rakamlar, kol ve saçılan yıldız tozu ----------
(() => {
  // Ödeme satırı: sembol simgeleri canvas ile sonradan çizilmez, bir kez resme çevrilir
  const simge = {};
  const resim = k => { if (!simge[k]) { const t = SLOT.tuval(64, 64), c = t.getContext('2d'); c.translate(32, 32); c.scale(.44, .44); SLOT.CIZ[k](c); simge[k] = t.toDataURL(); } return simge[k]; };
  const satir = (k, n, kat) => `<div><span role="img" aria-label="${n} ${SLOT.AD[k]}">${`<img src="${resim(k)}" alt="" width="26" height="26">`.repeat(n)}</span><b data-kat="${kat}"></b></div>`;
  SLOT.html = () => `<div class="sl"><div class="sl-kasa">
    <div class="sl-led"><div><small>Bugünkü hak</small><span id="slHak" role="img"></span></div><div><small>Bahis</small><span id="slBet" role="img"></span></div><div><small>Kazanç</small><span id="slWin" role="img"></span></div></div>
    <div class="sl-cam"><canvas width="680" height="460" role="img" aria-label="Üç makara, beş ödeme hattı"></canvas><div class="sl-ban"></div></div>
    <div class="sl-st" aria-live="polite">Kazandığın toz senin olur. Bol şans!</div>
    <div class="sl-bet" role="group" aria-label="Bahis">${SLOT_BAHIS.map(b => `<button data-b="${b}">✦ ${b}</button>`).join('')}</div>
    <div class="sl-act"><button id="slOto" aria-pressed="false">Oto</button><button id="slGo">Çevir</button><button id="slSes"></button></div>
    <details><summary>Ödeme tablosu ve hatlar</summary><div class="sl-pay">${['K', 'D', '7', 'S', 'B', 'G', 'L', 'C'].map(k => satir(k, 3, SLOT.UC[k])).join('')}${['K', 'C'].map(k => satir(k, 2, SLOT.IKI[k])).join('')}</div>
      <p>Ödemeler seçili bahse göre, hat başınadır. Hat 1 orta, 2 üst, 3 alt, 4 ve 5 çapraz. İkili yonca ve kiraz, hattın herhangi iki yerinde kazanır.</p>
      <p>Oyun her gün ✦ ${SLOT_HAK} verir. Bahisler yalnızca bu haktan düşer, birikmiş tozun azalmaz. Kullanmadığın hak ertesi güne kalmaz. <span id="slOran"></span></p></details>
  </div><button class="sl-kol" aria-label="Kolu çek"><svg viewBox="0 0 74 270"><defs><linearGradient id="slKr"><stop offset="0" stop-color="#565B80"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#4A4F75"/></linearGradient><radialGradient id="slTp" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#8B7CF6"/><stop offset="1" stop-color="#2B2070"/></radialGradient></defs>
    <rect y="105" width="24" height="70" rx="6" fill="url(#slKr)"/><circle cx="32" cy="140" r="19" fill="url(#slKr)" stroke="#2A2F55"/><line x1="32" y1="140" stroke="#D5D3EA" stroke-width="9" stroke-linecap="round"/><circle r="20" fill="url(#slTp)"/></svg></button></div>`;

  // 7 parçalı LED rakam
  const PARCA = ['2,1 10,1 9,3 3,3', '11,2 11,9.5 9,8.5 9,4', '11,10.5 11,18 9,16 9,11.5', '2,19 10,19 9,17 3,17', '1,10.5 1,18 3,16 3,11.5', '1,2 1,9.5 3,8.5 3,4', '2,10 3,9 9,9 10,10 9,11 3,11'];
  const RAKAM = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];
  SLOT.led = (el, n, hane) => {
    if (el.dataset.v === String(n)) return;
    el.dataset.v = n; el.setAttribute('aria-label', n);
    el.innerHTML = [...String(n).padStart(hane, ' ')].map(c => `<svg viewBox="0 0 12 20">${PARCA.map((p, i) => `<polygon points="${p}"${c !== ' ' && RAKAM[c].includes(i) ? ' class="on"' : ''}/>`).join('')}</svg>`).join('');
  };

  // Kol: sürükle ya da tıkla. Dönen fonksiyon her karede çağrılır.
  SLOT.kolKur = (el, cek) => {
    let p = 0, v = 0, tut = false, bas = 0, oldu = false, oynadi = false, kendi = false;
    const cubuk = el.querySelector('line'), topuz = el.querySelector('svg>circle:last-child');
    const ciz = () => { const a = p * 2.3, x = 44 + 6 * Math.sin(a), y = 140 - 110 * Math.cos(a); cubuk.setAttribute('x2', x); cubuk.setAttribute('y2', y); topuz.setAttribute('cx', x); topuz.setAttribute('cy', y); topuz.setAttribute('r', 20 + 4 * Math.sin(a)); };
    const ates = () => { if (!oldu) { oldu = true; cek(); } };
    el.onpointerdown = e => { tut = true; oldu = oynadi = kendi = false; bas = e.clientY; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (!tut) return; const d = e.clientY - bas; if (Math.abs(d) > 5) oynadi = true; p = Math.max(0, Math.min(1, d / 170)); ciz(); if (p > .85) ates(); };
    el.onpointerup = el.onpointercancel = () => { tut = false; };
    el.onclick = () => { if (!oynadi && !kendi) { kendi = true; oldu = false; } oynadi = false; };
    ciz();
    return dt => {
      if (tut) return;
      if (kendi) { p = Math.min(1, p + dt * 5.5); if (p === 1) { ates(); kendi = false; } }
      else if (p || v) { v += (-p * 190 - v * 15) * dt; p += v * dt; if (Math.abs(p) < .002 && Math.abs(v) < .02) p = v = 0; }   // yayla geri dönüş
      else return;
      ciz();
    };
  };

  // Kazançta saçılan yıldızlar
  let ekran = null, toz = [];
  SLOT.sac = (el, n) => {
    if (!ekran) { ekran = SLOT.tuval(1, 1); ekran.className = 'sl-toz'; document.body.append(ekran); }
    ekran.width = innerWidth; ekran.height = innerHeight; const b = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) toz.push({x: b.left + b.width * (.2 + Math.random() * .6), y: b.top + b.height * .6, vx: (Math.random() - .5) * 520, vy: -350 - Math.random() * 600, a: Math.random() * 6, s: (Math.random() - .5) * 9, r: 6 + Math.random() * 9, w: Math.random() * n / 70});
  };
  SLOT.sacKare = dt => {
    if (!toz.length) return;
    const c = ekran.getContext('2d'); c.clearRect(0, 0, ekran.width, ekran.height);
    for (const k of toz) {
      if ((k.w -= dt) > 0) continue;
      k.vy += 1500 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.s * dt;
      c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? k.r * .35 : k.r, a = k.a + i * Math.PI / 4; c.lineTo(k.x + Math.cos(a) * r, k.y + Math.sin(a) * r); }
      c.closePath(); c.fillStyle = k.r > 10 ? '#F7E2B5' : '#E8B75A'; c.fill();
    }
    toz = toz.filter(k => k.y < ekran.height + 30); if (!toz.length) c.clearRect(0, 0, ekran.width, ekran.height);
  };
  SLOT.sacSil = () => { toz = []; if (ekran) ekran.remove(); ekran = null; };
})();
