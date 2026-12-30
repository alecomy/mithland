// ---------- Canlı meydan: her galaksi bir oda (Durable Object + WebSocket) ----------
// Giriş yapan herkes aynı odaya bağlanır, mesajlar herkese aynı anda gider. Bot yok.
// Oda son mesajları ve balonları kendi küçük veritabanında (SQLite) tutar; her mesaj puanlanabilsin diye D1'e de yazılır.
// Balon kuralı (Ali kararı): Genel akışta aynı konuyu son 60 dakikada KONU_ESIK (şimdilik 2) farklı kişi konuşunca o konunun balonu açılır.
import {DurableObject} from 'cloudflare:workers';
import {denetle, denetimSonuc} from './denetim.js';
import {xpFor, GP_PER_LEVEL, ILK_TOZ} from './kurallar.js';
import {ilkMesajTozu} from './toz.js';
import {cezaSuresi, YERALTI} from './ceza.js';
import {KONULAR} from './uretilen/konular.js';
import {sayacArt, gunSay} from './ilerleme.js';
// Kalıcı varlık (ilerleme modülü, Ali isteği 2026-12-18): yeteneği olan kişi çıkınca kademesine göre bir süre "uzakta" görünür.
// Ona seslenen ya da yanıt veren mesajlar "bekleyen" tablosunda saklanır, döndüğünde tek seferde iletilir.

const KONU_ESIK = 2, KONU_PENCERE = 60 * 60e3;     // Ali kararı (2026-12-17, deneme süresi): 2 kişi yeterli. İstemcideki konular.js ile aynı
const BALON_OMUR = 4 * 3600e3;                     // hiç yazılmazsa 4 saatte kapanır (çok konuşulduysa 8 saate kadar uzar)
const GENEL_SAKLA = 150, BALON_SAKLA = 80, TOPLAM_SAKLA = 1000;
const AKIS = {aralik: 2000, pencere: 30000, sinir: 5, tekrar: 120000};   // TAHMİN: deneme kopyasındaki denetim.js ile aynı
const ozet = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) | 0; return h.toString(36) + ':' + s.length; };
const id = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const TEPKILER = ['👍', '😂', '😮', '👏', '🔥'];   // istemcideki meydan-etkilesim.js TEPKILER ile aynı (✅ ❤️ puan emojisidir, /api/puan'dan gelir)

const konuBaslik = k => (KONULAR.find(x => x.id === k) || {}).title || '';

