// ---------- Profil sayfası: level, istatistik, açılan özellikler, çıkış ----------
const cihazaBagli = () => !!(S.me && S.me.sunucu && (S.me.login || [])[0] === 'r' && !S.me.sifreli);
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
    ${gorevKarti()}
    ${sikayetKarti()}
    <div class="card" id="ayarlar"><h2>Ayarlar</h2>
      <div class="field"><label>Ekran yerleşimi (Kural 21)</label><div class="seg" role="group" aria-label="Ekran yerleşimi">${[['oto','Tek balon (seçtiğin)'],['yatay2','Balonlar yan yana']].map(([k, n]) => `<button data-mod="${k}" aria-pressed="${(S.mode === 'yatay2' ? 'yatay2' : 'oto') === k}">${n}</button>`).join('')}</div><small class="note">Varsayılan: yalnızca seçtiğin balon (sekme) görünür. "Balonlar yan yana" tablet ve bilgisayarda açık balonları sütun sütun gösterir.</small></div>
      <div class="field"><label>Dil (Kural 20)</label><div class="seg" role="group" aria-label="Dil">${[['tr','Türkçe'],['en','English']].map(([k, n]) => `<button data-dil="${k}" aria-pressed="${(S.me.lang || 'tr') === k}">${n}</button>`).join('')}</div><small class="note">Deneme sürümünde İngilizce yalnızca giriş ekranında var; uygulamanın geri kalanı şimdilik Türkçe.</small></div>
      <label class="check"><input type="checkbox" id="ayHatirla" ${localStorage.getItem(SK_HATIRLA) ? 'checked' : ''}><span>Beni hatırla: bu cihazda uygulamayı her açtığında yeniden giriş isteme</span></label>
      ${cihazaBagli() ? '<p class="note" style="margin:10px 0 0">Hesabın bu cihaza bağlı (yalnızca nick). Çıkış yaparsan ya da tarayıcı verisini silersen bu hesaba bir daha giremezsin.</p>' : ''}
      <p class="note" style="margin:6px 0 0">Durum ve şehir (Kural 19) Keşfet sayfasından seçilir.</p>
    </div>
    <div class="card"><h2>Level ile açılanlar</h2><ul class="list">${UNLOCKS.map(([l, t]) => `<li class="${L >= l ? 'on' : 'off'}"><span class="lv">Lv ${l}</span><span>${L >= l ? '✓ ' : ''}${esc(t)}</span></li>`).join('')}</ul></div>
  </div>`;
  bindSub(); gorevBagla(main);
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
