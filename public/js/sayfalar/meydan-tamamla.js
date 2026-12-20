// ---------- Meydan: Tab ile isim tamamlama (Ali isteği 2026-12-20) ----------
// Yazarken Tab'a basınca imlecin önündeki kelimeyle başlayan, şu an kanalda olan kişiler (IRC'dekiler dahil) önerilir.
// Tek kişi çıkarsa kelime seçim beklemeden "isim, " olur ("za" → "zapata, "). Birden çok kişi çıkarsa menü açılır:
// Tab ya da oklar seçimi gezdirir, Enter seçili kişiyi (açılışta ilk kişi) yazar, Esc kapatır, yazmaya devam etmek listeyi daraltır.
// "@za" ile başlayan kelime "@zapata " olur. Öneride en son konuşan kişi önce gelir.
// Yalnızca tarayıcıda çalışır, sunucuya hiçbir şey göndermez. Eski "Seslen" düğmesi meydandakiler listesinden kaldırıldı.
const tKatla = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/\u0307/g, '').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
let TAM = null;   // açık menü: {adlar, i}
function tKanaldakiler() {
  const adlar = CANLI ? (S.canliKisiler || []) : S.bots.map(b => b.nick), son = {};
  [genelB(), ...openB()].forEach(b => b.msgs.forEach(m => { if (!m.sys && m.from && m.t > (son[m.from] || 0)) son[m.from] = m.t; }));
  return [...new Set(adlar)].filter(n => n && n !== S.me.nick)
    .sort((a, b) => (son[b] || 0) - (son[a] || 0) || a.localeCompare(b, 'tr'));
}
// İmlecin önündeki kelime: {bas, son, at, kok}
function tKelime() {
  const inp = $('txt'), son = inp.selectionStart ?? inp.value.length, m = inp.value.slice(0, son).match(/(^|\s)(@?)([^\s@,]+)$/u);
  return m ? {bas: son - m[2].length - m[3].length, son, at: !!m[2], kok: m[3]} : null;
}
function tEslesen(k) { const kk = tKatla(k.kok); return tKanaldakiler().filter(n => tKatla(n).startsWith(kk)); }
function tYaz(n) {
  const inp = $('txt'), k = tKelime(); tKapat(); if (!k) return;
  const ek = k.at ? '@' + n + ' ' : n + ', ', sonra = inp.value.slice(k.son).replace(/^[\s,]+/, '');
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
$('txt').addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (TAM && (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault(); const n = TAM.adlar.length;
    TAM.i = (TAM.i + ((e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) ? n - 1 : 1)) % n; tCiz(); return;
  }
  if (TAM && e.key === 'Enter') { e.preventDefault(); tYaz(TAM.adlar[TAM.i]); return; }
  if (TAM && e.key === 'Escape') { e.preventDefault(); tKapat(); return; }
  if (e.key !== 'Tab' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
  const k = tKelime(); if (!k) return;   // boş satırda Tab eskisi gibi çalışır
  e.preventDefault();
  const adlar = tEslesen(k);
  if (adlar.length === 1) tYaz(adlar[0]);
  else if (adlar.length > 1) { TAM = {adlar, i: 0}; tCiz(); }
});
// Menü açıkken yazmaya devam edilirse liste daralır; eşleşen kalmazsa kapanır
$('txt').addEventListener('input', () => {
  if (!TAM) return;
  const k = tKelime(), adlar = k ? tEslesen(k) : [];
  if (!adlar.length) return tKapat();
  TAM = {adlar, i: 0}; tCiz();
});
$('txt').addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $('txt')) tKapat(); }, 150));
$('form').addEventListener('submit', tKapat);
