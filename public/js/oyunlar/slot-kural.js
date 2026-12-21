// ---------- Slot "Şanslı Yonca": kurallar, ödemeler ve günlük hak ----------
// Oyun her gün SLOT_HAK kadar yıldız tozu verir. Bahis yalnızca bu haktan düşer, oyuncunun kendi tozuna dokunmaz.
// Kazanılan toz doğrudan oyuncunun yıldız tozuna eklenir. XP vermez (Kural 16). Kullanılmayan hak ertesi güne kalmaz.
const SLOT_HAK = 100;                 // Ali kararı: günlük 100 yıldız tozu
const SLOT_BAHIS = [5, 10, 25];       // TAHMİN: 5 hatta bölünür, bu yüzden 5'in katı olmalı
const SLOT = {};                      // slot dosyalarının ortak alanı

(() => {
  // C kiraz, L limon, G üzüm, B çan, S yıldız, 7 yedi, D elmas, K yonca. Her makara 32 duraklı sabit bir şerit.
  const SERIT = ['LCGBLSCGLB7CLGSBCLGDLBCGSL7GCBSK', 'GLCBGSLC7LGBCLSGCKLBGCSLB7CLGDBS', 'CLBGL7CGSLCBLGKCLSGBLCDGBSLCG7SB'];
  const N = SLOT.DURAK = 32;
  SLOT.UC = {K: 2000, D: 1000, 7: 300, S: 75, B: 40, G: 18, L: 12, C: 10};   // üçlü: hat bahsinin katı
  SLOT.IKI = {K: 5, C: 2};                                                   // hattın herhangi iki yerinde
  SLOT.AD = {K: 'yonca', D: 'elmas', 7: 'yedi', S: 'yıldız', B: 'çan', G: 'üzüm', L: 'limon', C: 'kiraz'};
  SLOT.HAT = [[0, 0, 0], [-1, -1, -1], [1, 1, 1], [-1, 0, 1], [1, 0, -1]];   // satır: -1 üst, 0 orta, 1 alt
  SLOT.mod = (a, n) => ((a % n) + n) % n;
  SLOT.sembol = (makara, durak) => SERIT[makara][SLOT.mod(durak, N)];
  SLOT.rastgele = () => crypto.getRandomValues(new Uint32Array(1))[0] % N;   // 2^32, 32'ye tam bölünür: her durak eşit olasılıkta

  // Üç durağın kazanan hatları
  SLOT.hesapla = duraklar => {
    const w = [];
    SLOT.HAT.forEach((satir, hat) => {
      const s = satir.map((r, i) => SLOT.sembol(i, duraklar[i] + r));
      if (s[0] === s[1] && s[1] === s[2]) { w.push({hat, s: s[0], yer: [0, 1, 2], kat: SLOT.UC[s[0]]}); return; }
      for (const k in SLOT.IKI) { const yer = [0, 1, 2].filter(i => s[i] === k); if (yer.length === 2) w.push({hat, s: k, yer, kat: SLOT.IKI[k]}); }
    });
    return w;
  };
  // Olası 32.768 sonucun tamamından geri ödeme oranı
  SLOT.oran = () => {
    let t = 0;
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) for (let c = 0; c < N; c++) for (const x of SLOT.hesapla([a, b, c])) t += x.kat;
    return t / (N ** 3 * SLOT.HAT.length);
  };
  // Bugünün hakkı: gün değişince kendiliğinden yenilenir
  SLOT.gun = () => (S.slot && S.slot.day === S.day) ? S.slot : (S.slot = {day: S.day, hak: SLOT_HAK, kazanc: 0});
  // Bir turu oynar ve sonucu hemen kaydeder (sayfa dönüş sırasında kapansa da kazanç kaybolmaz)
  SLOT.oyna = bahis => {
    const g = SLOT.gun(); if (g.hak < bahis) return null;
    const duraklar = [0, 1, 2].map(SLOT.rastgele), hatlar = SLOT.hesapla(duraklar);
    const kazanc = hatlar.reduce((t, w) => t + w.kat, 0) * bahis / SLOT.HAT.length;
    g.hak -= bahis; g.kazanc += kazanc; S.me.dust += kazanc;
    const st = gStat('slot'); st.plays++; st.sum += kazanc; if (kazanc) st.wins++; st.best = Math.max(st.best, kazanc);
    if (kazanc) S.log.unshift({t: now(), k: 'in', txt: `Şanslı Yonca: ${hatlar.length} hat kazandı`, calc: `+${kazanc} yıldız tozu`});
    gorevIsle('oyun'); saveNow();
    return {duraklar, hatlar, kazanc};
  };
})();
