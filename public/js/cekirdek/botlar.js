// ---------- Bot zekâsı (basit) ----------
function botJudge(text) {
  const low = ' ' + text.toLocaleLowerCase('tr') + ' ';
  const words = text.trim().split(/\s+/).length;
  const recent = (S.me.sent || []).filter(t => now() - t < 5 * 60000).length;
  const k = [];
  if (words >= 3) k.push('kat');
  if (POLITE.some(p => low.includes(p)) || (words >= 4 && text !== text.toLocaleUpperCase('tr'))) k.push('kib');
  k.push('say');
  if (words >= 6 || text.includes('?') || S.bots.some(b => low.includes(b.nick.toLocaleLowerCase('tr')))) k.push('aki');
  if (recent >= 3) k.push('akt');
  if (k.length > 1 && Math.random() < .25) k.splice(Math.floor(Math.random() * k.length), 1);
  return k;
}
function botsInBalloon(b) { return [...new Set(b.msgs.map(m => m.from))].filter(n => bot(n)); }

// Botlar galaksideki 50 adımlık sohbetlerden birini bir adım ilerletir (konu-oku.js)
function botTick() {
  if (!S.me || document.hidden) return;
  const gx = S.gx || 'ana'; genelB(gx);
  const cv = rnd(S.conv[gx] || []); if (!cv) return;
  const m = sohbetAdim(gx, cv);
  if (!m) return;
  save(); if (S.tab === 'meydan') renderMain(); renderHead();
  // botlar zaman zaman birbirini puanlar (seviyeler hareketlensin)
  const others = cv.ppl.filter(n => n !== m.from);
  if (Math.random() < .3 && others.length) {
    const g = rnd(others);
    applyRating(g, m.from, CRIT.map(c => c[0]).filter(() => Math.random() < .7).slice(0, 4).concat(['kat']).filter((v,i,a)=>a.indexOf(v)===i), null);
  }
}
let timer;
const SPEEDS = {yavas:[11000,16000], normal:[6000,10000], hizli:[2500,4000]};
function schedule() {
  clearTimeout(timer);
  if (typeof CANLI !== 'undefined' && CANLI) return;   // canlı meydanda bot yok (canli.js)
  const [a, z] = SPEEDS[S.speed] || SPEEDS.normal;
  timer = setTimeout(() => { botTick(); schedule(); }, a + Math.random() * (z - a));
}
