// ---------- Oyun: Yörünge çarkı (tek kişilik, zamanlama oyunu) ----------
// Çark döner, doğru anda dokunup durdurursun; okun gösterdiği dilimin puanını alırsın. 5 tur, her turda çark hızlanır.
// Şans oyunu değildir: hiçbir şey yatırılmaz, ödül diğer oyunlar gibi yalnızca oynama/kazanma yıldız tozudur (Kural 16).
const CARK_DILIM = [10, 2, 5, 0, 3, 8, 1, 4];   // en değerli dilim (10) en dar, ışıklı altın
const CARK_TUR = 5;
GAME_RUN.cark = function (g) {
  const S2 = 360, C = S2 / 2, Rr = 160;
  $('gStage').innerHTML = `<canvas id="cv" width="${S2}" height="${S2}" class="gcv" style="max-height:56vh;width:auto;max-width:100%;margin:0 auto;aspect-ratio:1" aria-label="Yörünge çarkı: dönen çarkı dokunarak ya da boşluk tuşuyla durdur"></canvas><button class="btn" id="cDur" style="align-self:center">Durdur</button><p class="note" style="margin:4px 0 0;text-align:center">Çark dönerken dokun ya da boşluğa bas. Altın dilim 10 puan. ${CARK_TUR} tur.</p>`;
  const cv = $('cv'), x = cv.getContext('2d');
  // dilim genişlikleri: değer yüksekse dilim dar (toplam 2π)
  const agirlik = CARK_DILIM.map(v => v === 10 ? .45 : v >= 8 ? .7 : v >= 5 ? .9 : 1.2), top = agirlik.reduce((a, b) => a + b, 0);
  let bas = 0; const dilim = CARK_DILIM.map((v, i) => { const a = bas, z = bas + agirlik[i] / top * 6.2832; bas = z; return {v, a, z}; });
  const RENK = ['#E8B75A', '#3A3F74', '#8B7CF6', '#1A1F44', '#4FC3D9', '#C86BFA', '#2A2F5A', '#6EE7B7'];
  let aci = Math.random() * 6.28, hiz = 0, tur = 0, puan = 0, durum = 'don', son = null, run = true, raf, yavas = 0;
  const turHizi = () => .06 + tur * .018;   // radyan/kare
  const okDilim = () => { const ok = ((-Math.PI / 2 - aci) % 6.2832 + 6.2832) % 6.2832; return dilim.find(d => ok >= d.a && ok < d.z) || dilim[0]; };
  const durdur = () => { if (durum !== 'don' || !run) return; durum = 'yavas'; yavas = 0; };
  cv.onpointerdown = e => { e.preventDefault(); durdur(); };
  $('cDur').onclick = durdur;
  const kd = e => { if (e.code === 'Space') { e.preventDefault(); durdur(); } };
  document.addEventListener('keydown', kd);
  const temizle = () => document.removeEventListener('keydown', kd);
  hiz = turHizi();
  const ciz = () => {
    x.clearRect(0, 0, S2, S2); x.fillStyle = '#0E1330'; x.fillRect(0, 0, S2, S2);
    dilim.forEach((d, i) => {
      x.beginPath(); x.moveTo(C, C); x.arc(C, C, Rr, aci + d.a, aci + d.z); x.closePath(); x.fillStyle = RENK[i]; x.fill();
      x.strokeStyle = '#0B0F1E'; x.lineWidth = 2; x.stroke();
      const m = aci + (d.a + d.z) / 2; x.save(); x.translate(C + Math.cos(m) * Rr * .7, C + Math.sin(m) * Rr * .7); x.rotate(m + Math.PI / 2);
      x.fillStyle = [1, 3, 6].includes(i) ? '#ECEBF5' : '#0B0F1E';   // koyu dilimde açık yazı
      x.font = '700 20px Cinzel, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.v, 0, 0); x.restore();
    });
    x.beginPath(); x.arc(C, C, 26, 0, 6.28); x.fillStyle = '#0B0F1E'; x.fill(); x.strokeStyle = '#E8B75A'; x.lineWidth = 3; x.stroke();   // ortadaki gezegen
    x.beginPath(); x.ellipse(C, C, 40, 10, -.4, 0, 6.28); x.strokeStyle = '#E8B75A88'; x.lineWidth = 2; x.stroke();
    x.beginPath(); x.moveTo(C - 12, 6); x.lineTo(C + 12, 6); x.lineTo(C, 30); x.closePath(); x.fillStyle = '#ECEBF5'; x.fill();   // ok (üstte)
    if (son != null) { x.font = '700 22px Inter, sans-serif'; x.fillStyle = son ? '#E8B75A' : '#C9C3FF'; x.textAlign = 'center'; x.fillText('+' + son, C, C + 6); }
    setInfo(`Tur ${Math.min(tur + 1, CARK_TUR)} / ${CARK_TUR}`, puan + ' puan');
  };
  const loop = () => {
    if (!run) return;
    if (durum === 'don') aci += hiz;
    else if (durum === 'yavas') { yavas++; aci += hiz * Math.max(0, 1 - yavas / 10); if (yavas >= 10) {   // kısa fren: dokunduğun an neredeyse durduğu yer
      const d = okDilim(); son = d.v; puan += d.v; durum = 'bekle'; tur++; $('cDur').disabled = true;
      setTimeout(() => { if (!run) return; if (tur >= CARK_TUR) { run = false; temizle(); ciz(); finishGame('cark', puan, puan >= GAMES.find(q => q[0] === 'cark')[5], `${CARK_TUR} turda ${puan} puan. `); return; } son = null; hiz = turHizi(); durum = 'don'; if ($('cDur')) $('cDur').disabled = false; }, 1100);
    } }
    ciz();
    if (run) raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  g.stop = () => { run = false; cancelAnimationFrame(raf); temizle(); };
};
