// ---------- Mesaj gönderme ----------
// ekle(): mesajı balona koyar, konusunu okur (konu-oku.js); Genel akışa eklendiyse balon eşiğini kontrol eder
function ekle(b, m) {
  if (!CANLI && !m.sys && bot(m.from) && !bot(m.from).canli && !botTemiz(m.from, m.text, m.t)) return null;   // botlar da aynı kurallara uyar (denetim.js)
  m.id = 'm' + (S.seq++); m.t = m.t || now();
  if (!CANLI && !m.sys && m.k === undefined) m.k = konuOku(m, b.gx || 'ana');
  b.msgs.push(m);
  const cap = b.genel ? 150 : 80; if (b.msgs.length > cap) b.msgs.splice(0, b.msgs.length - cap);
  if (b.genel && !CANLI) balonKontrol(b);   // canlıda balonu sunucu açar
  return m;
}
function post(b, m) {
  if (!ekle(b, m)) return null;
  save(); if (S.tab === 'meydan') renderMain(); renderHead();
  return m;
}
function sysNote(b, text, warn) { b.msgs.push({id:'m'+(S.seq++), sys:true, warn, text, t:now(), only:true}); }
// Alıntı: mesajın ilk 6 kelimesi (Yanıtla ve bot cevapları). Canlıda da kullanılır, bu yüzden bot-zeka.js'te değil burada.
const alintiAl = text => { const w = text.replace(/\s+/g, ' ').trim().split(' '); return w.slice(0, Math.min(w.length, 6)).join(' ').replace(/[?!.,]+$/, '') + (w.length > 6 ? '…' : ''); };
