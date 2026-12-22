// ---------- Haftalık skor tablosu (canlı, Ali isteği 2026-12-22) ----------
// Canlıda skor tablosu örnek veri değil: gerçek oyuncuların bu haftaki en iyi skorları sunucudan gelir (sunucu/toz.js skorTablosu).
// Hafta Türkiye saatiyle pazartesi 00:00'da yenilenir. İki kişilik oyunlarda sıra kazanılan düello sayısına göre.
// Deneme kopyasında oyunlar.js'deki eski örnek tablo (simBoard) kalır.
async function canliSkorCiz(kart, g) {
  if (!kart) return;
  const gm = GAMES.find(x => x[0] === g), ikili = !!gm[6];
  const sekmeler = `<div class="seg" style="margin-bottom:12px">${SKORLU_OYUNLAR.map(([k, n]) => `<button data-g="${k}" aria-pressed="${k === g}">${n}</button>`).join('')}</div>`;
  kart.innerHTML = `<h2>Bu haftanın skor tablosu</h2>${sekmeler}<p class="note">Yükleniyor…</p>`;
  const bagla = () => kart.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { S.game = b.dataset.g; save(); renderMain(); });
  bagla();
  let r;
  try { r = await api('skor?oyun=' + encodeURIComponent(g)); } catch (e) { kart.querySelector('.note').textContent = e.message; return; }
  if (!kart.isConnected) return;
  const ben = r.ben, birim = ikili ? 'Galibiyet' : 'En iyi skor';
  const satir = (x, i) => `<li ${x.ben ? 'style="color:var(--gold)"' : ''}><span class="lv">${i}.</span>${av(x.irk, x.av, 30)}<span style="flex:1">${esc(x.nick)}${x.ben ? ' (sen)' : ''}</span>${badge(x.level)}<b style="width:56px;text-align:end">${x.skor}</b></li>`;
  const listede = r.satirlar.some(x => x.ben);
  kart.innerHTML = `<h2>Bu haftanın skor tablosu</h2>${sekmeler}
    <div class="stats" style="margin-bottom:14px"><div class="stat"><span>Sıran</span><b>${ben ? ben.sira : '—'}</b></div><div class="stat"><span>${birim}</span><b>${ben ? ben.skor : '—'}</b></div><div class="stat"><span>Bu hafta oynama</span><b>${ben ? ben.oynama : 0}</b></div></div>
    ${r.satirlar.length ? `<ol class="list">${r.satirlar.map((x, i) => satir(x, i + 1)).join('')}
      ${ben && !listede && !S.me.misafir ? satir({ben: true, irk: S.me.race, av: S.me.av, nick: S.me.nick, level: levelOf(S.me.xp), skor: ben.skor}, ben.sira) : ''}</ol>`
      : `<p class="note">${esc(gm[1])} için bu hafta henüz skor yok. İlk sen oyna, tablonun başına yazıl.</p>`}
    <p class="note" style="margin:10px 0 0">${esc(gm[1])} · ${birim.toLowerCase()} sırasıyla · tablo her pazartesi Türkiye saatiyle 00:00'da yenilenir</p>`;
  bagla();
}
