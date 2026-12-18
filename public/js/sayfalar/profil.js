// ---------- Profil sayfası: level, istatistik, açılan özellikler, çıkış ----------
const cihazaBagli = () => !!(S.me && S.me.sunucu && !S.me.kayitli);   // geçici nick: hesap yalnızca bu cihazda
function sayfaCiz(main) {
  const L = levelOf(S.me.xp), a = xpFor(L), z = xpFor(Math.min(L + 1, MAXL));
  const pct = L >= MAXL ? 100 : (S.me.xp - a) / (z - a) * 100;
  const [st] = stage(L);
  main.innerHTML = `<div class="pad">
    ${subNav()}
    <div class="card">
      <div class="prof"><button id="openCard" aria-label="Kartını tam ekran aç" style="border-radius:50%">${av(S.me.race, S.me.av, 72)}</button><div style="flex:1"><h1>${esc(S.me.nick)}</h1><div style="color:var(--mut);font-size:14px;margin:4px 0 6px">${RACES[S.me.race].ad} · ${st}</div>${badge(L)}</div><div class="lvl"><span>LEVEL</span><b>${L}</b></div></div>
      <div style="margin-top:16px;display:flex;flex-direction:column;gap:6px">
        <div class="row"><span>Level ${L} · %${Math.floor(pct)} tamamlandı</span><span>${L >= MAXL ? 'En üst level' : `Level ${L+1}'e ${nf(z - S.me.xp)} XP kaldı`}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
      </div>
      <div class="btns" style="margin-top:14px"><button class="btn" id="cardBtn">Kartımı tam ekran gör</button><button class="btn ghost" id="logout">Çıkış yap</button></div>
    </div>
    <div class="stats">
      <div class="stat"><span>Aldığın puan</span><b>${S.me.recv}</b></div>
      <div class="stat"><span>Bugün verdiğin</span><b>${cget(S.me.nick)} / ${DAILY}</b></div>
      <div class="stat"><span>Gelişim puanı</span><b>${S.me.gp}</b></div>
      <div class="stat"><span>Yıldız tozu</span><b style="color:var(--gold)">✦ ${S.me.dust}</b></div>
    </div>
    ${nickKarti()}
    ${gorevKarti()}
    ${sikayetKarti()}
    <div class="card" id="ayarlar"><h2>Ayarlar</h2>
      <div class="field"><label>Ekran yerleşimi (Kural 21)</label><div class="seg" role="group" aria-label="Ekran yerleşimi">${[['oto','Tek balon (seçtiğin)'],['yatay2','Balonlar yan yana']].map(([k, n]) => `<button data-mod="${k}" aria-pressed="${(S.mode === 'yatay2' ? 'yatay2' : 'oto') === k}">${n}</button>`).join('')}</div><small class="note">Varsayılan: yalnızca seçtiğin balon (sekme) görünür. "Balonlar yan yana" tablet ve bilgisayarda açık balonları sütun sütun gösterir.</small></div>
      <div class="field"><label>Dil (Kural 20)</label><div class="seg" role="group" aria-label="Dil">${[['tr','Türkçe'],['en','English']].map(([k, n]) => `<button data-dil="${k}" aria-pressed="${(S.me.lang || 'tr') === k}">${n}</button>`).join('')}</div><small class="note">Deneme sürümünde İngilizce yalnızca giriş ekranında var; uygulamanın geri kalanı şimdilik Türkçe.</small></div>
      <label class="check"><input type="checkbox" id="ayHatirla" ${localStorage.getItem(SK_HATIRLA) ? 'checked' : ''}><span>Beni hatırla: bu cihazda uygulamayı her açtığında yeniden giriş isteme</span></label>
      <p class="note" style="margin:6px 0 0">Durum ve şehir (Kural 19) Keşfet sayfasından seçilir.</p>
    </div>
    <div class="card"><h2>Level ile açılanlar</h2><ul class="list">${UNLOCKS.map(([l, t]) => `<li class="${L >= l ? 'on' : 'off'}"><span class="lv">Lv ${l}</span><span>${L >= l ? '✓ ' : ''}${esc(t)}</span></li>`).join('')}</ul></div>
  </div>`;
  bindSub(); gorevBagla(main); nickBagla();
  $('openCard').onclick = () => openCard();
  $('cardBtn').onclick = () => openCard();
  $('logout').onclick = () => {   // yalnızca nick'le açılan hesapta çıkış hesabı kaybettirir: iki kez sor
    const b = $('logout');
    if (cihazaBagli() && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Çıkarsan bu hesaba bir daha giremezsin. Emin misin? Tekrar bas'; return; }
    logout();
  };
  main.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { S.mode = b.dataset.mod === 'oto' ? undefined : b.dataset.mod; save(); renderMain(); toast('Ekran yerleşimi kaydedildi.'); });
  main.querySelectorAll('[data-dil]').forEach(b => b.onclick = () => { S.me.lang = b.dataset.dil; save(); renderMain(); toast(S.me.lang === 'en' ? 'Language saved. The app is in Turkish for now.' : 'Dil kaydedildi.'); });
  $('ayHatirla').onchange = e => { try { if (e.target.checked) localStorage.setItem(SK_HATIRLA, '1'); else localStorage.removeItem(SK_HATIRLA); } catch (er) {} toast(e.target.checked ? 'Bu cihazda hatırlanacaksın.' : 'Tarayıcı kapanınca yeniden giriş istenecek.'); };
  if (S.ayarGit) { delete S.ayarGit; save(); $('ayarlar').scrollIntoView({block: 'start'}); }
}

// ---------- Nick kaydı (Ali kararı 2026-12-18): geçici nick → e-posta + onay kodu + şifre → kayıtlı nick ----------
let NK = {};   // bu sayfadaki form durumu (kaydedilmez)
function nickKarti() {
  if (!S.me || !S.me.sunucu) return '';
  if (S.me.kayitli) return `<div class="card" id="nickKart"><h2>✓ Nick'in kayıtlı</h2>
    <p class="note" style="margin:0 0 8px">“${esc(S.me.nick)}” senin; başkası alamaz. Her cihazdan nick'in ve şifrenle girebilirsin.</p>
    <details ${S.me.sifreli ? '' : 'open'}><summary class="note">${S.me.sifreli ? 'Şifreni değiştir' : 'Şifre belirle (hesabının şifresi yok; başka cihazdan girmek için gerekli)'}</summary>
      <div class="field" style="margin-top:8px">${S.me.sifreli ? '<input type="password" id="sfEski" autocomplete="current-password" maxlength="72" placeholder="Mevcut şifre" style="margin-bottom:6px">' : ''}
      <input type="password" id="sfYeni" autocomplete="new-password" maxlength="72" placeholder="Yeni şifre (en az 8 karakter)" style="margin-bottom:6px">
      <input type="password" id="sfYeni2" autocomplete="new-password" maxlength="72" placeholder="Yeni şifre tekrar"></div>
      <div class="err" id="sfErr"></div><div class="btns" style="margin-top:6px"><button class="btn" id="sfKaydet">Şifreyi kaydet</button></div></details></div>`;
  return `<div class="card" id="nickKart"><h2>Nick'ini kaydet</h2>
    <p class="note" style="margin:0 0 8px">“${esc(S.me.nick)}” şu an geçici: başkası da bu nick'le girebilir ve hesabın yalnızca bu cihazda. Kaydedersen nick senin olur ve her cihazdan şifrenle girersin. Çıkış yaparsan ya da tarayıcı verisini silersen geçici hesap geri gelmez.</p>
    ${NK.kodGitti ? `<div class="sys" role="status">${esc(NK.eposta)} adresine 6 haneli kod gönderildi. Kod 15 dakika geçerli.</div>
      <div class="field"><label for="nkKod">E-postana gelen kod</label><input type="text" id="nkKod" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>
      <div class="err" id="nkErr"></div>
      <div class="btns"><button class="btn ghost" id="nkGeri">E-postayı değiştir</button><button class="btn" id="nkOnay">Onayla ve kaydet</button></div>`
    : `<div class="field"><label for="nkEp">E-posta</label><input type="email" id="nkEp" autocomplete="email" value="${esc(NK.eposta || '')}"></div>
      <div class="field"><label for="nkS1">Şifre (en az 8 karakter)</label><input type="password" id="nkS1" autocomplete="new-password" maxlength="72"></div>
      <div class="field"><label for="nkS2">Şifre tekrar</label><input type="password" id="nkS2" autocomplete="new-password" maxlength="72"></div>
      <p class="note" style="margin:0">E-postan yalnızca onay kodu ve şifre yenileme için kullanılır, kimseye gösterilmez.</p>
      <div class="err" id="nkErr"></div>
      <div class="btns"><button class="btn" id="nkGonder">Onay kodu gönder</button></div>`}</div>`;
}
function nickBagla() {
  if ($('nkGonder')) $('nkGonder').onclick = async () => {
    const ep = $('nkEp').value.trim(), s1 = $('nkS1').value, s2 = $('nkS2').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ep)) { $('nkErr').textContent = 'Geçerli bir e-posta yaz.'; return; }
    if (s1.length < 8) { $('nkErr').textContent = 'Şifre en az 8 karakter olmalı.'; return; }
    if (s1 !== s2) { $('nkErr').textContent = 'İki şifre aynı değil.'; return; }
    $('nkGonder').disabled = true;
    try { await api('nick-kaydet/kod', {eposta: ep, sifre: s1}); NK = {eposta: ep, kodGitti: true}; renderMain(); }
    catch (e) { $('nkErr').textContent = e.message; $('nkGonder').disabled = false; }
  };
  if ($('nkGeri')) $('nkGeri').onclick = () => { NK.kodGitti = false; renderMain(); };
  if ($('nkOnay')) $('nkOnay').onclick = async () => {
    const kod = $('nkKod').value.trim();
    if (!/^\d{6}$/.test(kod)) { $('nkErr').textContent = 'E-postana gelen 6 haneli kodu yaz.'; return; }
    $('nkOnay').disabled = true;
    try { await api('nick-kaydet/onay', {kod}); NK = {}; S.me.kayitli = true; S.me.sifreli = true; save(); renderMain(); toast(`<b>“${esc(S.me.nick)}” artık senin!</b> Her cihazdan şifrenle girebilirsin.`, 'gold'); }
    catch (e) { $('nkErr').textContent = e.message; $('nkOnay').disabled = false; }
  };
  if ($('sfKaydet')) $('sfKaydet').onclick = async () => {
    const y = $('sfYeni').value, y2 = $('sfYeni2').value, e = $('sfEski') ? $('sfEski').value : '';
    if (y.length < 8) { $('sfErr').textContent = 'Şifre en az 8 karakter olmalı.'; return; }
    if (y !== y2) { $('sfErr').textContent = 'İki şifre aynı değil.'; return; }
    $('sfKaydet').disabled = true;
    try { await api('sifre', {sifre: y, eski: e}); S.me.sifreli = true; save(); toast('Şifren kaydedildi.'); renderMain(); }
    catch (er) { $('sfErr').textContent = er.message; $('sfKaydet').disabled = false; }
  };
}
