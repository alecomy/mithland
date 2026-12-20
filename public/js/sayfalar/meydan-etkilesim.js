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
  [S.me, ...S.bots].forEach(p => { const n = esc(p.nick); h = h.replace(new RegExp('(^|[\\s,(])(@?' + n + ')(?=$|[\\s,.!?:)])', 'gu'), `$1<b class="bahis${p === S.me ? ' ben' : ''}">$2</b>`); });
  return h;
}
function mesajHTML(m, tb, sel) {
  if (m.sys) return `<div class="sys ${m.warn ? 'warn' : ''}">${esc(m.text)}</div>`;
  const p = person(m.from); if (!p) return '';
  if (S.dm[m.from]?.st === 'blocked') return '';   // engellediğin kişinin mesajları gizlenir
  const L = levelOf(p.xp), mine = m.from === S.me.nick, myR = S.rated[m.id + '|' + S.me.nick];
  const got = mine ? Object.keys(S.rated).filter(k => k.startsWith(m.id + '|')).length : 0;
  const tep = Object.entries(m.tep || {}).filter(([, ns]) => ns.length);
  const verdim = tep.some(([, ns]) => ns.includes(S.me.nick));   // bu mesaja emoji verdiysen yenisi seçilemez
  const puansiz = (S.gx || 'ana') === 'yeralti';   // yeraltında puan verilmez (Ali isteği 2026-12-20)
  return `<div class="msg ${mine ? 'mine' : ''}" data-mid="${m.id}" style="${mine && S.me.ton ? `--ton:${tonRenk(S.me.ton)}` : ''}"><button class="avb" data-card="${esc(m.from)}" aria-label="${esc(m.from)} kartını aç">${av(p.race, p.av, 36)}</button><div class="body">
    <div class="top"><b>${esc(m.from)}</b>${badge(L)}${mine || (bot(m.from) || {}).canli ? '' : '<span class="bot">bot</span>'}<time>${hhmm(m.t)}</time></div>
    ${tb ? `<button class="btag ${tb.id === sel.id ? 'cur' : ''}" data-b="${tb.id}" aria-label="${esc(tb.title)} balonuna yaz">${esc(tb.title)}</button>` : ''}
    ${m.yanit ? `<div class="alinti"><b>${esc(m.yanit.from)}</b> ${esc(m.yanit.text)}</div>` : ''}
    ${m.text ? `<p>${metinHTML(m.text)}</p>` : ''}${m.img ? `<img class="mimg" src="${m.img}" alt="${esc(m.from)} kişisinin gönderdiği resim">` : ''}
    <div class="acts">${tep.map(([e, ns]) => `<button class="tep ${ns.includes(S.me.nick) ? 'on' : ''}" data-tep="${m.id}|${e}" ${mine || verdim ? 'disabled' : ''} aria-label="${e} tepkisi, ${ns.length} kişi">${e} ${ns.length}</button>`).join('')}
      ${S.me.misafir ? '' : `${mine ? '' : `${verdim ? '' : `<button class="tep" data-tepac="${m.id}" aria-label="Tepki ekle">☺+</button>`}<button class="rep" data-yan="${m.id}">Yanıtla</button>`}<button class="rep" data-men="${m.id}" aria-label="Mesaj menüsü">⋯</button>`}
      ${mine && got ? `<span class="got">✦ ${got} kişi puanladı</span>` : ''}
      ${S.me.misafir || mine || puansiz ? '' : `<span class="puanlar">${myR ? '<span class="rated">Puanladın</span>' : ''}${Object.entries(PUAN_EMOJI).map(([t, [e, ad, x]]) => `<button class="tep puan ${myR === t ? 'on' : ''}" data-puan="${m.id}|${t}" ${myR ? 'disabled' : ''} aria-label="${ad}: ${esc(m.from)} kişisine puan ver" title="${ad}">${e}</button>`).join('')}</span>`}</div>
    ${S.tepAcik === m.id && !verdim ? `<div class="tepsec">${TEPKILER.map(e => `<button data-tep="${m.id}|${e}">${e}</button>`).join('')}</div>` : ''}
  </div></div>`;
}
const mesajBul = id => S.balloons.flatMap(b => b.msgs).find(x => x.id === id);
function tepki(id, e, kim = S.me.nick) {
  const m = mesajBul(id); if (!m) return;
  if (m.from === kim) { if (kim === S.me.nick) toast('Kendi mesajına emoji gönderemezsin.', 'red'); return; }   // Ali isteği (2026-12-20)
  m.tep = m.tep || {};
  if (Object.values(m.tep).some(ns => ns.includes(kim))) { if (kim === S.me.nick) toast('Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.', 'red'); return; }   // Ali isteği (2026-12-20)
  (m.tep[e] = m.tep[e] || []).push(kim);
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
  main.querySelectorAll('[data-puan]').forEach(b => b.onclick = () => { const [id, t] = b.dataset.puan.split('|'); if (emojiPuan(id, t)) yildizTozu(b); });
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
