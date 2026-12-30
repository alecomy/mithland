// ---------- Canlı meydan (mithland.com): herkes aynı odada, bot yok ----------
// Uygulama sunucudan açılınca (sunucu.js) giriş yapan herkes galaksinin canlı odasına bağlanır (sunucu/meydan.js).
// Mesajlar, balonlar ve kim çevrimiçi sunucudan gelir. XP'nin tek kaynağı sunucudur: puanı gerçek kişiler verir.
// Çift tıklayarak açılan deneme kopyasında CANLI kapalıdır; orada botlar eskisi gibi çalışır.
const CANLI = SUNUCU_OLABILIR && !!S.me;   // sitede bot ve deneme kuralları yok; sunucuda hesabı olmayan eski yerel karakter yalnızca izler
const CANLI_KAPALI = [];   // canlıda henüz açılmayan sayfalar (3. aşamada hepsi açıldı)
let WS = null, WS_GX = null, wsDeneme = 0, wsZaman = null;

// Deneme kopyasından kalan botları, bot sohbetlerini ve bot özel mesajlarını bu cihazdan temizle (bir kez)
if (CANLI && !S.canliGecis) {
  S.bots = []; S.conv = {}; S.dm = {}; S.convSon = {};
  S.balloons = S.balloons.filter(b => b.own);
  S.canliGecis = true; saveNow();
}
if (CANLI) S.bots = S.bots.filter(b => b.canli);
if (CANLI) document.querySelectorAll('.sim').forEach(e => e.remove());   // "diğer kullanıcılar bottur" yazısı canlıda yok

// Canlı bir kişiyi tanı (avatar, ırk, level gösterilsin diye S.bots listesinde tutulur; bot değildir, canli: true)
function canliKisi(p) {
  if (!p || !p.nick || (S.me && p.nick === S.me.nick)) return S.me;
  let b = S.bots.find(x => x.nick === p.nick);
  if (!b) { b = {nick: p.nick, race: p.irk || 'insan', av: p.av || 0, xp: p.xp || 0, canli: true}; S.bots.push(b); }
  else Object.assign(b, {race: p.irk || b.race, av: p.av ?? b.av, xp: p.xp ?? b.xp});
  if (p.unvan !== undefined) b.unvan = p.unvan;
  if (p.irc) b.irc = true;   // IRC köprüsünden gelen kişi: siteden mesaj alamaz (köprü tek yönlü)
  if (p.sus !== undefined) b.sus = p.sus || {};   // meydan süsleri (susler.js): balon çerçevesi, nick rengi, galaksi süsü
  return b;
}
const canliMesaj = m => { canliKisi(m); return {id: m.id, from: m.nick, text: m.text, t: m.t, k: m.k, yanit: m.yanit || null, tep: m.tep || {}, anon: m.anon || {}, sus: m.sus || null}; };
const canliGenel = gx => S.balloons.find(b => b.genel && b.gx === gx);

function canliBaglan() {
  if (!CANLI) return;
  const gx = S.gx || 'ana';
  if (WS && WS_GX === gx && WS.readyState <= 1) return;
  if (WS) { WS.onclose = null; try { WS.close(); } catch (e) {} }
  clearTimeout(wsZaman);
  WS_GX = gx;
  const ws = WS = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/canli?gx=' + encodeURIComponent(gx));
  WS.onopen = () => { wsDeneme = 0; canliDurumYaz(''); };
  WS.onmessage = e => { if (ws !== WS) return; try { canliAl(JSON.parse(e.data)); } catch (er) { console.warn('canlı', er); } };   // kapatılan eski bağlantıdan gelen geç mesaj yok sayılır
  WS.onclose = () => {   // bağlantı koparsa artan aralıklarla yeniden dene
    WS = null; canliDurumYaz('Bağlantı koptu, yeniden bağlanılıyor…');
    wsZaman = setTimeout(canliBaglan, Math.min(30000, 1000 * 2 ** wsDeneme++));
  };
}
function canliDurumYaz(t) { const el = $('yaziyor'); if (el) { el.textContent = t; el.hidden = !t; } }

