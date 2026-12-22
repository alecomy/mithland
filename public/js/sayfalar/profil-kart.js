// ---------- Profil kartını paylaş (Ali isteği, 2026-12-22) ----------
// Kartın 1200×630 resmi tarayıcıda çizilir (canvas); telefonda paylaşım menüsü açılır, bilgisayarda PNG olarak iner.
// Sunucuya bir şey gitmez. Görseller sitenin kendi dosyaları: kart sahnesi, avatar, varsa aura ve kanat.
const resimYukle = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function kartResmi() {
  const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), L = levelOf(S.me.xp), [ad] = stage(L), e = eq(), o = inv();
  try { await document.fonts.load('700 64px Cinzel'); } catch (er) {}
  const sahne = await resimYukle(IMG(`kart-sahne-${S.me.race}.jpg`));
  const k = Math.max(W / sahne.width, H / sahne.height);   // kapla (cover)
  x.drawImage(sahne, (W - sahne.width * k) / 2, (H - sahne.height * k) / 2, sahne.width * k, sahne.height * k);
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#070A16cc'); g.addColorStop(.45, '#070A1699'); g.addColorStop(1, '#070A16ee');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cx = 300, cy = 315, r = 170;
  if (e.aura && o.aura) try { x.drawImage(await resimYukle(IMG('aura.png')), cx - 260, cy - 260, 520, 520); } catch (er) {}
  if (e.kanat && o.kanat) try { x.drawImage(await resimYukle(IMG('kanat.png')), cx - 380, cy - 190, 760, 380); } catch (er) {}
  const avatar = await resimYukle(IMG(`avatar-${S.me.race}-${S.me.av % 5 + 1}.png`));
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip(); x.drawImage(avatar, cx - r, cy - r, r * 2, r * 2); x.restore();
  x.lineWidth = 8; x.strokeStyle = HUES[S.me.av % 5][0]; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  const n = susBul((e.nick && o[e.nick]) ? e.nick : '');
  x.fillStyle = n ? n[6] : '#F7E2B5'; x.font = '700 72px Cinzel, Georgia, serif'; x.textBaseline = 'alphabetic';
  x.fillText(S.me.nick, 540, 250, 620);
  x.fillStyle = '#E9E3FF'; x.font = '600 40px Inter, system-ui, sans-serif';
  x.fillText(`${ad} · Level ${L}`, 540, 320);
  x.fillStyle = '#B9AEFF'; x.font = '500 30px Inter, system-ui, sans-serif';
  x.fillText({insan: 'İnsan', elf: 'Elf', kadim: 'Kadim'}[S.me.race] || '', 540, 372);
  x.fillStyle = '#F7D88A'; x.font = '700 34px Cinzel, Georgia, serif'; x.fillText('Mithland', 540, 520);
  x.fillStyle = '#E9E3FF'; x.font = '500 26px Inter, system-ui, sans-serif'; x.fillText('mithland.com · yeni nesil Türkçe sohbet', 540, 562);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
async function kartPaylas(btn) {
  if (btn) btn.disabled = true;
  try {
    const blob = await kartResmi(), ad = `mithland-${S.me.nick}.png`, dosya = new File([blob], ad, {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [dosya]})) {
      try { await navigator.share({files: [dosya], title: 'Mithland kartım', text: `Mithland'da ${S.me.nick} · mithland.com`}); } catch (er) { if (er.name !== 'AbortError') throw er; }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Kartın resim olarak indirildi.', 'gold');
    }
  } catch (er) { toast('Kart resmi hazırlanamadı.', 'red'); }
  if (btn) btn.disabled = false;
}
