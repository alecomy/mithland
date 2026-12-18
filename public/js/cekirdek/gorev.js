// ---------- İlerleme hissi: her levelda küçük süs, günlük görevler ve seri (Ali isteği, 2026-12-16) ----------
// Süsler yalnızca görünümdür, XP vermez (Kural 16, 17). Görevler yıldız tozu verir, XP vermez. Sayılar TAHMİN.
// Her level kendi mesaj kenarı tonunu açar (Lv 1-30). Profil > Süslerin'den seçilir.
const TONLAR = [[1,'Gece moru','#3A3F74'],[2,'Ay ışığı','#9FA8DA'],[3,'Deniz mavisi','#4FC3D9'],[4,'Nane','#7FD68A'],[5,'Gün batımı','#F0A06B'],[6,'Lavanta','#B39DDB'],[7,'Mercan','#F07F7F'],
  [8,'Buz','#BFEFF7'],[9,'Yosun','#8BC34A'],[10,'Altın tozu','#E8B75A'],[11,'Settler yeşili','#43A08A'],[12,'Kehribar','#FFB300'],[13,'Gül','#F07FA8'],[14,'Okyanus','#1E88E5'],
  [15,'Nebula','#8F7CFF'],[16,'Bakır','#C87533'],[17,'Zümrüt','#2EBF7F'],[18,'Safir','#3D5AFE'],[19,'Yakut','#E0405A'],[20,'Gümüş','#CFD8DC'],[21,'Elder altını','#FFD54F'],
  [22,'Kuzey ışığı','#64FFDA'],[23,'Kızıl dev','#FF7043'],[24,'Pulsar','#18FFFF'],[25,'Kuyruklu yıldız','#F7E2B5'],[26,'Kara delik','#7C4DFF'],[27,'Süpernova','#FF4081'],
  [28,'Galaksi','#B388FF'],[29,'Yıldız tozu','#FFE57F'],[30,'Kadim ışık','#FFFFFF']];
