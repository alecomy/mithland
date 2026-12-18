// ---------- Gelişim sayfası (ilerleme modülü): görevler, rozetler, unvanlar, yetenekler, galaksiler ----------
// Veriler sunucudan gelir (GET /api/ilerleme). Tanımlar ve sayılar sunucu/ilerleme-tanim.js dosyasında.
// İkonlar gorseller/ikonlar/<ad>.png (yer tutucu; aynı adla yeni PNG koyunca değişir).
let IL = null, IL_FARK = 0, IL_SAAT = null, IL_YUKLENIYOR = false;
const IL_BOLUM = [['gorev', 'Görevler'], ['yetenek', 'Yetenekler'], ['rozet', 'Rozetler'], ['unvan', 'Unvanlar'], ['galaksi', 'Galaksiler']];
const ikon = (ad, boy = 44) => `<img class="ikon" src="gorseller/ikonlar/${esc(ad)}.png" alt="" width="${boy}" height="${boy}" style="--ik:${boy}px" loading="lazy">`;
function sureYaz(ms) {
  const sn = Math.max(0, Math.ceil(ms / 1000));
  if (sn < 60) return `${sn} sn`;
  const dk = Math.ceil(sn / 60);
  if (dk < 60) return `${dk} dk`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa${dk % 60 ? ' ' + (dk % 60) + ' dk' : ''}`;
  return `${Math.floor(sa / 24)} gün${sa % 24 ? ' ' + (sa % 24) + ' sa' : ''}`;
}
const ilSimdi = () => Date.now() + IL_FARK;
const cubuk = (n, h) => `<div class="bar"><i style="width:${Math.min(100, n / Math.max(1, h) * 100)}%"></i></div>`;

async function ilYukle() {
  if (IL_YUKLENIYOR) return; IL_YUKLENIYOR = true;
  try {
    IL = await api('ilerleme'); IL_FARK = IL.simdi - Date.now();
    (IL.yeniRozet || []).forEach(ad => toast(`Yeni rozet: <b>${esc(ad)}</b>`, 'gold'));
  } catch (e) { IL = {hata: e.message}; }
  IL_YUKLENIYOR = false; renderMain();
}

function sayfaCiz(main) {
  const bolum = IL_BOLUM.some(b => b[0] === S.ilBolum) ? S.ilBolum : 'gorev';
  let ic = '';
  if (!CANLI) ic = `<div class="card"><h2>Gelişim sunucuda çalışır</h2><p class="note">Görevler, rozetler, unvanlar ve yetenekler mithland.com'da giriş yapınca açılır. Bu deneme kopyasında Profil'deki günlük görevler eskisi gibi çalışır.</p></div>${bolum === 'galaksi' ? galaksiCiz() : ''}`;
  else if (!IL) { ic = '<div class="card"><p class="note">Yükleniyor…</p></div>'; ilYukle(); }
  else if (IL.hata) ic = `<div class="card"><p class="note">${esc(IL.hata)}</p><div class="btns"><button class="btn" id="ilYenile">Yeniden dene</button></div></div>`;
  else ic = (IL.bekleyenToz ? `<div class="card odul"><span style="flex:1">Toplanmayı bekleyen ödülün: <b style="color:var(--gold)">✦ ${IL.bekleyenToz}</b></span><button class="btn" id="ilTopla">Ödülleri al</button></div>` : '')
    + ({gorev: gorevCiz, yetenek: yetenekCiz, rozet: rozetCiz, unvan: unvanCiz, galaksi: galaksiCiz})[bolum]();
  main.innerHTML = `<div class="pad">${subNav()}${bekleyenCiz()}
    <div class="seg ilseg" role="group" aria-label="Gelişim bölümleri">${IL_BOLUM.map(([k, n]) => `<button data-il="${k}" aria-pressed="${bolum === k}">${n}</button>`).join('')}</div>
    <div id="ilIc">${ic}</div></div>`;
  bindSub(); ilBagla(main);
  clearInterval(IL_SAAT);
  if (CANLI && IL && !IL.hata) IL_SAAT = setInterval(ilSaat, 1000);
  if (location.hash === '#bekleyen' && $('bekleyen')) { $('bekleyen').scrollIntoView({block: 'start'}); history.replaceState(null, '', location.pathname); }
}

function gorevCiz() {
  const satir = g => `<li class="ilg ${g.bitti ? 'on' : ''}">${ikon(g.ikon)}<div style="flex:1"><div class="row"><span>${g.bitti ? '✓ ' : ''}${esc(g.ad)}</span><b>${g.n} / ${g.hedef}</b></div>${cubuk(g.n, g.hedef)}</div><span class="iltoz">✦ ${g.toz}${g.toplandi ? ' ✓' : ''}</span></li>`;
  return `<div class="card"><h2>Günlük görevler</h2><p class="note" style="margin:0 0 8px">Yenilenmesine <b data-geri="${IL.gunluk[0]?.bitis || 0}">${sureYaz((IL.gunluk[0]?.bitis || 0) - ilSimdi())}</b>. Görevler yalnızca yıldız tozu verir; level sohbet kalitesiyle artar.</p><ul class="list">${IL.gunluk.map(satir).join('')}</ul></div>
    <div class="card"><h2>Haftalık görevler</h2><p class="note" style="margin:0 0 8px">Yenilenmesine <b data-geri="${IL.haftalik[0]?.bitis || 0}">${sureYaz((IL.haftalik[0]?.bitis || 0) - ilSimdi())}</b></p><ul class="list">${IL.haftalik.map(satir).join('')}</ul></div>`;
}

function yetenekCiz() {
  return IL.yetenekler.map(y => {
    const s = y.sonraki, gel = y.gelisen;
    const noktalar = `<div class="kademe">${y.kademeler.map((k, i) => `<i class="${i < y.kademe ? 'on' : (gel && i === y.kademe ? 'gel' : '')}" title="Kademe ${i + 1}"></i>`).join('')}</div>`;
    let alt;
    if (gel) alt = `<div class="gelisiyor"><span>Kademe ${y.kademe + 1} geliştiriliyor</span><b data-geri="${gel}">${sureYaz(gel - ilSimdi())}</b></div>`;
    else if (!s) alt = '<p class="note" style="margin:0">En üst kademedesin.</p>';
    else alt = `<p class="note" style="margin:0 0 6px">Sonraki kademe: ${esc(s.metin)}</p>
      <button class="btn" data-gel="${y.id}" ${s.acik ? '' : 'disabled'}>${s.acik ? `Geliştir · ${sureYaz(s.gelistirme * 60e3)}${s.toz ? ` · ✦ ${s.toz}` : ''}` : `Level ${s.lv}'de açılır`}</button>`;
    const not = y.id === 'kalici-varlik' && y.simdiki && y.simdiki.not ? `<div class="field" style="margin-top:10px"><label for="uzNot">Uzakta notun (çıkınca adının altında görünür)</label><div style="display:flex;gap:6px"><input id="uzNot" maxlength="60" value="${esc(y.notu)}" placeholder="Örn. Yemekteyim, birazdan dönerim"><button class="btn ghost" id="uzNotK">Kaydet</button></div></div>` : '';
    return `<div class="card yetenek"><div style="display:flex;gap:12px;align-items:center">${ikon(y.ikon, 56)}<div style="flex:1"><h2 style="margin:0">${esc(y.ad)}</h2><small class="note">Kademe ${y.kademe} / ${y.enUst}</small>${noktalar}</div></div>
      <p class="note">${esc(y.aciklama)}</p>${y.simdiki ? `<p style="margin:0 0 8px">Şu an: <b>${esc(y.simdiki.metin)}</b></p>` : ''}${alt}${not}</div>`;
  }).join('') + `<div class="card"><p class="note" style="margin:0">Geliştir'e basınca süre başlar; süre dolunca kademe kendiliğinden açılır. Aynı anda bir geliştirme sürer. Uygulamadan çıksan da süre işler.</p></div>`;
}

