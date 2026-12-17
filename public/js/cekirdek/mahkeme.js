// ---------- Galaktik mahkeme ve otomatik karar (Kural 13, Ali isteği 2026-12-16) ----------
// Jüri nasıl seçildi, oy süresi, her jürinin oyu ve gerekçesi, karar gerekçesi ve tek itiraz hakkı burada.
// Mahkeme penceresi karar verilene kadar kapanmaz (dışarı dokunmak ya da Esc ile kaçılamaz). Sayılar TAHMİN.
const SAVUNMA_SN = 120, OY_SN = 15, JURI_SAYI = 3;
const GEREKCE = {
  'küfür': 'Kural 5: meydanda küfür ve hakaret yasak. Mesaj küfür filtresine takıldı ve jüri bağlamda da hakaret gördü.',
  'cinsel içerik': 'Kural 5: meydanda cinsel içerik yasak. Mesaj herkese açık balonda paylaşılmaya uygun değil.',
  'tehdit': 'Kural 13: tehdit ve taciz hiçbir bağlamda kabul edilmez. Mesaj bir kişiye zarar verme anlamı taşıyor.'
};
const gerekce = tur => GEREKCE[tur] || `Kural 5: mesaj ${tur} filtresine takıldı ve jüri ihlali onayladı.`;
let MAHKEME = false;
// Jüri: Lv21+ Elder'lar arasından, son 30 dakikada seninle aynı balonda yazmamış olanlardan rastgele (tarafsızlık)
function juriSec(haric = []) {
  const yakin = new Set(), t0 = now() - 30 * 60000;
  S.balloons.forEach(b => { if (b.msgs.some(m => m.from === S.me.nick && m.t > t0)) b.msgs.forEach(m => m.t > t0 && yakin.add(m.from)); });
  let aday = S.bots.filter(b => !b.canli && levelOf(b.xp) >= 21 && !yakin.has(b.nick) && !haric.includes(b.nick)).map(b => b.nick);
  ['Vega','Altair','Rigel','Deneb','Mira','Sirius'].forEach(n => { if (!aday.includes(n) && !haric.includes(n)) aday.push(n); });
  return aday.sort(() => Math.random() - .5).slice(0, JURI_SAYI);
}
// Sayaç: kutuda kalan saniyeyi gösterir, süre bitince bitti() çağrılır
function sayac(id, sn, bitti) {
  const son = now() + sn * 1000;
  const tik = () => { const el = $(id); if (!el) return; const k = Math.max(0, Math.ceil((son - now()) / 1000));
    el.textContent = `${k} sn`; if (k <= 0) bitti(); else setTimeout(tik, 500); };
  tik();
}
function cezaGeriAl(lv, cut) { if (lv === 2) S.me.mute = 0; if (lv === 3) S.me.xp += cut; if (lv === 4) S.me.ban = 0; }
// Jüri oylaması: her jüri sırayla oy ve gerekçe verir. Pişmanlık bir jüriyi "hafif ceza"ya çekebilir.
function oylama(box, juri, sorry, tur, sonra) {
  const oylar = [];
  juri.forEach((j, i) => setTimeout(() => {
    if (!box.isConnected) return;
    const hafif = sorry && Math.random() < .5, oy = hafif ? 'suçlu, ceza hafiflesin' : 'suçlu';
    oylar.push(hafif);
    const neden = hafif ? 'Savunmasında hatasını kabul etti; ilk kez olduğunu düşünüyorum.' : (tur === 'tehdit' ? 'Tehdit dili kabul edilemez.' : 'Saygı kuralı herkes için geçerli.');
    box.insertAdjacentHTML('beforeend', `<div class="out"><b>${esc(j)}</b> oyunu verdi: ${oy}<small>${neden}</small></div>`);
    if (oylar.length === juri.length) sonra(oylar.filter(Boolean).length >= 2);
  }, (OY_SN * 1000 / (juri.length + 1)) * (i + 1)));
}
function openCourt(text, tur = 'küfür') {
  const juri = juriSec();
  $('sheet').innerHTML = `<h2 id="shT">Galaktik mahkeme · ${esc(gxOf(S.gx || 'ana')[1])}</h2>
    <p class="note" style="margin:0">Moderasyon botu mesajını yakaladı (${esc(tur)}). Doğrudan uzaklaştırılmadın; mahkeme odasındasın.</p>
    <div class="sys">Jüri: <b>${esc(juri.join(', '))}</b>. Nasıl seçildi: Level 21+ Elder'lar arasından, son 30 dakikada seninle aynı balonda yazmamış olanlardan rastgele.</div>
    <div class="quote">“${esc(text)}”</div>
    <div class="field"><label for="ctT">Ne oldu, neden böyle yazdın? <span class="note">Savunma süresi: <b id="ctS"></b></span></label><input type="text" id="ctT" maxlength="200" placeholder="Kendini anlat…"></div>
    <div id="ctV" class="log" style="margin-top:8px"></div>
    <div class="btns"><button class="btn" id="ctGo">Cevabımı ver</button></div>`;
  $('veil').hidden = false; MAHKEME = true; S.mahkemeBek = text; S.mahkemeTur = tur; saveNow(); setTimeout(() => $('ctT')?.focus(), 30);
  let verildi = false;
  const ver = bos => {
    if (verildi) return; const ans = $('ctT').value.trim(); if (!ans && !bos) { $('ctT').focus(); return; }
    verildi = true; $('ctGo').disabled = true; $('ctT').disabled = true;
    const sorry = /özür|pardon|kusura|yanlış|haklısınız|bir daha/i.test(ans), box = $('ctV');
    box.innerHTML = `<div class="sys">Jüri oyluyor · kalan süre <b id="ctO"></b></div>`; sayac('ctO', OY_SN, () => {});
    oylama(box, juri, sorry, tur, hafif => {
      S.me.pen = S.me.pen || 0; let lv = Math.min(4, S.me.pen + 1); if (hafif && lv > 1) lv--;
      S.me.pen = Math.max(S.me.pen, lv); const cut = applyPenalty(lv); S.court = (S.court || 0) + 1;
      S.log.unshift({t: now(), k: 'no', txt: `Galaktik mahkeme: kademe ${lv}`, calc: KADEME[lv - 1] + (cut ? ` · −${cut} XP` : '') + ` · gerekçe: ${gerekce(tur)} · savunma: “${(ans || 'yapılmadı').slice(0, 60)}”`});
      MAHKEME = false; delete S.mahkemeBek; delete S.mahkemeTur; save(); renderAll();
      kararGoster(box, {lv, cut, tur, hafif, juri, sorry});
    });
  };
  $('ctGo').onclick = () => ver(false);
  sayac('ctS', SAVUNMA_SN, () => { if (!verildi) { $('ctT').value = $('ctT').value || ''; ver(true); } });
}
function kararGoster(box, k) {
  box.insertAdjacentHTML('beforeend', `<div class="no"><b>Karar: kademe ${k.lv} · ${KADEME[k.lv - 1]}</b>${k.cut ? ` (−${k.cut} XP)` : ''}
    <small>Gerekçe: ${esc(gerekce(k.tur))}${k.hafif ? ' Jürinin çoğu savunmayı dikkate aldı, ceza bir kademe hafifledi.' : ''} Sonraki ihlalde bir üst kademe uygulanır.</small></div>`);
  $('ctGo').outerHTML = `<button class="btn ghost" id="ctIt">İtiraz et (bir kez)</button><button class="btn" id="shX">Tamam</button>`;
  $('shX').onclick = closeSheet;
  $('ctIt').onclick = () => itiraz(box, k);
}
// İtiraz: ilk jüride olmayan yeni bir jüri bakar. Çoğunluk haklı bulursa ceza bir kademe düşer.
function itiraz(box, k) {
  $('ctIt').remove(); $('shX').disabled = true; MAHKEME = true;
  const juri = juriSec(k.juri);
  box.insertAdjacentHTML('beforeend', `<div class="sys">İtirazın yeni jüriye gitti: <b>${esc(juri.join(', '))}</b> (ilk jüride olmayan Elder'lar). Kalan süre <b id="ctO2"></b></div>`);
  sayac('ctO2', OY_SN, () => {});
  oylama(box, juri, k.sorry || k.lv > 1, k.tur, hafif => {
    MAHKEME = false; $('shX').disabled = false;
    if (hafif && k.lv > 1) {
      cezaGeriAl(k.lv, k.cut); const lv = k.lv - 1; S.me.pen = lv; const cut = applyPenalty(lv);
      S.log.unshift({t: now(), k: 'in', txt: `İtiraz kabul edildi: kademe ${lv}`, calc: KADEME[lv - 1] + (cut ? ` · −${cut} XP` : '')});
      box.insertAdjacentHTML('beforeend', `<div class="in"><b>İtiraz kabul edildi: kademe ${lv} · ${KADEME[lv - 1]}</b><small>Yeni jüri cezayı ağır buldu, bir kademe düşürdü.</small></div>`);
    } else if (hafif) {
      S.me.pen = Math.max(0, (S.me.pen || 1) - 1);
      S.log.unshift({t: now(), k: 'in', txt: 'İtiraz kabul edildi: uyarı kaldırıldı', calc: 'Yeni jüri savunmayı yeterli buldu; ceza kademen bir düştü'});
      box.insertAdjacentHTML('beforeend', `<div class="in"><b>İtiraz kabul edildi: uyarı kaldırıldı.</b><small>Yeni jüri savunmanı yeterli buldu; bu karar ceza kademene sayılmaz.</small></div>`);
    } else {
      S.log.unshift({t: now(), k: 'no', txt: 'İtiraz reddedildi', calc: `Yeni jüri ilk kararı onayladı · ${gerekce(k.tur)}`});
      box.insertAdjacentHTML('beforeend', `<div class="no"><b>İtiraz reddedildi.</b><small>Yeni jüri ilk kararı onayladı. Bu karar için itiraz hakkın kullanıldı.</small></div>`);
    }
    save(); renderAll();
  });
}
// Özel sohbet: şahit yok, karar kayıttan otomatik (Kural 13.2). Tek itiraz hakkı bir moderatöre gider.
function openVerdict({auto, lv, cut, text, tur, appeal}) {
  $('sheet').innerHTML = `<h2 id="shT">${auto ? 'Otomatik karar (Kural 13.2)' : 'Mahkeme kararı'}</h2>
    <div class="quote">“${esc(text)}”</div>
    <p>Mesajın gönderilmedi. Uygulanan yaptırım: <b>kademe ${lv} · ${KADEME[lv - 1]}</b>${cut ? ` (−${cut} XP)` : ''}.</p>
    <p class="note">Gerekçe: ${esc(gerekce(tur || 'küfür'))}</p>
    ${auto ? `<p class="note">Özel sohbette şahit yok, delil sohbet kaydıdır. Tek seferlik kısa itiraz hakkın var.</p>${appeal ? `<div class="sys">${esc(appeal)}</div>` : `<div class="field"><label for="apT">İtirazın (bir kez)</label><input type="text" id="apT" maxlength="140"></div>`}` : ''}
    <div class="btns">${auto && !appeal ? '<button class="btn ghost" id="apGo">İtiraz et</button>' : ''}<button class="btn" id="shX">Tamam</button></div>`;
  $('veil').hidden = false; $('shX').onclick = closeSheet;
  if ($('apGo')) $('apGo').onclick = () => {
    const sorry = /özür|pardon|kusura|yanlış|bir daha/i.test($('apT').value);
    if (sorry && lv > 1) { cezaGeriAl(lv, cut); S.me.pen = lv - 1; const c2 = applyPenalty(lv - 1); save(); renderAll();
      return openVerdict({auto, lv: lv - 1, cut: c2, text, tur, appeal: 'Moderatör itirazını kabul etti: hatanı kabul ettin, ceza bir kademe düştü. İtiraz hakkın kullanıldı.'}); }
    openVerdict({auto, lv, cut, text, tur, appeal: 'Moderatör itirazını kayıtla karşılaştırdı: mesaj açıkça kurala aykırı, karar onaylandı. İtiraz hakkın kullanıldı.'});
  };
}
