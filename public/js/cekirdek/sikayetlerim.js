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
  if (!S.me || !S.me.sk) return;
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
  const l = (S.me.sk || []).slice().reverse();
  return `<div class="card" id="skListe"><h2>Şikâyetlerim</h2><p class="note" style="margin:0 0 8px">Son 7 gündeki şikâyetlerin, durumu ve gerekçesi. Kimseye kimin şikâyet ettiği söylenmez.</p>
    ${l.length ? `<ul class="list">${l.map(x => { const [ad, renk] = SK_DURUM[x.durum || 'sonuçlandı'] || SK_DURUM['sonuçlandı'];
      return `<li style="display:block"><b>${esc(x.kim)}</b> · ${esc(x.ad || 'şikâyet')} <span style="color:${renk};float:right">${ad}</span><small class="note" style="display:block">“${esc(x.metin || '')}”</small><small style="display:block">${esc(x.gerekce || (x.asilsiz ? 'İhlal görülmedi; asılsız sayıldı.' : ''))}</small></li>`; }).join('')}</ul>`
      : '<p class="note" style="margin:0">Henüz şikâyetin yok.</p>'}</div>`;
}
