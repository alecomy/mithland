// ---------- Şikâyet ve şikâyet sınırı (Kural 13.1, Ali isteği 2026-12-16) ----------
// Herkesi şikâyet eden birinin şikâyetleri etkisini yitirir, asılsız şikâyetler şikâyet edenin aleyhine sayılır.
const SIKAYET_GUNLUK = 5;              // TAHMİN: günde en fazla 5 şikâyet
const SIKAYET_AYNI_KISI = 1;           // TAHMİN: aynı kişiyi günde 1 kez
const SIKAYET_YAYGIN = 4;              // TAHMİN: 24 saatte 4+ farklı kişiyi şikâyet eden "yaygın şikâyetçi" sayılır
const ASILSIZ_SINIR = 3;               // TAHMİN: 24 saatte 3 asılsız şikâyet
const SIKAYET_KILIT = 24 * 3600e3;     //   olursa şikâyet hakkı 24 saat kapanır ve ceza kademesi bir artar
const gun1 = 24 * 3600e3;
function sikayetDurum() {
  const t = now(), me = S.me;
  me.sk = (me.sk || []).filter(x => t - x.t < 7 * gun1);      // son 7 gün (Şikâyetlerim listesi); sınırlar son 24 saate bakar
  const son = me.sk.filter(x => t - x.t < gun1);              // {t, kim, ad, durum, gerekce, asilsiz}
  return {kilit: (me.skKilit || 0) > t, bugun: cget('sikayet'), kisiler: new Set(son.map(x => x.kim)).size, asilsiz: son.filter(x => x.asilsiz).length};
}
// Şikâyet sebebi. Botların kesin bakabildiği sebepler ilk incelemede karara bağlanır; ötekiler insan incelemesine gider ve asılsız sayılmaz.
const SEBEPLER = [
  ['kufur','Küfür ya da hakaret', t => { const y = yasakBul(t); return y && y.tur !== 'cinsel içerik'; }, true],
  ['cinsel','Cinsel içerik', t => { const y = yasakBul(t); return y && y.tur !== 'hafif'; }, true],
  ['kisisel','Kişisel bilgi paylaşımı', t => !!kisiselBul(t), true],
  ['spam','Reklam, link ya da dolandırıcılık', t => linkBul(t), true],
  ['tehdit','Taciz ya da tehdit', t => !!tehditBul(t), false],
  ['ayrim','Ayrımcı ya da nefret söylemi', null, false],
  ['cocuk','Reşit olmayan şüphesi', null, false],
  ['diger','Başka bir kural ihlali', null, false]
];
// Şikâyet penceresi: önce sebep seçilir
function report(msgId, mesaj) {   // mesaj: özel sohbetteki mesaj (canli-mesajlar.js)
  const m = mesaj || S.balloons.flatMap(b => b.msgs).find(x => x.id === msgId); if (!m || m.from === S.me.nick) return;
  S.reported = S.reported || {}; if (S.reported[msgId]) { toast('Bu mesajı zaten şikâyet ettin.'); return; }
  $('sheet').innerHTML = `<h2 id="shT">${esc(m.from)} kişisini şikâyet et</h2><div class="quote">“${esc(m.text || 'resim')}”</div>
    <p class="note" style="margin:0">Sebep seç. Botların kesin göremediği sebepler (tehdit, ayrımcılık, yaş şüphesi) insan incelemesine gider; bu şikâyetler asılsız sayılmaz.</p>
    <div class="crit">${SEBEPLER.map(([k, n]) => `<button data-sb="${k}">${n}</button>`).join('')}</div>
    <div class="btns"><button class="btn ghost" id="shX">Vazgeç</button></div>`;
  $('veil').hidden = false; $('shX').onclick = closeSheet;
  $('sheet').querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { closeSheet(); sikayetEt(m, b.dataset.sb); renderMain(); });
}
function sikayetEt(m, sebep) {
  if (CANLI) {   // canlı: sınırlar, ilk inceleme ve ceza sunucuda (sunucu/sikayet.js)
    if (m.gecici) { toast('Mesaj henüz gönderiliyor, biraz sonra dene.'); return; }
    api('sikayet', {mesaj: m.id, sebep}).then(r => { S.reported = S.reported || {}; S.reported[m.id] = 1; save(); toast(`${esc(r.gerekce)} (Bugün ${r.kalan} hak kaldı)`, r.sonuc === 'asilsiz' ? 'red' : 'gold'); })
      .catch(e => toast(esc(e.message), 'red'));
    return;
  }
  const d = sikayetDurum();
  if (d.kilit) { toast(`Asılsız şikâyetler yüzünden şikâyet hakkın kapalı: ${Math.ceil((S.me.skKilit - now()) / 3600e3)} saat daha.`, 'red'); return; }
  if (d.bugun >= SIKAYET_GUNLUK) { toast(`Bugünkü şikâyet hakkın doldu (günde ${SIKAYET_GUNLUK}).`, 'red'); return; }
  if (cget('sikayet', m.from) >= SIKAYET_AYNI_KISI) { toast(`${esc(m.from)} kişisini bugün zaten şikâyet ettin. Aynı kişiyi günde ${SIKAYET_AYNI_KISI} kez şikâyet edebilirsin.`, 'red'); return; }
  cinc('sikayet'); cinc('sikayet', m.from);
  const [, ad, kontrol, kesin] = SEBEPLER.find(x => x[0] === sebep);
  const kayit = {t: now(), kim: m.from, ad, metin: (m.text || 'resim').slice(0, 80), durum: 'inceleniyor', gerekce: 'Botlar ilk incelemeyi yapıyor.'}; S.me.sk.push(kayit);
  const yaygin = d.kisiler + (S.me.sk.some(x => x !== kayit && x.kim === m.from && now() - x.t < gun1) ? 0 : 1) >= SIKAYET_YAYGIN;
  const kalan = SIKAYET_GUNLUK - cget('sikayet');
  S.reported[m.id] = 1; save();
  toast(yaygin ? `Şikâyetin kayda alındı. Son 24 saatte çok sayıda kişiyi şikâyet ettiğin için düşük öncelikli inceleniyor. (Bugün ${kalan} hak kaldı)` : `Şikâyetin alındı (${esc(ad)}). Botlar kaydı inceliyor (ilk inceleme)… (Bugün ${kalan} hak kaldı)`);
  setTimeout(() => {
    const viol = kontrol ? !!kontrol(m.text || '') : false;
    const p = bot(m.from);
    if (!viol && (!kontrol || !kesin)) {   // Kural 14: insan incelemesine sıra; beklerken kimse kilitlenmez
      skGuncelle(kayit, 'insan', 'Botlar bu sebebi kesin göremez; kayıt moderatörlere gönderildi. Asılsız sayılmaz.');
      S.log.unshift({t: now(), k: 'out', txt: `Şikâyet insan incelemesinde: ${m.from} (${ad})`, calc: 'Botlar bu sebebi kesin göremez; kayıt moderatörlere gönderildi, hesap kilitlenmedi, şikâyet asılsız sayılmaz (Kural 13.1, 14)'});
      toast(`Şikâyetin moderatörlere iletildi (${esc(ad)}). Bu sebep insan gözüyle incelenir; asılsız sayılmaz.`); save(); return;
    }
    if (!viol || !p) { asilsiz(kayit, m.from); return; }
    if (yaygin) { skGuncelle(kayit, 'insan', 'Son 24 saatte çok kişiyi şikâyet ettiğin için düşük öncelikle moderatörlere bırakıldı.'); S.log.unshift({t: now(), k: 'out', txt: `Şikâyet düşük öncelikte: ${m.from}`, calc: 'Şikâyet eden son 24 saatte çok kişiyi şikâyet etti; hesaba kilit konmadı, kayıt moderatörlere bırakıldı'}); save(); return; }
    p.lock = now() + 2 * 60000; skGuncelle(kayit, 'inceleniyor', `İlk inceleme ihlal gördü (${ad}); ${m.from} karar verilene kadar kilitli.`);
    S.log.unshift({t: now(), k: 'no', txt: `${m.from} hesabına inceleme kilidi`, calc: `İlk incelemede ihlal göründü (${ad}); karar verilene kadar yazamaz (Kural 13.1)`});
    toast(`İlk inceleme ihlal gördü: ${esc(m.from)} karar verilene kadar kilitli.`, 'gold'); save();
    setTimeout(() => { p.pen = (p.pen || 0) + 1; const lv = Math.min(4, p.pen), cut = applyPenalty(lv, p); p.lock = 0;
      S.log.unshift({t: now(), k: 'no', txt: `Mahkeme kararı: ${m.from}, kademe ${lv}`, calc: KADEME[lv - 1] + (cut ? ` · −${cut} XP` : '')});
      skGuncelle(kayit, 'sonuçlandı', `Haklı bulundu. ${m.from} için kademe ${lv}: ${KADEME[lv - 1]}.`);
      toast(`Mahkeme kararı: ${esc(m.from)} için kademe ${lv} (${KADEME[lv - 1]}).`, 'gold'); save(); renderAll(); }, 6000);
  }, 1800);
}
// Asılsız şikâyet: şikâyet edenin aleyhine sayılır
function asilsiz(kayit, kim) {
  kayit.asilsiz = true; skGuncelle(kayit, 'sonuçlandı', 'İlk incelemede mesajda ihlal görünmedi; şikâyet asılsız sayıldı, hesap etkilenmedi.');
  const d = sikayetDurum();
  S.log.unshift({t: now(), k: 'out', txt: `Şikâyet kapandı: ${kim}`, calc: `İlk incelemede ihlal görünmedi, hesap etkilenmedi (Kural 13.1). Asılsız şikâyet: ${d.asilsiz}/${ASILSIZ_SINIR}`});
  if (d.asilsiz >= ASILSIZ_SINIR) {
    S.me.skKilit = now() + SIKAYET_KILIT; S.me.sk.forEach(x => x.asilsiz = false);
    const lv = Math.min(4, (S.me.pen || 0) + 1); S.me.pen = lv; const cut = applyPenalty(lv);
    S.log.unshift({t: now(), k: 'no', txt: `Asılsız şikâyet: kademe ${lv}`, calc: `24 saatte ${ASILSIZ_SINIR} asılsız şikâyet · şikâyet hakkı 24 saat kapalı · ${KADEME[lv - 1]}` + (cut ? ` · −${cut} XP` : '')});
    toast(`İlk inceleme: ${esc(kim)} mesajında ihlal yok. 24 saatte ${ASILSIZ_SINIR}. asılsız şikâyetin: şikâyet hakkın 24 saat kapandı, ceza kademe ${lv} (${KADEME[lv - 1]}).`, 'red');
  } else toast(`İlk inceleme: ${esc(kim)} mesajında ihlal görünmedi, şikâyet kapandı. Asılsız şikâyet ${d.asilsiz}/${ASILSIZ_SINIR}.`);
  save(); renderAll();
}