function canliAl(v) {
  if (v.tip === 'durum') {
    S.balloons = S.balloons.filter(b => (b.gx || 'ana') !== v.gx || b.own);
    S.balloons.push({id: 'g-' + v.gx, gx: v.gx, genel: true, canli: true, title: 'Genel', opened: v.genel[0]?.t || now(), msgs: v.genel.map(canliMesaj)});
    v.balonlar.forEach(b => S.balloons.push({id: b.id, gx: v.gx, topic: b.k, canli: true, title: b.baslik, opened: b.acilis, msgs: b.msgs.map(canliMesaj)}));
    if (S.sel && !bal(S.sel)) { S.sel = null; S.view = 'genel'; }
    if (v.sen && S.me && !S.me.misafir) S.me.xp = v.sen.xp;
    canliKisiler(v.kisiler);
    // Sunucu galaksiyi değiştirdiyse (ceza sürüyor → yeraltı, ceza bitti → ana) ona uy
    if (v.gx === 'yeralti' && v.ceza) { WS_GX = v.gx; if ((S.gx || 'ana') !== 'yeralti' || !S.yeralti || S.yeralti.bitis !== v.ceza.bitis) yeraltiGec('yeralti', v.ceza, (S.gx || 'ana') === 'yeralti' ? '' : `Cezan sürüyor (${v.ceza.ad}). Bitene kadar yeraltı evrenindesin.`); }
    else if ((S.gx || 'ana') === 'yeralti' && v.gx !== 'yeralti') { WS_GX = v.gx; yeraltiGec('ana', null, 'Cezan bitti, yeraltından çıktın.'); }
  } else if (v.tip === 'mesaj') {
    const gec = v.gecici && geciciAl(v.gecici);   // kendi mesajımız: geçici kopyanın yerine sunucudaki
    const b = v.m.balon === 'genel' ? canliGenel(WS_GX) : bal(v.m.balon);
    if (!b) return;
    if (gec && gec.b !== b && !b.genel) toast(`Mesajın konusu “${esc(b.title)}” balonunda konuşuluyor, oraya eklendi.`);   // konuyu sunucu okur
    if (!b.msgs.some(m => m.id === v.m.id)) b.msgs.push(canliMesaj(v.m));
    if (b.msgs.length > (b.genel ? 150 : 80)) b.msgs.splice(0, b.msgs.length - (b.genel ? 150 : 80));
  } else if (v.tip === 'balon') {
    const g = canliGenel(WS_GX); if (!g) return;
    const t = new Set(v.tasinan);
    const nb = {id: v.b.id, gx: WS_GX, topic: v.b.k, canli: true, title: v.b.baslik, opened: v.b.acilis, msgs: g.msgs.filter(m => t.has(m.id))};
    g.msgs = g.msgs.filter(m => !t.has(m.id));
    nb.msgs.push({id: 'm' + (S.seq++), sys: true, t: v.b.acilis, text: `“${v.b.baslik}” balonu açıldı: Genel akışta ${v.kisiler.length} kişi (${v.kisiler.join(', ')}) bu konuyu konuştu.`});
    S.balloons.push(nb);
    toast(`${v.kisiler.length} kişi aynı konuyu konuştu, “${esc(v.b.baslik)}” balonu açıldı.`);
  } else if (v.tip === 'tepki') {   // biri bir mesaja emoji verdi (Ali isteği 2026-12-22: herkes görür). nick yoksa puan emojisi: yalnızca sayı
    const m = mesajBul(v.mesaj); if (!m) return;
    if (v.nick) { m.tep = m.tep || {}; const ns = m.tep[v.emoji] = m.tep[v.emoji] || []; if (!ns.includes(v.nick)) ns.push(v.nick); }
    else { m.anon = m.anon || {}; m.anon[v.emoji] = (m.anon[v.emoji] || 0) + 1; }
  } else if (v.tip === 'tepkiHata') {   // sunucu tepkiyi kabul etmedi: ekrandaki geçici emoji geri alınır
    const m = mesajBul(v.mesaj), ns = m && m.tep && m.tep[v.emoji];
    if (ns) { const i = ns.indexOf(S.me.nick); if (i >= 0) ns.splice(i, 1); }
    toast(esc(v.text), 'red');
  } else if (v.tip === 'kisiler') {
    canliKisiler(v.kisiler);
  } else if (v.tip === 'puan') {
    const once = levelOf(S.me.xp);
    S.me.xp = v.xp;
    if (typeof v.toz === 'number') S.me.dust = v.toz;   // ilk mesaj tozu sunucuda yazıldı (sunucu/toz.js)
    if (v.ilk) toast(`<b>Level 1!</b> İlk mesaj ödülü${v.tozKazanc ? `: ✦ ${v.tozKazanc} yıldız tozu` : ''}`, 'gold');
    else toast(`Mesajın beğenildi: <b>+${v.kazanc} XP</b>`);
    if (levelOf(v.xp) > once) toast(`<b>Level ${levelOf(v.xp)}!</b>`, 'gold');
  } else if (v.tip === 'bekleyen') {   // kalıcı varlık: sen yokken sana yazılanlar
    S.bekleyen = [...(S.bekleyen || []), ...v.mesajlar].slice(-100);
    toast(`Sen yokken <b>${v.mesajlar.length}</b> mesaj seni bekliyordu. <a href="ilerleme.html#bekleyen" style="color:inherit">Gör</a>`, 'gold');
    if (typeof bekleyenAc === 'function') bekleyenAc();
  } else if (v.tip === 'isinla') {   // yazarken ceza çıktı (ya da bitti): mesaj gitmedi, yazı kutusunda kalır
    kutuyaGeri(v.gecici && geciciAl(v.gecici));
    yeraltiGec(v.gx, v.ceza, v.text); return;
  } else if (v.tip === 'hata') {
    const gec = v.gecici && geciciAl(v.gecici);
    kutuyaGeri(gec);
    if (v.denetim && gec) ihlalIsle(v.denetim, gec.m.text, 'meydan');   // denetim sunucuda; uyarı, mahkeme ve ceza ekranı moderasyon.js'de
    else toast(esc(v.text), 'red');
  }
  save(); if (S.tab === 'meydan') renderMain(); renderHead();
}
function canliKisiler(list) {
  S.canliKisiler = (list || []).map(p => canliKisi(p).nick);
  // Kalıcı varlık: çıkmış ama hâlâ "uzakta" görünenler {nick: {bitis, notu}}
  S.canliUzakta = Object.fromEntries((list || []).filter(p => p.uzakta).map(p => [p.nick, {bitis: p.bitis, notu: p.notu || ''}]));
}

