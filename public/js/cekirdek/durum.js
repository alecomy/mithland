function fresh() {
  const t = now();
  return {
    v:1, day:1, tab:'meydan', sel:null, view:'genel', speed:'normal', me:null,
    bots: BOTS0.map(([nick,race,av,L]) => ({nick, race, av, xp: xpFor(L) + Math.floor(Math.random() * (xpFor(L+1) - xpFor(L)) * .6)})),
    balloons: [], conv: {}, sohbet2: true,   // balonlar Genel akıştaki sohbetten doğar (konu-oku.js)
    cnt:{}, log:[], rated:{}, seq:100, dm:{}
  };
}
const SPEEDS0 = {yavas:1, normal:1, hizli:1};
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!S || S.v !== 1) S = fresh();
S.dm = S.dm || {};
// Eski kayıt: "Tarkan" botunun adı "Tarvos" oldu (gerçek ve ünlü bir kişinin adı, Kural 20.3)
if (S.bots.some(b => b.nick === 'Tarkan') && !/Tarkan/.test(S.me?.nick || '')) S = JSON.parse(JSON.stringify(S).replace(/Tarkan/g, 'Tarvos'));
S.off = 0; OFF = 0; if (!SPEEDS0[S.speed]) S.speed = 'normal';
// Eski kayıt: hazır balonlar kapatılır (geçmişte kalır), sohbet Genel akıştan yeniden başlar
if (!S.sohbet2) { S.balloons.forEach(b => { if (!b.own) b.closed = true; }); S.conv = {}; S.sel = null; S.view = 'genel'; S.sohbet2 = true; }
S.balloons.forEach(b => { b.topic = b.topic || (b.genel ? null : b.id); b.opened = b.opened || Math.min(now(), ...b.msgs.map(m => m.t)); });
let saveT;
// Kayıt: depo dolarsa eski resimler ve uzun özel sohbetler kırpılıp yeniden denenir; yine olmazsa kullanıcı uyarılır.
// Uygulama başka bir sekmede de açıksa bu sekme kaydetmeyi bırakır (iki sekme birbirinin ilerlemesini ezmesin).
let BASKA_SEKME = false, KAYIT_UYARI = false;
function kirp() {
  Object.values(S.dm || {}).forEach(d => { if (d.msgs && d.msgs.length > 60) d.msgs.splice(0, d.msgs.length - 60); (d.msgs || []).slice(0, -10).forEach(m => { if (m.img) { delete m.img; m.text = m.text || '(eski resim kaldırıldı)'; } }); });
  S.balloons.forEach(b => b.msgs.slice(0, -10).forEach(m => { if (m.img) { delete m.img; m.text = m.text || '(eski resim kaldırıldı)'; } }));
  if (S.log.length > 100) S.log.length = 100;
  S.rated = Object.fromEntries(Object.entries(S.rated || {}).slice(-400));
}
const saveNow = () => {
  clearTimeout(saveT); if (BASKA_SEKME) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); KAYIT_UYARI = false; return; } catch (e) {}
  kirp();
  try { localStorage.setItem(KEY, JSON.stringify(S)); toast('Kayıt alanı dolmuştu: eski resimler ve uzun özel sohbetlerin başı silindi.', 'gold'); return; } catch (e) {}
  if (!KAYIT_UYARI && typeof toast === 'function') { KAYIT_UYARI = true; toast('İlerlemen kaydedilemedi: tarayıcının kayıt alanı dolu. Bazı özel sohbetleri kapatmayı dene.', 'red'); }
};
addEventListener('storage', e => {
  if (e.key !== KEY || BASKA_SEKME || !e.newValue || !$('app') || $('app').hidden) return;
  BASKA_SEKME = true;
  document.body.insertAdjacentHTML('beforeend', '<div class="veil" style="z-index:60"><div class="sheet" role="alertdialog" aria-labelledby="bsT"><h2 id="bsT">Mithland başka bir sekmede açık</h2><p>İlerlemen karışmasın diye bu sekme kaydetmeyi bıraktı. Diğer sekmeyi kullan ya da bu sekmede devam etmek için yenile.</p><div class="btns"><button class="btn" onclick="location.reload()">Bu sekmede devam et</button></div></div></div>');
});
const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 200); };
addEventListener('pagehide', saveNow);   // sayfa değişirken ilerleme kaybolmasın
const SK = 'gso-oturum';                  // oturum anahtarı: tarayıcı kapanınca biter
const SK_HATIRLA = 'gso-hatirla';         // "Beni hatırla" işaretliyse oturum bu cihazda kalır (localStorage)
const SK_SON = 'gso-son';                 // son etkinlik zamanı (zaman aşımı için, localStorage)
const SK_ASIM = 'gso-zamanasimi';         // oturum zaman aşımıyla düştü: girişte kendiliğinden devam edilmez (giris.js)
// Son etkinliği kaydet: sayfa açılınca ve dokunuşta/tuşta (dakikada en fazla bir kez). Yalnızca tarayıcıya yazar, sunucuya gitmez.
let SON_YAZ = 0;
function etkinlik() { const t = Date.now(); if (t - SON_YAZ < 60000) return; SON_YAZ = t; try { localStorage.setItem(SK_SON, String(t)); } catch (e) {} }
// Oturum açık mı? Son etkinlikten ZAMAN_ASIMI (ayarlar.js) geçtiyse oturum düşer (Ali isteği 2026-12-20)
const oturumVar = () => { try {
  if (!(sessionStorage.getItem(SK) || localStorage.getItem(SK_HATIRLA))) return false;
  const son = +localStorage.getItem(SK_SON) || 0;
  if (son && Date.now() - son > ZAMAN_ASIMI) { sessionStorage.removeItem(SK); localStorage.removeItem(SK_HATIRLA); localStorage.setItem(SK_ASIM, '1'); return false; }
  return true;
} catch (e) { return false; } };
// Botların, jürinin ve skor tablosundaki örnek oyuncuların adları nick olarak alınamaz (Kural 20.3: taklit yok)
const SAKLI_NICK = ['Vega','Altair','Rigel','Yolcu_17','Sirius','Atlas','Lumen','Kuzgun','Defne','Ece_42','Orion','Lara','Deniz','Pusula','Kayra','Nehir','Zehra','Tuna','Tarkan'];

