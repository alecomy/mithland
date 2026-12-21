// ---------- Oyunlar ve skor tablosu (Kural 16: oyunlar yıldız tozu verir, XP vermez) ----------
const GAMES = [   // [id, ad, açıklama, örnek ortalama, en yüksek, kazanma eşiği, iki kişilik, skorsuz]
  ['toz','Yıldız tozu toplama','20 saniyede beliren yıldızlara dokun. Her yıldız 1 puan.', 22, 60, 15, false],
  ['kelime','Kelime yağmuru','30 saniyede ekrandaki galaktik kelimeleri doğru yaz.', 9, 30, 8, false],
  ['bilmece','Galaksi bilmecesi','6 soru: evrenin kuralları ve uzay. Her soruya 12 saniye.', 4, 6, 4, false],
  ['kosu','Asteroit koşusu','Karakterin koşar; dokun ya da boşluğa bas, asteroitlerin üstünden zıpla.', 600, 5000, 500, false],
  ['kirici','Nebula kırıcı','Kalkanınla kuyruklu yıldızı sektir, nebuladaki kristalleri kır. 3 canın var, her kristal 1 puan.', 20, 48, 30, false],
  ['cark','Yörünge çarkı','Dönen çarkı doğru anda durdur, okun gösterdiği dilimin puanını al. 5 tur, her turda çark hızlanır.', 18, 50, 25, false],
  ['pong','Meteor düellosu','İki kişilik: kalkanınla meteoru rakibin tarafına sektir, 5 sayı alan kazanır. Skor: kazandığın düello sayısı.', 6, 99, 1, true],
  ['cizim','Çiz ve bil','İki kişilik: sen çizersin rakip şıklardan bilir, sonra o çizer sen bilirsin. 4 tur.', 2, 4, 3, true],
  ['slot','Şanslı Yonca','Slot makinesi: günde 10 çevirme hakkın var. 5 hatta eşleşen semboller kadar yıldız tozu hesabına eklenir. Gerçek para yok.', 0, 0, 0, false, true]   // Ali isteği 2026-12-21 (slot-3900): skor tablosunda yok; toz sunucudan gelir (sunucu/slot.js), günlük oyun tozu sınırına sayılmaz
];
const SKORLU_OYUNLAR = GAMES.filter(x => !x[7]);   // skor tablosu ve karakter kartı yalnızca bunları gösterir
const GAME_DUST_PLAY = 5, GAME_DUST_WIN = 15, GAME_DUST_DAILY = 60;   // Ali onayı: oyunlar toz verir, günde en fazla 60
const SIM_NAMES = ['Yolcu_17','Sirius','Atlas','Lumen','Vega','Kuzgun','Defne','Rigel','Ece_42','Orion','Lara','Deniz','Pusula','Kayra','Altair','Nehir','Zehra','Tuna'];
const gStat = k => { S.me.g = S.me.g || {}; return S.me.g[k] = S.me.g[k] || {plays: 0, best: 0, sum: 0, wins: 0}; };
function simBoard(g) {
  if (!S.sim) {
    let seed = 11; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    S.sim = [...S.bots.map(b => ({nick: b.nick, race: b.race, av: b.av, bot: true})), ...SIM_NAMES.map((n, i) => ({nick: n, race: ['insan','elf','kadim'][i % 3], av: i % 5, L: 1 + Math.floor(rr() * 30)}))]
      .map(p => ({...p, sc: Object.fromEntries(SKORLU_OYUNLAR.map(([k]) => [k, rr()]))}));
  }
  const gm = GAMES.find(x => x[0] === g), mean = gm[3], mx = gm[4];
  const rows = S.sim.map(p => { const L = p.bot ? levelOf(bot(p.nick).xp) : p.L; return {...p, L, score: Math.min(mx, Math.round(mean * (.45 + L / 45 + (p.sc[g] ?? (p.nick.length * 37 % 100) / 100) * .5)))}; });
  const st = S.me && S.me.g && S.me.g[g];
  if (st && st.plays) rows.push({nick: S.me.nick, race: S.me.race, av: S.me.av, L: levelOf(S.me.xp), score: g === 'pong' ? st.wins : st.best, me: true});
  return rows.sort((a, b) => b.score - a.score || (a.me ? -1 : 0));
}
