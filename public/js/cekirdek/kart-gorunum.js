// ---------- Kart görünümü: eşya fiyatları, kart resmi, sahne, başarımlar (Kural 11, 16, 17) ----------
const EFFECT_LV = 5;                       // Kural 11
const DAILY_DUST = 40;                     // TAHMİN: günlük toplama oyunundan en fazla bu kadar toz (Kural 16)
const TOPLAMA_YILDIZ = 2;                  // TAHMİN: günlük toplamada yıldız başına toz
const SHOP_DUST = [                        // TAHMİN: süs eşyaları ve fiyatları
  ['parilti','Yıldız parıltısı','Kartında yanıp sönen yıldızlar',40],
  ['kar','Kar taneleri','Kış dönemine özel, mevsimlik',30],
  ['nebula','Nebula arka planı','Kartın arkasında renkli bulut',60],
  ['kuyruk','Kuyruklu yıldız','Kartından geçen kuyruklu yıldız',80]
];
const SHOP_GP = [                          // Kural 17: yalnızca gelişim puanıyla; fiyatlar TAHMİN
  ['kanat','Kanat','Avatarının arkasında kanatlar',3,0],
  ['aura','Aura','Avatarının çevresinde ışık',2,0],
  ['cerceve','Altın çerçeve','Kartının kenarı altın olur',2,0],
  ['oda','Kendi odan','Kendi sohbet odanı kurarsın',5,21]
];
const inv = () => (S.me.inv = S.me.inv || {});
const eq = () => (S.me.eq = S.me.eq || {});
let CID = 0;
function cardPic(p) {
  const u = 'c' + (++CID);
  const [c, l] = HUES[p.av % 5], e = p.eq || {}, o = p.inv || {};
  let extra = '';
  if (p.race === 'elf') extra = `<path d="M13 22 L5 13 L15 19 Z M35 22 L43 13 L33 19 Z" fill="${l}"/>`;
  if (p.race === 'kadim') extra = `<ellipse cx="24" cy="9" rx="11" ry="3" fill="none" stroke="${l}" stroke-width="1.6"/><circle cx="24" cy="19" r="1.8" fill="${c}"/>`;
  const st = [[40,30],[90,70],[330,40],[360,120],[60,190],[300,210],[150,24],[250,60],[110,140],[372,200],[20,110],[220,236]];
  let fx = '';
  if (e.fx === 'parilti') fx = st.map(([x, y], i) => `<path class="${i % 2 ? 'tw' : 'tw2'}" d="M${x} ${y-6}L${x+1.5} ${y-1.5}L${x+6} ${y}L${x+1.5} ${y+1.5}L${x} ${y+6}L${x-1.5} ${y+1.5}L${x-6} ${y}L${x-1.5} ${y-1.5}Z" fill="#F7E2B5"/>`).join('');
  if (e.fx === 'kar') fx = `<g class="fall">${[0, 270].map(dy => st.map(([x, y]) => `<circle cx="${x}" cy="${y + dy}" r="2.2" fill="#fff" opacity=".8"/>`).join('')).join('')}</g>`;
  if (e.fx === 'kuyruk') fx = `<g class="com"><line x1="0" y1="0" x2="-70" y2="-34" stroke="#F7E2B5" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle r="3.5" fill="#fff"/></g>`;
  const bg = e.fx === 'nebula' ? 'url(#${u}n)' : '#0E1330';
  return `<svg viewBox="0 0 400 260" aria-hidden="true"><defs>
    <radialGradient id="${u}n" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#5B3AA8"/><stop offset=".5" stop-color="#2A1E5A"/><stop offset="1" stop-color="#0E1330"/></radialGradient>
    <radialGradient id="${u}a" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${l}" stop-opacity=".7"/><stop offset="1" stop-color="${l}" stop-opacity="0"/></radialGradient></defs>
    <image href="${IMG(`kart-sahne-${p.race}.jpg`)}" width="400" height="260" preserveAspectRatio="xMidYMid slice"/>
    ${e.fx === 'nebula' ? '<rect width="400" height="260" fill="#6A3AD0" opacity=".28"/>' : ''}
    ${fx}
    ${e.aura && o.aura ? `<image href="${IMG('aura.png')}" x="90" y="20" width="220" height="220"/>` : ''}
    ${e.kanat && o.kanat ? `<image href="${IMG('kanat.png')}" x="24" y="40" width="352" height="176"/>` : ''}
    ${avImg(p.race, p.av, 140, 70, 120, u, c)}
  </svg>`;
}
// Botların kartı: eşyaları levellerine göre (örnek)
function gearOf(p) {
  if (p === S.me) return {e: eq(), o: inv()};
  const L = levelOf(p.xp), o = {}, e = {};
  if (L >= 5) { const k = SHOP_DUST[p.av % 4][0]; o[k] = 1; e.fx = k; }
  if (L >= 11) { o.aura = 1; e.aura = true; }
  if (L >= 21) { o.kanat = 1; e.kanat = true; o.cerceve = 1; e.cerceve = true; o.oda = 1; }
  return {e, o};
}
const QUOTES = {Nova:'Her sohbet yeni bir yıldız haritası.', Kaan:'Bir çay, iki laf, üç yeni dost.', Selin:'Önce dinle, sonra konuş.', Orun:'Kadim olan sabırlıdır.', Mira:'Daha yeni geldim ama burayı sevdim.', Tarvos:'Meydan herkesin, saygı hepimizin.'};
const CLANS = {Nova:'Yıldız Yolcuları', Tarvos:'Yıldız Yolcuları', Orun:'Kadim Halka'};
const CRIT_ICON = {
  kat:'<path d="M4 6h16v10H9l-5 4z"/>',
  kib:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  say:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>',
  aki:'<path d="M3 12c3-4 6-4 9 0s6 4 9 0"/><path d="M3 17c3-4 6-4 9 0s6 4 9 0"/>',
  akt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'
};
const ACH = [
  ['ilk','İlk söz','Meydana ilk mesajını yazdı', (p) => p !== S.me || p.first],
  ['puan','İlk alkış','İlk puanını aldı', (p, L, c) => c.rcv > 0],
  ['lv5','Parlayan kart','Level 5', (p, L) => L >= 5],
  ['cok','Sevilen ses','25 kez puanlandı', (p, L, c) => c.rcv >= 25],
  ['set','Settler','Level 11', (p, L) => L >= 11],
  ['kasif','Balon gezgini','3 farklı balonda konuştu', (p) => S.balloons.filter(b => !b.genel && b.msgs.some(m => m.from === p.nick)).length >= 3],
  ['eld','Elder','Level 21', (p, L) => L >= 21]
];
function critOf(p) {
  if (p === S.me) { const c = p.crit || {}; return {c, rcv: p.recv || 0, pts: p.pts || 0}; }
  const L = levelOf(p.xp), c = {};
  CRIT.forEach(([k], i) => { c[k] = Math.round(L * 5 * (.55 + ((p.nick.charCodeAt(0) * (i + 3)) % 40) / 100)) + ((p.crit || {})[k] || 0); });
  const rcv = Math.round(L * 6.5) + (p.rcv || 0);
  return {c, rcv, pts: Math.round(p.xp * .9)};
}
function emblem(race) { return `<img src="${IMG(`amblem-${race}.png`)}" width="54" height="54" alt="" style="flex:none">`; }
let PF_TAB = 'gelisim';
const RING_COL = ['#4F8DF5','#3CCB8C','#E8B75A','#A98BFF','#F27B4B'];
const IC = {
  back:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  gear:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
  share:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
  pen:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>',
  crown:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#B9AEFF" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',
  person:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#F7E2B5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-6 15-6 16 0z"/></svg>',
  galaxy:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#E8B75A" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9M21 12a9 9 0 0 1-9 9M12 21a9 9 0 0 1-9-9M3 12a9 9 0 0 1 9-9" stroke-dasharray="4 3"/></svg>',
  bubble:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#B9AEFF" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16v10H9l-5 4z"/></svg>'
};
function laurel() {
  return `<svg viewBox="0 0 100 110" width="86" height="94" aria-hidden="true"><g fill="none" stroke="#E8B75A" stroke-width="2.4" stroke-linecap="round">${[0,1,2,3,4,5].map(i => `<path d="M${22 - i} ${86 - i * 12} q-10 -6 -6 -16"/><path d="M${78 + i} ${86 - i * 12} q10 -6 6 -16"/>`).join('')}<path d="M24 90 Q50 108 76 90"/></g><path d="M50 14 L56 46 L86 54 L56 62 L50 96 L44 62 L14 54 L44 46 Z" fill="#B9AEFF"/><path d="M50 30 L53 50 L70 54 L53 58 L50 78 L47 58 L30 54 L47 50 Z" fill="#fff"/></svg>`;
}
function heroScene(p, e, o) {
  const [c, l] = HUES[p.av % 5], u = 'h' + (++CID);
  let extra = '';
  if (p.race === 'elf') extra = `<path d="M13 22 L5 13 L15 19 Z M35 22 L43 13 L33 19 Z" fill="${l}"/>`;
  if (p.race === 'kadim') extra = `<ellipse cx="24" cy="9" rx="11" ry="3" fill="none" stroke="${l}" stroke-width="1.6"/><circle cx="24" cy="19" r="1.8" fill="${c}"/>`;
  let seed = 3; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({length: 90}, () => `<circle cx="${(rr() * 1200).toFixed(0)}" cy="${(rr() * 520).toFixed(0)}" r="${(rr() * 1.6 + .4).toFixed(1)}" fill="#fff" opacity="${(rr() * .6 + .3).toFixed(2)}"/>`).join('');
  const spires = [[560,330,40],[610,240,46],[660,150,52],[720,260,44],[770,200,40],[820,300,36],[870,340,30],[500,380,30],[930,380,28]].map(([x, y, w]) => `<path d="M${x - w / 2} 640 V${y + 60} L${x} ${y} L${x + w / 2} ${y + 60} V640 Z"/>`).join('');
  const win = Array.from({length: 28}, (_, i) => `<rect x="${520 + (i * 53) % 420}" y="${360 + (i * 37) % 220}" width="5" height="9" fill="#F7E2B5" opacity=".75"/>`).join('');
  const sp = [[120,120],[300,90],[980,120],[1100,260],[180,420],[1040,470],[420,60],[860,70],[60,300],[1150,90]];
  let fx = '';
  if (e.fx === 'parilti') fx = sp.map(([x, y], i) => `<path class="${i % 2 ? 'tw' : 'tw2'}" d="M${x} ${y-12}L${x+3} ${y-3}L${x+12} ${y}L${x+3} ${y+3}L${x} ${y+12}L${x-3} ${y+3}L${x-12} ${y}L${x-3} ${y-3}Z" fill="#F7E2B5"/>`).join('');
  if (e.fx === 'kar') fx = `<g class="fall" style="animation-duration:9s">${[0, 270].map(dy => sp.concat(sp.map(([x, y]) => [x + 60, y + 140])).map(([x, y]) => `<circle cx="${x}" cy="${y + dy}" r="3" fill="#fff" opacity=".8"/>`).join('')).join('')}</g>`;
  if (e.fx === 'kuyruk') fx = `<g class="com" style="animation-duration:5s"><line x1="0" y1="0" x2="-140" y2="-60" stroke="#F7E2B5" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle r="5" fill="#fff"/></g>`;
  return `<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.fx === 'nebula' ? '#3B2380' : '#1A1F55'}"/><stop offset=".6" stop-color="#2A2F78"/><stop offset="1" stop-color="#0B0F1E"/></linearGradient>
    <radialGradient id="${u}m" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#E9E6FF"/><stop offset=".62" stop-color="#C9C3FF" stop-opacity=".5"/><stop offset="1" stop-color="#C9C3FF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}a" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${l}" stop-opacity=".75"/><stop offset="1" stop-color="${l}" stop-opacity="0"/></radialGradient></defs>
    <image href="${IMG(`kart-sahne-${p.race}.jpg`)}" width="1200" height="800" preserveAspectRatio="xMidYMid slice"/>
    ${e.fx === 'nebula' ? '<rect width="1200" height="800" fill="#6A3AD0" opacity=".28" style="mix-blend-mode:screen"/>' : ''}
    ${fx}
    ${e.aura && o.aura ? `<image href="${IMG('aura.png')}" x="-10" y="120" width="520" height="520"/>` : ''}
    ${e.kanat && o.kanat ? `<image href="${IMG('kanat.png')}" x="-131" y="182" width="774" height="387"/>` : ''}
    ${avImg(p.race, p.av, 70, 200, 360, u, c)}
  </svg>`;
}
