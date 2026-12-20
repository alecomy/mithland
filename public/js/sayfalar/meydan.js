// ---------- Meydan sayfası: Genel akış, sohbetten doğan balon sekmeleri, yatay mod (Kural 8, 21) ----------
// Yatay mod nerede açılır: tablet ve bilgisayar (kısa kenar 600 px+) ya da yan çevrilmiş telefon
const yatayOlur = () => Math.min(innerWidth, innerHeight) >= 600 && innerWidth >= 700 || innerWidth > innerHeight;
// Her balonun kendi rengi: başlığından hesaplanır, böylece herkeste ve her açılışta aynı renk görünür
const BALON_RENK = ['#4FC3D9','#FF8A3D','#E05BD0','#3DDC84','#E8C547','#FF4D5E','#7FA7FF','#B5E655','#FF9EC4','#C8925A'];
function balonRenk(b) {
  if (!b) return 'var(--gx)';
  let h = 0; for (const c of (b.title || b.id || '')) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return BALON_RENK[h % BALON_RENK.length];
}
function sayfaCiz(main) {
  const sel = selB();
  const atBottom = ALTTA || altaYakin(main);   // meydan-etkilesim.js
  const me = S.me.nick;
  const msgHTML = (m, tb) => mesajHTML(m, tb, sel);   // meydan-etkilesim.js
  const list = openB().sort((a, c) => lastT(c) - lastT(a));
  const vb = bal(S.view);
  const view = S.view !== 'genel' && vb && !vb.closed && !vb.genel && (vb.gx || 'ana') === (S.gx || 'ana') ? vb.id : (sel.genel || S.view === 'genel' || (vb && vb.genel) ? 'genel' : sel.id);
  S.view = view;
  const chip = (b) => { const L = life(b), n = new Set(b.msgs.filter(m => !m.sys).map(m => m.from)).size; return `<button class="chip2" data-v="${b.id}" aria-pressed="${view === b.id}" style="--p:${L.p.toFixed(3)};--bc:${balonRenk(b)}" data-bl="${b.id}"><span class="ci"><b>${esc(b.title)}</b><span>${n} kişi · <span class="age" data-o="${b.opened}">${ago(b.opened)}</span></span></span></button>`; };
  let body, gorunen = [];
  const gen = genelB();
  if (view === 'genel') {
    const all = gen.msgs.map(m => ({m, b: null})).sort((x, y) => x.m.t - y.m.t).slice(-100);   // Ali kararı (2026-12-17): Genel'de yalnızca Genel'e yazılanlar; balon mesajları kendi sekmesinde
    // Konu sayacı: aynı konuyu KONU_ESIK kişi konuşunca balon açılır
    const say = konuSay(gen), ks = Object.keys(say).sort((x, y) => say[y].size - say[x].size);
    const pano = `<div class="konupano"><b>Genel akışta konuşulanlar</b>${ks.length ? ks.map(k => `<span class="kp"><span>${esc(konuAd(k))}</span><i style="--p:${(say[k].size / KONU_ESIK).toFixed(2)}"></i><small>${say[k].size}/${KONU_ESIK} kişi</small></span>`).join('') : '<small>Henüz belirgin bir konu yok.</small>'}<small class="note">Aynı konuyu ${KONU_ESIK} farklı kişi konuşunca o konunun balonu açılır.</small></div>`;
    body = all.map(({m, b}) => msgHTML(m, b)).join('') + pano;   // sayaç en altta, son mesajların yanında
    gorunen = all.map(x => x.m);
  } else { body = bal(view).msgs.map(m => msgHTML(m)).join(''); gorunen = bal(view).msgs; }
  const oneri = birlesmeOnerisi(list), cubuk = yeniCubuk(main, gorunen, atBottom);
  const wide = yatayOlur(), yatay = wide && S.mode === 'yatay2';   // Ali kararı (2026-12-17): balonlar yan yana gösterilmez, seçilen sekme görünür. Yan yana görünüm yalnızca Profil > Ayarlar'dan açılır
  if (yatay) body = `<div class="cols"><section class="col ${sel.genel ? 'cur' : ''}"><h3><span>Genel</span>${sel.genel ? '<span class="note">buraya yazıyorsun</span>' : `<button class="rate" data-colw="${gen.id}">Buraya yaz</button>`}</h3><div class="msgs">${gen.msgs.slice(-12).map(m => msgHTML(m)).join('')}</div></section>${list.map(b => `<section class="col ${b.id === sel.id ? 'cur' : ''}"><h3><span>${esc(b.title)}</span>${b.id === sel.id ? '<span class="note">buraya yazıyorsun</span>' : `<button class="rate" data-colw="${b.id}">Buraya yaz</button>`}</h3><div class="msgs">${b.msgs.slice(-12).map(m => msgHTML(m)).join('')}</div></section>`).join('')}</div>`;
  main.innerHTML = `<div class="chips" role="group" aria-label="Sohbet görünümü"><button class="chip2 gen" data-v="genel" aria-pressed="${view === 'genel'}"><span class="ci"><b>Genel</b><span>Herkes burada konuşuyor</span></span></button>${list.map(chip).join('')}<button class="chip lock" id="newB"><b>+ Yeni balon</b><span>Level 21'de açılır</span></button>${yatay ? `<button class="chip lock" id="modeB"><b>${yatay ? 'Dikey mod' : 'Yatay mod'}</b><span>${yatay ? 'Tek balon, sohbete odak' : 'Balonlar yan yana (Kural 21)'}</span></button>` : ''}</div>
    ${oneri ? `<div class="sys oneri">“${esc(oneri.a.title)}” balonu sessiz. “${esc(oneri.b.title)}” balonuyla birleştirilsin mi? <button class="rate" id="birEvet">Birleştir</button> <button class="rep" id="birHayir">Kalsın</button></div>` : ''}
    ${yatay ? body : `<div class="msgs renkli" style="--bc:${view === 'genel' ? 'var(--gx)' : balonRenk(bal(view))}">${body}</div>`}${cubuk}`;
  if (oneri) { $('birEvet').onclick = () => birlestir(oneri.a, oneri.b); $('birHayir').onclick = () => { S.birRed[oneri.a.id] = 1; save(); renderMain(); }; }
  $('hint').textContent = (S.gx || 'ana') === 'yeralti' && S.yeralti ? `Yeraltı evrenindesin: cezan ${Math.max(1, Math.ceil((S.yeralti.bitis - now()) / 60000))} dk sonra bitiyor, sonra kendiliğinden çıkarsın. Burada yalnızca cezası sürenlerle konuşursun; puan verilmez.` : S.me.misafir ? 'Misafir olarak izliyorsun. Yazmak, puanlamak ve tepki vermek için kayıt olman gerekir (Kural 6).' : !S.me.first && !(CANLI && S.me.xp) ? `İlk mesajını yaz, level 1'e çık. Aynı konuyu ${KONU_ESIK} kişi konuşunca o konu için balon açılır.` : sel.genel ? 'Genel akışa yazıyorsun. Konusu açık bir balona uyan mesaj o balona gider; birine ismiyle seslenirsen onun olduğu yere gider.' : `“${sel.title}” balonuna yazıyorsun. Genel akışa dönmek için Genel sekmesine dokun.`;
  main.querySelectorAll('.chip2').forEach(c => c.onclick = () => { S.view = c.dataset.v; S.sel = S.view === 'genel' ? gen.id : S.view; ALTTA = true; save(); renderMain(); });
  main.querySelectorAll('.btag').forEach(c => c.onclick = () => { S.sel = c.dataset.b; save(); renderMain(); toast(`Artık “${esc(bal(c.dataset.b).title)}” balonuna yazıyorsun.`); $('txt').focus(); });
  $('newB').onclick = () => {
    if (levelOf(S.me.xp) < 21) { toast(`Kendi balonunu kurmak level 21'de (Elder) açılır. Şimdilik balonlar, aynı konuyu ${KONU_ESIK} kişi konuşunca kendiliğinden açılır.`); return; }
    $('sheet').innerHTML = `<h2 id="shT">Kendi balonunu kur (Elder)</h2><div class="field"><label for="nbT">Balonun konusu</label><input type="text" id="nbT" maxlength="40"></div><div class="btns"><button class="btn ghost" id="shX">Vazgeç</button><button class="btn" id="nbGo">Kur</button></div>`;
    $('veil').hidden = false; $('shX').onclick = closeSheet; setTimeout(() => $('nbT').focus(), 30);
    $('nbGo').onclick = () => {
    const title = $('nbT').value.trim().slice(0, 40);
    if (!title) return; if (yasakBul(title)) { toast('Konu filtreye takıldı.', 'red'); return; }
    closeSheet(); const id = 'u' + (S.seq++); S.balloons.push({id, gx: S.gx || 'ana', topic: null, title, opened: now(), own: S.me.nick, msgs: []}); S.sel = id; S.view = id; save(); renderMain(); toast(`“${esc(title)}” balonunu kurdun. İlk mesajı sen yaz.`); $('txt').focus();
  }; };
  main.querySelectorAll('[data-colw]').forEach(c => c.onclick = () => { S.sel = c.dataset.colw; save(); renderMain(); $('txt').focus(); });
  if ($('modeB')) $('modeB').onclick = () => { S.mode = yatay ? 'dikey' : 'yatay2'; save(); renderMain(); toast(yatay ? 'Tek balon görünümüne dönüldü.' : 'Yatay mod sabitlendi.'); };
  main.querySelectorAll('.avb').forEach(r => r.onclick = () => openCard(r.dataset.card));
  baglaEtkilesim(main);
  if (atBottom) { ALTTA = true; altaIn(main); }
  if (S.prefill) { $('txt').value = S.prefill; S.prefill = null; save(); $('txt').focus(); }
}
