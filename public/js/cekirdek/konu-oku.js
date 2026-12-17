// ---------- Genel akış, konu okuma ve balonun kendiliğinden doğması (Kural 8, Ali kararı) ----------
// Meydanda hazır balon yok. Herkes önce Genel akışta konuşur. Sistem her mesajı okur ve bir konuya bağlar.
// Aynı konuyu son 60 dakikada KONU_ESIK (5) farklı kişi konuşunca o konunun balonu açılır,
// o konudaki mesajlar balona taşınır. Sonraki mesajlar doğrudan balona gider.
const normal = s => ' ' + String(s || '').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşüâîû]+/g, ' ') + ' ';
// Bir kişinin bu galaksideki son 15 dakikadaki konusu (anahtar kelime yoksa bağlam için)
function sonKonu(n, gx) {
  let best = null, bt = now() - 15 * 60000;
  S.balloons.forEach(b => { if ((b.gx || 'ana') === gx) b.msgs.forEach(m => { if (m.from === n && m.k && m.t > bt) { bt = m.t; best = m.k; } }); });
  return best;
}
// Mesajı oku: en çok anahtar kelimesi geçen konu. Yoksa ya da berabereyse seslenilen kişinin, sonra yazanın son konusu.
function konuOku(m, gx, kelime) {   // kelime: true ise yalnızca anahtar kelimeye bakılır
  const low = normal(m.text);
  let top = 0, best = [];
  TOPICS.filter(t => t.gx === gx && t.kw).forEach(t => {
    const n = t.kw.filter(k => low.includes(' ' + k)).length;
    if (n > top) { top = n; best = [t.id]; } else if (n && n === top) best.push(t.id);
  });
  if (best.length === 1) return best[0];
  if (kelime) return null;
  const adlar = [S.me, ...S.bots].filter(p => p && p.nick !== m.from).map(p => p.nick).filter(n => low.includes(normal(n)));
  for (const n of [...adlar, m.from]) { const k = sonKonu(n, gx); if (k && (!best.length || best.includes(k))) return k; }
  return best[0] || null;
}
const hedefB = (k, gx) => k ? S.balloons.find(b => !b.closed && !b.genel && b.topic === k && (b.gx || 'ana') === (gx || S.gx || 'ana')) : null;
// Galaksinin Genel akışı (her galakside bir tane, hiç kapanmaz)
function genelB(gx) {
  gx = gx || S.gx || 'ana';
  let g = S.balloons.find(b => b.genel && b.gx === gx);
  if (!g) { g = {id: 'g-' + gx, gx, genel: true, title: 'Genel', opened: now(), msgs: []}; S.balloons.push(g); }
  S.conv = S.conv || {};
  if (!S.conv[gx]) { S.conv[gx] = []; if (!(typeof CANLI !== 'undefined' && CANLI)) tohumla(gx); }
  return g;
}
// Genel akışta konu sayımı: {konu: Set(kişiler)}
function konuSay(g) {
  const t = now(), say = {};
  g.msgs.forEach(m => { if (!m.sys && m.k && t - m.t < KONU_PENCERE) (say[m.k] = say[m.k] || new Set()).add(m.from); });
  return say;
}
function balonKontrol(g) {
  const say = konuSay(g);
  for (const k in say) if (say[k].size >= KONU_ESIK && !hedefB(k, g.gx)) balonAc(g, k, [...say[k]]);
}
function balonAc(g, k, kisiler) {
  const t = now(), title = konuAd(k);
  const b = {id: 'n' + (S.seq++), gx: g.gx, topic: k, title, opened: t, msgs: g.msgs.filter(m => m.k === k && !m.sys)};
  g.msgs = g.msgs.filter(m => !(m.k === k && !m.sys));
  b.msgs.push({id: 'm' + (S.seq++), sys: true, t, text: `“${title}” balonu açıldı: Genel akışta ${kisiler.length} kişi (${kisiler.join(', ')}) bu konuyu konuştu.`});
  S.balloons.push(b);
  S.log.unshift({t, k: 'out', txt: `Yeni balon açıldı: “${title}”`, calc: `Genel akışta ${kisiler.length} farklı kişi aynı konuyu konuştu (eşik ${KONU_ESIK})`});
  if (S.me && g.gx === (S.gx || 'ana')) toast(`${kisiler.length} kişi aynı konuyu konuştu, “${esc(title)}” balonu açıldı.`);
}
// ---------- Bot sohbetleri: her biri 50 adım ----------
const TEPKI = ['{x}, {k} konusunda sana katılıyorum.','Ben de {k} hakkında aynısını düşünüyordum.','{k} deyince aklıma hep güzel anılar geliyor.','{x}, {k} hakkında bir şey sorabilir miyim?','Bu {k} meselesi uzun konuşulur :)','{k} konusunda en iyi öneriyi {x} verir bence.','Ben {k} konusunda biraz acemiyim, anlatır mısınız?','{x}, {k} için güzel bir fikrin var mı?','Haha {x}, {k} deyince bende de aynısı oldu.','{k} sohbeti olunca buraya hemen geliyorum.','Herkesin {k} deneyimi farklı, dinlemesi güzel.','{x}, bu {k} sohbetini kaçırmak istemedim.'];
// Yazılmış senaryo yoksa (diğer galaksiler) konunun kendi cümleleri ve genel tepkilerle 50 adım kurulur
function senaryo(tp) {
  if (SENARYO[tp.id]) return SENARYO[tp.id];
  const L = tp.lines || [], k = (tp.kw || [''])[0];
  return Array.from({length: SOHBET_ADIM}, (_, i) => i < L.length ? L[i] : i % 4 === 0 ? L[(i / 4) % L.length] : TEPKI[(i * 7) % TEPKI.length].replace('{k}', k));
}
function sohbetBaslat(gx) {
  const aktif = S.conv[gx].map(c => c.k), son = (S.convSon || {})[gx] || [];
  const pool = TOPICS.filter(t => t.gx === gx && !aktif.includes(t.id));
  if (!pool.length) return false;
  const taze = pool.filter(t => !son.includes(t.id));
  S.conv[gx].push({k: rnd(taze.length ? taze : pool).id, i: 0, ppl: [], son: null});
  return true;
}
function sohbetAdim(gx, cv, t) {
  const tp = TOPICS.find(x => x.id === cv.k), lines = senaryo(tp);
  let from;
  if (cv.ppl.length < 2 || cv.i % KATILMA === 0) {   // yeni biri sohbete katılır
    const bos = [...(tp.who || []), ...S.bots.map(b => b.nick)].filter(n => bot(n) && !cv.ppl.includes(n) && !botSilenced(n));
    if (bos.length) { from = cv.ppl.length < 2 && tp.who ? bos[0] : rnd(bos); cv.ppl.push(from); }
  }
  if (!from) from = rnd(cv.ppl.filter(n => n !== cv.son && !botSilenced(n)).concat(cv.ppl.length < 2 ? cv.ppl : []));
  if (!from) return null;
  const diger = cv.son && cv.son !== from ? cv.son : rnd(cv.ppl.filter(n => n !== from).concat(S.bots.map(b => b.nick).filter(n => n !== from)));
  const text = lines[cv.i].replace('{x}', diger);
  cv.i++; cv.son = from;
  const m = ekle(hedefB(cv.k, gx) || genelB(gx), {from, text, t});
  if (cv.i >= lines.length) {   // sohbet bitti: yerine başka bir konu başlar
    S.conv[gx] = S.conv[gx].filter(c => c !== cv);
    S.convSon = S.convSon || {}; S.convSon[gx] = [cv.k, ...(S.convSon[gx] || [])].slice(0, 3);
    sohbetBaslat(gx);
  }
  return m;
}
// Galaksiye ilk girişte Genel akış boş görünmesin: sohbetlerin ilk 5 adımı birkaç dakika geriye tarihli yazılır
function tohumla(gx) {
  while (S.conv[gx].length < PARALEL && sohbetBaslat(gx));
  const t0 = now() - 6 * 60000; let n = 0;
  for (let i = 0; i < 5; i++) S.conv[gx].forEach(cv => sohbetAdim(gx, cv, t0 + (n++) * 35000));
}
