// ---------- Kabuk: üst bilgi, alt menü, sayfalar arası geçiş, başlatma (Kural 22) ----------
const SAYFA_AD = {'meydan.html':'Meydan','kesfet.html':'Keşfet','gecmis.html':'Sohbet geçmişi','kisiler.html':'Kişiler','mesajlar.html':'Mesajlar','profil.html':'Profil','magaza.html':'Mağaza','oyunlar.html':'Oyunlar','kayit.html':'Puan kaydı'};
function renderHead() {
  if (!S.me) return;
  const L = levelOf(S.me.xp), a = xpFor(L), z = xpFor(Math.min(L + 1, MAXL));
  const pct = L >= MAXL ? 100 : Math.max(2, (S.me.xp - a) / (z - a) * 100);
  $('meChip').innerHTML = `${av(S.me.race, S.me.av, 36)}<div style="text-align:start"><div class="nm">${esc(S.me.nick)}</div>${badge(L)}<div class="xb"><i style="width:${pct}%"></i></div></div>`;
  $('whereSub').textContent = `${SAYFA_AD[SAYFA] || 'Meydan'} · Gün ${S.day}`;
  renderPeople();
}
const ICONS = {
  meydan:'<path d="M4 6h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  profil:'<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-5 15-5 16 0" fill="none" stroke="currentColor" stroke-width="2"/>',
  mesaj:'<path d="M3 7h18v11H3zM3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  kayit:'<path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5" fill="none" stroke="currentColor" stroke-width="2"/>',
  test:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="currentColor" stroke-width="2"/>'
};
const TABS = [['meydan','Meydan'],['kesfet','Keşfet'],['gecmis','Geçmiş'],['kisiler','Kişiler'],['mesaj','Mesajlar'],['profil','Profil']];
ICONS.kesfet = '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>';
ICONS.gecmis = '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
ICONS.kisiler = '<circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 20c.8-4 13.2-4 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.6 2.2 4 6" fill="none" stroke="currentColor" stroke-width="2"/>';
const LOCK = '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2"/>';
function renderTabs() {
  if (!TABS.some(t => t[0] === S.tab)) { S.sub = S.tab === 'kayit' || S.tab === 'test' ? S.tab : S.sub; S.tab = 'profil'; }
  const nIn = Object.values(S.fr || {}).filter(v => v === 'in').length, nDM = Object.values(S.dm || {}).reduce((t, d) => t + (d.ok || 0), 0), dmLock = levelOf(S.me.xp) < DM_OPEN && !(CANLI && Object.values(S.dm || {}).some(d => d.id));   // canlıda davet alan her levelda yazabilir
  $('tabbar').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}" aria-current="${S.tab===k}"${k === 'mesaj' && dmLock ? ' aria-label="Mesajlar, level 11\'de açılır"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${k === 'mesaj' && dmLock ? LOCK : ICONS[k]}</svg>${n}${k === 'kisiler' && nIn ? `<span class="dot">${nIn}</span>` : ''}${k === 'mesaj' && nDM ? `<span class="dot">${nDM}</span>` : ''}</button>`).join('');
  $('tabbar').querySelectorAll('button').forEach(b => b.onclick = () => { S.tab = b.dataset.t; if (S.tab === 'profil') S.sub = 'me'; save(); renderAll(); });
}

const subNav = () => `<div class="seg" role="group" aria-label="Profil bölümleri">${[['me','Profil'],['ilerleme','Gelişim'],['shop','Mağaza'],['games','Oyunlar'],['kayit','Puan kaydı']].map(([k, n]) => `<button data-sub="${k}" aria-pressed="${(S.sub || 'me') === k}">${n}</button>`).join('')}</div>`;

function bindSub() { $('main').querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { S.sub = b.dataset.sub; save(); renderMain(); $('main').scrollTop = 0; }); }


// Her bölüm kendi HTML sayfasında. Sekme ya da alt bölüm değişince doğru sayfaya gidilir.
const SAYFALAR = {meydan:'meydan.html', kesfet:'kesfet.html', gecmis:'gecmis.html', kisiler:'kisiler.html', mesaj:'mesajlar.html',
  'profil:me':'profil.html', 'profil:ilerleme':'ilerleme.html', 'profil:shop':'magaza.html', 'profil:games':'oyunlar.html', 'profil:kayit':'kayit.html'};
const sayfaAdi = () => S.tab === 'profil' ? (SAYFALAR['profil:' + (S.sub || 'me')] || 'profil.html') : (SAYFALAR[S.tab] || 'meydan.html');
function git(url) { saveNow(); location.href = url; }
function renderMain() {
  if (sayfaAdi() !== SAYFA) { git(sayfaAdi()); return; }
  if (CANLI) { canliBaglan(); if (CANLI_KAPALI.includes(SAYFA)) { canliKapaliCiz($('main')); return; } if (SAYFA === 'mesajlar.html') { canliMesajlarCiz($('main')); return; } }   // canli.js
  sayfaCiz($('main'));
}
function renderAll() { renderHead(); renderTabs(); renderMain(); }
$('meChip').onclick = () => { S.tab = 'profil'; S.sub = 'me'; save(); renderAll(); };

function logout() {
  try { sessionStorage.removeItem(SK); localStorage.removeItem(SK_HATIRLA); } catch (e) {}
  if (S.me && S.me.sunucu) try { fetch('/api/cikis', {method: 'POST', credentials: 'same-origin', keepalive: true, headers: {'content-type': 'application/json'}, body: '{}'}); } catch (e) {}   // sunucudaki oturumu da kapat
  clearTimeout(timer); git('giris.html');
}
// Sayfa açılınca: oturum yoksa giriş sayfasına, varsa bu sayfanın içeriğini çiz
function baslat() {
  const k = Object.keys(SAYFALAR).find(x => SAYFALAR[x] === SAYFA).split(':');
  S.tab = k[0]; if (k[1]) S.sub = k[1];
  $('app').hidden = false; $('people').hidden = false;
  setSky(S.gx || 'ana'); lifecycle(); renderAll(); schedule();
  if (S.mahkemeBek) openCourt(S.mahkemeBek, S.mahkemeTur);   // sayfa yenilense de mahkeme karar verilene kadar sürer
}
const hasSession = oturumVar();
if (S.me && hasSession) { etkinlik(); baslat(); } else location.replace('giris.html');
// Zaman aşımı (Ali isteği 2026-12-20): dokunuş ve tuş son etkinliği yeniler; uzun süre açık kalan sekmeye dönülünce oturum yeniden denetlenir
['pointerdown', 'keydown'].forEach(k => addEventListener(k, etkinlik, {passive: true}));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.me && !oturumVar()) { clearTimeout(timer); location.replace('giris.html'); } });
// Misafir kayıt olmak isterse: misafir karakter silinir, giriş akışı baştan (dil ve giriş yolu adımı) açılır
function misafirKayit() {
  clearTimeout(timer); S = fresh(); saveNow();
  try { sessionStorage.removeItem(SK); sessionStorage.setItem('gso-kayit', '1'); localStorage.removeItem(SK_HATIRLA); } catch (e) {}
  location.href = 'giris.html';
}
