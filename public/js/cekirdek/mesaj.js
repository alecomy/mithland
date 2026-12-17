// ---------- Mesaj gönderme ----------
// ekle(): mesajı balona koyar, konusunu okur (konu-oku.js); Genel akışa eklendiyse balon eşiğini kontrol eder
function ekle(b, m) {
  if (!m.sys && bot(m.from) && !bot(m.from).canli && !botTemiz(m.from, m.text, m.t)) return null;   // botlar da aynı kurallara uyar (denetim.js)
  m.id = 'm' + (S.seq++); m.t = m.t || now();
  if (!m.sys && m.k === undefined) m.k = konuOku(m, b.gx || 'ana');
  b.msgs.push(m);
  const cap = b.genel ? 150 : 80; if (b.msgs.length > cap) b.msgs.splice(0, b.msgs.length - cap);
  if (b.genel) balonKontrol(b);
  return m;
}
function post(b, m) {
  if (!ekle(b, m)) return null;
  save(); if (S.tab === 'meydan') renderMain(); renderHead();
  return m;
}
function sysNote(b, text, warn) { b.msgs.push({id:'m'+(S.seq++), sys:true, warn, text, t:now(), only:true}); }