const bot = n => S.bots.find(b => b.nick === n);
const person = n => n === S.me?.nick ? S.me : bot(n);
const lvl = n => levelOf(person(n).xp);
const ck = (...p) => S.day + '|' + p.join('>');
const cget = (...p) => S.cnt[ck(...p)] || 0;
const cinc = (...p) => { S.cnt[ck(...p)] = cget(...p) + 1; };
const bal = id => S.balloons.find(b => b.id === id);
const EXP = new Set();
// Yazılan yer: seçili balon; yoksa galaksinin Genel akışı
function selB() { let b = bal(S.sel); if (!b || b.closed || (b.gx || 'ana') !== (S.gx || 'ana')) { b = genelB(); S.sel = b.id; } return b; }
// Balon yaşam döngüsü: ömrü biten kapanır. Yeni balonlar Genel akıştaki sohbetten doğar (konu-oku.js)
function lifecycle() {
  if (!S.me || !$('app') || $('app').hidden) return;
  let changed = false;
  const today = new Date().toDateString();   // günlük sınırlar gerçek takvim gününe göre sıfırlanır
  if (S.date !== today) { if (S.date) { S.day++; const p = S.day + '|'; Object.keys(S.cnt).forEach(k => { if (!k.startsWith(p)) delete S.cnt[k]; }); S.log.unshift({t: now(), k: 'out', txt: `Gün ${S.day} başladı`, calc: 'Günlük sınırlar sıfırlandı'}); } S.date = today; changed = true; }
  cezaDus();   // moderasyon.js: temiz kalınca ceza kademesi düşer
  openAll().forEach(b => { if (life(b).p <= 0) { b.closed = true; changed = true; S.log.unshift({t: now(), k:'out', txt:`“${b.title}” balonu kapandı`, calc:'Sohbet durduğu için ömrü doldu'}); if (S.me) toast(`“${esc(b.title)}” balonu sessiz kaldığı için kapandı.`); } });
  if (S.me) {   // durum ya da etkinlik bittiyse ana galaksiye dön
    const g = gxOf(S.gx || 'ana');
    if (g[5] === 'ceza' && !yeraltinda()) { yeraltiGec('ana', null, 'Cezan bitti, yeraltından çıktın.'); changed = true; }
    else if ((g[5] === 'durum' && !(S.me.status && S.me.status.until > now())) || (g[5] === 'etkinlik' && !derbiOpen())) { S.gx = 'ana'; S.view = null; setSky('ana'); toast(g[5] === 'durum' ? 'Durumun kendiliğinden kalktı, ana galaksiye döndün.' : 'Etkinlik bitti, evren kapandı. Ana galaksiye döndün.'); changed = true; }
  }
  genelB(S.gx || 'ana');
  S.balloons = S.balloons.filter(b => b.genel || !b.closed || now() - lastT(b) < 24 * 3600e3);
  if (changed) { save(); if (S.me && S.tab === 'meydan') renderMain(); }
  // canlı sayaçlar ve ömür çizgisi
  document.querySelectorAll('.age').forEach(e => { e.textContent = ago(+e.dataset.o); });
  document.querySelectorAll('[data-bl]').forEach(e => { const b = bal(e.dataset.bl); if (b) e.style.setProperty('--p', life(b).p.toFixed(3)); });
}
setInterval(lifecycle, 15000);
