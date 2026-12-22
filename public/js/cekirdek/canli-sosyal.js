// ---------- Canlı sosyal: arkadaşlık, engelleme, özel sohbet gerçek kişilerle (3. aşama) ----------
// Kalıcı kayıt sunucuda (sunucu/sosyal.js). Kişisel kutu (WebSocket /api/kutu) yeni mesaj, davet ve istekleri anında getirir.
// Sunucudaki durum yerel S.fr ve S.dm biçimine aynalanır; böylece menü sayaçları, Meydandakiler ve engelleme eski ekranlarla çalışır.
// S.dm[nick].st: open (açık) · pending (davet ettin, bekliyor) · davet (seni davet etti) · blocked (engelledin)
let SOSYAL = null, KUTU = null, kutuDeneme = 0;

function kutuBaglan() {
  if (!CANLI || !S.me || S.me.misafir || KUTU) return;
  KUTU = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/kutu');
  KUTU.onopen = () => { kutuDeneme = 0; sosyalYenile(); };
  KUTU.onmessage = e => { try { kutuAl(JSON.parse(e.data)); } catch (er) {} };
  KUTU.onclose = () => { KUTU = null; setTimeout(kutuBaglan, Math.min(30000, 1000 * 2 ** kutuDeneme++)); };
}

async function sosyalYenile() {
  if (!CANLI || !S.me || S.me.misafir) return;
  try { SOSYAL = await api('sosyal'); } catch (e) { return; }
  sosyalAyna(); save(); renderTabs();
  if (S.tab === 'kisiler' || S.tab === 'mesaj') renderMain();
  if (typeof renderPeople === 'function' && $('pplList')) renderPeople();
}
function sosyalAyna() {
  S.fr = {};
  SOSYAL.arkadaslar.forEach(p => { canliKisi(p).cevrimici = p.durum || null; S.fr[p.nick] = 'friend'; });   // durum: galaksi, 'cevrimici' ya da null (Kişiler'de görünür)
  SOSYAL.gelen.forEach(p => { canliKisi(p); S.fr[p.nick] = 'in'; });
  SOSYAL.giden.forEach(p => { canliKisi(p); S.fr[p.nick] = 'out'; });
  const eski = S.dm || {};
  S.dm = {};
  SOSYAL.engelli.forEach(n => { S.dm[n] = {st: 'blocked', msgs: []}; });
  SOSYAL.ozeller.forEach(o => {
    canliKisi(o.kisi);
    const e = eski[o.kisi.nick] || {};
    S.dm[o.kisi.nick] = {id: o.id, st: o.durum === 'acik' ? 'open' : o.benDavetEttim ? 'pending' : 'davet', msgs: e.id === o.id ? e.msgs || [] : [], ok: o.okunmamis};
  });
  if (S.dmSel && !S.dm[S.dmSel]) S.dmSel = null;
}

function kutuAl(v) {
  if (v.tip === 'ozel') {
    const nick = Object.keys(S.dm).find(n => S.dm[n].id === v.ozel), d = nick && S.dm[nick];
    if (!d) { sosyalYenile(); return; }
    if (!d.msgs.some(m => m.id === v.m.id)) d.msgs.push(v.m);
    d.yaziyor = 0;
    if (S.tab === 'mesaj' && S.dmSel === nick) { api('ozel/okudu', {id: d.id}).catch(() => {}); renderMain(); }   // açıkken okundu say (karşı taraf "Görüldü" görür)
    else { d.ok = (d.ok || 0) + 1; toast(`${esc(v.m.from)} sana özel mesaj yazdı.`); renderTabs(); }
    save(); return;
  }
  if (v.tip === 'okundu' || v.tip === 'yaziyor') {   // özel sohbet: karşı taraf okudu ya da şu an yazıyor (Ali isteği 2026-12-22)
    const nick = Object.keys(S.dm).find(n => S.dm[n].id === v.ozel), d = nick && S.dm[nick];
    if (!d) return;
    if (v.tip === 'okundu') d.karsiOkudu = v.t; else { d.yaziyor = now(); setTimeout(() => { if (d.yaziyor && now() - d.yaziyor >= 4000) { d.yaziyor = 0; if (S.tab === 'mesaj' && S.dmSel === nick) renderMain(); } }, 4200); }
    if (S.tab === 'mesaj' && S.dmSel === nick) renderMain();
    return;
  }
  if (v.metin) toast(esc(v.metin), v.tip === 'ceza' ? 'red' : 'gold');
  if (v.tip === 'ceza') benYenile();
  sosyalYenile();
}

// Sunucu işlemi: başarılıysa kısa bilgi, hatalıysa sebebi gösterir, sonra durumu yeniler
async function sosyalIs(yol, govde, basari) {
  try { const r = await api(yol, govde); if (basari) toast(basari); await sosyalYenile(); return r; }
  catch (e) { toast(esc(e.message), 'red'); return null; }
}
const canliArkadas = (nick, is, basari) => sosyalIs('arkadas', {nick, is}, basari);
const canliEngel = (nick, is) => sosyalIs('engel', {nick, is}, is === 'kaldir' ? `${esc(nick)} engeli kaldırıldı.` : `${esc(nick)} engellendi. Mesajlarını görmeyeceksin, sana yazamaz (Kural 10).`);
const canliDavet = nick => sosyalIs('ozel/davet', {nick}, `${esc(nick)} kişisine özel sohbet daveti gönderildi.`);

// Hesabın sunucudaki durumu: XP, moderatörlük, susturma/uzaklaştırma (yazma kutusu bunlara bakar)
async function benYenile() {
  if (!CANLI || !S.me || S.me.misafir) return;
  try { const b = await api('ben'); if (!b.hesap || !b.karakter) return;
    S.me.xp = b.karakter.xp; S.me.moderator = !!b.moderator; S.me.sifreli = !!b.hesap.sifreli; S.me.kayitli = !!b.karakter.kayitli;
    if (b.cuzdan && typeof cuzdanIsle === 'function') cuzdanIsle(b.cuzdan);   // yıldız tozu, gelişim puanı, eşyalar sunucudan (cuzdan.js)
    if (b.ceza) { S.me.mute = b.ceza.susturma || 0; S.me.ban = b.ceza.uzak || 0; S.me.pen = b.ceza.kademe || 0; }
    // Şikâyetle ceza geldiyse (kutu 'ceza' bildirimi) beklemeden yeraltına in (Ali isteği 2026-12-20)
    const bitis = Math.max(S.me.mute || 0, S.me.ban || 0);
    if (bitis > now() && (S.gx || 'ana') !== 'yeralti') yeraltiGec('yeralti', {bitis, ad: S.me.ban > now() ? KADEME[3] : KADEME[1]}, 'Ceza aldın. Bitene kadar yeraltı evrenindesin.');
    save(); renderHead();
  } catch (e) {}
}
if (CANLI) { kutuBaglan(); benYenile(); }
// Arkadaşın durumu (Kişiler): hangi galakside ya da çevrimdışı
function arkadasDurum(p) {
  if (!CANLI || !p || p.cevrimici === undefined) return '';
  if (!p.cevrimici) return '<br><span class="note">Çevrimdışı</span>';
  const yer = p.cevrimici === 'cevrimici' ? 'Çevrimiçi' : `Çevrimiçi · ${esc(gxOf(p.cevrimici)[1])}`;
  return `<br><span class="note arkadas-acik"><span class="gx-canli" aria-hidden="true"></span>${yer}</span>`;
}