function rozetCiz() {
  const n = IL.rozetler.filter(r => r.zaman).length;
  return `<div class="card"><h2>Başarım rozetleri · ${n} / ${IL.rozetler.length}</h2><div class="rozetler">${IL.rozetler.map(r => `<div class="rozet ${r.zaman ? 'on' : ''}" title="${esc(r.aciklama)}">${ikon(r.ikon, 52)}<b>${esc(r.ad)}</b><small>${esc(r.aciklama)}</small>${r.zaman ? `<small class="iltoz">✓ ${new Date(r.zaman).toLocaleDateString('tr-TR')}</small>` : `${cubuk(r.ilerleme.n, r.ilerleme.hedef)}<small>${nf(r.ilerleme.n)} / ${nf(r.ilerleme.hedef)} · ✦ ${r.toz}</small>`}</div>`).join('')}</div></div>`;
}

function unvanCiz() {
  return `<div class="card"><h2>Unvanlar</h2><p class="note" style="margin:0 0 8px">Seçtiğin unvan meydanda adının altında görünür.</p><ul class="list">${IL.unvanlar.map(u => `<li class="ilg ${u.acik ? 'on' : 'off'}">${ikon(u.ikon, 36)}<span style="flex:1">${esc(u.ad)}<small class="note" style="display:block">${u.acik ? 'Açık' : esc(u.sart) + ' gerekli'}</small></span>${IL.unvan === u.id ? '<b style="color:var(--gold)">Seçili</b>' : (u.acik ? `<button class="rate" data-unvan="${u.id}">Seç</button>` : '')}</li>`).join('')}</ul></div>`;
}

