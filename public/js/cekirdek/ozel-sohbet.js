// ---------- Özel sohbet (Kural 10, 10.1) ----------
const dmOpenCount = () => Object.values(S.dm).filter(d => d.st === 'open' || d.st === 'pending').length;
function inviteDM(n) {
  if (CANLI) return canliDavet(n);   // canli-sosyal.js
  if (dmOpenCount() >= dmLimit(levelOf(S.me.xp))) { toast('Aynı anda özel sohbet sınırına ulaştın.', 'red'); return; }
  S.dm[n] = {st:'pending', msgs:[]}; save(); renderAll();
  toast(`${esc(n)} kişisine özel sohbet daveti gönderildi.`);
  setTimeout(() => {
    if (S.dm[n]?.st !== 'pending') return;
    const ok = Math.random() < .85;
    S.dm[n].st = ok ? 'open' : 'declined';
    toast(ok ? `${esc(n)} özel sohbet davetini kabul etti. Mesajlar sekmesinden yazabilirsin.` : `${esc(n)} daveti reddetti.`, ok ? 'gold' : 'red');
    save(); renderAll();
  }, 1500 + Math.random() * 1500);
}
// Yeni özel mesaj: o sohbet açık değilse okunmamış sayacı artar (alt menüde Mesajlar'ın yanında görünür)
function yeniDM(who) {
  const d = S.dm[who]; if (!d) return;
  if (!(S.tab === 'mesaj' && S.dmSel === who)) { d.ok = (d.ok || 0) + 1; toast(`${esc(who)} sana özel mesaj yazdı.`); }
  save(); renderTabs(); if (S.tab === 'mesaj') renderMain();
}