// Gönderilmeyi bekleyen geçici mesajı bul ve ekrandan kaldır: {b: durduğu balon, m: mesaj}
function geciciAl(id) {
  const b = S.balloons.find(x => x.msgs.some(m => m.id === id)); if (!b) return null;
  const m = b.msgs.find(x => x.id === id); b.msgs = b.msgs.filter(x => x !== m);
  return {b, m};
}
// Kabul edilmeyen mesaj silinmez: kutu boşsa yazı geri konur, kullanıcı düzeltebilir
function kutuyaGeri(gec) { const k = $('txt'); if (gec && k && !k.value) k.value = gec.m.text; }
// Mesaj gönder: ekranda hemen görünür (geçici), sunucu onaylayınca gerçek kimliğiyle yer değiştirir
function canliGonder(b, text, yanit) {
  if (!WS || WS.readyState !== 1) { toast('Canlı meydana bağlı değilsin, yeniden bağlanılıyor…', 'red'); canliBaglan(); return false; }
  const gecici = 'g' + (S.seq++);
  b.msgs.push({id: gecici, from: S.me.nick, text, t: now(), yanit, gecici: true});
  WS.send(JSON.stringify({tip: 'yaz', text, yanit, gecici}));   // konusunu ve balonunu sunucu belirler
  return true;
}

// Özel sohbet ve arkadaşlık sayfaları canlıda henüz kapalı
function canliKapaliCiz(main) {
  main.innerHTML = `<div class="card" style="margin:16px"><h2>Yakında gerçek kişilerle</h2><p class="note">Özel sohbet, arkadaşlık ve klanlar bir sonraki aşamada canlı meydana bağlanacak. Şimdilik meydanda herkesle birlikte konuşabilirsin.</p><div class="btns"><button class="btn" onclick="git('meydan.html')">Meydana dön</button></div></div>`;
}