function galaksiCiz() {   // galaksiler.js GX listesi: level ile açılan kalıcı galaksiler
  const L = levelOf(S.me.xp);
  return `<div class="card"><h2>Level ile açılan galaksiler</h2><ul class="list">${GX.filter(g => g[5] === 'kalici').map(([id, ad, d, lv]) => `<li class="ilg ${L >= lv ? 'on' : 'off'}">${ikon('galaksi-' + id, 36)}<span style="flex:1">${esc(ad)}<small class="note" style="display:block">${esc(d)}</small></span><b>${L >= lv ? '✓ Açık' : 'Lv ' + lv}</b></li>`).join('')}</ul>
    <p class="note" style="margin:8px 0 0">Galaksiye geçmek için Keşfet sayfasını kullan.</p></div>`;
}

// Kalıcı varlık: sen yokken sana yazılanlar
function bekleyenCiz() {
  const b = S.bekleyen || [];
  if (!b.length) return '';
  return `<div class="card" id="bekleyen"><h2>Sen yokken sana yazılanlar · ${b.length}</h2><ul class="list">${b.slice().reverse().map(m => `<li style="flex-direction:column;align-items:flex-start"><span><b>${esc(m.from)}</b> <small class="note">${esc(m.yer)} · ${new Date(m.t).toLocaleString('tr-TR', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}</small></span><span>${esc(m.text)}</span></li>`).join('')}</ul>
    <div class="btns"><button class="btn ghost" id="bekTemizle">Okudum, temizle</button></div></div>`;
}
function bekleyenAc() { if (SAYFA === 'ilerleme.html') renderMain(); }

function ilSaat() {   // geri sayımlar; süre dolunca sunucudan yeniden oku
  let bitti = false;
  document.querySelectorAll('[data-geri]').forEach(el => { const k = +el.dataset.geri - ilSimdi(); el.textContent = sureYaz(k); if (k <= 0 && +el.dataset.geri) bitti = true; });
  if (bitti) { clearInterval(IL_SAAT); setTimeout(ilYukle, 800); }
}

function ilBagla(main) {
  main.querySelectorAll('[data-il]').forEach(b => b.onclick = () => { S.ilBolum = b.dataset.il; save(); renderMain(); });
  if ($('ilYenile')) $('ilYenile').onclick = () => { IL = null; renderMain(); };
  if ($('bekTemizle')) $('bekTemizle').onclick = () => { S.bekleyen = []; save(); renderMain(); };
  if ($('ilTopla')) $('ilTopla').onclick = async () => {
    $('ilTopla').disabled = true;
    try { const r = await api('ilerleme/topla', {}); S.me.dust += r.toz; save(); toast(`Ödüller alındı: <b>+✦ ${r.toz}</b>`, 'gold'); await ilYukle(); renderHead(); }
    catch (e) { toast(esc(e.message), 'red'); $('ilTopla').disabled = false; }
  };
  main.querySelectorAll('[data-unvan]').forEach(b => b.onclick = async () => {
    try { const r = await api('ilerleme/unvan', {id: b.dataset.unvan}); IL.unvan = r.unvan; toast(`Unvanın: <b>${esc(r.ad)}</b> (meydana yeniden girince görünür)`); renderMain(); }
    catch (e) { toast(esc(e.message), 'red'); }
  });
  main.querySelectorAll('[data-gel]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const r = await api('yetenek/gelistir', {id: b.dataset.gel}); if (r.toz) S.me.dust -= r.toz; toast('Geliştirme başladı.'); await ilYukle(); }
    catch (e) { toast(esc(e.message), 'red'); b.disabled = false; }
  });
  if ($('uzNotK')) $('uzNotK').onclick = async () => {
    try { const r = await api('yetenek/not', {metin: $('uzNot').value}); toast(r.notu ? 'Uzakta notun kaydedildi.' : 'Uzakta notun silindi.'); await ilYukle(); }
    catch (e) { toast(esc(e.message), 'red'); }
  };
}
