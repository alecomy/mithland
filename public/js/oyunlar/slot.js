// ---------- Oyun: Şanslı Yonca (slot). Kurallar slot-kural.js, çizim slot-makara.js ve slot-sembol.js, ses slot-ses.js ----------
GAME_RUN.slot = function (g) {
  const HIZ = 28, IVME = 95, FREN = 5, VURUS = 5;   // durak/sn, durak/sn², durak, durak/sn
  const ses = SLOT.ses, az = matchMedia('(prefers-reduced-motion:reduce)').matches, st = $('gStage');
  st.classList.add('slst'); st.innerHTML = SLOT.html();
  const q = s => st.querySelector(s), ctx = q('canvas').getContext('2d');
  const makara = [31, 17, 14].map(pos => ({pos, v: 0, evre: 'dur', durAt: 0, t: 0, hedef: 0}));
  let durum = 'bos', saat = 0, oto = false, otoAt = 0, tur = null, vurgu = null, say = null, son = performance.now(), raf = 0;   // durum: bos | don | say
  let bahis = SLOT_BAHIS.includes(S.slotBahis) ? S.slotBahis : 5;
  const yaz = t => { q('.sl-st').textContent = t; }, bitti = () => SLOT.gun().hak < SLOT_BAHIS[0];
  const bitisYaz = () => yaz(`Bugünkü ✦ ${SLOT_HAK} hakkın bitti. Bugün ✦ ${SLOT.gun().kazanc} kazandın, yarın yeni hakkın gelir.`);

  function yenile() {
    const gun = SLOT.gun(), gizli = durum === 'bos' ? 0 : tur.kazanc;   // dönerken sonucu ele verme
    if (durum === 'bos') while (bahis > gun.hak && bahis > SLOT_BAHIS[0]) bahis = SLOT_BAHIS[SLOT_BAHIS.indexOf(bahis) - 1];
    SLOT.led(q('#slHak'), gun.hak, 3); SLOT.led(q('#slBet'), bahis, 2);
    setInfo('Yıldız tozun: ✦\u00a0' + (S.me.dust - gizli), 'Bugün kazandığın: ✦\u00a0' + (gun.kazanc - gizli));
    st.querySelectorAll('[data-b]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.b === bahis); b.disabled = durum !== 'bos' || oto || gun.hak < +b.dataset.b; });
    q('#slGo').textContent = durum === 'don' ? 'Durdur' : durum === 'say' ? 'Topla' : 'Çevir'; q('#slGo').disabled = durum === 'bos' && bitti();
    q('#slOto').setAttribute('aria-pressed', oto); q('#slOto').disabled = !oto && bitti();
    st.querySelectorAll('[data-kat]').forEach(e => { e.textContent = '✦ ' + nf(e.dataset.kat * bahis / SLOT.HAT.length); });
    const k = document.querySelector('[data-slhak]'); if (k) k.textContent = gun.hak;   // Oyunlar sayfasındaki kart
  }
  function temizle() { vurgu = null; SLOT.led(q('#slWin'), 0, 5); q('.sl-ban').classList.remove('on'); SLOT.ciz(ctx, makara, null); }
  function bas() {   // düğme, boşluk ve kol
    if (durum === 'don') { makara.forEach((r, i) => { if (r.evre === 'don') r.durAt = Math.min(r.durAt, saat + i * .07); }); tur.heyecan = true; }
    else if (durum === 'say') sayBitti();
    else if (bitti()) bitisYaz(); else basla();
  }
  function basla() {
    yenile(); tur = SLOT.oyna(bahis); if (!tur) { oto = false; yenile(); return; }
    temizle(); makara.forEach((r, i) => Object.assign(r, {evre: 'don', v: -4, hedef: tur.duraklar[i], durAt: saat + (az ? .4 : 1) + i * .5}));   // önce hafif geri tepme
    durum = 'don'; yaz('Bol şans!'); yenile();
  }
  function heyecan() {   // yalnızca gerçekten büyük ödeme ihtimali varken son makara uzar
    if (tur.heyecan || az || !SLOT.HAT.some(h => { const a = SLOT.sembol(0, tur.duraklar[0] + h[0]); return 'KD7'.includes(a) && a === SLOT.sembol(1, tur.duraklar[1] + h[1]); })) return;
    tur.heyecan = true; makara[2].durAt = saat + 1.5; ses.heyecan(); yaz('Büyük ödül için son makara…');
  }
  function ilerle(r, i, dt) {
    if (r.evre === 'dur') return;
    const once = Math.floor(r.pos); r.t += dt;
    if (r.evre === 'don') {
      r.v = Math.min(HIZ, r.v + IVME * dt); r.pos -= r.v * dt;
      if (saat >= r.durAt && r.v >= HIZ) { r.evre = 'fren'; r.t = 0; r.pos = r.hedef + FREN; }
    } else if (r.evre === 'fren') {
      const T = 2 * FREN / (HIZ + VURUS), a = (HIZ - VURUS) / T;
      r.v = Math.max(VURUS, HIZ - a * r.t); r.pos = r.hedef + FREN - (HIZ * r.t - a * r.t * r.t / 2);
      if (r.t >= T) { r.evre = 'yay'; r.t = 0; r.pos = r.hedef; ses.dur(); if (i === 1 && makara[2].evre === 'don') heyecan(); }
    } else {   // yerine oturma: sönümlü yaylanma
      r.v = 0; r.pos = r.hedef - VURUS / 26 * Math.exp(-13 * r.t) * Math.sin(26 * r.t);
      if (r.t > .38) { r.evre = 'dur'; r.pos = r.hedef; }
    }
    if ((r.evre === 'don' || r.evre === 'fren') && Math.floor(r.pos) !== once) ses.tik();
  }
  function turBitti() {
    const {hatlar, kazanc} = tur; if (!kazanc) { yaz('Bu tur kazanç yok'); return bosa(.45); }
    const kat = kazanc / bahis, iyi = hatlar.reduce((a, b) => b.kat > a.kat ? b : a), d = kat >= 40 ? 3 : kat >= 10 ? 2 : kat > 1 ? 1 : 0;
    vurgu = {hatlar, at: saat};
    yaz(hatlar.length > 1 ? `${hatlar.length} hat kazandı: +✦ ${kazanc}` : `Hat ${iyi.hat + 1}, ${iyi.yer.length} ${SLOT.AD[iyi.s]}: +✦ ${kazanc}`);
    if (d) ses.kazanc(d); else ses.toz();
    if (d > 1) { oto = false; q('.sl-ban').textContent = iyi.s === 'K' && iyi.yer.length === 3 ? 'Büyük ikramiye!' : d === 3 ? 'Muhteşem kazanç' : 'Büyük kazanç'; q('.sl-ban').classList.add('on'); }
    if (d && !az) SLOT.sac(q('canvas'), [0, 10, 60, 150][d]);
    say = {at: saat, sure: [.4, 1, 2.6, 5][d], son: 0}; durum = 'say'; yenile();
  }
  function sayBitti() { SLOT.led(q('#slWin'), tur.kazanc, 5); say = null; bosa(1.1); }
  function bosa(bekle) { durum = 'bos'; otoAt = saat + bekle; if (bitti()) { oto = false; if (!tur.kazanc) bitisYaz(); } yenile(); }

  const kol = SLOT.kolKur(q('.sl-kol'), () => { ses.kol(); bas(); });
  st.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { ses.dugme(); bahis = S.slotBahis = +b.dataset.b; save(); temizle(); yaz(`Bahis ✦ ${bahis}: 5 hat, hat başına ✦ ${bahis / 5}`); yenile(); });
  q('#slGo').onclick = () => { ses.dugme(); bas(); };
  q('#slOto').onclick = () => { ses.dugme(); oto = !oto; otoAt = saat; yenile(); };
  q('#slSes').onclick = e => { const a = ses.degistir(); e.target.textContent = a ? 'Ses açık' : 'Ses kapalı'; e.target.setAttribute('aria-pressed', a); };
  q('#slSes').textContent = ses.acik ? 'Ses açık' : 'Ses kapalı'; q('#slSes').setAttribute('aria-pressed', ses.acik);
  q('details').ontoggle = () => { const o = q('#slOran'); if (!o.textContent) o.textContent = `Uzun vadede bahislerin yaklaşık yüzde ${Math.round(SLOT.oran() * 100)} kadarı kazanç olarak döner.`; };
  st.addEventListener('click', e => { if (e.detail) document.activeElement?.blur(); });   // fareyle tıklanan düğme odağı tutmasın, boşluk çevirsin
  const tus = e => { if (e.code !== 'Space' || e.target.closest?.('button,summary,input')) return; e.preventDefault(); if (!e.repeat) { ses.dugme(); bas(); } };
  document.addEventListener('keydown', tus);

  function kare(t) {
    const dt = Math.max(0, Math.min(.05, (t - son) / 1000)); son = t; saat += dt; kol(dt);
    if (durum === 'don') { makara.forEach((r, i) => ilerle(r, i, dt)); SLOT.ciz(ctx, makara, null); if (makara.every(r => r.evre === 'dur')) turBitti(); }
    else {
      if (durum === 'say') {
        const p = Math.min(1, (saat - say.at) / say.sure); SLOT.led(q('#slWin'), Math.round(tur.kazanc * p), 5);
        if (p >= 1) sayBitti(); else if (saat - say.son > .08) { say.son = saat; ses.toz(); }
      } else if (oto && saat >= otoAt) basla();
      if (vurgu) SLOT.ciz(ctx, makara, {hatlar: vurgu.hatlar, gecen: saat - vurgu.at});
    }
    SLOT.sacKare(dt); raf = requestAnimationFrame(kare);
  }
  g.stop = () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', tus); ses.kapat(); SLOT.sacSil(); };
  temizle(); yenile(); if (bitti()) bitisYaz();
  raf = requestAnimationFrame(kare);
};
