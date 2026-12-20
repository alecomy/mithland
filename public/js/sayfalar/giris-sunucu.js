// ---------- Giriş: gerçek sunucuyla (Google ve e-posta bağlantısı) ----------
// SUNUCU açıksa giriş ve kayıt ekranları buradaki düğmeleri kullanır; değilse giris-hesap.js'deki deneme akışı çalışır.
// Hesap ve karakter sunucuda (D1) saklanır, böylece başka cihazdan girince karakter geri gelir.

// Giriş (Ali kararı 2026-12-18): herkes önce GEÇİCİ nick'le girer (e-posta yok, hesap cihaza bağlı, aynı nick'i başkası da alabilir).
// İsteyen Profil'den kurtarma e-postası + şifreyle nick'ini KAYDEDER; sonra her cihazdan nick + şifreyle girer.
// "Şifremi unuttum" (e-posta koduyla) Ali kararıyla şimdilik kapalı; sunucu /api/durum'da kurtarma:true dönünce görünür.
// Google girişi yalnızca eski hesaplar için gizli yoldan açılır: giris.html?google (ör. Ali'nin Al_El hesabı).
const ESKI_GOOGLE = new URLSearchParams(location.search).has('google');
function sunucuGirisHTML(T, kayit) {
  const google = ESKI_GOOGLE && SUNUCU.google ? '<p class="note">Eski Google hesabınla giriş:</p><div id="gBtn" style="min-height:44px;display:flex;justify-content:center;color-scheme:light"></div>' : '';
  const nick = ob.girisNick != null ? ob.girisNick : (S.me && !S.me.misafir ? S.me.nick : '');
  const hata = ob.hataS ? `<div class="err" role="alert">${esc(ob.hataS)}</div>` : '';
  const bilgi = ob.bilgiS ? `<div class="sys" role="status">${esc(ob.bilgiS)}</div>` : '';
  if (ob.unuttum) return `<h2 style="font-size:18px;margin:4px 0 8px">Şifremi unuttum</h2>
    <p class="note" style="margin-top:0">Kayıtlı nick'ini ve kaydederken yazdığın e-postayı gir. E-postana 6 haneli bir kod gelir.</p>
    <div class="field"><label for="uNick">Nick</label><input type="text" id="uNick" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="16" value="${esc(nick)}"></div>
    <div class="field"><label for="uEp">E-posta</label><input type="email" id="uEp" autocomplete="email" value="${esc(ob.uEposta || '')}"></div>
    ${ob.kodGitti ? `<div class="field"><label for="uKod">E-postana gelen kod</label><input type="text" id="uKod" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>
      <div class="field"><label for="uS1">Yeni şifre (en az 8 karakter)</label><input type="password" id="uS1" autocomplete="new-password" maxlength="72"></div>
      <div class="field"><label for="uS2">Yeni şifre tekrar</label><input type="password" id="uS2" autocomplete="new-password" maxlength="72"></div>` : ''}
    ${bilgi}${hata}
    <div class="btns"><button class="btn ghost" id="uGeri">Geri</button>${ob.kodGitti ? '<button class="btn ghost" id="uKodGonder">Kodu yeniden gönder</button><button class="btn" id="uTamam">Şifreyi yenile ve gir</button>' : '<button class="btn" id="uKodGonder">Kod gönder</button>'}</div>`;
  // Tek form (Ali kararı 2026-12-18): nick + isteğe bağlı şifre. Kayıtlı nick → şifreyle giriş.
  // Kayıtlı değil, şifre boş → geçici nick'le kayıt. Kayıtlı değil, şifre var → e-posta da istenir, nick kayıtlı açılır.
  const form = `<div class="field"><label for="gNick">Nick</label><input type="text" id="gNick" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="16" value="${esc(nick)}"></div>
    <div class="field"><label for="gSifre">Şifre <span class="note">(isteğe bağlı)</span></label><input type="password" id="gSifre" autocomplete="current-password" maxlength="72" value="${esc(ob.gSifre || '')}"></div>
    <div class="field" id="gEpAlan" ${ob.gSifre && !ob.kayitliNick ? '' : 'hidden'}><label for="gEp">E-posta <span class="note">(şifre koyduysan gerekli, hesap kurtarma için)</span></label><input type="email" id="gEp" autocomplete="email" value="${esc(ob.gEposta || '')}"></div>
    ${kayit || ob.karAc ? `<div id="gKayit" ${ob.kayitliNick ? 'hidden' : ''}>${kayitAlanHTML()}</div>` : ''}
    <p class="note" id="gNot" role="status">${ob.kayitliNick ? 'Bu nick kayıtlı. Senin nick\'in ise şifreni yazıp gir.' : ''}</p>
    ${bilgi}${hata}
    <div class="btns"><button class="btn" id="gGir">${kayit || ob.karAc ? 'Ana galaksiye in' : T.devam}</button></div>
    ${SUNUCU.eposta && SUNUCU.kurtarma ? '<div class="btns" style="margin-top:0"><button class="btn ghost" id="gUnuttum" style="min-height:36px;font-size:14px">Şifremi unuttum</button></div>' : ''}
    <p class="note">${T.veri}</p>`;
  if (!kayit) return `<p class="note" style="margin-top:0">Nick'ini şifreyle kaydettiysen şifrenle gir. Şifresiz (geçici) nick'ler yalnızca açıldıkları cihazda kalır.</p>${form}${google}`;
  return `${form}${google}`;
}

