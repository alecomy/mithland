// ---------- Mağaza sayfası (Kural 16, 17) ----------
function sayfaCiz(main) {
  const L = levelOf(S.me.xp), o = inv(), e = eq(), canFx = L >= EFFECT_LV;
  const collected = S.me.dustDay === S.day;
  main.innerHTML = `<div class="pad">
    ${subNav()}
    <button class="thumb" id="thumb" aria-label="Kartını tam ekran aç"><div class="big" style="max-width:none;padding:12px;gap:8px;--fc:${e.cerceve && o.cerceve ? '#E8B75A' : '#8B7CF6'}"><div class="pic">${cardPic(S.me)}</div><div class="row"><span>Kartının şu anki hâli</span><span style="color:var(--vio2)">Tam ekran gör ›</span></div></div></button>
    <div class="stats"><div class="stat"><span>Yıldız tozu</span><b style="color:var(--gold)">✦ ${S.me.dust}</b></div><div class="stat"><span>Gelişim puanı</span><b>${S.me.gp}</b></div></div>
    <div class="card"><h2>Günlük yıldız tozu</h2><p class="note" style="margin:0 0 10px">Kural 16: günde bir kez 20 saniyelik toplama oyunu. Dokunduğun her yıldız ✦ ${TOPLAMA_YILDIZ} toz, en fazla ✦ ${DAILY_DUST}.</p><button class="btn" id="collect" ${collected ? 'disabled' : ''}>${collected ? 'Bugün topladın, yarın gel' : 'Yıldız tozu toplamaya başla'}</button></div>
    <div class="card"><h2>Kart efektleri</h2><p class="note" style="margin:0 0 10px">Yıldız tozuyla alınır. ${canFx ? 'Aynı anda bir efekt takabilirsin.' : `Level ${EFFECT_LV}'te açılır; şu an level ${L}'sin.`}</p>
      <div class="shop">${SHOP_DUST.map(([k, n, d, pr]) => `<div class="sk"><b>${n}</b><small>${d}</small><span class="pr2" style="color:var(--gold)">✦ ${pr}</span>${
        !canFx ? `<button class="btn ghost" disabled>Level ${EFFECT_LV}</button>`
        : o[k] ? `<button class="btn ${e.fx === k ? '' : 'ghost'}" data-fx="${k}">${e.fx === k ? 'Takılı · çıkar' : 'Tak'}</button>`
        : `<button class="btn ghost" data-bd="${k}" ${S.me.dust < pr ? 'disabled' : ''}>${S.me.dust < pr ? 'Yetersiz toz' : 'Satın al'}</button>`}</div>`).join('')}</div></div>
    <div class="card"><h2>Meydan süsleri</h2><p class="note" style="margin:0 0 10px">Yıldız tozuyla alınır, meydanda herkes görür. Her türden bir tane takabilirsin.</p>
      ${['balon', 'nick', 'sus'].map(y => `<h3 style="font-size:15px;margin:10px 0 6px">${SUS_YER[y]}</h3><div class="shop">${SHOP_SUS.filter(x => x[1] === y).map(([k, yer, n, d, pr, lv, deg]) => `<div class="sk"><b>${
        yer === 'balon' ? `<span class="sus-onizle" style="border-color:${deg}"></span>` : yer === 'nick' ? `<span style="color:${deg}">●</span>` : deg} ${esc(n)}</b><small>${esc(d)}</small><span class="pr2" style="color:var(--gold)">✦ ${pr}</span>${
        lv && L < lv ? `<button class="btn ghost" disabled>Level ${lv}</button>`
        : o[k] ? `<button class="btn ${e[yer] === k ? '' : 'ghost'}" data-sg="${yer}|${k}">${e[yer] === k ? 'Takılı · çıkar' : 'Tak'}</button>`
        : `<button class="btn ghost" data-sb="${k}" ${S.me.dust < pr ? 'disabled' : ''}>${S.me.dust < pr ? 'Yetersiz toz' : 'Satın al'}</button>`}</div>`).join('')}</div>`).join('')}</div>
    <div class="card"><h2>Gelişim eşyaları</h2><p class="note" style="margin:0 0 10px">Yalnızca level atlayınca kazanılan gelişim puanıyla alınır; yıldız tozuyla ya da parayla alınamaz (Kural 17).</p>
      <div class="shop">${SHOP_GP.map(([k, n, d, pr, lv]) => `<div class="sk"><b>${n}</b><small>${d}</small><span class="pr2" style="color:var(--vio2)">${pr} gelişim puanı</span>${
        lv && L < lv ? `<button class="btn ghost" disabled>Level ${lv}</button>`
        : o[k] ? (k === 'oda' ? '<button class="btn ghost" disabled>Sende var</button>' : `<button class="btn ${e[k] ? '' : 'ghost'}" data-eq="${k}">${e[k] ? 'Takılı · çıkar' : 'Tak'}</button>`)
        : `<button class="btn ghost" data-bg="${k}" ${S.me.gp < pr ? 'disabled' : ''}>${S.me.gp < pr ? 'Yetersiz puan' : 'Al'}</button>`}</div>`).join('')}</div></div>
  </div>`;
  bindSub();
  $('thumb').onclick = () => openCard();
  $('collect').onclick = () => { S.gunlukToz = true; S.sub = 'games'; S.game = 'toz'; save(); renderAll(); };   // oyunlar.html toplama oyununu açar
  // Canlıda alışveriş ve takma sunucuda (cuzdan.js, sunucu/toz.js); deneme kopyasında ve misafirde tarayıcıda
  const sunucu = TOZ_SUNUCUDA();
  main.querySelectorAll('[data-bd]').forEach(b => b.onclick = async () => { const it = SHOP_DUST.find(x => x[0] === b.dataset.bd); if (S.me.dust < it[3]) return;
    if (sunucu) { b.disabled = true; if (!(await canliMagazaAl(it[0]))) { b.disabled = false; return; } } else { S.me.dust -= it[3]; o[it[0]] = 1; e.fx = it[0]; }
    toast(`${esc(it[1])} alındı ve kartına takıldı.`, 'gold'); save(); renderAll(); });
  main.querySelectorAll('[data-fx]').forEach(b => b.onclick = async () => { const yeni = e.fx === b.dataset.fx ? null : b.dataset.fx;
    if (sunucu) await canliGiy('fx', yeni); else e.fx = yeni; save(); renderAll(); });
  main.querySelectorAll('[data-bg]').forEach(b => b.onclick = async () => { const it = SHOP_GP.find(x => x[0] === b.dataset.bg); if (S.me.gp < it[3]) return;
    if (sunucu) { b.disabled = true; if (!(await canliMagazaAl(it[0]))) { b.disabled = false; return; } } else { S.me.gp -= it[3]; o[it[0]] = 1; if (it[0] !== 'oda') e[it[0]] = true; }
    toast(`${esc(it[1])} senin oldu.`, 'gold'); save(); renderAll(); });
  // Meydan süsleri (susler.js): alınca kendi yerine takılır
  main.querySelectorAll('[data-sb]').forEach(b => b.onclick = async () => { const it = susBul(b.dataset.sb); if (!it || S.me.dust < it[4]) return;
    if (sunucu) { b.disabled = true; if (!(await canliMagazaAl(it[0]))) { b.disabled = false; return; } } else { S.me.dust -= it[4]; o[it[0]] = 1; e[it[1]] = it[0]; }
    toast(`${esc(it[2])} alındı ve takıldı. Meydanda herkes görür.`, 'gold'); save(); renderAll(); });
  main.querySelectorAll('[data-sg]').forEach(b => b.onclick = async () => { const [yer, k] = b.dataset.sg.split('|'), yeni = e[yer] === k ? null : k;
    if (sunucu) await canliGiy(yer, yeni); else e[yer] = yeni; save(); renderAll(); });
  main.querySelectorAll('[data-eq]').forEach(b => b.onclick = async () => { const k = b.dataset.eq;
    if (sunucu) await canliGiy(k, e[k] ? null : k); else e[k] = !e[k]; save(); renderAll(); });
}
