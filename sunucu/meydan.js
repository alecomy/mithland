// ---------- Canlı meydan: her galaksi bir oda (Durable Object + WebSocket) ----------
// Giriş yapan herkes aynı odaya bağlanır, mesajlar herkese aynı anda gider. Bot yok.
// Oda son mesajları ve balonları kendi küçük veritabanında (SQLite) tutar; her mesaj puanlanabilsin diye D1'e de yazılır.
// Balon kuralı (Ali kararı): Genel akışta aynı konuyu son 60 dakikada KONU_ESIK (şimdilik 2) farklı kişi konuşunca o konunun balonu açılır.
import {DurableObject} from 'cloudflare:workers';
import {denetle} from './denetim.js';
import {xpFor, GP_PER_LEVEL} from './kurallar.js';
import {yazmaEngeli} from './ceza.js';

const KONU_ESIK = 2, KONU_PENCERE = 60 * 60e3;     // Ali kararı (2026-12-17, deneme süresi): 2 kişi yeterli. İstemcideki konular.js ile aynı
const BALON_OMUR = 4 * 3600e3;                     // hiç yazılmazsa 4 saatte kapanır (çok konuşulduysa 8 saate kadar uzar)
const GENEL_SAKLA = 150, BALON_SAKLA = 80, TOPLAM_SAKLA = 1000;
const AKIS = {aralik: 2000, pencere: 30000, sinir: 5, tekrar: 120000};   // TAHMİN: istemcideki denetim.js ile aynı
const ozet = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) | 0; return h.toString(36) + ':' + s.length; };
const id = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);