// Ali isteği (2026-12-19): tüm kayıt seçimleri tek sayfada (karakter, doğum tarihi, şartlar, gizlilik, sohbet kuralları).
// Nick kayıtlıysa bu bölüm gizlenir; yalnızca nick + şifreyle girilir.
function kayitAlanHTML() {
  const o = ob.ok2 = ob.ok2 || {};
  return `<h2 style="font-size:18px;margin:14px 0 6px">Karakterin</h2>
      ${karakterAlanHTML()}
      <div class="field" style="margin-top:12px"><label for="bd">Doğum yılı</label>${yilSecHTML()}</div>
      <p class="note" style="margin-top:0">Mithland 18 yaş ve üstü içindir. Doğum yılın kimseye gösterilmez ve sonradan değiştirilemez.</p>
      <details class="card" style="margin:0 0 8px;padding:12px"><summary>Hizmet şartları (özet, sürüm ${TERMS_V})</summary><p class="note">18 yaş ve üstü. Sohbet ahlakı (Kural 5) her yerde geçerli. İhlaller moderasyon ve galaktik mahkemeyle değerlendirilir. Yıldız tozu ve gelişim puanı paraya çevrilmez.</p></details>
      <label class="check"><input type="checkbox" id="c1" ${o.terms ? 'checked' : ''}><span>Hizmet şartlarını okudum, kabul ediyorum</span></label>
      <details class="card" style="margin:8px 0;padding:12px"><summary>Gizlilik bildirimi ve KVKK aydınlatma metni (özet)</summary><p class="note">Başlamak için e-posta, telefon ya da sosyal hesap istenmez. Şifre koyarsan e-postan yalnızca ileride hesap kurtarma için saklanır, kimseye gösterilmez; şifren karıştırılmış (geri çevrilemez) hâlde tutulur. Doğum yılın yalnızca 18 yaş kontrolü için tutulur. Şikâyet edilen kayıtlar inceleme için işlenir; bu hizmetin parçasıdır, ayrıca rıza istenmez.</p></details>
      <label class="check"><input type="checkbox" id="c2" ${o.priv ? 'checked' : ''}><span>Gizlilik bildirimini ve KVKK aydınlatma metnini okudum, kabul ediyorum</span></label>
      <label class="check"><input type="checkbox" id="ok" ${ob.ok ? 'checked' : ''}><span>Sohbet ahlakı kurallarını (Kural 5) okudum, uyacağım. Gerçek adımı, telefonumu ya da başkasını taklit eden bir nick kullanmayacağım.</span></label>`;
}
let nickZaman = 0;
function sunucuGirisBagla(c) {
  if (ESKI_GOOGLE && SUNUCU.google && $('gBtn')) googleCiz($('gBtn'));
  if ($('gNick')) $('gNick').oninput = e => {   // yazmayı bırakınca nick kayıtlı mı diye bakılır; kayıtlıysa kayıt bölümü gizlenir
    ob.girisNick = e.target.value; clearTimeout(nickZaman);
    const n = ob.girisNick.trim();
    nickZaman = setTimeout(async () => {
      let k = false; if (/^[\p{L}0-9_]{3,16}$/u.test(n)) { try { k = !!(await api('nick-durum?nick=' + encodeURIComponent(n))).kayitli; } catch (er) {} }
      if (($('gNick') || {}).value?.trim() !== n) return;
      ob.kayitliNick = k;
      if ($('gKayit')) $('gKayit').hidden = k;
      if ($('gEpAlan')) $('gEpAlan').hidden = !ob.gSifre || k;
      if ($('gNot')) $('gNot').textContent = k ? 'Bu nick kayıtlı. Senin nick\'in ise şifreni yazıp gir.' : '';
    }, 350);
  };
  if ($('gKayit')) {
    karakterBagla(c);   // giris.js
    $('ok').onchange = e => { ob.ok = e.target.checked; };
    $('bd').onchange = e => { ob.birth = e.target.value; };
    [['c1', 'terms'], ['c2', 'priv']].forEach(([id, k]) => $(id).onchange = e => { ob.ok2[k] = e.target.checked; });
  }
  if ($('gSifre')) $('gSifre').oninput = e => { ob.gSifre = e.target.value; if ($('gEpAlan')) $('gEpAlan').hidden = !ob.gSifre || ob.kayitliNick; };
  if ($('gEp')) $('gEp').oninput = e => { ob.gEposta = e.target.value; };
  const devam = async () => {
    const nick = $('gNick').value.trim(), sifre = $('gSifre').value, ep = $('gEp') ? $('gEp').value.trim() : '';
    ob.girisNick = nick; ob.gSifre = sifre; ob.gEposta = ep; ob.hataS = ''; ob.bilgiS = '';
    if (!/^[\p{L}0-9_]{3,16}$/u.test(nick)) { ob.hataS = 'Nick 3–16 karakter olmalı; harf, rakam ve _ kullanılabilir.'; renderOb(); return; }
    $('gGir').disabled = true;
    let d; try { d = await api('nick-durum?nick=' + encodeURIComponent(nick)); } catch (e) { ob.hataS = e.message; renderOb(); return; }
    ob.kayitliNick = d.kayitli;
    if (d.kayitli) {   // kayıtlı nick: şifreyle giriş
      if (!sifre) { ob.hataS = 'Bu nick kayıtlı. Senin nick\'in ise şifreni yaz; değilse başka bir nick seç.'; renderOb(); return; }
      ob.hatirla = true; await sunucuGiris('giris/rumuz', {nick, sifre, hatirla: true}); return;
    }
    if (sifre) {   // kayıtlı değil, şifre var: e-postayla birlikte kayıtlı açılacak
      if (sifre.length < 8) { ob.hataS = 'Şifre en az 8 karakter olmalı (ya da şifreyi boş bırak).'; renderOb(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ep)) { ob.hataS = 'Şifre koyduysan e-posta adresini de yaz (hesap kurtarma için).'; renderOb(); return; }
      ob.sifre = sifre; ob.eposta = ep;
    } else { ob.sifre = ''; ob.eposta = ''; }
    ob.nick = nick; ob.method = 'r'; ob.hatirla = true;
    if ($('gKayit') && $('gKayit').hidden) { renderOb(); return; }   // kayıtlı sanılan nick boşa çıktıysa kayıt bölümünü göster
    if (!$('gKayit')) { ob.karAc = true; ob.race = ob.race || 'insan'; renderOb(); return; }   // eski karakter ekranından gelen kayıtsız nick
    const low = nick.toLocaleLowerCase('tr'), o = ob.ok2 || {};
    ob.birth = $('bd').value;
    ob.hataS = yasakBul(low.replace(/_/g, ' ')) ? 'Bu nick sohbet ahlakı filtresine takıldı.'
      : SAKLI_NICK.some(x => x.toLocaleLowerCase('tr') === low) ? 'Bu nick alınmış, başka bir tane dene.'
      : low.startsWith('gamer') ? 'Gamer ile başlayan nickler oyun botlarına ayrıldı, başka bir tane dene.'
      : dogumHata(ob.birth) || (!o.terms || !o.priv ? 'Hizmet şartlarını ve gizlilik bildirimini onayla.' : !ob.ok ? 'Sohbet ahlakı kurallarını onayla.' : '');
    if (ob.hataS) { renderOb(); return; }
    kayitBitir($('gGir'));   // giris.js
  };
  if ($('gGir')) { $('gGir').onclick = devam; ['gNick', 'gSifre', 'gEp'].forEach(id => { if ($(id)) $(id).onkeydown = e => { if (e.key === 'Enter') devam(); }; }); }
  if ($('gUnuttum')) $('gUnuttum').onclick = () => { ob.unuttum = true; ob.kodGitti = false; ob.hataS = ''; ob.bilgiS = ''; renderOb(); };
  if ($('uGeri')) $('uGeri').onclick = () => { ob.unuttum = false; ob.hataS = ''; ob.bilgiS = ''; renderOb(); };
  if ($('uKodGonder')) $('uKodGonder').onclick = async () => {
    ob.girisNick = $('uNick').value.trim(); ob.uEposta = $('uEp').value.trim(); ob.hataS = ''; ob.bilgiS = '';
    if (!ob.girisNick || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ob.uEposta)) { ob.hataS = 'Nick\'ini ve geçerli bir e-posta yaz.'; renderOb(); return; }
    $('uKodGonder').disabled = true;
    try { await api('sifirla/kod', {nick: ob.girisNick, eposta: ob.uEposta}); ob.kodGitti = true; ob.bilgiS = 'Nick ve e-posta eşleşiyorsa 6 haneli kod gönderildi. Kod 15 dakika geçerli.'; }
    catch (e) { ob.hataS = e.message; }
    renderOb();
  };
  if ($('uTamam')) $('uTamam').onclick = async () => {
    const kod = $('uKod').value.trim(), s1 = $('uS1').value, s2 = $('uS2').value;
    ob.hataS = ''; ob.bilgiS = '';
    if (!/^\d{6}$/.test(kod)) { ob.hataS = 'E-postana gelen 6 haneli kodu yaz.'; renderOb(); return; }
    if (s1.length < 8) { ob.hataS = 'Şifre en az 8 karakter olmalı.'; renderOb(); return; }
    if (s1 !== s2) { ob.hataS = 'İki şifre aynı değil.'; renderOb(); return; }
    $('uTamam').disabled = true; ob.unuttum = false;
    await sunucuGiris('sifirla/onay', {nick: ob.girisNick, kod, sifre: s1, hatirla: !!ob.hatirla});
    if (ob.hataS) { ob.unuttum = true; renderOb(); }
  };
}

