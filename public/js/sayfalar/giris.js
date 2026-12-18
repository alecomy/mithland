// ---------- Giriş: nick, ırk, avatar ve cinsiyet (Kural 7, 12, 20.3) ----------
function renderOb() {
  const c = $('obc');
  if (renderObPre(c)) return;
  if (ob.step === 0) {
    c.innerHTML = `
      <div class="step">Adım 4 / 5 · Nick</div>
      <h1>Ana galaksiye iniş</h1>
      <p>Evrende bu nick ve karakterinle görünürsün. Gerçek adını, telefonunu ya da başkasını taklit eden bir ad kullanma.</p>
      <div class="field"><label for="nk">Nick</label><input type="text" id="nk" maxlength="16" value="${esc(ob.nick)}" placeholder="ör. yildiz_kedisi"><div class="err" id="nkErr">${esc(ob.err)}</div></div>
      ${SUNUCU && !ob.sunucuHesap ? (ob.sifre ? '<p class="note" style="margin-top:0">Şifre koyduğun için bu nick kayıtlı olacak: başkası alamaz, her cihazdan şifrenle girersin.</p>' : '<p class="note" style="margin-top:0">Bu nick geçicidir: başkası da aynı nick\'le girebilir ve hesabın yalnızca bu cihazda kalır. Nick\'in senin olsun istersen sonra Profil\'den şifreyle kaydet.</p>') : ''}
      <label class="check"><input type="checkbox" id="ok" ${ob.ok?'checked':''}><span>Sohbet ahlakı kurallarını (Kural 5) okudum, uyacağım.</span></label>
      <div class="btns"><button class="btn" id="nx">Devam</button></div>
      <div class="btns" style="margin-top:0"><button class="btn ghost" id="bk0">Geri</button></div>`;
    $('nk').oninput = e => { ob.nick = e.target.value.trim(); };
    $('bk0').onclick = () => { ob.step = 's'; renderOb(); };
    $('ok').onchange = e => { ob.ok = e.target.checked; };
    $('nx').onclick = () => {
      const n = ob.nick, low = n.toLocaleLowerCase('tr');
      ob.err = !/^[\p{L}0-9_]{3,16}$/u.test(n) ? 'Nick 3–16 karakter olmalı; harf, rakam ve _ kullanılabilir.'
        : yasakBul(low.replace(/_/g, ' ')) ? 'Bu nick sohbet ahlakı filtresine takıldı.'
        : [...S.bots.map(b => b.nick), ...SAKLI_NICK].some(x => x.toLocaleLowerCase('tr') === low) ? 'Bu nick alınmış, başka bir tane dene.'
        : !ob.ok ? 'Devam etmek için onay kutusunu işaretle.' : '';
      if (ob.err) { $('nkErr').textContent = ob.err; return; }
      ob.race = ob.race || 'insan'; ob.step = 2; renderOb();   // ırk ve avatar aynı adımda
    };
  } else {
    c.innerHTML = `
      <div class="step">Adım 5 / 5 · Karakter</div>
      <h1>Karakterini kur</h1>
      ${karakterAlanHTML()}
      <label class="check"><input type="checkbox" id="hatirla" ${ob.hatirla ? 'checked' : ''}><span>Beni hatırla (bu cihazda uygulamayı her açtığında yeniden giriş isteme)</span></label>
      <div class="err" id="gErr"></div>
      <div class="preview">${av(ob.race, ob.av, 64)}<div><h2 style="font-size:22px">${esc(ob.nick)}</h2><div style="color:var(--mut);font-size:14px;margin:4px 0">${RACES[ob.race].ad}</div>${badge(0)}</div></div>
      <div class="btns"><button class="btn ghost" id="bk">Geri</button><button class="btn" id="nx">Ana galaksiye in</button></div>`;
    karakterBagla(c);
    $('hatirla').onchange = e => { ob.hatirla = e.target.checked; };
    $('bk').onclick = () => { ob.step = 0; renderOb(); };
    $('nx').onclick = async () => {
      if (!ob.cg || !ob.rg) { $('gErr').textContent = 'Karakter cinsiyetini ve gerçek cinsiyetini seç.'; return; }
      kayitBitir($('nx'));
    };
  }
}

