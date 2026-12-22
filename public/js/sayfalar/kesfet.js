// ---------- Keşfet sayfası: galaksiler, etkinlik, anlık durum (Kural 3, 18, 19) ----------
function sayfaCiz(main) {
  const L = levelOf(S.me.xp), cur = S.gx || 'ana', stt = S.me.status && S.me.status.until > now() ? S.me.status : null;
  const card = g => { const why = gxLocked(g[0]); const n = S.balloons.filter(b => !b.closed && !b.genel && (b.gx || 'ana') === g[0]).length;
    return `<div class="gx" style="--gc:${g[4]};--ga:${gxRenk(g[0])};--gi:url(${IMG(`arkaplan-${g[0]}.jpg`)})"><b><span class="gxs-s">${GX_SIMGE[g[0]] || '✦'}</span> ${esc(g[1])}${g[0] === cur ? ' · buradasın' : ''}</b><small>${esc(g[2])}</small><small class="gx-sayi" data-sayi="${g[0]}"></small><small>${g[3] ? `Kapı: Lv ${g[3]}` : 'Herkese açık'}${n ? ` · ${n} açık balon` : ''}</small>${g[0] === cur ? '' : why ? `<span class="note">🔒 ${esc(why)}</span>` : `<button class="btn" data-gx="${g[0]}">Işınlan</button>`}</div>`; };
  const ev = derbiOpen() ? Math.max(0, Math.round((S.derbi.start + DERBI_LEN - now()) / 60000)) : 0;
  main.innerHTML = `<div class="pad">
    <div class="card"><h2>Galaksiler</h2><p class="note" style="margin:0 0 12px">Kural 3 ve 18: her galaksinin teması ve balonları ayrı. Işınlanıp döndüğünde kaldığın balondan devam edersin. Bazı kapılar level ile açılır.</p>
      <div class="gxs">${GX.filter(g => g[5] === 'kalici').map(card).join('')}</div></div>
    <div class="card"><h2>Etkinlik evreni</h2><p class="note" style="margin:0 0 12px">Bir olay için açılır, bitince kapanır. İki tribün ayrı, bugün moderasyon sıkı (büyük harfle bağırmak da uyarı alır). Logo ve maç görüntüsü yok.</p>
      <div class="gxs">${card(GX.find(g => g[0] === 'derbi'))}</div>
      <p class="note" style="margin:8px 0 0">${derbiOpen() ? `Kapanmasına ${Math.floor(ev / 60)} sa ${ev % 60} dk var (tahmini süre 3 saat).` : `Şu an kapalı. Sonraki derbi: ${new Date(derbiBaslangic()).toLocaleString('tr-TR', {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'})} (3 saat açık kalır).`}</p></div>
    <div class="card"><h2>Anlık durum evrenleri</h2><p class="note" style="margin:0 0 12px">Kural 19: durumunu kendin seçersin, konum kullanılmaz. İstersen yalnızca şehir adı görünür. Durum 3 saat sonra kendiliğinden kalkar (tahmin).</p>
      ${stt ? `<div class="sys">Durumun: <b>${esc(gxOf(stt.id)[1])}</b>${stt.city ? ' · ' + esc(stt.city) : ''} · ${Math.round((stt.until - now()) / 60000)} dk sonra kalkar <button class="rate" id="stClear">Durumu kaldır</button></div>` : ''}
      <div class="field" style="margin:8px 0"><label for="stCity">Şehir (isteğe bağlı)</label><input type="text" id="stCity" maxlength="20" placeholder="ör. İzmir" value="${esc(stt?.city || '')}"></div>
      <div class="gxs">${GX.filter(g => g[5] === 'durum').map(g => `<div class="gx" style="--gc:${g[4]};--ga:${gxRenk(g[0])};--gi:url(${IMG(`arkaplan-${g[0]}.jpg`)})"><b><span class="gxs-s">${GX_SIMGE[g[0]] || '✦'}</span> ${esc(g[1])}</b><small>${esc(g[2])}</small><small class="gx-sayi" data-sayi="${g[0]}"></small>${stt && stt.id === g[0] ? (cur === g[0] ? '<span class="note">Buradasın</span>' : `<button class="btn" data-gx="${g[0]}">Işınlan</button>`) : `<button class="btn ghost" data-st="${g[0]}">Bu durumdayım</button>`}</div>`).join('')}</div></div>
  </div>`;
  if (CANLI) gxSayilar(main);   // her galakside şu an kaç kişi var (Ali isteği 2026-12-22)
  main.querySelectorAll('[data-gx]').forEach(b => b.onclick = () => travel(b.dataset.gx));
  main.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
    const city = $('stCity').value.trim().slice(0, 20);
    if (city && yasakBul(city)) { toast('Şehir adı filtreye takıldı.', 'red'); return; }
    S.me.status = {id: b.dataset.st, city, until: now() + STATUS_LEN}; save(); travel(b.dataset.st);
  });
  if ($('stClear')) $('stClear').onclick = () => { S.me.status = null; if (gxOf(cur)[5] === 'durum') { S.gx = 'ana'; setSky('ana'); } save(); renderAll(); toast('Durumun kaldırıldı.'); };
}

// Canlı sayılar: sunucu 60 sn'de bir sayar (/api/sayilar). Boş galakside "şu an boş" yazar ki dolu olana gidilsin.
async function gxSayilar(main) {
  let v; try { v = await api('sayilar'); } catch (e) { return; }
  main.querySelectorAll('[data-sayi]').forEach(el => {
    const n = (v.galaksiler || {})[el.dataset.sayi];
    if (n == null) return;
    el.innerHTML = n ? `<span class="gx-canli" aria-hidden="true"></span>Şu an ${n} kişi burada` : 'Şu an boş';
  });
}