const tonRenk = L => (TONLAR.find(t => t[0] === +L) || TONLAR[0])[2];
const levelSusu = L => TONLAR.find(t => t[0] === L);
// Günlük görevler: her gün havuzdan 3 tanesi seçilir. Görev başı 10 toz, üçü bitince seri bir artar (seri başına +5, en fazla +35)
const GOREV_TOZ = 10, SERI_TOZ = 5, SERI_UST = 7;
const GOREVLER = {
  balon3: ['3 farklı yerde yaz (Genel dahil)', 3], kibar: ['Birine kibar bir söz söyle', 1], seslen: ['Birine ismiyle seslen', 1],
  mesaj5: ['5 mesaj yaz', 5], puan: ['Bir mesajı puanla', 1], tepki: ['Bir mesaja tepki ver', 1], oyun: ['Bir oyun oyna', 1]
};
function gunGorev() {
  const g = S.me.gv;
  if (g && g.day === S.day) return g;
  const ks = Object.keys(GOREVLER), sec = [];
  let seed = S.day * 7919 + S.me.nick.length; while (sec.length < 3) { seed = (seed * 16807) % 2147483647; const k = ks[seed % ks.length]; if (!sec.includes(k)) sec.push(k); }
  return S.me.gv = {day: S.day, ids: sec, n: {}, yer: [], bitti: {}, tamam: false};
}
function gorevIsle(tur, d = {}) {
  if (!S.me || S.me.misafir || CANLI) return;   // canlıda görevleri sunucu sayar (Gelişim sayfası, sunucu/ilerleme.js)
  const g = gunGorev(), art = k => { g.n[k] = (g.n[k] || 0) + 1; };
  if (tur === 'mesaj') {
    art('mesaj5');
    if (d.b && !g.yer.includes(d.b.id)) { g.yer.push(d.b.id); g.n.balon3 = g.yer.length; }
    if (d.text && POLITE.some(p => (' ' + d.text.toLocaleLowerCase('tr') + ' ').includes(p))) art('kibar');
    if (d.target) art('seslen');
  } else art(tur);
  g.ids.forEach(k => { if (!g.bitti[k] && (g.n[k] || 0) >= GOREVLER[k][1]) {
    g.bitti[k] = true; S.me.dust += GOREV_TOZ; toast(`Günlük görev tamam: ${esc(GOREVLER[k][0])} · <b>+✦ ${GOREV_TOZ}</b>`, 'gold');
    S.log.unshift({t: now(), k: 'in', txt: `Günlük görev: ${GOREVLER[k][0]}`, calc: `+${GOREV_TOZ} yıldız tozu`});
  } });
  if (!g.tamam && g.ids.every(k => g.bitti[k])) {
    g.tamam = true; const s = S.me.seri || {n: 0, gun: 0};
    s.n = s.gun === S.day - 1 ? s.n + 1 : 1; s.gun = S.day; S.me.seri = s;
    const bonus = SERI_TOZ * Math.min(s.n, SERI_UST); S.me.dust += bonus;
    toast(`Bugünkü görevlerin bitti! Seri: <b>${s.n} gün</b> · +✦ ${bonus}`, 'gold');
    S.log.unshift({t: now(), k: 'in', txt: `Görev serisi: ${s.n} gün`, calc: `+${bonus} yıldız tozu (seri × ${SERI_TOZ}, en fazla ${SERI_UST} gün sayılır)`});
  }
  save();
}
// Profil'de gösterilen kart: görevler, seri ve süs seçimi
function gorevKarti() {
  const g = gunGorev(), s = S.me.seri || {n: 0, gun: 0}, L = levelOf(S.me.xp), seri = s.gun >= S.day - 1 ? s.n : 0;
  return (CANLI ? `<div class="card"><h2>Gelişim</h2><p class="note" style="margin:0 0 8px">Günlük ve haftalık görevler, rozetler, unvanlar ve yetenekler Gelişim sayfasında.</p><div class="btns"><button class="btn" onclick="S.sub='ilerleme';save();renderMain()">Gelişim'e git</button></div></div>` : `<div class="card"><h2>Günlük görevler</h2><p class="note" style="margin:0 0 8px">Görev başı ✦ ${GOREV_TOZ}. Üçü bitince serin bir artar. Seri: <b style="color:var(--gold)">${seri} gün</b></p>
    <ul class="list">${g.ids.map(k => `<li class="${g.bitti[k] ? 'on' : 'off'}"><span style="flex:1">${g.bitti[k] ? '✓ ' : ''}${esc(GOREVLER[k][0])}</span><b>${Math.min(g.n[k] || 0, GOREVLER[k][1])} / ${GOREVLER[k][1]}</b></li>`).join('')}</ul></div>`) + `
    <div class="card"><h2>Süslerin</h2><p class="note" style="margin:0 0 8px">Her level mesaj kenarın için yeni bir ton açar. Yalnızca görünüm; XP vermez.</p>
    <div class="seg" role="group" aria-label="Mesaj tonu">${TONLAR.filter(t => t[0] <= Math.max(1, L)).map(([l, ad, r]) => `<button data-ton="${l}" aria-pressed="${(S.me.ton || 1) === l}"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${r};margin-inline-end:6px"></span>${esc(ad)}</button>`).join('')}</div>
    ${Math.max(1, L) < 30 ? `<p class="note" style="margin:8px 0 0">Level ${Math.max(1, L) + 1} olunca: ${esc(levelSusu(Math.max(1, L) + 1)[1])}</p>` : ''}</div>`;
}
function gorevBagla(main) {
  main.querySelectorAll('[data-ton]').forEach(b => b.onclick = () => { S.me.ton = +b.dataset.ton; save(); renderMain(); toast('Mesaj tonun değişti.'); });
}