export class Meydan extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS mesaj (id TEXT PRIMARY KEY, hesap TEXT, nick TEXT, irk TEXT, av INTEGER, xp INTEGER,
      metin TEXT, t INTEGER, k TEXT, balon TEXT, yanit TEXT)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS mesaj_balon ON mesaj(balon, t)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS balon (id TEXT PRIMARY KEY, k TEXT, baslik TEXT, acilis INTEGER, kapali INTEGER DEFAULT 0)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS uzakta (hesap TEXT PRIMARY KEY, nick TEXT, irk TEXT, av INTEGER, xp INTEGER, unvan TEXT, notu TEXT, bitis INTEGER, sinir INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bekleyen (id TEXT PRIMARY KEY, hesap TEXT, veri TEXT, t INTEGER)`);
    // IRC köprüsü: kanalda olanlar tek satırda (JSON). Ücretsiz planda günlük yazma sınırı var: liste her değiştiğinde
    // satır satır silip yazmak sınırı doldurdu (2026-12-19), bu yüzden tek satır ve yalnızca değişince ya da 5 dakikada bir yazılır.
    this.sql.exec(`CREATE TABLE IF NOT EXISTS irc_liste (id INTEGER PRIMARY KEY, nickler TEXT, t INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS irc_xp (nick_k TEXT PRIMARY KEY, xp INTEGER)`);   // IRC kişilerinin XP'si (asıl kaydı D1 irc_xp)
    // Emoji tepkileri (Ali isteği 2026-12-22): herkes görür, yanında sayaç. Kişi başına mesaj başına tek emoji (tepki ya da puan).
    // Puan emojileri (✅ ❤️) anonim sayılır: kimin verdiği yazılmaz (Kural 1), yalnızca sayı görünür.
    // Meydan süsleri (2026-12-22): mesajı yazanın o anki görünen süsleri (JSON). Eski odalarda sütun sonradan eklenir.
    try { this.sql.exec(`ALTER TABLE mesaj ADD COLUMN sus TEXT`); } catch (e) {}
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tepki (mesaj TEXT NOT NULL, kim TEXT NOT NULL, nick TEXT, emoji TEXT NOT NULL, anonim INTEGER NOT NULL DEFAULT 0, t INTEGER, PRIMARY KEY (mesaj, kim))`);
  }

  // Yeni bağlantı (Worker oturumu doğruladı, kim olduğunu x-kim başlığında yolladı)
  async fetch(istek) {
    const u = new URL(istek.url);
    const is = istek.headers.get('x-is');
    if (is === 'bildir') return this.bildir(await istek.json());   // IRC kişisi puan aldıysa da buraya gelir (hesap 'irc:...')
    if (is === 'irc') return this.irc(await istek.json());
    if (is === 'puan-tepki') return Response.json(this.puanTepki(await istek.json()));
    if (is === 'sayi') return Response.json({kisi: this.kisiler().filter(k => !k.uzakta).length});   // açılış ve Keşfet: şu an burada kaç kişi var
    if (istek.headers.get('upgrade') !== 'websocket') return Response.json({ok: true, mesaj: this.sql.exec('SELECT COUNT(*) AS n FROM mesaj').one().n, bagli: this.ctx.getWebSockets().length});
    const kim = JSON.parse(decodeURIComponent(istek.headers.get('x-kim') || '%7B%7D'));
    const gx = u.searchParams.get('gx') || 'ana';
    const [istemci, sunucu] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(sunucu);
    sunucu.serializeAttachment({...kim, gx, gonderim: []});
    sunucu.send(JSON.stringify(this.durum(kim, gx)));
    if (kim.hesap) {   // döndü: uzakta kaydı biter, bekleyen mesajlar iletilir
      this.sql.exec(`DELETE FROM uzakta WHERE hesap = ?`, kim.hesap);
      const bek = this.sql.exec(`SELECT veri FROM bekleyen WHERE hesap = ? ORDER BY t`, kim.hesap).toArray().map(r => JSON.parse(r.veri));
      if (bek.length) { sunucu.send(JSON.stringify({tip: 'bekleyen', mesajlar: bek})); this.sql.exec(`DELETE FROM bekleyen WHERE hesap = ?`, kim.hesap); }
      this.ctx.waitUntil(gunSay(this.env.DB, kim.hesap));
      // Arkadaşları için çevrimiçi ve hangi galakside (sosyal.js). Yalnızca bağlanınca ve son sekme kapanınca yazılır.
      this.ctx.waitUntil(this.env.DB.prepare(`INSERT INTO cevrimici (hesap_id, gx, t) VALUES (?, ?, ?) ON CONFLICT(hesap_id) DO UPDATE SET gx = excluded.gx, t = excluded.t`).bind(kim.hesap, gx, Date.now()).run().catch(() => {}));
    }
    this.kisilerYay();
    return new Response(null, {status: 101, webSocket: istemci});
  }

  mesajlar(balon, n) {
    return this.tepkiEkle(this.sql.exec(`SELECT * FROM (SELECT * FROM mesaj WHERE balon = ? ORDER BY t DESC LIMIT ?) ORDER BY t`, balon, n).toArray().map(disari));
  }
  // Mesajlara tepkileri ekle: tep = {emoji: [nick, ...]}, anon = {emoji: sayı} (puan emojileri)
  tepkiEkle(liste) {
    if (!liste.length) return liste;
    const ids = new Map(liste.map(m => [m.id, m]));
    for (const r of this.sql.exec(`SELECT mesaj, nick, emoji, anonim FROM tepki WHERE mesaj IN (SELECT id FROM mesaj WHERE balon = (SELECT balon FROM mesaj WHERE id = ?)) ORDER BY t`, liste[0].id).toArray()) {
      const m = ids.get(r.mesaj); if (!m) continue;
      if (r.anonim) { m.anon = m.anon || {}; m.anon[r.emoji] = (m.anon[r.emoji] || 0) + 1; }
      else { m.tep = m.tep || {}; (m.tep[r.emoji] = m.tep[r.emoji] || []).push(r.nick); }
    }
    return liste;
  }
  // Emoji tepkisi (canlı): herkes görür. Kendi mesajına verilmez; aynı mesaja ikinci emoji (tepki ya da puan) verilmez.
  async tepkiAl(ws, a, v) {
    const geri = text => ws.send(JSON.stringify({tip: 'tepkiHata', mesaj: v.mesaj, emoji: v.emoji, text}));
    if (a.misafir) return geri('Emoji vermek için kayıt ol.');
    const emoji = String(v.emoji || '');
    if (!TEPKILER.includes(emoji)) return geri('Bu emoji verilemez.');
    const m = this.sql.exec(`SELECT id, hesap FROM mesaj WHERE id = ?`, String(v.mesaj || '')).toArray()[0];
    if (!m) return geri('Mesaj bulunamadı.');
    if (m.hesap === a.hesap) return geri('Kendi mesajına emoji gönderemezsin.');
    // Bu mesaja puan (✅ ❤️) verdiyse tepki veremez (tek emoji kuralı). Puan D1'de; oda kaydı da kontrol edilir.
    const puan = await this.env.DB.prepare('SELECT 1 FROM puan WHERE veren = ? AND mesaj = ?').bind(a.hesap, m.id).first().catch(() => null);
    if (puan) return geri('Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.');
    const yazilan = this.sql.exec(`INSERT OR IGNORE INTO tepki (mesaj, kim, nick, emoji, anonim, t) VALUES (?, ?, ?, ?, 0, ?)`, m.id, a.hesap, a.nick, emoji, Date.now()).rowsWritten;
    if (!yazilan) return geri('Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.');
    this.yay({tip: 'tepki', mesaj: m.id, emoji, nick: a.nick}, ws);
  }
  // Worker'dan (/api/puan): puan emojisi için yer ayır, puan olmazsa bırak, olursa herkese yay (anonim sayaç)
  puanTepki(v) {
    const mesaj = String(v.mesaj || ''), kim = String(v.hesap || ''), emoji = String(v.emoji || '');
    if (v.is === 'ayir') {
      if (!this.sql.exec(`SELECT 1 FROM mesaj WHERE id = ?`, mesaj).toArray().length) return {ok: true, yok: true};   // mesaj odadan silinmiş: sınır yalnızca D1'de
      const n = this.sql.exec(`INSERT OR IGNORE INTO tepki (mesaj, kim, nick, emoji, anonim, t) VALUES (?, ?, NULL, ?, 1, ?)`, mesaj, kim, emoji, Date.now()).rowsWritten;
      return n ? {ok: true} : {ok: false, hata: 'Bu mesaja emoji verdin. Her mesaja bir emoji verilir ve değiştirilemez.'};
    }
    if (v.is === 'birak') { this.sql.exec(`DELETE FROM tepki WHERE mesaj = ? AND kim = ? AND anonim = 1`, mesaj, kim); return {ok: true}; }
    if (v.is === 'yay') { this.yay({tip: 'tepki', mesaj, emoji, nick: null}); return {ok: true}; }
    return {ok: false};
  }
  // Eski mesajları ve onların tepkilerini sil (oda en fazla TOPLAM_SAKLA mesaj tutar)
  kirp() {
    this.sql.exec(`DELETE FROM mesaj WHERE id IN (SELECT id FROM mesaj ORDER BY t DESC LIMIT -1 OFFSET ?)`, TOPLAM_SAKLA);
    this.sql.exec(`DELETE FROM tepki WHERE mesaj NOT IN (SELECT id FROM mesaj)`);
  }
  // Balon açık mı? İstemcideki life() ile aynı hesap
  acikMi(b, simdi = Date.now()) {
    if (b.kapali) return false;
    const son = this.sql.exec(`SELECT nick, t FROM mesaj WHERE balon = ? AND t > ?`, b.id, simdi - 3600e3).toArray();
    const sonT = this.sql.exec(`SELECT MAX(t) AS t FROM mesaj WHERE balon = ?`, b.id).one().t || b.acilis;
    const ses = new Set(son.map(m => m.nick)).size;
    const omur = BALON_OMUR * (1 + Math.min(1, son.length / 20 + Math.max(0, ses - 1) / 10));
    if (simdi - sonT < omur) return true;
    this.sql.exec(`UPDATE balon SET kapali = 1 WHERE id = ?`, b.id);
    return false;
  }
  acikBalonlar() { return this.sql.exec(`SELECT * FROM balon WHERE kapali = 0`).toArray().filter(b => this.acikMi(b)); }

  durum(kim, gx) {
    return {tip: 'durum', gx, sen: kim.misafir ? null : {xp: kim.xp}, ceza: kim.ceza || null,
      genel: this.mesajlar('genel', GENEL_SAKLA),
      balonlar: this.acikBalonlar().map(b => ({id: b.id, k: b.k, baslik: b.baslik, acilis: b.acilis, msgs: this.mesajlar(b.id, BALON_SAKLA)})),
      kisiler: this.kisiler()};
  }
  kisiler(haric) {
    const gor = new Map();
    for (const ws of this.ctx.getWebSockets()) { if (ws === haric) continue; const a = ws.deserializeAttachment(); if (a && !a.misafir) gor.set(a.hesap, {nick: a.nick, irk: a.irk, av: a.av, xp: a.xp, unvan: a.unvan || '', sus: a.sus || null}); }
    for (const p of this.ircKisileri()) gor.set('irc:' + p.nick, {nick: p.nick, irk: p.irk, av: p.av, xp: p.xp, unvan: '', irc: true});
    for (const u of this.uzaktakiler()) if (!gor.has(u.hesap)) gor.set(u.hesap, {nick: u.nick, irk: u.irk, av: u.av, xp: u.xp, unvan: u.unvan || '', uzakta: true, bitis: u.bitis, notu: u.notu || ''});
    return [...gor.values()];
  }
  uzaktakiler() { return this.sql.exec(`SELECT * FROM uzakta WHERE bitis > ?`, Date.now()).toArray(); }
  // Süresi biten uzakta kayıtlarını sil, listeyi yay, bir sonrakine alarm kur
  async alarm() {
    this.sql.exec(`DELETE FROM uzakta WHERE bitis <= ?`, Date.now());
    this.kisilerYay();
    const s = this.sql.exec(`SELECT MIN(bitis) AS b FROM uzakta`).one().b;
    if (s) await this.ctx.storage.setAlarm(s + 1000);
  }
  yay(v, haric) { const s = JSON.stringify(v); for (const ws of this.ctx.getWebSockets()) if (ws !== haric) try { ws.send(s); } catch (e) {} }
  kisilerYay(haric) { this.yay({tip: 'kisiler', kisiler: this.kisiler(haric)}, haric); }

  async webSocketMessage(ws, veri) {
    let v; try { v = JSON.parse(veri); } catch (e) { return; }
    const a = ws.deserializeAttachment();
    if (v.tip === 'tepki') return this.tepkiAl(ws, a, v);
    if (v.tip !== 'yaz') return;
    const hata = (text, denetim) => ws.send(JSON.stringify({tip: 'hata', text, denetim, gecici: v.gecici}));
    const akis = text => hata(text, {agir: 'kucuk', tur: 'akis', neden: text});   // istemci küçük ihlal sayar (moderasyon.js kucukIhlal)
    if (a.misafir) return hata('Yazmak için kayıt ol.');
    const metin = String(v.text || '').trim().slice(0, 500), simdi = Date.now();
    if (!metin) return;
    // Flood ve tekrar (istemci de bakıyor; burada atlatılamasın diye bir daha)
    a.gonderim = (a.gonderim || []).filter(g => simdi - g.t < AKIS.tekrar);
    const sonGonderim = a.gonderim[a.gonderim.length - 1];
    if (sonGonderim && simdi - sonGonderim.t < AKIS.aralik) return akis('Biraz yavaş: iki mesaj arasında en az 2 saniye olmalı.');
    if (a.gonderim.filter(g => simdi - g.t < AKIS.pencere).length >= AKIS.sinir) return akis('30 saniyede en fazla 5 mesaj yazılabilir.');
    const iz = ozet(metin);
    if (a.gonderim.some(g => g.m === iz)) return akis('Aynı mesajı 2 dakika içinde tekrar yazamazsın.');
    // Susturma ya da uzaklaştırma (Kural 6). Ali isteği (2026-12-20): ceza süren kişi atılmaz, yeraltı evrenine ışınlanır;
    // yeraltında oradakilerle konuşabilir. Ceza bitince yeraltından yazamaz, eski galaksisine döner. Mesaj gönderilmez, kutuda kalır.
    const ceza = await cezaSuresi(this.env.DB, a.hesap), alt = a.gx === YERALTI;
    if (!alt && ceza) return ws.send(JSON.stringify({tip: 'isinla', gx: YERALTI, ceza, gecici: v.gecici, text: `Ceza aldın (${ceza.ad}). Ceza bitene kadar yeraltı evrenindesin.`}));
    if (alt && !ceza) return ws.send(JSON.stringify({tip: 'isinla', gx: 'ana', gecici: v.gecici, text: 'Cezan bitti, ana galaksiye döndün.'}));
    const engel = denetimSonuc(metin);
    if (engel) return hata(engel.metin, engel.denetim);
    a.gonderim.push({t: simdi, m: iz});   // ek alanı 2 KB ile sınırlı: metnin kendisi değil kısa izi saklanır
    ws.serializeAttachment(a);

    const k = this.konuBul(a.nick, metin, a.gx || 'ana');   // konuyu sunucu okur; istemciden gelen konu ve başlık kullanılmaz
    const yanit = v.yanit && typeof v.yanit === 'object' ? JSON.stringify({id: String(v.yanit.id || '').slice(0, 40), from: String(v.yanit.from || '').slice(0, 20), text: String(v.yanit.text || '').slice(0, 120)}) : null;
    // Hangi yere gider: konusu açık bir balondaysa oraya, yoksa Genel akışa
    const acik = k ? this.acikBalonlar().find(b => b.k === k) : null;
    const m = {id: id(), hesap: a.hesap, nick: a.nick, irk: a.irk, av: a.av, xp: a.xp, metin, t: simdi, k, balon: acik ? acik.id : 'genel', yanit, sus: a.sus ? JSON.stringify(a.sus) : null};
    this.sql.exec(`INSERT INTO mesaj (id, hesap, nick, irk, av, xp, metin, t, k, balon, yanit, sus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.hesap, m.nick, m.irk, m.av, m.xp, m.metin, m.t, m.k, m.balon, m.yanit, m.sus);
    this.yay({tip: 'mesaj', m: disari(m), gecici: undefined}, ws);
    ws.send(JSON.stringify({tip: 'mesaj', m: disari(m), gecici: v.gecici}));
    // Puanlama mesajı bulabilsin diye D1'e de yaz (Kural 1)
    const baslik = acik ? acik.baslik : null;   // Geçmiş sayfası hangi balonda yazdığını gösterir
    this.ctx.waitUntil(this.env.DB.prepare('INSERT INTO mesaj (id, hesap_id, yer, metin, zaman, balon, baslik) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(m.id, m.hesap, a.gx || 'ana', metin, simdi, m.balon, baslik).run().catch(e => console.log('D1 mesaj', e.message)));
    if (alt) return this.kirp();   // yeraltında ödül, sayaç, balon yok
    if (!a.xp) this.ctx.waitUntil(this.ilkOdul(ws, a.hesap));   // Kural 7: ilk mesaj level 1
    if (m.balon === 'genel' && k) this.balonKontrol(k, konuBaslik(k), simdi);
    // İlerleme sayaçları ve uzaktakilere bırakılan mesajlar
    const sayac = ['mesaj'];
    if (m.balon !== 'genel') sayac.push('balon_mesaj');
    const kucuk = metin.toLocaleLowerCase('tr'), hedefMi = n => { const x = String(n).toLocaleLowerCase('tr'), ara = ' ' + kucuk; return kucuk.includes('@' + x) || ara.includes(' ' + x + ',') || ara.includes(' ' + x + ' ,'); };   // "zapata, " cümlenin ortasında da seslenmedir (@ önerisi böyle yazar)
    const yanitKim = v.yanit && v.yanit.from;
    if (yanitKim || this.kisiler().some(p => p.nick !== a.nick && hedefMi(p.nick))) sayac.push('seslen');
    this.ctx.waitUntil(sayacArt(this.env.DB, a.hesap, sayac));
    const bagli = new Set(this.ctx.getWebSockets().map(w => (w.deserializeAttachment() || {}).hesap));
    for (const u of this.uzaktakiler()) {
      if (bagli.has(u.hesap) || u.hesap === a.hesap || !(u.nick === yanitKim || hedefMi(u.nick))) continue;
      if (this.sql.exec(`SELECT COUNT(*) AS n FROM bekleyen WHERE hesap = ?`, u.hesap).one().n >= (u.sinir || 10)) continue;
      const yer = m.balon === 'genel' ? 'Genel' : ((this.sql.exec(`SELECT baslik FROM balon WHERE id = ?`, m.balon).toArray()[0] || {}).baslik || 'Balon');
      this.sql.exec(`INSERT INTO bekleyen (id, hesap, veri, t) VALUES (?, ?, ?, ?)`, m.id, u.hesap, JSON.stringify({id: m.id, from: a.nick, text: metin, t: simdi, yer, balon: m.balon, gx: a.gx || 'ana'}), simdi);
    }
    this.kirp();
  }

  // Genel akışta aynı konuyu son 60 dakikada KONU_ESIK (şimdilik 2) farklı kişi konuştuysa balonu aç, o konudaki mesajları taşı
  balonKontrol(k, kAd, simdi) {
    const kisiler = this.sql.exec(`SELECT DISTINCT nick FROM mesaj WHERE balon = 'genel' AND k = ? AND t > ?`, k, simdi - KONU_PENCERE).toArray().map(r => r.nick);
    if (kisiler.length < KONU_ESIK) return;
    const b = {id: 'n' + id(), k, baslik: kAd || 'Yeni balon', acilis: simdi};
    this.sql.exec(`INSERT INTO balon (id, k, baslik, acilis) VALUES (?, ?, ?, ?)`, b.id, b.k, b.baslik, b.acilis);
    const tasinan = this.sql.exec(`SELECT id FROM mesaj WHERE balon = 'genel' AND k = ?`, k).toArray().map(r => r.id);
    this.sql.exec(`UPDATE mesaj SET balon = ? WHERE balon = 'genel' AND k = ?`, b.id, k);
    this.yay({tip: 'balon', b, kisiler, tasinan});
  }

  async ilkOdul(ws, hesap) {
    const r = await this.env.DB.prepare('UPDATE karakter SET xp = ?, gp = gp + ? WHERE hesap_id = ? AND xp = 0 RETURNING xp').bind(xpFor(1), GP_PER_LEVEL, hesap).first().catch(() => null);
    const a = ws.deserializeAttachment(); if (a) { a.xp = r ? r.xp : (a.xp || 1); ws.serializeAttachment(a); }
    // İlk mesaj yıldız tozu (Kural 7): hesap başına bir kez, sunucuda (toz.js). Toz artık tarayıcıda tutulmuyor.
    const t = r ? await ilkMesajTozu(this.env.DB, hesap, ILK_TOZ).catch(() => null) : null;
    if (r) { try { ws.send(JSON.stringify({tip: 'puan', xp: r.xp, ilk: true, toz: t && t.eklendi ? t.toz : undefined, tozKazanc: t && t.eklendi ? t.miktar : 0})); } catch (e) {} this.kisilerYay(); }
  }
  // Worker'dan: biri puan aldı → kişiye yeni XP'sini bildir, listede level güncellensin
  bildir(v) {
    if (String(v.hesap).startsWith('irc:')) this.sql.exec(`INSERT OR REPLACE INTO irc_xp (nick_k, xp) VALUES (?, ?)`, v.hesap.slice(4), v.toplam);
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && a.hesap === v.hesap) { a.xp = v.toplam; ws.serializeAttachment(a); try { ws.send(JSON.stringify({tip: 'puan', xp: v.toplam, kazanc: v.xp})); } catch (e) {} }
    }
    this.kisilerYay();
    return new Response('ok');
  }

  // IRC köprüsünden gelenler (Zurna #sohbet, kopru/server.js): mesajlar Genel akışa yazılır, kanaldaki kişiler listede görünür.
  // Nick olduğu gibi görünür (Ali kararı 2026-12-19: ·zurna eki kaldırıldı). Her nick, Mithland'ın kendi ırk ve avatarlarından birini seçmiş gibi görünür
  // (rastgele ama hep aynı: nick'ten hesaplanır). Denetimden geçmeyen mesaj atılır (Kural 5).
  // Level (Ali isteği 2026-12-19): kayıtlı kullanıcılarla aynı kural. İlk mesajda Level 1 (Kural 7), sonra yalnızca Mithland'daki
  // kişilerin verdiği puanla (Kural 1). Bunun için mesajlar D1'e de yazılır; XP D1 irc_xp'de, burada kopyası durur.
  irc(v) {
    let eklenen = 0;
    for (const x of (v.mesajlar || [])) {
      const ad = ircAd(x.nick);
      const metin = String(x.text || '').replace(/[\x00-\x1f]/g, '').trim().slice(0, 500);
      if (!ad || !metin || denetle(metin)) continue;
      const xp = this.ircIlkMesaj(ad), simdi = Date.now();
      const k = this.konuBul(ad, metin, v.gx || 'ana');
      const acik = k ? this.acikBalonlar().find(b => b.k === k) : null;
      const m = {id: 'i' + id(), hesap: 'irc:' + ad.toLowerCase(), ...ircKisi(ad, xp), metin, t: simdi, k, balon: acik ? acik.id : 'genel', yanit: null};
      this.sql.exec(`INSERT INTO mesaj (id, hesap, nick, irk, av, xp, metin, t, k, balon, yanit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        m.id, m.hesap, m.nick, m.irk, m.av, m.xp, m.metin, m.t, m.k, m.balon, m.yanit);
      this.yay({tip: 'mesaj', m: disari(m)});
      if (m.balon === 'genel' && k) this.balonKontrol(k, konuBaslik(k), simdi);
      this.ctx.waitUntil(this.env.DB.prepare('INSERT INTO mesaj (id, hesap_id, yer, metin, zaman) VALUES (?, ?, ?, ?, ?)').bind(m.id, m.hesap, v.gx || 'ana', metin, m.t).run().catch(e => console.log('D1 irc mesaj', e.message)));
      eklenen++;
    }
    if (eklenen) this.kirp();
    if (Array.isArray(v.kisiler)) {   // köprü 5 dakikada bir tazeler; 15 dakika haber gelmezse liste boş sayılır
      const liste = [...new Set(v.kisiler.slice(0, 300).map(ircAd).filter(Boolean))];
      const json = JSON.stringify(liste), eski = this.ircListeOku(true), simdi = Date.now();
      if (json !== eski.json || simdi - eski.t > 5 * 60e3) {
        this.sql.exec(`INSERT OR REPLACE INTO irc_liste (id, nickler, t) VALUES (1, ?, ?)`, json, simdi);
        this._ircListe = {json, t: simdi, liste};
      }
      if (json !== eski.json) this.kisilerYay();
    }
    else if (eklenen) this.kisilerYay();   // yeni level'lar listede görünsün
    return Response.json({ok: true, eklenen});
  }
  // Mesajın konusu: en çok anahtar kelimesi geçen konu. Yoksa ya da berabereyse seslenilen kişinin, sonra yazanın son 15 dakikadaki konusu
  konuBul(ad, metin, gx) {
    const low = normalYaz(metin);
    let top = 0, best = [];
    for (const t of KONULAR) {
      if (t.gx !== gx) continue;
      const n = t.kw.filter(w => low.includes(' ' + w)).length;
      if (n > top) { top = n; best = [t.id]; } else if (n && n === top) best.push(t.id);
    }
    if (best.length === 1) return best[0];
    const sonKonu = n => (this.sql.exec(`SELECT k FROM mesaj WHERE nick = ? AND k IS NOT NULL AND t > ? ORDER BY t DESC LIMIT 1`, n, Date.now() - 15 * 60e3).toArray()[0] || {}).k || null;
    const adlar = this.kisiler().map(p => p.nick).filter(n => n !== ad && low.includes(normalYaz(n)));
    for (const n of [...adlar, ad]) { const k = sonKonu(n); if (k && (!best.length || best.includes(k))) return k; }
    return best[0] || null;
  }
  ircXp(ad) { const r = this.sql.exec(`SELECT xp FROM irc_xp WHERE nick_k = ?`, ad.toLowerCase()).toArray()[0]; return r ? r.xp : null; }
  // İlk mesaj: Level 1 (Kural 7). D1'de daha önceden XP'si varsa o geçerli (oda sıfırlansa da level kaybolmaz)
  ircIlkMesaj(ad) {
    const nk = ad.toLowerCase(), var_ = this.ircXp(ad);
    if (var_ !== null) return var_;
    this.sql.exec(`INSERT OR REPLACE INTO irc_xp (nick_k, xp) VALUES (?, ?)`, nk, xpFor(1));
    this.ctx.waitUntil((async () => {
      const db = this.env.DB;
      await db.prepare('INSERT INTO irc_xp (nick_k, xp) VALUES (?, ?) ON CONFLICT(nick_k) DO NOTHING').bind(nk, xpFor(1)).run();
      const d1 = await db.prepare('SELECT xp FROM irc_xp WHERE nick_k = ?').bind(nk).first('xp');
      if (d1 != null && d1 !== xpFor(1)) { this.sql.exec(`UPDATE irc_xp SET xp = ? WHERE nick_k = ?`, d1, nk); this.kisilerYay(); }
    })().catch(e => console.log('D1 irc xp', e.message)));
    return xpFor(1);
  }
  ircKisileri() {
    const l = this.ircListeOku();
    return l.liste.map(n => ircKisi(n, this.ircXp(n) || 0));
  }
  // Listeyi bellekten, yoksa tek satırdan oku. hepsi: süresi geçmiş olsa da döndür (karşılaştırma için)
  ircListeOku(hepsi) {
    if (!this._ircListe) {
      const r = this.sql.exec(`SELECT nickler, t FROM irc_liste WHERE id = 1`).toArray()[0];
      this._ircListe = r ? {json: r.nickler, t: r.t, liste: JSON.parse(r.nickler)} : {json: '[]', t: 0, liste: []};
    }
    const l = this._ircListe;
    return hepsi || Date.now() - l.t < 15 * 60e3 ? l : {json: l.json, t: l.t, liste: []};
  }

  async webSocketClose(ws) {
    try { ws.close(); } catch (e) {}
    const a = ws.deserializeAttachment();
    if (a && a.hesap && !this.ctx.getWebSockets().some(w => w !== ws && (w.deserializeAttachment() || {}).hesap === a.hesap))
      this.ctx.waitUntil(this.env.DB.prepare('DELETE FROM cevrimici WHERE hesap_id = ? AND gx = ?').bind(a.hesap, a.gx || 'ana').run().catch(() => {}));
    // Kalıcı varlık: son sekmesi de kapandıysa kademesindeki süre kadar uzakta görünür
    if (a && a.hesap && a.gx !== YERALTI && a.kv && a.kv.uzakta && !this.ctx.getWebSockets().some(w => w !== ws && (w.deserializeAttachment() || {}).hesap === a.hesap)) {
      const bitis = Date.now() + a.kv.uzakta * 60e3;
      this.sql.exec(`INSERT OR REPLACE INTO uzakta (hesap, nick, irk, av, xp, unvan, notu, bitis, sinir) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        a.hesap, a.nick, a.irk, a.av, a.xp, a.unvan || '', a.kv.notu || '', bitis, a.kv.bekleyen || 10);
      const al = await this.ctx.storage.getAlarm();
      if (!al || al > bitis) await this.ctx.storage.setAlarm(bitis + 1000);
    }
    this.kisilerYay(ws);
  }
  async webSocketError(ws) { this.kisilerYay(ws); }
}

// IRC nick'i: izin verilen harfler, en çok 14 karakter. Görünüm: nick'ten hesaplanan ırk ve avatar (insan, elf, kadim × 5)
export const ircAd = n => { const a = String(n || '').replace(/[^\w\-\[\]\\^{}|`]/g, '').slice(0, 14); return IRC_SERVIS.test(a) ? '' : a; };
// IRC servisleri ve bot adları sitede görünmez (Ali isteği 2026-12-19). Asıl ayıklama köprüde (kopru/server.js botMu); bu bir güvenlik ağı.
const IRC_SERVIS = /^(nick|chan|memo|oper|bot|host|help|stat|info|seen|hash|q)serv$|^(global|services?|q|x|l)$|bot$|bot[_\-\d]*$|serv$/i;
const IRKLAR = ['insan', 'elf', 'kadim'];
const normalYaz = s => ' ' + String(s || '').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşüâîû]+/g, ' ') + ' ';   // deneme kopyasındaki konu-deneme.js normal() ile aynı
function ircKisi(ad, xp = 0) {
  let h = 2166136261; for (const c of ad.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h >>>= 0;
  return {nick: ad, irk: IRKLAR[h % 3], av: Math.floor(h / 3) % 5, xp};
}

// İstemciye giden mesaj: hesap kimliği gitmez
const disari = m => ({id: m.id, nick: m.nick, irk: m.irk, av: m.av, xp: m.xp, text: m.metin, t: m.t, k: m.k, balon: m.balon, yanit: m.yanit ? JSON.parse(m.yanit) : null, irc: String(m.hesap || '').startsWith('irc:') || undefined,
  sus: m.sus ? JSON.parse(m.sus) : undefined});
