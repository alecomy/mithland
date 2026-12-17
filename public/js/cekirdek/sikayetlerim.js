// ---------- Şikâyetlerim: şikâyetin durumu ve gerekçesi (Ali isteği, 2026-12-16) ----------
// Durumlar: inceleniyor → (insan: moderatörde) → sonuçlandı. Deneme kopyasında moderatör kararı 60 sn sonra gelir (TAHMİN).
const MOD_SURE = 60e3;
const SK_DURUM = {inceleniyor: ['İnceleniyor', 'var(--gold)'], insan: ['Moderatörde', 'var(--gold)'], 'sonuçlandı': ['Sonuçlandı', 'var(--ok, #7FD68A)']};
function skBul(k) { return (S.me?.sk || []).find(x => x.t === k.t && x.kim === k.kim) || k; }
function skGuncelle(k, durum, gerekce) {
  const x = skBul(k); x.durum = durum; x.gerekce = gerekce; x.gt = now();
  if (durum === 'sonuçlandı') x.bildi = true;   // bu kararlar zaten ekranda bildirildi
}
// Moderatöre giden şikâyetler süre dolunca sonuçlanır ve kullanıcıya bildirilir
function skIlerlet() {
  if (!S.me || !S.me.sk || CANLI) return;
  let degisti = false;
  S.me.sk.forEach(x => {
    if (x.durum !== 'insan' || now() - (x.gt || x.t) < MOD_SURE) return;
    const sb = typeof SEBEPLER !== 'undefined' && SEBEPLER.find(s => s[1] === x.ad), viol = sb && sb[2] ? !!sb[2](x.metin || '') : false;
    x.durum = 'sonuçlandı'; x.gt = now();
    x.gerekce = viol ? `Moderatör haklı buldu (${x.ad}). ${x.kim} uyarıldı ve kayda geçti.` : `Moderatör inceledi: bu mesajda ${x.ad.toLocaleLowerCase('tr')} görülmedi. Şikâyet asılsız sayılmadı.`;
    toast(`Şikâyetin sonuçlandı: ${esc(x.kim)} · ${esc(x.gerekce)}`); degisti = true;
  });
  if (degisti) { save(); if (typeof renderMain === 'function' && $('skListe')) renderMain(); }
}
setInterval(skIlerlet, 5000);
function sikayetKarti() {
  if (CANLI) return canliSikayetKarti();
  const l = (S.me.sk || []).slice().reverse();
  return `<div class="card" id="skListe"><h2>Şikâyetlerim</h2><p class="note" style="margin:0 0 8px">Son 7 gündeki şikâyetlerin, durumu ve gerekçesi. Kimseye kimin şikâyet ettiği söylenmez.</p>
    ${l.length ? `<ul class="list">${l.map(x => { const [ad, renk] = SK_DURUM[x.durum || 'sonuçlandı'] || SK_DURUM['sonuçlandı'];
      return `<li style="display:block"><b>${esc(x.kim)}</b> · ${esc(x.ad || 'şikâyet')} <span style="color:${renk};float:right">${ad}</span><small class="note" style="display:block">“${esc(x.metin || '')}”</small><small style="display:block">${esc(x.gerekce || (x.asilsiz ? 'İhlal görülmedi; asılsız sayıldı.' : ''))}</small></li>`; }).join('')}</ul>`
      : '<p class="note" style="margin:0">Henüz şikâyetin yok.</p>'}</div>`;
}

// ---------- Canlı: şikâyetlerim ve moderatör bölümü sunucudan (sunucu/sikayet.js) ----------
const SK_CANLI_DURUM = {inceleniyor: SK_DURUM.inceleniyor, moderatorde: SK_DURUM.insan, hakli: ['Haklı bulundu', 'var(--ok, #7FD68A)'], haksiz: ['Sonuçlandı', 'var(--ok, #7FD68A)'], asilsiz: ['Asılsız', 'var(--mut)']};
function canliSikayetKarti() {
  setTimeout(canliSikayetDoldur, 0);
  return `<div class="card" id="skListe"><h2>Şikâyetlerim</h2><p class="note" style="margin:0 0 8px">Son 7 gündeki şikâyetlerin, durumu ve gerekçesi. Kimseye kimin şikâyet ettiği söylenmez.</p><div id="skIc"><p class="note">Yükleniyor…</p></div></div>${S.me.moderator ? '<div class="card" id="modKart"><h2>Moderatör: bekleyen şikâyetler</h2><div id="modIc"><p class="note">Yükleniyor…</p></div></div>' : ''}`;
}
async function canliSikayetDoldur() {
  if ($('skIc')) try {
    const r = await api('sikayetlerim');
    $('skIc').innerHTML = r.liste.length ? `<ul class="list">${r.liste.map(x => { const [ad, renk] = SK_CANLI_DURUM[x.durum] || SK_DURUM['sonuçlandı'];
      return `<li style="display:block"><b>${esc(x.kim || '?')}</b> · ${esc(x.ad)} <span style="color:${renk};float:right">${ad}</span><small class="note" style="display:block">“${esc(x.metin)}”</small><small style="display:block">${esc(x.gerekce || '')}</small></li>`; }).join('')}</ul>` : '<p class="note" style="margin:0">Henüz şikâyetin yok.</p>';
  } catch (e) { $('skIc').innerHTML = `<p class="note">${esc(e.message)}</p>`; }
  if ($('modIc')) try {
    const r = await api('mod/sikayetler');
    $('modIc').innerHTML = r.liste.length ? r.liste.map(x => `<div class="sys" style="margin:0 0 8px"><b>${esc(x.edilen || '?')}</b> · ${esc(x.ad)} · ${x.yer === 'ozel' ? 'özel sohbet' : 'meydan'} · şikâyet eden ${esc(x.eden || '?')} · ${hhmm(x.t)}
      <div class="quote" style="margin:6px 0">“${esc(x.metin)}”</div><input id="not-${x.id}" maxlength="200" placeholder="Gerekçe (isteğe bağlı)" style="width:100%;margin:0 0 6px;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg2);color:var(--ink)">
      <div class="btns" style="margin:0"><button class="btn" data-mk="${x.id}" data-h="1">İhlal var: ceza ver</button><button class="btn ghost" data-mk="${x.id}" data-h="">İhlal yok</button></div></div>`).join('')
      : '<p class="note" style="margin:0">Bekleyen şikâyet yok.</p>';
    $('modIc').querySelectorAll('[data-mk]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await api('mod/karar', {id: b.dataset.mk, hakli: !!b.dataset.h, not: ($('not-' + b.dataset.mk) || {}).value || ''}); toast('Karar kaydedildi, taraflara bildirildi.'); }
      catch (e) { toast(esc(e.message), 'red'); }
      canliSikayetDoldur();
    });
  } catch (e) { $('modIc').innerHTML = `<p class="note">${esc(e.message)}</p>`; }
}
