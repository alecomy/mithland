// ---------- Giriş: dil, giriş yolu, doğum tarihi, şartlar, tekrar giriş (Kural 20, 20.1, 20.2) ----------
let ob = {step:'k', nick:'', ok:false, race:null, av:0, err:''};
const OB_TXT = {
  tr: {h:'<span lang="en">Mithland</span>\'a hoş geldiniz', back:'<span lang="en">Mithland</span>\'a tekrar hoş geldin', p:'Birkaç dokunuşla hesabını aç, karakterini kur ve ana galaksiye in.', lang:'Dil', g:'Google ile bağlan', f:'Facebook ile devam et', a:'Apple ile giriş', e:'E-posta ile kayıt ol', note:'Telefonla kayıt yoktur.', yakinda:'yakında', soon:'Google, Facebook ve Apple ile giriş henüz açılmadı. Şimdilik e-posta ile kayıt olabilirsin.', devam:'Devam', veri:'Şifre koymazsan nick\'in geçicidir: yalnızca bu cihazda kalır ve başkası da aynı nick\'i alabilir. Şifre ve e-posta yazarsan nick senin olur, her cihazdan şifrenle girersin. Kayıtlı bir nick\'le girmek için şifresini yaz.'},
  en: {h:'Welcome to Mithland', back:'Welcome back to Mithland', p:'Open your account in a few taps, build your character and land in the main galaxy.', lang:'Language', g:'Continue with Google', f:'Continue with Facebook', a:'Sign in with Apple', e:'Sign up with e-mail', note:'The rest of the app is in Turkish for now.', yakinda:'soon', soon:'Google, Facebook and Apple sign-in are not available yet. For now, sign up with e-mail.', devam:'Continue', veri:'Without a password your nick is temporary: it stays on this device and others can take the same nick. Add a password and e-mail to keep your nick and sign in anywhere. To use a registered nick, type its password.'}
};
const TERMS_V = '2026-12';   // kabul edilen metin sürümü
function renderObPre(c) {
  $('ob').classList.toggle('kapak', ob.step === 'k');
  if (ob.step === 'k') {   // İlk giriş ekranı: Mithland kapak görseli (gorseller/kapak-yatay.jpg, dikey ekranda kapak-dikey.jpg) ve "Evrene katıl"
    $('ob').style.setProperty('--kapak-y', `url(${IMG('kapak-yatay.jpg')})`); $('ob').style.setProperty('--kapak-d', `url(${IMG('kapak-dikey.jpg')})`);
    c.innerHTML = `<h1 class="gizli">Mithland'a hoş geldiniz · Üç Evren</h1>
      <div class="yorunge" aria-hidden="true">    <div class="yr y1"><div class="cizgi"></div><div class="kol"><div class="gz"></div></div></div>    <div class="yr y2"><div class="cizgi"></div><div class="kol"><div class="gz"></div></div></div>    <div class="yr y3"><div class="cizgi"></div><div class="kol"><div class="gz"></div></div></div>  </div><div class="orta-dugme"><button class="btn katil" id="katil">Evrene katıl</button></div>
      <div class="kapak-alt"><button class="btn ghost" id="misafir" style="margin-top:8px">Misafir olarak izle</button>
      <p class="note">Yazı tabanlı galaktik sohbet evreni · deneme sürümü</p></div>`;
    $('katil').onclick = () => { ob.step = 'g'; renderOb(); };
    $('misafir').onclick = misafirGir;
    return true;
  }
  if (ob.step === 'login') {
    const T = OB_TXT[S.me.lang || 'tr'], me = S.me;
    c.innerHTML = `
      <div class="marka" lang="en">Mithland</div>
      <div class="step">Giriş</div>
      <h1>${T.back}</h1>
      <div class="preview">${av(me.race, me.av, 64)}<div><h2 style="font-size:22px">${esc(me.nick)}</h2><div style="color:var(--mut);font-size:14px;margin:4px 0">${RACES[me.race].ad}</div>${badge(levelOf(me.xp))}</div></div>
      <p>Karakterine ve ilerlemene dönmek için giriş yap.</p>
      ${SUNUCU ? sunucuGirisHTML(T, false) : `<div class="btns" style="flex-direction:column;align-items:stretch">${['g','f','a','e'].map(k => `<button class="btn ${k === 'e' ? 'ghost' : ''}" data-m="${k}">${T[k].replace('Sign up with', 'Sign in with').replace('E-posta ile kayıt ol', 'E-posta ile giriş')}</button>`).join('')}</div>
      ${ob.method === 'e' ? `<div class="field" style="margin-top:12px"><label for="em">E-posta</label><input type="email" id="em" placeholder="ornek@posta.com"><div class="err" id="emErr"></div></div><div class="btns"><button class="btn" id="emIn">Giriş yap</button></div>` : ''}
      <label class="check"><input type="checkbox" id="hatirla" ${ob.hatirla ? 'checked' : ''}><span>Beni hatırla (bu cihazda uygulamayı her açtığında yeniden giriş isteme)</span></label>
      <p class="note">Bu kopyada giriş canlandırılıyor; karakterin yalnızca bu tarayıcıda saklı.</p>`}
      <details style="margin-top:8px"><summary class="note">Bu karakter benim değil</summary><p class="note">Yeni kayıt bu tarayıcıdaki karakteri siler.</p><button class="btn ghost" id="newAcc">Yeni kayıt başlat</button></details>`;
    if (SUNUCU) sunucuGirisBagla(c); else {
    c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { ob.method = b.dataset.m; if (ob.method !== 'e') girisTamam(); else renderOb(); });
    $('hatirla').onchange = e => { ob.hatirla = e.target.checked; }; }
    if (!SUNUCU && $('emIn')) $('emIn').onclick = () => { const v = $('em').value.trim().toLocaleLowerCase('tr'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('emErr').textContent = 'Geçerli bir e-posta yaz.'; return; } if (me.email && me.email.toLocaleLowerCase('tr') !== v) { $('emErr').textContent = 'Bu e-posta bu karaktere bağlı değil.'; return; } girisTamam(); };
    $('newAcc').onclick = () => { const b = $('newAcc'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Emin misin? Karakter silinecek, tekrar bas'; return; } try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); ob = {step:'k', nick:'', ok:false, race:null, av:0, err:''}; renderOb(); };
    return true;
  }
  if (ob.step === 'g') {
    const T = OB_TXT[ob.lang || 'tr'];
    c.innerHTML = `
      <div class="marka" lang="en">Mithland</div>
      <div class="step">${SUNUCU ? (ob.karAc ? 'Adım 1 / 2 · Nick ve karakter' : 'Giriş') : 'Adım 1 / 5 · Giriş'}</div>
      <h1>${T.h}</h1><p>${T.p}</p>
      <div class="seg" role="group" aria-label="${T.lang}" style="margin-bottom:14px"><button data-l="tr" aria-pressed="${(ob.lang || 'tr') === 'tr'}">Türkçe</button><button data-l="en" aria-pressed="${ob.lang === 'en'}">English</button></div>
      ${SUNUCU ? sunucuGirisHTML(T, true) : `<div class="btns" style="flex-direction:column;align-items:stretch">${['g','f','a'].map(k => `<button class="btn ghost" data-m="${k}" aria-disabled="true" style="opacity:.55">${T[k]} · ${T.yakinda}</button>`).join('')}<button class="btn" data-m="e">${T.e}</button></div>
      ${ob.sosyal ? `<div class="sys" role="status">${T.soon}</div>` : ''}
      ${ob.method === 'e' ? `<div class="field" style="margin-top:12px"><label for="em">E-posta</label><input type="email" id="em" value="${esc(ob.email || '')}" placeholder="ornek@posta.com"><div class="err" id="emErr"></div></div>
        ${ob.sent ? `<div class="sys">Onay bağlantısı ${esc(ob.email)} adresine gönderildi (deneme). Bağlantıya tıklamadan hesap açılmaz.</div><div class="btns"><button class="btn" id="emOk">Onay bağlantısına tıkla (deneme)</button></div>` : `<div class="btns"><button class="btn" id="emSend">Onay e-postası gönder</button></div>`}` : ''}`}
      <p class="note">${T.note}</p>`;
    c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { ob.lang = b.dataset.l; renderOb(); });
    if (SUNUCU) { sunucuGirisBagla(c); return true; }
    c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m !== 'e') { ob.sosyal = true; renderOb(); return; } ob.sosyal = false; ob.method = 'e'; renderOb(); });   // Google/Facebook/Apple: gerçek OAuth bağlanana kadar kapalı
    if ($('emSend')) $('emSend').onclick = () => { const v = $('em').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('emErr').textContent = 'Geçerli bir e-posta yaz.'; return; } ob.email = v; ob.sent = true; renderOb(); };
    if ($('emOk')) $('emOk').onclick = () => { ob.step = 'd'; renderOb(); };
    return true;
  }
  if (ob.step === 'son') {   // sunucu sürümü: tek son adım (doğum tarihi + şartlar), Ali isteği 2026-12-18
    const o = ob.ok2 = ob.ok2 || {};
    c.innerHTML = `
      <div class="step">Adım 2 / 2 · Son adım</div>
      <h1>Doğum tarihin ve şartlar</h1>
      <div class="field"><label for="bd">Doğum tarihi</label><input type="date" id="bd" value="${esc(ob.birth || '')}" max="${new Date().toISOString().slice(0, 10)}"><div class="err" id="bdErr"></div></div>
      <p class="note" style="margin-top:0">Mithland 18 yaş ve üstü içindir. Tarihin kimseye gösterilmez ve sonradan değiştirilemez.</p>
      <details class="card" style="margin:0 0 8px;padding:12px"><summary>Hizmet şartları (özet, sürüm ${TERMS_V})</summary><p class="note">18 yaş ve üstü. Sohbet ahlakı (Kural 5) her yerde geçerli. İhlaller moderasyon ve galaktik mahkemeyle değerlendirilir. Yıldız tozu ve gelişim puanı paraya çevrilmez.</p></details>
      <label class="check"><input type="checkbox" id="c1" ${o.terms ? 'checked' : ''}><span>Hizmet şartlarını okudum, kabul ediyorum (zorunlu)</span></label>
      <details class="card" style="margin:8px 0;padding:12px"><summary>Gizlilik bildirimi ve KVKK aydınlatma metni (özet)</summary><p class="note">Başlamak için e-posta, telefon ya da sosyal hesap istenmez. Nick'ini şifreyle kaydedersen e-postan yalnızca ileride hesap kurtarma için saklanır, kimseye gösterilmez; şifren karıştırılmış (geri çevrilemez) hâlde tutulur. Doğum tarihin yalnızca 18 yaş kontrolü için tutulur. Şikâyet edilen kayıtlar inceleme için işlenir; bu hizmetin parçasıdır, ayrıca rıza istenmez.</p></details>
      <label class="check"><input type="checkbox" id="c2" ${o.priv ? 'checked' : ''}><span>Gizlilik bildirimini ve KVKK aydınlatma metnini okudum, kabul ediyorum (zorunlu)</span></label>
      <div class="err" id="sErr"></div>
      <div class="btns"><button class="btn ghost" id="bk">Geri</button><button class="btn" id="nx">Ana galaksiye in</button></div>`;
    $('bd').onchange = e => { ob.birth = e.target.value; };
    [['c1','terms'],['c2','priv']].forEach(([id, k]) => $(id).onchange = e => { o[k] = e.target.checked; });
    $('bk').onclick = () => { ob.step = 'g'; renderOb(); };
    $('nx').onclick = () => {
      const v = $('bd').value; $('bdErr').textContent = ''; $('sErr').textContent = '';
      if (!v) { $('bdErr').textContent = 'Doğum tarihi girmeden kayıt tamamlanmaz.'; return; }
      const d = new Date(v), t = new Date(); let age = t.getFullYear() - d.getFullYear(); if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) age--;
      if (age < 18) { $('bdErr').textContent = 'Uygulama 18 yaş ve üstü içindir; kayıt tamamlanamaz.'; return; }
      if (age > 120) { $('bdErr').textContent = 'Geçerli bir tarih gir.'; return; }
      if (!o.terms || !o.priv) { $('sErr').textContent = 'Zorunlu kutuları işaretlemeden kayıt tamamlanmaz.'; return; }
      ob.birth = v; kayitBitir($('nx'));   // giris.js
    };
    return true;
  }
  if (ob.step === 'd') {
    c.innerHTML = `
      <div class="step">Adım 2 / 5 · Doğum tarihi</div>
      <h1>Doğum tarihin</h1>
      <p>Mithland 18 yaş ve üstü içindir. Tarihin kimseye gösterilmez ve sonradan değiştirilemez.</p>
      <div class="field"><label for="bd">Doğum tarihi</label><input type="date" id="bd" value="${esc(ob.birth || '')}" max="${new Date().toISOString().slice(0, 10)}"><div class="err" id="bdErr"></div></div>
      ${ob.method !== 'e' && !SUNUCU ? '<p class="note">Bağlanan hesaptan gelen yaş bilgisiyle uyuşmazsa hesap incelemeye alınır (denemede kontrol edilmez).</p>' : ''}
      <div class="btns"><button class="btn ghost" id="bk">Geri</button><button class="btn" id="nx">Devam</button></div>`;
    $('bk').onclick = () => { ob.step = 'g'; renderOb(); };
    $('nx').onclick = () => {
      const v = $('bd').value; if (!v) { $('bdErr').textContent = 'Doğum tarihi girmeden kayıt tamamlanmaz.'; return; }
      const d = new Date(v), t = new Date(); let age = t.getFullYear() - d.getFullYear(); if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) age--;
      if (age < 18) { $('bdErr').textContent = 'Uygulama 18 yaş ve üstü içindir; kayıt tamamlanamaz.'; return; }
      if (age > 120) { $('bdErr').textContent = 'Geçerli bir tarih gir.'; return; }
      ob.birth = v; ob.step = 's'; renderOb();
    };
    return true;
  }
  if (ob.step === 's') {
    const o = ob.ok2 = ob.ok2 || {};
    c.innerHTML = `
      <div class="step">${ob.yeniden ? 'Güncellenen metinler' : 'Adım 3 / 5 · Şartlar'}</div>
      <h1>Hizmet şartları ve gizlilik</h1>
      ${ob.yeniden ? '<p>Metinler son onayından sonra değişti. Devam etmek için yeniden okuyup onayla.</p>' : ''}<p>İkisini ayrı ayrı açıp okuyabilirsin. Kutular önceden işaretli gelmez.</p>
      <details class="card" style="margin:0 0 8px;padding:12px"><summary>Hizmet şartları (özet, sürüm ${TERMS_V})</summary><p class="note">18 yaş ve üstü. Sohbet ahlakı (Kural 5) her yerde geçerli. İhlaller moderasyon ve galaktik mahkemeyle değerlendirilir. Yıldız tozu ve gelişim puanı paraya çevrilmez.</p></details>
      <label class="check"><input type="checkbox" id="c1" ${o.terms ? 'checked' : ''}><span>Hizmet şartlarını okudum, kabul ediyorum (zorunlu)</span></label>
      <details class="card" style="margin:8px 0;padding:12px"><summary>Gizlilik bildirimi ve KVKK aydınlatma metni (özet)</summary><p class="note">Sohbetler KVKK'ya uyumlu bulutta saklanır. ${SUNUCU ? 'Başlamak için e-posta, telefon ya da sosyal hesap istenmez. Nick\'ini kaydetmek istersen e-postan yalnızca ileride hesap kurtarma için saklanır, kimseye gösterilmez; şifren karıştırılmış (geri çevrilemez) hâlde tutulur. Doğum tarihin yalnızca 18 yaş kontrolü için tutulur, kimseye gösterilmez.' : 'Sosyal hesaptan yalnızca giriş için gereken bilgi alınır; gerçek adın ve fotoğrafın evrende gösterilmez.'} Şikâyet edilen kayıtlar inceleme için işlenir; bu hizmetin parçasıdır, ayrıca rıza istenmez.</p></details>
      <label class="check"><input type="checkbox" id="c2" ${o.priv ? 'checked' : ''}><span>Gizlilik bildirimini ve KVKK aydınlatma metnini okudum, kabul ediyorum (zorunlu)</span></label>
      <div class="err" id="sErr"></div>
      <div class="btns"><button class="btn ghost" id="bk">Geri</button><button class="btn" id="nx">Kabul et ve devam</button></div>`;
    [['c1','terms'],['c2','priv']].forEach(([id, k]) => $(id).onchange = e => { o[k] = e.target.checked; });
    $('bk').onclick = () => { ob.step = ob.yeniden ? 'login' : 'd'; ob.yeniden = false; renderOb(); };
    $('nx').onclick = () => { if (!o.terms || !o.priv) { $('sErr').textContent = 'Zorunlu kutuları işaretlemeden kayıt tamamlanmaz.'; return; }
      if (ob.yeniden && S.me.sunucu) { api('onay', {onaySurum: TERMS_V, sartlar: true, gizlilik: true}).then(() => { S.me.consent = {v: TERMS_V, at: now(), ...o}; ob.yeniden = false; start(); }).catch(e => { $('sErr').textContent = e.message; }); return; }
      if (ob.yeniden) { S.me.consent = {v: TERMS_V, at: now(), ...o}; ob.yeniden = false; saveNow(); start(); return; }   // Kural 20.2: metin değişince yeniden onay
      ob.step = 0; renderOb(); };
    return true;
  }
  return false;
}
// Girişten sonra: hizmet metinleri değiştiyse önce yeniden onay (Kural 20.2)
function girisTamam() {
  if ((S.me.consent || {}).v !== TERMS_V) { ob.yeniden = true; ob.ok2 = {}; ob.step = 's'; renderOb(); return; }
  start();
}
