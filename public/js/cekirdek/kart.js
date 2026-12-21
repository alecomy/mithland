// ---------- Tam ekran karakter kartı: açma ve kapama ----------
function openCard(nick) {
  const p = nick && nick !== S.me.nick ? bot(nick) : S.me, mine = p === S.me;
  if (!p) return;
  const L = levelOf(p.xp), z = xpFor(Math.min(L + 1, MAXL)), a = xpFor(L);
  const pct = L >= MAXL ? 100 : (p.xp - a) / (z - a) * 100;
  const [st, sc] = stage(L), {e, o} = gearOf(p);
  const gold = e.cerceve && o.cerceve, fc = gold ? '#E8B75A' : '#8B7CF6';
  const cs = critOf(p), cmax = Math.max(1, ...Object.values(cs.c));
  const avgK = cs.rcv ? Object.values(cs.c).reduce((t, v) => t + v, 0) / cs.rcv : 0;
  const itibar = cs.rcv ? Math.min(10000, avgK / 5 * 10000) : 0;   // TAHMİN: ortalama ölçüt oranı × 10.000
  const quote = mine ? (p.quote || '') : QUOTES[p.nick];
  const bb = lastBalloon(p.nick);
  const games = SKORLU_OYUNLAR.map(([k, n]) => { const rows = simBoard(k), i = rows.findIndex(x => x.nick === p.nick); return [n, i >= 0 ? rows[i].score : null, i >= 0 ? i + 1 : null, rows.length]; });
  const unlocked = UNLOCKS.filter(([l]) => L >= l).length;
  const ach = ACH.map(([k, n, d, f]) => [k, n, d, !!f(p, L, cs)]);
  const events = mine
    ? S.log.slice(0, 5).map(l => [l.txt, l.t])
    : [[bb ? `“${bb.title}” balonunda konuşuyor` : 'Meydanda dolaşıyor', bb ? lastT(bb) : now()], [`Level ${L} oldu`, now() - 3 * 3600e3], ...(clanOf(p.nick) ? [[`${clanOf(p.nick)} klanının etkinliğine katıldı`, now() - 26 * 3600e3]] : [])];
  const ring = Math.round(L / MAXL * 100);
  const tabs = [['gelisim','Gelişim'],['oyun','Oyunlar'],['efekt','Efektler'],['esya','Eşyalar'],['basari','Başarımlar'],['etkinlik','Etkinlikler']];
  $('cardv').innerHTML = `<div class="pf" style="--fc:${fc}">
    <section class="hero2">
      ${heroScene(p, e, o)}
      <div class="htop"><button class="ib" id="cvX" aria-label="Geri">${IC.back}</button><span style="flex:1"></span>${mine ? `<button class="ib" id="cvSet" aria-label="Kart ayarları">${IC.gear}</button>` : (p.canli ? '' : '<span class="bot" style="align-self:center">bot</span>')}<button class="ib" id="cvShare" aria-label="Kartı paylaş">${IC.share}</button></div>
      <div class="hright">
        <div class="hname">${emblem(p.race, '#B9AEFF')}<div><h1>${esc(p.nick)}${mine ? `<button class="ib sm" id="cvEdit" aria-label="Sözünü düzenle">${IC.pen}</button>` : ''}</h1><div class="clan">${IC.crown}${esc(clanOf(p.nick) ? clanOf(p.nick) + ' klanı' : 'Klansız')}</div></div></div>
        <div class="lvl2">Lv. ${L} <small>${st}</small></div>
        <div class="bar2"><i style="width:${pct}%"></i></div>
        <div class="xpt">${L >= MAXL ? 'En üst level' : `Level ${L + 1}'e ${nf(z - p.xp)} XP kaldı`}</div>
        ${mine ? `<form id="qF" class="qedit" autocomplete="off" ${quote ? 'hidden' : ''}><input id="qT" maxlength="80" value="${esc(quote)}" placeholder="Kartına bir söz yaz…" aria-label="Karakterinin sözü"><button class="rate" type="submit">Kaydet</button></form>` : ''}
        ${quote ? `<p class="quote3" id="qShow">“${esc(quote)}”</p>` : ''}
        <div class="pills"><span class="pill">${IC.person}${RACES[p.race].ad}</span><span class="pill">${IC.galaxy}${esc(gxOf(S.gx || 'ana')[1])}</span>${avCins(p.race, p.av) ? `<span class="pill">${avCins(p.race, p.av) === 'k' ? 'Kadın karakter' : 'Erkek karakter'}</span>` : ''}${p.status && p.status.until > now() ? `<span class="pill">${esc(gxOf(p.status.id)[1])}${p.status.city ? ' · ' + esc(p.status.city) : ''}</span>` : ''}<span class="pill">${IC.bubble}${bb ? esc(bb.title) : 'Meydanda'}</span></div>
        ${mine ? '' : kartIslerHTML(p)}
      </div>
      <div class="hpanel">
        <div class="tot">${laurel()}<div><span>${mine ? 'Toplam puanım' : 'Toplam puanı'}</span><b>${nf(cs.pts)}</b><div class="itb">${IC.crown}<div><span>${mine ? 'Meydan itibarım' : 'Meydan itibarı'}</span><b>${cs.rcv ? nf(Math.round(itibar)) : '—'}</b></div></div></div></div>
        <div class="rings"><div class="rh">${mine ? 'Sohbet ölçütlerim' : 'Sohbet ölçütleri'} <span class="note">· ${cs.rcv} puanlama</span></div>
          <div class="rg">${CRIT.map(([k, n], i) => { const pc = cs.rcv ? Math.min(100, Math.round((cs.c[k] || 0) / cs.rcv * 100)) : 0; return `<div class="ri"><div class="ring" style="--c:${RING_COL[i]};--v:${pc}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${CRIT_ICON[k]}</svg></div><span>${n}</span><b>%${pc}</b></div>`; }).join('')}</div></div>
      </div>
    </section>
    <div class="pftabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-pt="${k}" aria-selected="${PF_TAB === k}">${n}</button>`).join('')}</div>
    <div class="pfgrid">
      <section class="ps" data-ps="gelisim"><h2>Gelişim özeti</h2>
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
          <div class="ringw" style="--r:${ring}"><b>%${ring}</b><small>yolculuk</small></div>
          <ul class="list" style="flex:1;min-width:180px">
            <li><span style="flex:1">Açılan özellikler</span><b>${unlocked} / ${UNLOCKS.length}</b></li>
            <li><span style="flex:1">Puanlandığı ölçüt</span><b>${Object.values(cs.c).reduce((t, v) => t + v, 0)}</b></li>
            <li><span style="flex:1">Konuştuğu balon</span><b>${S.balloons.filter(b => !b.genel && b.msgs.some(m => m.from === p.nick)).length}</b></li>
            ${mine ? `<li><span style="flex:1">Verdiği puan</span><b>${p.given || 0}</b></li>` : ''}
          </ul>
        </div></section>
      <section class="ps" data-ps="oyun"><h2>Oyun skorları</h2><p class="note" style="margin:0 0 8px">Diğer oyuncuların skorları örnek veridir.</p>
        <ul class="list">${games.map(([n, sc2, rk, tot]) => `<li><span style="flex:1">${n}</span><b>${sc2 ?? '—'}</b><span class="note" style="width:64px;text-align:end">${rk ? rk + '. / ' + tot : 'oynamadı'}</span></li>`).join('')}</ul></section>
      <section class="ps" data-ps="efekt"><h2>Kart efektleri</h2><p class="note" style="margin:0 0 8px">Yıldız tozuyla alınır, yalnızca görünümü değiştirir.</p>
        <div class="fxg">${SHOP_DUST.map(([k, n, d]) => `<div class="fxb ${o[k] ? 'own' : ''} ${e.fx === k ? 'on' : ''}"><b>${n}</b><small>${e.fx === k ? 'Takılı' : o[k] ? 'Sahip' : 'Yok'}</small></div>`).join('')}</div></section>
      <section class="ps" data-ps="esya"><h2>Gelişim eşyaları</h2><p class="note" style="margin:0 0 8px">Level atlayarak kazanılan puanla alınır, satın alınamaz; görünümdür, XP vermez.</p>
        <div class="fxg">${SHOP_GP.map(([k, n, , , lv]) => `<div class="fxb ${o[k] ? 'own on' : ''}"><b>${n}</b><small>${o[k] ? (k === 'oda' || e[k] ? 'Takılı' : 'Sahip') : lv && L < lv ? `Level ${lv}` : 'Yok'}</small></div>`).join('')}</div></section>
      <section class="ps" data-ps="basari"><h2>Başarımlar <small class="note">${ach.filter(x => x[3]).length} / ${ach.length}</small></h2>
        <div class="achg">${ach.map(([k, n, d, ok]) => `<div class="ach ${ok ? 'ok' : ''}" title="${esc(d)}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l14 6v10c0 9-6 15-14 18C12 34 6 28 6 19V9z" fill="${ok ? '#2a2412' : '#141A30'}" stroke="${ok ? '#E8B75A' : '#3A3F74'}" stroke-width="1.6"/><path d="M20 12l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" fill="${ok ? '#E8B75A' : '#3A3F74'}"/></svg><b>${n}</b><small>${d}</small></div>`).join('')}</div></section>
      <section class="ps" data-ps="etkinlik"><h2>Son etkinlikler</h2>
        <ul class="list">${events.length ? events.map(([t, ts]) => `<li><span style="flex:1">${esc(t)}</span><span class="note">${hhmm(ts)}</span></li>`).join('') : '<li class="note">Henüz etkinlik yok</li>'}</ul></section>
    </div>
    ${mine ? '<button class="btn" id="cvShop" style="align-self:center">Mağazaya git</button>' : ''}
  </div>`;
  const v = $('cardv'); v.hidden = false; v.scrollTop = 0; $('cvX').focus();
  if (innerWidth <= 760) v.querySelector('.scene')?.setAttribute('preserveAspectRatio', 'xMinYMid slice');
  const showTab = () => { v.querySelectorAll('.ps').forEach(x => x.classList.toggle('act', x.dataset.ps === PF_TAB)); v.querySelectorAll('[data-pt]').forEach(x => x.setAttribute('aria-selected', x.dataset.pt === PF_TAB)); };
  showTab();
  v.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { PF_TAB = b.dataset.pt; showTab(); });
  $('cvX').onclick = closeCard;
  $('cvShare').onclick = async () => { const t = `${p.nick} · Level ${L} ${st} · Meydan itibarı ${cs.rcv ? nf(Math.round(itibar)) : '—'} · Mithland`; try { await navigator.clipboard.writeText(t); toast('Kart bilgisi kopyalandı, istediğin yere yapıştırabilirsin.'); } catch (er) { toast('Kopyalanamadı: ' + esc(t)); } };
  if (!mine) kartIslerBagla(p);
  if (mine) {
    $('cvSet').onclick = () => { closeCard(); S.tab = 'profil'; S.sub = 'me'; S.ayarGit = true; save(); renderAll(); };
    $('cvEdit').onclick = () => { const f = $('qF'); f.hidden = !f.hidden; if (!f.hidden) $('qT').focus(); };
    $('qF').onsubmit = ev => { ev.preventDefault(); const t = $('qT').value.trim(), low = t; if (yasakBul(low)) { toast('Bu söz sohbet ahlakı filtresine takıldı.', 'red'); return; } S.me.quote = t; save(); toast('Sözün kartına eklendi.'); openCard(); };
    $('cvShop').onclick = () => { closeCard(); S.tab = 'profil'; S.sub = 'shop'; save(); renderAll(); $('main').scrollTop = 0; };
  }
}
function closeCard() { if (typeof G!=='undefined' && G) { try{G.stop&&G.stop();}catch(e){} G=null; } $('cardv').hidden = true; }
$('cardv').onclick = e => { if (e.target.id === 'cardv') closeCard(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
// ---------- Başkasının kartında: Mesaj gönder, Özel mesaj daveti, Engelle (Ali isteği 2026-12-20) ----------
// Engel sunucuda (canli-sosyal.js): mesajları gizlenir, özel sohbet ve arkadaşlık kapanır, sana yazamaz ve davet edemez.
// IRC kişisi siteden mesaj alamaz (köprü tek yönlü): Mesaj gönder ve davet kapalı, engel yalnızca bu tarayıcıda mesajlarını gizler.
function kartIslerHTML(p) {
  if (typeof CANLI !== 'undefined' && CANLI && !p.canli) return '';
  if (S.me.misafir) return '<p class="note kisl">Mesaj, davet ve engel için hesapla giriş yap.</p>';
  const d = S.dm[p.nick], irc = !!p.irc, yer = (S.gx || 'ana') === 'yeralti';
  if (irc ? (S.ircEngel || {})[p.nick] : d?.st === 'blocked') return '<div class="btns kisl"><button class="btn ghost" id="cvEng" data-is="kaldir">Engeli kaldır</button></div>';
  const ac = d?.st === 'open' && !yer;
  const dv = irc || yer ? `<button class="btn ghost" disabled>Özel mesaj daveti</button>`
    : d?.st === 'open' ? ''
    : d?.st === 'pending' ? '<button class="btn ghost" disabled>Davet gönderildi</button>'
    : d?.st === 'davet' ? '<button class="btn ghost" id="cvKabul">Davetini kabul et</button>'
    : levelOf(S.me.xp) < DM_OPEN ? `<button class="btn ghost" disabled>Özel mesaj daveti · Lv ${DM_OPEN}</button>`
    : '<button class="btn ghost" id="cvDavet">Özel mesaj daveti</button>';
  const not = irc ? 'IRC\'den bağlanıyor, siteden yazılanları göremez.' : yer ? 'Yeraltı evreninde özel mesaj kapalı.' : ac ? '' : 'Özel sohbetiniz açık değil; mesajın meydanda ona seslenerek gider.';
  return `<div class="btns kisl">${irc ? '<button class="btn" disabled>Mesaj gönder</button>' : '<button class="btn" id="cvMsg">Mesaj gönder</button>'}${dv}<button class="btn ghost" id="cvEng" data-is="engelle">Engelle</button></div>${not ? `<p class="note kisl">${not}</p>` : ''}`;
}
function kartIslerBagla(p) {
  const n = p.nick, d = S.dm[n], yeni = () => { if (!$('cardv').hidden) openCard(n); };
  if ($('cvMsg')) $('cvMsg').onclick = () => { closeCard(); if (d?.st === 'open' && (S.gx || 'ana') !== 'yeralti') { S.tab = 'mesaj'; S.dmSel = n; save(); renderAll(); } else seslen(n); };
  if ($('cvDavet')) $('cvDavet').onclick = () => Promise.resolve(inviteDM(n)).then(yeni);
  if ($('cvKabul')) $('cvKabul').onclick = () => sosyalIs('ozel/yanit', {id: d.id, kabul: true}, 'Davet kabul edildi. Mesajlar sekmesinden yazabilirsin.').then(yeni);
  const e = $('cvEng'); if (!e) return;
  e.onclick = async () => {
    const kaldir = e.dataset.is === 'kaldir';
    if (!kaldir && !confirm(`${n} engellensin mi? Mesajlarını görmezsin${p.irc ? '' : ', özel sohbetiniz kapanır ve sana yazamaz'}.`)) return;
    if (p.irc) { S.ircEngel = S.ircEngel || {}; if (kaldir) delete S.ircEngel[n]; else S.ircEngel[n] = 1; save(); toast(kaldir ? `${esc(n)} engeli kaldırıldı.` : `${esc(n)} engellendi. Mesajlarını bu tarayıcıda görmeyeceksin.`); }
    else if (CANLI) await canliEngel(n, kaldir ? 'kaldir' : 'engelle');
    else { if (kaldir) delete S.dm[n]; else { S.dm[n] = {st: 'blocked', msgs: []}; if (S.fr) delete S.fr[n]; } save(); toast(kaldir ? `${esc(n)} engeli kaldırıldı.` : `${esc(n)} engellendi. Mesajlarını görmeyeceksin, sana yazamaz (Kural 10).`); }
    if (typeof renderMain === 'function' && SAYFA === 'meydan.html') renderMain();
    yeni();
  };
}