export class Meydan extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS mesaj (id TEXT PRIMARY KEY, hesap TEXT, nick TEXT, irk TEXT, av INTEGER, xp INTEGER,
      metin TEXT, t INTEGER, k TEXT, balon TEXT, yanit TEXT)`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS mesaj_balon ON mesaj(balon, t)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS balon (id TEXT PRIMARY KEY, k TEXT, baslik TEXT, acilis INTEGER, kapali INTEGER DEFAULT 0)`);
  }

  // Yeni bağlantı (Worker oturumu doğruladı, kim olduğunu x-kim başlığında yolladı)
  async fetch(istek) {
    const u = new URL(istek.url);
    const is = istek.headers.get('x-is');
    if (is === 'bildir') return this.bildir(await istek.json());
    if (istek.headers.get('upgrade') !== 'websocket') return Response.json({ok: true, mesaj: this.sql.exec('SELECT COUNT(*) AS n FROM mesaj').one().n, bagli: this.ctx.getWebSockets().length});
    const kim = JSON.parse(decodeURIComponent(istek.headers.get('x-kim') || '%7B%7D'));
    const gx = u.searchParams.get('gx') || 'ana';
    const [istemci, sunucu] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(sunucu);
    sunucu.serializeAttachment({...kim, gx, gonderim: []});
    sunucu.send(JSON.stringify(this.durum(kim, gx)));
    this.kisilerYay();
    return new Response(null, {status: 101, webSocket: istemci});
  }

  mesajlar(balon, n) {
    return this.sql.exec(`SELECT * FROM (SELECT * FROM mesaj WHERE balon = ? ORDER BY t DESC LIMIT ?) ORDER BY t`, balon, n).toArray().map(disari);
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
    return {tip: 'durum', gx, sen: kim.misafir ? null : {xp: kim.xp},
      genel: this.mesajlar('genel', GENEL_SAKLA),
      balonlar: this.acikBalonlar().map(b => ({id: b.id, k: b.k, baslik: b.baslik, acilis: b.acilis, msgs: this.mesajlar(b.id, BALON_SAKLA)})),
      kisiler: this.kisiler()};
  }
  kisiler(haric) {
    const gor = new Map();
    for (const ws of this.ctx.getWebSockets()) { if (ws === haric) continue; const a = ws.deserializeAttachment(); if (a && !a.misafir) gor.set(a.hesap, {nick: a.nick, irk: a.irk, av: a.av, xp: a.xp}); }
    return [...gor.values()];
  }
  yay(v, haric) { const s = JSON.stringify(v); for (const ws of this.ctx.getWebSockets()) if (ws !== haric) try { ws.send(s); } catch (e) {} }
  kisilerYay(haric) { this.yay({tip: 'kisiler', kisiler: this.kisiler(haric)}, haric); }

  async webSocketMessage(ws, veri) {
    let v; try { v = JSON.parse(veri); } catch (e) { return; }
    const a = ws.deserializeAttachment();
    if (v.tip !== 'yaz') return;
    const hata = text => ws.send(JSON.stringify({tip: 'hata', text, gecici: v.gecici}));
    if (a.misafir) return hata('Yazmak için kayıt ol.');
    const metin = String(v.text || '').trim().slice(0, 500), simdi = Date.now();
    if (!metin) return;
    // Flood ve tekrar (istemci de bakıyor; burada atlatılamasın diye bir daha)
    a.gonderim = (a.gonderim || []).filter(g => simdi - g.t < AKIS.tekrar);
    const sonGonderim = a.gonderim[a.gonderim.length - 1];
    if (sonGonderim && simdi - sonGonderim.t < AKIS.aralik) return hata('Biraz yavaş: iki mesaj arasında en az 2 saniye olmalı.');
    if (a.gonderim.filter(g => simdi - g.t < AKIS.pencere).length >= AKIS.sinir) return hata('30 saniyede en fazla 5 mesaj yazılabilir.');
    const iz = ozet(metin);
    if (a.gonderim.some(g => g.m === iz)) return hata('Aynı mesajı 2 dakika içinde tekrar yazamazsın.');
    const ceza = await yazmaEngeli(this.env.DB, a.hesap);   // susturma ya da uzaklaştırma (Kural 6)
    if (ceza) return hata(ceza);
    const engel = denetle(metin);
    if (engel) return hata(engel);
    a.gonderim.push({t: simdi, m: iz});   // ek alanı 2 KB ile sınırlı: metnin kendisi değil kısa izi saklanır
    ws.serializeAttachment(a);

    const k = /^[\w-]{1,24}$/.test(v.k || '') ? v.k : null;
    const kAd = String(v.kAd || '').slice(0, 40);
    const yanit = v.yanit && typeof v.yanit === 'object' ? JSON.stringify({id: String(v.yanit.id || '').slice(0, 40), from: String(v.yanit.from || '').slice(0, 20), text: String(v.yanit.text || '').slice(0, 120)}) : null;
    // Hangi yere gider: konusu açık bir balondaysa oraya, yoksa Genel akışa
    const acik = k ? this.acikBalonlar().find(b => b.k === k) : null;
    const m = {id: id(), hesap: a.hesap, nick: a.nick, irk: a.irk, av: a.av, xp: a.xp, metin, t: simdi, k, balon: acik ? acik.id : 'genel', yanit};
    this.sql.exec(`INSERT INTO mesaj (id, hesap, nick, irk, av, xp, metin, t, k, balon, yanit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.id, m.hesap, m.nick, m.irk, m.av, m.xp, m.metin, m.t, m.k, m.balon, m.yanit);
    this.yay({tip: 'mesaj', m: disari(m), gecici: undefined}, ws);
    ws.send(JSON.stringify({tip: 'mesaj', m: disari(m), gecici: v.gecici}));
    // Puanlama mesajı bulabilsin diye D1'e de yaz (Kural 1)
    this.ctx.waitUntil(this.env.DB.prepare('INSERT INTO mesaj (id, hesap_id, yer, metin, zaman) VALUES (?, ?, ?, ?, ?)').bind(m.id, m.hesap, a.gx || 'ana', metin, simdi).run().catch(e => console.log('D1 mesaj', e.message)));
    if (!a.xp) this.ctx.waitUntil(this.ilkOdul(ws, a.hesap));   // Kural 7: ilk mesaj level 1
    if (m.balon === 'genel' && k) this.balonKontrol(k, kAd, simdi);
    this.sql.exec(`DELETE FROM mesaj WHERE id IN (SELECT id FROM mesaj ORDER BY t DESC LIMIT -1 OFFSET ?)`, TOPLAM_SAKLA);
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
    if (r) { try { ws.send(JSON.stringify({tip: 'puan', xp: r.xp, ilk: true})); } catch (e) {} this.kisilerYay(); }
  }
  // Worker'dan: biri puan aldı → kişiye yeni XP'sini bildir, listede level güncellensin
  bildir(v) {
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && a.hesap === v.hesap) { a.xp = v.toplam; ws.serializeAttachment(a); try { ws.send(JSON.stringify({tip: 'puan', xp: v.toplam, kazanc: v.xp})); } catch (e) {} }
    }
    this.kisilerYay();
    return new Response('ok');
  }

  async webSocketClose(ws) { try { ws.close(); } catch (e) {} this.kisilerYay(ws); }
  async webSocketError(ws) { this.kisilerYay(ws); }
}

// İstemciye giden mesaj: hesap kimliği gitmez
const disari = m => ({id: m.id, nick: m.nick, irk: m.irk, av: m.av, xp: m.xp, text: m.metin, t: m.t, k: m.k, balon: m.balon, yanit: m.yanit ? JSON.parse(m.yanit) : null});
