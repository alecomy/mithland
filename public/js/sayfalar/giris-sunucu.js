// ---------- Giriş: gerçek sunucuyla (Google ve e-posta bağlantısı) ----------
// SUNUCU açıksa giriş ve kayıt ekranları buradaki düğmeleri kullanır; değilse giris-hesap.js'deki deneme akışı çalışır.
// Hesap ve karakter sunucuda (D1) saklanır, böylece başka cihazdan girince karakter geri gelir.

// Giriş: yalnızca rumuz (Ali kararı 2026-12-17: kişisel veri toplanmasın; e-posta, telefon, şifre, sosyal hesap istenmez).
// Hesap kayıt olunan cihazdaki oturuma bağlıdır; başka cihazdan girilemez, çıkış yapan hesabını kaybeder.
// Google girişi yalnızca eski hesaplar için gizli yoldan açılır: giris.html?google (ör. Ali'nin Al_El hesabı).
const ESKI_GOOGLE = new URLSearchParams(location.search).has('google');
function sunucuGirisHTML(T, kayit) {
  const google = ESKI_GOOGLE && SUNUCU.google ? '<p class="note">Eski Google hesabınla giriş:</p><div id="gBtn" style="min-height:44px;display:flex;justify-content:center;color-scheme:light"></div>' : '';
  if (!kayit) return `<div class="sys" role="status">Bu cihazda bu karakterin oturumu bulunamadı. Hesaplar yalnızca kayıt olunan cihazda açık kalır; çıkış yapılınca ya da tarayıcı verisi silinince geri alınamaz.</div>
    ${ob.hataS ? `<div class="err" role="alert">${esc(ob.hataS)}</div>` : ''}${google}`;
  return `<div class="btns" style="flex-direction:column;align-items:stretch"><button class="btn" id="yeniHesap">${T.yeni}</button></div>
    ${ob.hataS ? `<div class="err" role="alert">${esc(ob.hataS)}</div>` : ''}
    <p class="note">${T.veri}</p>${google}`;
}

function sunucuGirisBagla(c) {
  if (ESKI_GOOGLE && SUNUCU.google && $('gBtn')) googleCiz($('gBtn'));
  if ($('yeniHesap')) $('yeniHesap').onclick = () => { ob.hataS = ''; ob.method = 'r'; ob.hatirla = true; ob.step = 'd'; renderOb(); };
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
  S.me = Object.assign(me, {nick: k.nick, race: k.irk, av: k.avatar, gender: k.cinsiyet, realG: k.gercekCinsiyet, same: k.ayni,
    lang: k.dil, birth: k.dogum, email: (h && h.eposta) || '', login: [h && h.google ? 'g' : h && h.eposta ? 'e' : 'r'], sunucu: true, sifreli: !!(h && h.sifreli),
    xp: k.xp || 0, consent: {...(me.consent || {}), v: k.onaySurum}});
  if (!S.balloons.some(x => x.genel && x.gx === 'ana')) S.balloons.push({id: 'g-ana', gx: 'ana', genel: true, title: 'Genel', opened: now(), msgs: []});
}

// Kaydın son adımı: hesap (yalnızca rumuz) ve karakter sunucuda birlikte açılır. Başarılıysa true döner.
// Eski yol: Google/e-postayla açılmış ama karakteri olmayan hesapta yalnızca karakter kurulur.
async function sunucuKarakterKur() {
  const g = {nick: ob.nick, irk: ob.race, avatar: ob.av, cinsiyet: ob.cg, gercekCinsiyet: ob.rg, ayni: !!ob.same,
    dogum: ob.birth, dil: ob.lang || 'tr', onaySurum: TERMS_V, sartlar: !!(ob.ok2 || {}).terms, gizlilik: !!(ob.ok2 || {}).priv};
  try {
    if (ob.sunucuHesap) await api('karakter', g);
    else { await api('kayit', g); ob.hatirla = true; }   // hesap bu cihaza bağlı: her açılışta giriş istenmez
    return true;
  } catch (e) {
    if (e.durum === 401) { ob.step = 'g'; ob.hataS = 'Oturumun kapanmış, yeniden giriş yap.'; renderOb(); return false; }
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
