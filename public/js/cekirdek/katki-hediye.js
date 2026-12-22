// ---------- Katkı ve çekim gücü (Kural 9) ----------
const KATKI_XP = 5, CEKIM_XP = 10, KC_DAILY = 100;   // TAHMİN
function kcBonus(kind, b, who) {
  const used = cget('kc', S.me.nick); if (used >= KC_DAILY) return;
  const xp = Math.min(kind === 'cekim' ? CEKIM_XP : KATKI_XP, KC_DAILY - used);
  for (let i = 0; i < xp; i++) cinc('kc', S.me.nick);
  addXP(S.me.nick, xp);
  S.kc = S.kc || {}; S.kc[S.me.nick] = (S.kc[S.me.nick] || 0) + xp;
  if (kind === 'cekim') { S.kcNew = S.kcNew || {}; S.kcNew[S.me.nick] = (S.kcNew[S.me.nick] || 0) + 1; }
  S.log.unshift({t: now(), k: 'in', txt: kind === 'cekim' ? `Çekim gücü: ${who} “${b.title}” balonuna katıldı` : `Katkı payı: ${who} sana cevap verdi`, calc: `+${xp} XP (Kural 9, günde en fazla ${KC_DAILY})`});
  toast(kind === 'cekim' ? `Çekim gücü: ${esc(who)} senin mesajınla balona katıldı · <b>+${xp} XP</b>` : `Katkı payı: sohbeti sürdürdün · <b>+${xp} XP</b>`, 'gold');
}

// Katkı payı yalnızca anlamlı mesaja (4+ kelime) ve aynı balonda 10 dakikada bir verilir (TAHMİN): çok yazmak puan getirmez
const KATKI_KELIME = 4, KATKI_ARA = 10 * 60000;
function katkiUygun(b, text) {
  S.kcSon = S.kcSon || {};
  if (text.trim().split(/\s+/).length < KATKI_KELIME || now() - (S.kcSon[b.id] || 0) < KATKI_ARA) return false;
  S.kcSon[b.id] = now(); return true;
}

// ---------- Resim (Kural 11: Lv 15) ve hediye (Lv 11) ----------
const IMG_LV = 15, GIFT_LV = 11;
const MEYDAN_RESIM = false;   // Meydanda resim gönderme kapalı, yalnızca özel mesajda (Ali isteği 2026-12-20). Açmak için true yap.
const GIFTS = [['cicek','Galaktik çiçek','🌸',10],['yildiz','Parlak yıldız','⭐',20],['kuyruk','Kuyruklu yıldız','☄️',40]];   // TAHMİN fiyatlar
function pickImage(cb, ozel) {   // ozel: özel sohbet resmi (canlıda sunucuya gider)
  if (levelOf(S.me.xp) < IMG_LV) { toast(`Resim gönderme level ${IMG_LV}'te açılır.`, 'red'); return; }
  const br = blockReason(); if (br) { toast(esc(br), 'red'); return; }
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
  f.onchange = () => { const file = f.files[0]; if (!file) return; const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 320 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      if (!(CANLI && ozel)) toast('Resim ilk incelemeden geçti (denemede otomatik onay; gerçekte Kural 5 incelemesi).'); cb(c.toDataURL('image/jpeg', .7)); };
    img.onerror = () => toast('Bu dosya açılamadı.', 'red'); img.src = url; };
  f.click();
}