// Karakter seçimi (ırk, avatar, cinsiyet). Sunucu sürümünde giriş ekranının içinde, deneme sürümünde 5. adımda.
function karakterAlanHTML() {
  ob.race = ob.race || 'insan';
  return `<div class="seg" role="group" aria-label="Irk" style="margin-bottom:10px">${Object.entries(RACES).map(([k, r]) => `<button data-r="${k}" aria-pressed="${ob.race === k}" title="${esc(r.d)}">${r.ad}</button>`).join('')}</div>
      <p class="note" style="margin:0 0 8px">${esc(RACES[ob.race].d)}. Herkes level 0'dan başlar; kanat, aura ve çerçeve emekle kazanılır.</p>
      <div class="avs">${[0,1,2,3,4].map(v => `<button data-v="${v}" aria-pressed="${ob.av===v}" aria-label="Avatar ${v+1}">${av(ob.race, v, 64)}</button>`).join('')}</div>
      <div class="field"><label>Karakterinin cinsiyeti (rol, serbest)</label><div class="seg" id="cg"><button data-cg="k" aria-pressed="${ob.cg === 'k'}">Kadın</button><button data-cg="e" aria-pressed="${ob.cg === 'e'}">Erkek</button></div></div>
      <div class="field"><label>Gerçek cinsiyetin (beyan, kimseye gösterilmez)</label><div class="seg" id="rg"><button data-rg="k" aria-pressed="${ob.rg === 'k'}">Kadın</button><button data-rg="e" aria-pressed="${ob.rg === 'e'}">Erkek</button></div></div>
      <label class="check"><input type="checkbox" id="same" ${ob.same ? 'checked' : ''} ${ob.cg && ob.cg === ob.rg ? '' : 'disabled'}><span>Profilimde karakter cinsiyetimin gerçek cinsiyetimle aynı olduğunu gösteren işaret görünsün (isteğe bağlı)</span></label>
      <p class="note" style="margin:0">Gerçek cinsiyeti yanlış beyan etmek Kural 12 ve 5'e göre ihlaldir.</p>`;
}
function karakterBagla(c) {
  c.querySelectorAll('.avs button').forEach(b => b.onclick = () => { ob.av = +b.dataset.v; renderOb(); });
  c.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { ob.race = b.dataset.r; renderOb(); });
  c.querySelectorAll('[data-cg]').forEach(b => b.onclick = () => { ob.cg = b.dataset.cg; if (ob.cg !== ob.rg) ob.same = false; renderOb(); });
  c.querySelectorAll('[data-rg]').forEach(b => b.onclick = () => { ob.rg = b.dataset.rg; if (ob.cg !== ob.rg) ob.same = false; renderOb(); });
  if ($('same')) $('same').onchange = e => { ob.same = e.target.checked; };
}
// Kaydı bitir: sunucu varsa hesap ve karakter sunucuda açılır, sonra meydana geçilir
async function kayitBitir(dugme) {
  if (SUNUCU) { dugme.disabled = true; if (!(await sunucuKarakterKur())) { if (dugme.isConnected) dugme.disabled = false; return; } }   // giris-sunucu.js
  S.me = {nick: ob.nick, race: ob.race, av: ob.av, xp: 0, dust: 0, gp: 0, first: false, recv: 0, sent: [], gender: ob.cg, realG: ob.rg, same: !!ob.same, lang: ob.lang || 'tr', login: [ob.method], email: ob.method === 'e' ? ob.email : '', birth: ob.birth, consent: {v: TERMS_V, at: now(), ...ob.ok2}, sunucu: !!SUNUCU, kayitli: !!(SUNUCU && ob.sifre), sifreli: !!(SUNUCU && ob.sifre)};
  let b = S.balloons.find(x => x.genel && x.gx === 'ana');   // ana galaksinin Genel akışı
  if (!b) { b = {id: 'g-ana', gx: 'ana', genel: true, title: 'Genel', opened: now(), msgs: []}; S.balloons.push(b); }
  b.msgs.push({id:'m'+(S.seq++), sys:true, text: ob.lang === 'en' ? `Welcome to Mithland, ${ob.nick}!` : `Mithland'a hoş geldin ${ob.nick}! Burası ana galaksinin Genel akışı.`, t: now()});
  if (!SUNUCU) b.msgs.push({id:'m'+(S.seq++), from:'Tarvos', text:`Mithland'a hoş geldin ${ob.nick}! Bir şey yaz da tanışalım.`, t: now(), k: 'b3'});
  save(); start();
}

// Uygulama sayfasına geç (oturum bu sekmede açık kalır, tarayıcı kapanınca biter)
function start() {
  try { sessionStorage.setItem(SK, '1'); if (ob.hatirla) localStorage.setItem(SK_HATIRLA, '1'); else localStorage.removeItem(SK_HATIRLA); } catch (e) {}
  saveNow(); location.href = 'meydan.html';
}
const hasSession = oturumVar();
if (S.me && S.me.misafir && !hasSession) { S = fresh(); saveNow(); }   // misafir oturumu bitince misafir karakter silinir
let kayitIste = false; try { kayitIste = !!sessionStorage.getItem('gso-kayit'); sessionStorage.removeItem('gso-kayit'); } catch (e) {}
let misafirIste = false; try { misafirIste = !!sessionStorage.getItem('gso-misafir'); sessionStorage.removeItem('gso-misafir'); } catch (e) {}   // index'teki "Misafir olarak izle"
// Açılış: sunucu varsa (mithland.com) önce sunucudaki oturuma bakılır (sunucu.js, giris-sunucu.js)
(async () => {
  if (S.me && hasSession) { location.replace('meydan.html'); return; }
  if (S.me) ob.step = 'login'; else if (kayitIste) ob.step = 'g';
  if (misafirIste && !S.me) { setTimeout(misafirGir, 0); return; }
  if (await sunucuBak() && !misafirIste && await sunucuAcilis()) return;
  renderOb();
})();
// Misafir olarak izle: kayıt olmadan meydanı ve balonları izler, yazamaz (Kural 6)
function misafirGir() {
  const race = rnd(Object.keys(RACES));
  S.me = {nick: 'Misafir_' + Math.floor(1000 + Math.random() * 9000), misafir: true, race, av: Math.floor(Math.random() * 5), xp: 0, dust: 0, gp: 0, first: false, recv: 0, sent: [], lang: ob.lang || 'tr', login: ['misafir']};
  ob.hatirla = false; saveNow(); start();
}
