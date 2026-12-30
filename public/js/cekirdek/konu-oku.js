// ---------- Genel akış ve konu balonu bulma (Kural 8, Ali kararı) ----------
// Meydanda hazır balon yok. Herkes önce Genel akışta konuşur; aynı konuyu yeterince kişi konuşunca balon açılır.
// Canlıda konuyu sunucu okur ve balonu sunucu açar (sunucu/meydan.js). Deneme kopyasının kuralları: konu-deneme.js.
const hedefB = (k, gx) => k ? S.balloons.find(b => !b.closed && !b.genel && b.topic === k && (b.gx || 'ana') === (gx || S.gx || 'ana')) : null;
// Galaksinin Genel akışı (her galakside bir tane, hiç kapanmaz)
function genelB(gx) {
  gx = gx || S.gx || 'ana';
  let g = S.balloons.find(b => b.genel && b.gx === gx);
  if (!g) { g = {id: 'g-' + gx, gx, genel: true, title: 'Genel', opened: now(), msgs: []}; S.balloons.push(g); }
  S.conv = S.conv || {};
  if (!S.conv[gx]) { S.conv[gx] = []; if (!(typeof CANLI !== 'undefined' && CANLI)) tohumla(gx); }
  return g;
}
