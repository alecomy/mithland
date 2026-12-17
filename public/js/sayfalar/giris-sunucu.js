// ---------- Giriş: gerçek sunucuyla (Google ve e-posta bağlantısı) ----------
// SUNUCU açıksa giriş ve kayıt ekranları buradaki düğmeleri kullanır; değilse giris-hesap.js'deki deneme akışı çalışır.
// Hesap ve karakter sunucuda (D1) saklanır, böylece başka cihazdan girince karakter geri gelir.

// Giriş düğmeleri: Google (Client ID varsa), Facebook/Apple (yakında), e-posta bağlantısı
function sunucuGirisHTML(T, kayit) {
  const s = SUNUCU, kapali = k => `<button class="btn ghost" aria-disabled="true" style="opacity:.55">${T[k]} · ${T.yakinda}</button>`;
  return `<div class="btns" style="flex-direction:column;align-items:stretch">
      ${s.google ? '<div id="gBtn" style="min-height:44px;display:flex;justify-content:center"></div>' : kapali('g')}
      ${kapali('f')}${kapali('a')}
      <button class="btn${ob.method === 'e' ? ' ghost' : ''}" data-m="e">${kayit ? T.e : 'E-posta ile giriş'}</button></div>
    ${ob.method === 'e' ? `<div class="field" style="margin-top:12px"><label for="em">E-posta</label><input type="email" id="em" autocomplete="email" value="${esc(ob.email || '')}" placeholder="ornek@posta.com"><div class="err" id="emErr"></div></div>
      ${ob.sent ? `<div class="sys" role="status">Giriş bağlantısı ${esc(ob.email)} adresine gönderildi. E-postandaki bağlantıya bu cihazda dokun. Bağlantı 15 dakika geçerli.</div>
        <div class="btns"><button class="btn ghost" id="emSend">Yeniden gönder</button></div>`
      : '<div class="btns"><button class="btn" id="emSend">Giriş bağlantısı gönder</button></div>'}` : ''}
    ${ob.hataS ? `<div class="err" role="alert" style="margin-top:8px">${esc(ob.hataS)}</div>` : ''}
    <label class="check"><input type="checkbox" id="hatirla" ${ob.hatirla ? 'checked' : ''}><span>Beni hatırla (bu cihazda uygulamayı her açtığında yeniden giriş isteme)</span></label>`;
}

function sunucuGirisBagla(c) {
  if (SUNUCU.google && $('gBtn')) googleCiz($('gBtn'));
  c.querySelectorAll('[data-m="e"]').forEach(b => b.onclick = () => { ob.method = 'e'; ob.hataS = ''; renderOb(); });
  $('hatirla').onchange = e => { ob.hatirla = e.target.checked; };
  if ($('emSend')) $('emSend').onclick = async () => {
    const v = $('em').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('emErr').textContent = 'Geçerli bir e-posta yaz.'; return; }
    $('emSend').disabled = true; ob.email = v; ob.hataS = '';
    try { await api('giris/eposta', {eposta: v, hatirla: !!ob.hatirla}); ob.sent = true; } catch (e) { ob.hataS = e.message; ob.sent = false; }
    renderOb();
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
    ob.method = b.hesap.google ? 'g' : 'e'; ob.email = b.hesap.eposta || ob.email || '';
    ob.step = 'd'; renderOb(); return;
  }
  karakterYukle(b.karakter, b.hesap);
  if (b.karakter.onaySurum !== TERMS_V) { ob.yeniden = true; ob.ok2 = {}; ob.step = 's'; renderOb(); return; }
  start();
}

// Sunucudaki karakteri bu tarayıcıya yükle. Bu tarayıcıdaki kayıt başka bir karaktere aitse sıfırlanır.
// 1. aşama: botlardan gelen XP bu tarayıcıda kalır; sunucudaki XP gerçek oyuncuların puanıdır. İkisinden büyüğü gösterilir.
function karakterYukle(k, h) {
  if (!S.me || S.me.misafir || S.me.nick !== k.nick) S = fresh();
  const me = S.me || {xp: 0, dust: 0, gp: 0, first: false, recv: 0, sent: []};
  S.me = Object.assign(me, {nick: k.nick, race: k.irk, av: k.avatar, gender: k.cinsiyet, realG: k.gercekCinsiyet, same: k.ayni,
    lang: k.dil, birth: k.dogum, email: (h && h.eposta) || me.email || '', login: [h && h.google ? 'g' : 'e'], sunucu: true,
    xp: Math.max(me.xp || 0, k.xp || 0), consent: {...(me.consent || {}), v: k.onaySurum}});
  if (!S.balloons.some(x => x.genel && x.gx === 'ana')) S.balloons.push({id: 'g-ana', gx: 'ana', genel: true, title: 'Genel', opened: now(), msgs: []});
}

// Kaydın son adımı: karakteri sunucuda kur. Başarılıysa true döner; nick alınmışsa nick adımına geri götürür.
async function sunucuKarakterKur() {
  try {
    await api('karakter', {nick: ob.nick, irk: ob.race, avatar: ob.av, cinsiyet: ob.cg, gercekCinsiyet: ob.rg, ayni: !!ob.same,
      dogum: ob.birth, dil: ob.lang || 'tr', onaySurum: TERMS_V, sartlar: !!(ob.ok2 || {}).terms, gizlilik: !!(ob.ok2 || {}).priv});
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
