// ---------- Kişiler: arkadaşlar, istekler, arkadaş edin, klanlar (Kural 15, 22) ----------
const fr = () => (S.fr = S.fr || {});
const friends = () => Object.keys(fr()).filter(n => fr()[n] === 'friend');
function friendReq(n) {    // sohbet ettiğin bot bazen arkadaşlık isteği yollar
  if (!S.me || fr()[n] || S.dm[n]?.st === 'blocked' || Math.random() > .3) return;
  fr()[n] = 'in'; save(); toast(`${esc(n)} sana arkadaşlık isteği gönderdi. Kişiler sekmesinden bakabilirsin.`, 'gold'); renderTabs();
}
const CLAN_DEF = [   // [ad, kurucu, en düşük başvuru levelı, gezegen, bayrak rengi]
  ['Yıldız Yolcuları','Nova',11,'Gezgin gezegeni','#4FC3D9'],
  ['Kadim Halka','Orun',15,'Halka gezegeni','#E8B75A']
];
const clanList = () => (S.clans = S.clans || CLAN_DEF.map(([name, founder, min, planet, color]) => ({name, founder, min, planet, color, members: Object.keys(CLANS).filter(n => CLANS[n] === name), apps: []})));
const clanOf = n => { const c = clanList().find(c => c.members.includes(n) || c.founder === n); return c ? c.name : null; };
const CLAN_SAME_W = .5;   // TAHMİN: aynı klandan gelen puan yarı ağırlıkta
function clanScore(c) {   // Kural 15.1: üyelerin katkı + çekim puanı ve meydana çektiği yeni kişi
  const mem = [c.founder, ...c.members.filter(m => m !== c.founder)];
  const kc = mem.reduce((t, n) => t + ((S.kc || {})[n] || (bot(n) ? (n.length * 53) % 140 + 40 : 0)), 0);
  const nw = mem.reduce((t, n) => t + ((S.kcNew || {})[n] || (bot(n) ? n.length % 4 : 0)), 0);
  return {kc, nw, total: kc + nw * 25};
}
