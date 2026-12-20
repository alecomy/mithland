// ---------- Meydan: @ ile isim önerisi (Ali isteği 2026-12-20, bilgisayar ve mobil aynı) ----------
// Satırın başında ya da bir boşluktan sonra @ yazılınca şu an kanalda olan kişiler (IRC'dekiler dahil) önerilir.
// @'den sonra yazılan harfler listeyi daraltır ("@za" → Zafer, zapata). Öneriler yalnızca @ ile açılır, her kelimede çıkmaz.
// Boşluk ya da Enter işaretli kişiyi seçer (açılışta ilk kişi): "@za" yerine "zapata, " yazılır, yazmaya virgülden sonra devam edilir.
// Bilgisayarda oklar ya da Tab işareti gezdirir, Esc kapatır; dokunarak da seçilir. Eşleşme yoksa ya da @'den sonra harf yoksa boşluk normal boşluktur.
// Öneride en son konuşan kişi önce gelir. Yalnızca tarayıcıda çalışır, sunucuya hiçbir şey göndermez.
const tKatla = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/\u0307/g, '').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
const T_EN_COK = 8;   // menüde en fazla kaç kişi
let TAM = null;   // açık menü: {adlar, i, kok}
function tKanaldakiler() {
  const adlar = CANLI ? (S.canliKisiler || []) : S.bots.map(b => b.nick), son = {};
  [genelB(), ...openB()].forEach(b => b.msgs.forEach(m => { if (!m.sys && m.from && m.t > (son[m.from] || 0)) son[m.from] = m.t; }));
  return [...new Set(adlar)].filter(n => n && n !== S.me.nick)
    .sort((a, b) => (son[b] || 0) - (son[a] || 0) || a.localeCompare(b, 'tr'));
}
// İmlecin önündeki "@kök" ({bas, son, kok}); bosluk: sonunda yeni yazılmış tek boşluk olsun
function tAt(bosluk) {
  const inp = $('txt'), son = inp.selectionStart ?? inp.value.length;
  const m = inp.value.slice(0, son).match(bosluk ? /(^|\s)@([^\s@,]*) $/u : /(^|\s)@([^\s@,]*)$/u);
  return m ? {bas: son - m[2].length - 1 - (bosluk ? 1 : 0), son, kok: m[2]} : null;
}
const tEslesen = kok => { const kk = tKatla(kok); return tKanaldakiler().filter(n => tKatla(n).startsWith(kk)).slice(0, T_EN_COK); };
function tYaz(n, k) {
  const inp = $('txt'); tKapat(); k = k || tAt(false); if (!k) return;
  const ek = n + ', ', sonra = inp.value.slice(k.son).replace(/^[\s,]+/, '');
  inp.value = inp.value.slice(0, k.bas) + ek + sonra;
  const yer = k.bas + ek.length; inp.setSelectionRange(yer, yer); inp.focus();
}
function tKapat() { if (!TAM) return; TAM = null; $('bahisL').hidden = true; $('bahisL').innerHTML = ''; }
function tCiz() {
  const L = $('bahisL');
  L.innerHTML = TAM.adlar.map((n, i) => `<button type="button" class="${i === TAM.i ? 'secili' : ''}" aria-selected="${i === TAM.i}" data-tam="${esc(n)}">${esc(n)}</button>`).join('');
  L.hidden = false;
  L.querySelectorAll('[data-tam]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => tYaz(b.dataset.tam); });
}
// Her harfte: @ ile başlayan kelime varsa listeyi göster ya da daralt. @'li kelimeden hemen sonra boşluk yazıldıysa seçim yap.
$('txt').addEventListener('input', () => {
  const b = tAt(true);
  if (b && TAM && b.kok && TAM.kok === b.kok) return tYaz(TAM.adlar[TAM.i], b);   // boşluk = seçim (mobil klavyeler de bu yoldan)
  const k = tAt(false), adlar = k ? tEslesen(k.kok) : [];
  if (!adlar.length) return tKapat();
  TAM = {adlar, i: 0, kok: k.kok}; tCiz();
});
$('txt').addEventListener('keydown', e => {
  if (!TAM || e.isComposing) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Tab') {
    e.preventDefault(); const n = TAM.adlar.length;
    TAM.i = (TAM.i + ((e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) ? n - 1 : 1)) % n; tCiz();
  } else if (e.key === 'Enter') { e.preventDefault(); tYaz(TAM.adlar[TAM.i]); }
  else if (e.key === 'Escape') { e.preventDefault(); tKapat(); }
});
// Menü açıkken gönderme (bazı mobil klavyelerde Enter doğrudan formu gönderir): mesaj gitmez, işaretli kişi seçilir
document.addEventListener('submit', e => {
  if (e.target !== $('form') || !TAM) return;
  e.preventDefault(); e.stopImmediatePropagation(); tYaz(TAM.adlar[TAM.i]);
}, true);
$('txt').addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $('txt')) tKapat(); }, 150));