// Google'ın kendi düğmesi (Google Identity Services). Dokununca Google bir kimlik kartı verir, sunucu doğrular.
function googleCiz(el) {
  const kur = () => {
    google.accounts.id.initialize({client_id: SUNUCU.google, ux_mode: 'popup',
      callback: r => sunucuGiris('giris/google', {credential: r.credential, hatirla: !!ob.hatirla})});
    google.accounts.id.renderButton(el, {theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', locale: ob.lang === 'en' ? 'en' : 'tr', width: Math.min(360, el.clientWidth || 320)});
  };
  if (window.google && google.accounts && google.accounts.id) return kur();
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client?hl=' + (ob.lang === 'en' ? 'en' : 'tr'); s.async = true; s.onload = kur;
  s.onerror = () => { el.innerHTML = '<p class="note">Google girişi yüklenemedi. İnternet bağlantını kontrol et.</p>'; };
  document.head.appendChild(s);
}

async function sunucuGiris(yol, govde) {
  ob.hataS = '';
  try { await api(yol, govde); await girisSonrasi(); } catch (e) { ob.hataS = e.message; renderOb(); }
}

// Sunucuda oturum açıldıktan sonra: karakter varsa yükle ve meydana geç, yoksa kayda devam (doğum tarihi adımı)
async function girisSonrasi() {
  const b = await api('ben');
  if (!b.hesap) throw Object.assign(new Error('Giriş tamamlanamadı, yeniden dene.'), {durum: 401});
  ob.sunucuHesap = b.hesap;
  if (!b.karakter) {
    if (S.me && !S.me.misafir && !S.me.sunucu) { S = fresh(); }   // bu tarayıcıdaki eski deneme karakteri yeni hesaba karışmasın
    ob.method = b.hesap.google ? 'g' : b.hesap.eposta ? 'e' : 'r'; ob.email = b.hesap.eposta || ob.email || '';
    ob.step = 'd'; renderOb(); return;
  }
  karakterYukle(b.karakter, b.hesap);
  if (b.karakter.onaySurum !== TERMS_V) { ob.yeniden = true; ob.ok2 = {}; ob.step = 's'; renderOb(); return; }
  start();
}

// Sunucudaki karakteri bu tarayıcıya yükle. Bu tarayıcıdaki kayıt başka bir karaktere aitse sıfırlanır.
// XP yalnızca sunucudan gelir (gerçek kişilerin puanı, Kural 1); canlı meydanda tek kaynak sunucu.
function karakterYukle(k, h) {
  if (!S.me || S.me.misafir || S.me.nick !== k.nick) S = fresh();
  const me = S.me || {xp: 0, dust: 0, gp: 0, first: false, recv: 0, sent: []};
  S.me = Object.assign(me, {nick: k.nick, race: k.irk, av: k.avatar, gender: avCins(k.irk, k.avatar),
    lang: k.dil, birth: k.dogum, email: (h && h.eposta) || '', login: [h && h.google ? 'g' : h && h.eposta ? 'e' : 'r'], sunucu: true, sifreli: !!(h && h.sifreli), kayitli: !!k.kayitli,
    xp: k.xp || 0, consent: {...(me.consent || {}), v: k.onaySurum}});
  if (!S.balloons.some(x => x.genel && x.gx === 'ana')) S.balloons.push({id: 'g-ana', gx: 'ana', genel: true, title: 'Genel', opened: now(), msgs: []});
}

// Kaydın son adımı: hesap (yalnızca rumuz) ve karakter sunucuda birlikte açılır. Başarılıysa true döner.
// Eski yol: Google/e-postayla açılmış ama karakteri olmayan hesapta yalnızca karakter kurulur.
async function sunucuKarakterKur() {
  const g = {nick: ob.nick, irk: ob.race, avatar: ob.av, 
    dogum: ob.birth, dil: ob.lang || 'tr', onaySurum: TERMS_V, sartlar: !!(ob.ok2 || {}).terms, gizlilik: !!(ob.ok2 || {}).priv};
  try {
    if (ob.sunucuHesap) await api('karakter', g);
    else { await api('kayit', ob.sifre ? {...g, sifre: ob.sifre, eposta: ob.eposta} : g); ob.hatirla = true; }   // şifre varsa nick kayıtlı açılır
    return true;
  } catch (e) {
    if (e.durum === 401) { ob.step = 'g'; ob.hataS = 'Oturumun kapanmış, yeniden giriş yap.'; renderOb(); return false; }
    if (e.alan === 'sifre' || e.alan === 'eposta' || (e.alan === 'nick' && !ob.sunucuHesap)) { ob.step = 'g'; ob.hataS = e.message; renderOb(); return false; }
    if (e.alan === 'dogum' && !ob.sunucuHesap) { ob.step = 'g'; ob.hataS = e.message; renderOb(); return false; }
    if (e.alan === 'nick') { ob.step = 0; ob.err = e.message; renderOb(); return false; }
    if (e.alan === 'dogum') { ob.step = 'd'; renderOb(); setTimeout(() => { if ($('bdErr')) $('bdErr').textContent = e.message; }); return false; }
    if ($('gErr')) $('gErr').textContent = e.message;
    return false;
  }
}

// Sayfa açılınca: sunucuda açık oturum varsa doğrudan devam et; e-posta bağlantısından dönüldüyse sonucu göster
async function sunucuAcilis() {
  const q = new URLSearchParams(location.search).get('giris');
  if (q) history.replaceState(null, '', location.pathname);
  if (q === 'gecersiz') { ob.step = 'g'; ob.method = 'e'; ob.hataS = 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bağlantı iste.'; return false; }
  try { await girisSonrasi(); return true; } catch (e) {
    if (q === 'tamam') { ob.step = 'g'; ob.hataS = e.message; }
    return false;
  }
}

// Zaman aşımından sonra açılış (Ali isteği 2026-12-20): uzun süre gelmeyen kişi doğrudan meydana geçmez.
// Şifreli, Google ya da e-postalı hesapta sunucudaki oturum da kapatılır, yeniden giriş istenir.
// Şifresiz nick'te hesap bu cihazdaki çereze bağlı olduğu için oturum kapatılmaz (kapatılırsa hesap kaybolur); "Devam et" istenir.
async function uyanisGoster() {
  let b; try { b = await api('ben'); } catch (e) { return false; }
  if (!b.hesap) return false;
  const h = b.hesap, k = b.karakter;
  if (h.sifreli || h.google || h.eposta || !k) { try { await api('cikis', {}); } catch (e) {} return false; }
  const en = k.dil === 'en';
  $('ob').classList.remove('kapak');
  $('obc').innerHTML = `
    <div class="marka" lang="en">Mithland</div>
    <div class="step">${en ? 'Sign in' : 'Giriş'}</div>
    <h1>${OB_TXT[en ? 'en' : 'tr'].back}</h1>
    <div class="preview">${av(k.irk, k.avatar, 64)}<div><h2 style="font-size:22px">${esc(k.nick)}</h2><div style="color:var(--mut);font-size:14px;margin:4px 0">${(RACES[k.irk] || {}).ad || ''}</div>${badge(levelOf(k.xp || 0))}</div></div>
    <p>${en ? 'You have been away for a while. Continue to return to the chat.' : 'Bir süredir yoktun. Sohbete dönmek için devam et.'}</p>
    <div class="err" id="uyErr" role="alert"></div>
    <div class="btns"><button class="btn" id="uyDevam">${en ? 'Continue' : 'Devam et'}</button></div>`;
  $('uyDevam').onclick = async () => {
    $('uyDevam').disabled = true; ob.hatirla = true;   // şifresiz nick hep hatırlanır (kayıtta da böyle)
    try { await girisSonrasi(); } catch (e) { $('uyErr').textContent = e.message; $('uyDevam').disabled = false; }
  };
  return true;
}
