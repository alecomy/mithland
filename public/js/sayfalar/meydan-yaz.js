// ---------- Meydan: mesaj yazma kutusu (Kural 5, 7, 8, 9, 10) ----------
$('imgBtn').onclick = () => pickImage(src => { const b = selB(); S.me.sent = (S.me.sent || []); post(b, {from: S.me.nick, text: '', img: src}); renderAll(); });
$('form').onsubmit = e => {
  e.preventDefault();
  const inp = $('txt'), text = inp.value.trim();
  if (!text) return;
  let b = selB();
  const low = ' ' + text.toLocaleLowerCase('tr') + ' ';
  // Kural 5: basit moderasyon botu
  if (!moderate(text)) return;   // takılan mesaj silinmez, kullanıcı düzeltebilir
  // Kural 8 / 10: isimle hitap → o kişinin balonu
  const target = S.bots.find(x => new RegExp('(^|[\\s@,])' + x.nick.toLocaleLowerCase('tr') + '($|[\\s,.!?:])', 'u').test(low));
  const k = konuOku({from: S.me.nick, text}, S.gx || 'ana');
  if (target) {
    const last = [genelB(), ...openB()].map(bb => ({bb, t: Math.max(0, ...bb.msgs.filter(m => m.from === target.nick).map(m => m.t))})).sort((a, c) => c.t - a.t)[0];
    if (last.t && last.bb.id !== b.id) { b = last.bb; S.sel = b.id; if (S.view !== 'genel') S.view = b.genel ? 'genel' : b.id; toast(b.genel ? `Mesajın ${esc(target.nick)} ile konuşulan Genel akışa eklendi.` : `Mesajın ${esc(target.nick)} ile konuşulan “${esc(b.title)}” balonuna eklendi.`); }
  } else if (b.genel && hedefB(konuOku({text}, S.gx || 'ana', true))) {   // konusu açık bir balona uyuyor: mesaj o balona gider
    b = hedefB(konuOku({text}, S.gx || 'ana', true)); toast(`Mesajın konusu “${esc(b.title)}” balonunda konuşuluyor, oraya eklendi.`);
  }
  if (CANLI) {   // canlı meydan: mesaj sunucuya gider, balonu sunucu belirler; bot cevabı ve bot puanı yok (canli.js)
    if (S.me.misafir) { toast('Yazmak için kayıt ol.', 'bad'); return; }
    const yanitC = yanitAl();
    if (!canliGonder(b, text, k, yanitC)) return;
    ALTTA = true;   // kendi mesajını yazan en alta iner
    inp.value = ''; S.me.sent = (S.me.sent || []).filter(t => now() - t < 10 * 60000); S.me.sent.push(now());
    gorevIsle('mesaj', {b, text, target}); save(); renderAll(); return;
  }
  inp.value = '';
  S.me.sent = (S.me.sent || []).filter(t => now() - t < 10 * 60000); S.me.sent.push(now());
  const yanit = yanitAl();   // etkilesim.js: alıntılı yanıt
  const m = post(b, {from: S.me.nick, text, k, yanit});
  if (!m) return;
  ALTTA = true;
  hatirla(text); gorevIsle('mesaj', {b, text, target});   // bot-zeka.js, gorev.js
  if (Math.random() < .5) botTepki(m, rnd(botsInBalloon(b).length ? botsInBalloon(b) : S.bots.map(x => x.nick)));
  const ilk = !S.me.first;
  // Kural 7: ilk mesaj
  if (ilk) {
    S.me.first = true; S.me.dust += FIRST_DUST;
    addXP(S.me.nick, Math.max(0, xpFor(1) - S.me.xp));
    S.log.unshift({t:now(), k:'in', txt:'İlk mesaj ödülü', calc:`Level 1 · +${FIRST_DUST} yıldız tozu (hesap başına bir kez)`});
    toast(`<b>Level 1!</b> İlk mesaj ödülü: ✦ ${FIRST_DUST} yıldız tozu`, 'gold');
  }
  save(); renderAll();
  // Botlar cevap verir ve puanlar. İlk mesajda 3 kişi karşılar.
  const watchers = botsInBalloon(b);
  const replier = watchers.length ? rnd(watchers) : rnd(S.bots).nick;
  const hedef = (yanit && bot(yanit.from)) ? yanit.from : target && target.nick;
  if (ilk) karsila(b);
  else if (hedef || Math.random() < .85) botYanit(b, hedef && Math.random() < .9 ? hedef : (Math.random() < .3 ? rnd(S.bots).nick : replier), text, 500 + Math.random() * 900, m);
  const raters = (watchers.length ? watchers : S.bots.map(x => x.nick)).filter(() => Math.random() < .55).slice(0, 2);
  if (!raters.length) raters.push(rnd(watchers.length ? watchers : S.bots.map(x => x.nick)));
  raters.forEach((r, i) => setTimeout(() => {
    const keys = botJudge(text);
    if (!keys.length) return;
    const res = applyRating(r, S.me.nick, keys, m.id);
    if (res.ok) toast(`Mesajın beğenildi: <b>+${res.xp} XP</b>`);   // Ali kararı: puanı kimin verdiği gizli
    save(); renderAll();
  }, 3000 + i * 1800 + Math.random() * 2500));
};
// Telefon çevrilince ya da pencere boyutu değişince yerleşim yenilenir (Kural 21: kaldığın balon kaybolmaz)
let sonYon = innerWidth > innerHeight, yonT;
addEventListener('resize', () => { clearTimeout(yonT); yonT = setTimeout(() => { const y = innerWidth > innerHeight; if (y !== sonYon && S.tab === 'meydan') { sonYon = y; renderMain(); } }, 250); });
// Kural 8: motor yanlış gruplarsa kullanıcı kendi mesajını elle başka balona taşır
function tasiAc(id) {
  const kaynak = [genelB(), ...openB()].find(b => b.msgs.some(m => m.id === id)); if (!kaynak) return;
  const hedefler = [genelB(), ...openB()].filter(b => b !== kaynak);
  $('sheet').innerHTML = `<h2 id="shT">Mesajını taşı</h2><p class="note" style="margin:0">Şu an: ${esc(kaynak.genel ? 'Genel akış' : kaynak.title)}. Nereye taşınsın?</p>
    <div class="crit">${hedefler.map(b => `<button data-hb="${b.id}">${esc(b.genel ? 'Genel akış' : b.title)}</button>`).join('')}</div>
    <div class="btns"><button class="btn ghost" id="shX">Vazgeç</button></div>`;
  $('veil').hidden = false; $('shX').onclick = closeSheet;
  $('sheet').querySelectorAll('[data-hb]').forEach(x => x.onclick = () => {
    const h = bal(x.dataset.hb), i = kaynak.msgs.findIndex(m => m.id === id); if (!h || i < 0) return;
    const [m] = kaynak.msgs.splice(i, 1); m.k = h.genel ? m.k : h.topic; m.tasindi = true;
    h.msgs.push(m); h.msgs.sort((a, c) => a.t - c.t);
    closeSheet(); save(); renderMain(); toast(`Mesajın “${esc(h.genel ? 'Genel akış' : h.title)}” bölümüne taşındı.`);
  });
}
// @nick yazarken öneri: "@ka" → Kaan
$('txt').addEventListener('input', () => {
  const L = $('bahisL'), m = $('txt').value.match(/(^|\s)@(\p{L}*)$/u);
  const adlar = m ? S.bots.map(b => b.nick).filter(n => n.toLocaleLowerCase('tr').startsWith(m[2].toLocaleLowerCase('tr'))) : [];
  L.hidden = !adlar.length;
  L.innerHTML = adlar.map(n => `<button type="button" data-bh="${esc(n)}">@${esc(n)}</button>`).join('');
  L.querySelectorAll('[data-bh]').forEach(b => b.onclick = () => { $('txt').value = $('txt').value.replace(/@\p{L}*$/u, '@' + b.dataset.bh + ' '); L.hidden = true; $('txt').focus(); });
});
// Misafir yalnızca izler (Kural 6: doğrulanmamış kullanıcı ortak sohbete yazamaz)
if (S.me && S.me.misafir) {
  $('form').hidden = true;
  $('hint').insertAdjacentHTML('afterend', '<div class="btns" style="margin:0 6px 4px"><button class="btn" id="misKayit" type="button">Yazmak için kayıt ol</button></div>');
  $('misKayit').onclick = () => misafirKayit();
}
