// ---------- Puan kaydı sayfası ----------
function sayfaCiz(main) {
  main.innerHTML = `<div class="pad">${subNav()}<div class="card"><h2>Puan kaydı</h2><p class="note" style="margin:0 0 12px">Kim kime puan verdi, ağırlık nasıl hesaplandı, hangi sınır devreye girdi. Sarı: sana gelen, mavi: senin verdiğin ya da botlar arası, kırmızı: sınıra takılan.</p>
    <div class="log">${S.log.length ? S.log.slice(0, 80).map(l => `<div class="${l.k}">${esc(l.txt)}${l.calc ? `<small>${esc(String(l.calc).replace(/<\/?b>/g, ''))}</small>` : ''}<small>${hhmm(l.t)}</small></div>`).join('') : '<p class="note">Henüz kayıt yok. Meydanda bir mesaj yaz.</p>'}</div></div></div>`;
  bindSub();
}
