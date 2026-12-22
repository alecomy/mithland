// ---------- Meydan: mesaj kartı ve mesaj etkileşimleri (Ali isteği, 2026-12-16) ----------
// Alıntılı yanıt, emoji tepkisi, @nick vurgusu, mesaj menüsü (uzun bas ya da ⋯), yeni mesaj çubuğu, balon birleştirme önerisi.
// Ali kararı (2026-12-19): Puanla penceresi yerine mesajın altında ✅ ve ❤️; önce mesaj yazmak gerekmez, kimin puan verdiği gizlidir (Kural 1).
// Ali isteği (2026-12-20): kendi mesajına emoji tepkisi verilmez; puan düğmeleri emojilerden ayrı, satırın en sağında (.puanlar).
// Ali isteği (2026-12-20): bir mesaja herkes yalnızca bir emoji verir; verilen emoji geri alınmaz, değiştirilmez.
const TEPKILER = ['👍', '😂', '😮', '👏', '🔥'];   // ❤️ artık puan emojisi (PUAN_EMOJI), tepki listesinden çıktı
let GORULEN = 0;   // ekranda en son görülen mesaj numarası (yeni mesaj çubuğu için)
const mno = m => m.t || 0;   // mesaj sırası zamandan (canlı mesaj kimlikleri sayı değil)
// Otomatik kaydırma: kullanıcı en alttaysa (ya da son mesajı görüyorsa) yeni mesajda en alta inilir.
// Durum kullanıcının kendi kaydırmasından tutulur; çizim sonrası yükseklik değişse de kaybolmaz.
let ALTTA = true;
const ALT_PAY = 160;
const altaYakin = main => main.scrollHeight - main.scrollTop - main.clientHeight < ALT_PAY;
function altaIn(main) {
  const in_ = () => { if (ALTTA) main.scrollTop = main.scrollHeight; };
  main.scrollTop = main.scrollHeight; requestAnimationFrame(in_); setTimeout(in_, 120); setTimeout(in_, 400);
}
// Metin: @nick ve senin adın vurgulanır
function metinHTML(t) {
  let h = esc(t);
  [S.me, ...S.bots].forEach(p => { const n = reKac(esc(p.nick)); h = h.replace(new RegExp('(^|[\\s,(])(@?' + n + ')(?=$|[\\s,.!?:)])', 'gu'), `$1<b class="bahis${p === S.me ? ' ben' : ''}">$2</b>`); });
  return h;
}
// Ali isteği (2026-12-20): mesaj tek satır (avatar, nick: metin, sağda emoji+ · Yanıtla · ⋯ · saat). Uzun metin ikinci satıra geçer.
// ✅ ve ❤️ puan düğmeleri kalktı, emoji seçicinin içine girdi. Seçicide ✅/❤️ puan verir (XP), diğerleri yalnızca tepki.
// Tek emoji kuralı ikisini birlikte sayar: bir mesaja ya bir puan emojisi ya bir tepki emojisi verilir, sonra değişmez.
// Level rozeti satırdan kalktı; nick'in üstüne gelince (title) ve kişinin kartında görünür.
function benimSecim(m) {   // bu mesaja verdiğin emoji: puan (✅/❤️) ya da tepki; yoksa null
  const r = S.rated[m.id + '|' + S.me.nick];
  if (r) return PUAN_EMOJI[r] ? PUAN_EMOJI[r][0] : '✓';   // eski Puanla penceresiyle verilmiş puan sayı tutar
  const t = Object.entries(m.tep || {}).find(([, ns]) => ns.includes(S.me.nick));
  return t ? t[0] : null;
}
function mesajHTML(m, tb, sel) {
  if (m.sys) return `<div class="sys ${m.warn ? 'warn' : ''}">${esc(m.text)}</div>`;
  const p = person(m.from); if (!p) return '';
  if (S.dm[m.from]?.st === 'blocked' || S.ircEngel?.[m.from]) return '';   // engellediğin kişinin mesajları gizlenir (IRC kişisi: yalnızca bu tarayıcıda)
  const L = levelOf(p.xp), mine = m.from === S.me.nick;
  const got = mine ? Object.keys(S.rated).filter(k => k.startsWith(m.id + '|')).length : 0;
  // Sayaç: tepki emojileri kişi listesiyle, puan emojileri (✅ ❤️) anonim sayıyla gelir (canlı, Ali isteği 2026-12-22)
  const tep = [...Object.entries(m.tep || {}).filter(([, ns]) => ns.length).map(([e, ns]) => [e, ns.length, ns]), ...Object.entries(m.anon || {}).filter(([, n]) => n > 0).map(([e, n]) => [e, n, null])];
  const secim = mine || S.me.misafir ? null : benimSecim(m);
  const puansiz = (S.gx || 'ana') === 'yeralti';   // yeraltında puan verilmez (Ali isteği 2026-12-20)
  const emo = S.me.misafir || mine ? '' : secim
    ? `<button class="tep emo on" disabled aria-label="Bu mesaja ${secim} verdin, değiştirilemez">${secim}</button>`
    : `<button class="tep emo" data-tepac="${m.id}" aria-label="Emoji ver" aria-expanded="${S.tepAcik === m.id}">😅<small>+</small></button>`;
  const secenek = [...(puansiz ? [] : Object.entries(PUAN_EMOJI).map(([t, [e, ad]]) => `<button data-puan="${m.id}|${t}" title="${ad} (puan)" aria-label="${ad}: ${esc(m.from)} kişisine puan ver">${e}</button>`)),
    ...TEPKILER.map(e => `<button data-tep="${m.id}|${e}" aria-label="${e} tepkisi">${e}</button>`)].join('');
  const sp = typeof susParca === 'function' ? susParca(susOf(m, p)) : {kutu: '', kutuSinif: '', nick: '', simge: ''};   // meydan süsleri (susler.js)
  return `<div class="msg tek ${mine ? 'mine' : ''}${sp.kutuSinif}" data-mid="${m.id}" style="${mine && S.me.ton ? `--ton:${tonRenk(S.me.ton)};` : ''}${sp.kutu}"><button class="avb" data-card="${esc(m.from)}" aria-label="${esc(m.from)} kartını aç">${av(p.race, p.av, 36)}</button><div class="body">
    ${tb ? `<button class="btag ${tb.id === sel.id ? 'cur' : ''}" data-b="${tb.id}" aria-label="${esc(tb.title)} balonuna yaz">${esc(tb.title)}</button>` : ''}
    ${m.yanit ? `<div class="alinti"><b>${esc(m.yanit.from)}</b> ${esc(m.yanit.text)}</div>` : ''}
    <div class="satir"><span class="mt">${sp.simge}<b class="nk"${sp.nick} title="${stage(L)[0]} · Lv ${L}">${esc(m.from)}</b>${mine || (bot(m.from) || {}).canli ? '' : '<span class="bot">bot</span>'}<span class="ik">:</span> ${m.text ? metinHTML(m.text) : ''}</span>
      <span class="sag">${tep.map(([e, n, ns]) => `<span class="tepsay" aria-label="${e}, ${n} kişi"${ns ? ` title="${esc(ns.slice(0, 10).join(', '))}"` : ''}>${e}${n > 1 ? ` ${n}` : ''}</span>`).join('')}${emo}
        ${S.me.misafir || mine ? '' : `<button class="rep" data-yan="${m.id}">Yanıtla</button>`}${S.me.misafir ? '' : `<button class="rep" data-men="${m.id}" aria-label="Mesaj menüsü">⋯</button>`}
        ${mine && got ? `<span class="got">✦ ${got}</span>` : ''}<time>${hhmm(m.t)}</time></span></div>
    ${m.img ? `<img class="mimg" src="${m.img}" alt="${esc(m.from)} kişisinin gönderdiği resim">` : ''}
    ${S.tepAcik === m.id && !secim && !mine ? `<div class="tepsec">${secenek}</div>` : ''}
  </div></div>`;
}
const mesajBul = id => S.balloons.flatMap(b => b.msgs).find(x => x.id === id);
function tepki(id, e, kim = S.me.nick) {
  const m = mesajBul(id); if (!m) return;
  if (m.from === kim) { if (kim === S.me.nick) toast('Kendi mesajına emoji gönderemezsin.', 'red'); return; }   // Ali isteği (2026-12-20)
  m.tep = m.tep || {};
  if (Object.values(m.tep).some(ns => ns.includes(kim)) || (kim === S.me.nick && S.rated[id + '|' + kim])) { if (kim === S.me.nick) toast('Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.', 'red'); return; }   // Ali isteği (2026-12-20)
  (m.tep[e] = m.tep[e] || []).push(kim);
  // Canlıda tepki odaya gider, herkes görür (Ali isteği 2026-12-22). Sunucu kabul etmezse canli.js geri alır.
  if (CANLI && kim === S.me.nick) {
    if (!WS || WS.readyState !== 1) { m.tep[e].pop(); toast('Canlı meydana bağlı değilsin, emoji gönderilemedi.', 'red'); return; }
    WS.send(JSON.stringify({tip: 'tepki', mesaj: id, emoji: e}));
  }
  if (kim === S.me.nick) gorevIsle('tepki');
}
// Mesaj menüsü: yanıtla, şikâyet, taşı (puan artık mesajın altındaki ✅ ve ❤️ ile)
function mesajMenu(id) {
  const m = mesajBul(id); if (!m || S.me.misafir) return;
  const mine = m.from === S.me.nick, myR = S.rated[m.id + '|' + S.me.nick];
  $('sheet').innerHTML = `<h2 id="shT">${esc(m.from)} · mesaj</h2><div class="quote">“${esc(m.text || 'resim')}”</div><div class="crit">
    ${mine ? '' : `<button data-a="yan">Yanıtla</button>`}
    ${mine ? (openB().length ? '<button data-a="tasi">Başka balona taşı</button>' : '') : `<button data-a="sik">${(S.reported || {})[m.id] ? 'Şikâyet edildi' : 'Şikâyet et'}</button>`}</div>
    <div class="btns"><button class="btn ghost" id="shX">Kapat</button></div>`;
  $('veil').hidden = false; $('shX').onclick = closeSheet;
  $('sheet').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { closeSheet(); const a = b.dataset.a;
    if (a === 'yan') yanitBaslat(id); if (a === 'puan') openRate(id); if (a === 'sik') report(id); if (a === 'tasi') tasiAc(id); });
}
function yanitBaslat(id) {
  const m = mesajBul(id); if (!m) return;
  S.yanit = {id, from: m.from, text: alintiAl(m.text || 'resim')};
  yanitCiz(); $('txt').focus();
}
function yanitCiz() {
  const k = $('yanitKutu'); if (!k) return;
  k.hidden = !S.yanit;
  k.innerHTML = S.yanit ? `<span><b>${esc(S.yanit.from)}</b> kişisine yanıt: ${esc(S.yanit.text)}</span><button type="button" id="yanX" aria-label="Yanıtı kaldır">×</button>` : '';
  if ($('yanX')) $('yanX').onclick = () => { S.yanit = null; yanitCiz(); };
}
function yanitAl() { const y = S.yanit; S.yanit = null; yanitCiz(); return y || null; }
// Botlar kullanıcının mesajına bazen tepki verir
function botTepki(m, kim) { setTimeout(() => { if (!mesajBul(m.id)) return; tepki(m.id, rnd(TEPKILER.slice(0, 4)), kim); save(); if (S.tab === 'meydan') renderMain(); }, 2500 + Math.random() * 4000); }
// Yeni mesaj çubuğu: aşağıda değilken gelen mesajları sayar
function yeniCubuk(main, msgs, atBottom) {
  const son = Math.max(0, ...msgs.filter(m => !m.sys).map(mno));
  if (atBottom || !GORULEN) { GORULEN = son; return ''; }
  const n = msgs.filter(m => !m.sys && mno(m) > GORULEN).length;
  return n ? `<button class="yenibar" id="yeniBar">↓ ${n} yeni mesaj</button>` : '';
}
// Balon birleştirme önerisi: son 30 dakikada en fazla 2 kişinin yazdığı, 20 dakikadan eski balon başka bir balona katılabilir
function birlesmeOnerisi(list) {
  S.birRed = S.birRed || {};
  const t = now(), sessiz = list.find(b => !S.birRed[b.id] && t - b.opened > 20 * 60000 && new Set(b.msgs.filter(m => !m.sys && t - m.t < 30 * 60000).map(m => m.from)).size <= 2);
  const hedef = sessiz && list.find(b => b !== sessiz);
  return hedef ? {a: sessiz, b: hedef} : null;
}
function birlestir(a, b) {
  b.msgs.push(...a.msgs.filter(m => !m.sys)); b.msgs.sort((x, y) => x.t - y.t); a.closed = true;
  sysNote(b, `“${a.title}” balonu bu balona katıldı.`); if (S.sel === a.id) S.sel = b.id; S.view = b.id;
  save(); renderMain(); toast(`“${esc(a.title)}” balonu “${esc(b.title)}” balonuyla birleşti.`);
}
// Meydan sayfası çizildikten sonra etkileşim düğmeleri bağlanır
function baglaEtkilesim(main) {
  main.querySelectorAll('[data-tep]').forEach(b => b.onclick = () => { const [id, e] = b.dataset.tep.split('|'); tepki(id, e); S.tepAcik = null; save(); renderMain(); });
  main.querySelectorAll('[data-puan]').forEach(b => b.onclick = () => { const [id, t] = b.dataset.puan.split('|'); const r = b.getBoundingClientRect(); S.tepAcik = null; if (emojiPuan(id, t)) yildizTozu({getBoundingClientRect: () => r}); renderMain(); });
  main.querySelectorAll('[data-tepac]').forEach(b => b.onclick = () => { S.tepAcik = S.tepAcik === b.dataset.tepac ? null : b.dataset.tepac; renderMain(); });
  main.querySelectorAll('[data-yan]').forEach(b => b.onclick = () => yanitBaslat(b.dataset.yan));
  main.querySelectorAll('[data-men]').forEach(b => b.onclick = () => mesajMenu(b.dataset.men));
  main.querySelectorAll('.msg .body').forEach(el => {   // uzun bas: mesaj menüsü (puanla burada)
    let t, x0 = 0, y0 = 0; const id = el.parentElement.dataset.mid;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => mesajMenu(id), 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => el.addEventListener(k, () => clearTimeout(t)));
    el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) clearTimeout(t); });
    el.addEventListener('contextmenu', e => { e.preventDefault(); mesajMenu(id); });
  });
  if ($('yeniBar')) $('yeniBar').onclick = () => { ALTTA = true; altaIn(main); };
  if (!main.dataset.kaydir) {
    main.dataset.kaydir = 1;
    // Yalnızca kullanıcının kendi hareketi (dokunma, tekerlek, tuş; ardından gelen kayma dahil) "alttan ayrıldı" sayılır
    let sonEl = 0; const el = () => { sonEl = Date.now(); };
    ['touchstart', 'touchmove', 'wheel', 'keydown', 'pointerdown'].forEach(k => main.addEventListener(k, el, {passive: true}));
    main.addEventListener('scroll', () => {
      const yakin = altaYakin(main), kullanici = Date.now() - sonEl < 1500;
      if (kullanici) sonEl = Date.now();   // parmak kalktıktan sonraki kayma da kullanıcının
      if (kullanici || yakin) ALTTA = yakin;
      if (yakin && $('yeniBar')) { $('yeniBar').remove(); GORULEN = Math.max(0, ...S.balloons.flatMap(b => b.msgs).map(mno)); }
    }, {passive: true});
  }
  yanitCiz();
}
