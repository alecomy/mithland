// ---------- Mithland sunucusu (Cloudflare Worker) ----------
// /api/ ile başlayan istekler buraya gelir; geri kalan her şey (sayfalar, görseller) public/ klasöründen
// Cloudflare'in statik dosya sunucusuyla gider. Ayarlar: wrangler.jsonc.
//
// Uç noktalar (1. aşama):
//   GET  /api/durum                  sunucu ayakta mı, hangi giriş yolları açık
//   POST /api/kayit                  {nick, irk, avatar, ..., sifre?, eposta?}  yeni hesap; şifre+e-posta varsa nick hemen kayıtlı (sifre.js)
//   GET  /api/nick-durum?nick=       {kayitli}  giriş ekranı: kayıtlıysa şifre istenir
//   POST /api/giris/rumuz            {nick, sifre, hatirla}  kayıtlı nick + şifreyle giriş (8 yanlış/15 dk sınırı)
//   POST /api/sifre                  {sifre, eski}  girişliyken şifre değiştir
//   POST /api/nick-kaydet            {eposta, sifre}  nick'i hemen kaydet, e-posta onaysız kurtarma adresi (kayitli.js)
//   POST /api/nick-kaydet/kod        {eposta, sifre}  (kapalı) e-postaya 6 haneli kodla kayıt
//   POST /api/nick-kaydet/onay       {kod}  kod doğruysa nick kayıtlı olur
//   POST /api/sifirla/kod            {nick, eposta}  şifremi unuttum: koda e-posta · POST /api/sifirla/onay {nick, kod, sifre, hatirla}
//   POST /api/giris/google           {credential, hatirla}  Google ile giriş
//   POST /api/giris/eposta           {eposta, hatirla}      e-postaya tek kullanımlık bağlantı
//   GET  /api/giris/eposta/onay?t=   bağlantının açtığı sayfa  ·  POST aynı adres: girişi tamamlar
//   GET  /api/ben                    oturumdaki hesap ve karakter
//   POST /api/karakter               kayıt sonunda karakteri kur
//   POST /api/onay                   hizmet metinlerini yeniden onayla
//   POST /api/puan                   {mesaj, olcutler}  bir mesajı puanla (Kural 1)
//   POST /api/denetle {metin}        meydana gitmeyen metinler (kart sözü, şehir, balon adı, oyun sohbeti): {denetim, yasak}. Dakikada 30
//   POST /api/cikis                  oturumu kapat
//   GET  /api/sayilar                şu an galaksilerde kaç kişi var (60 sn önbellek)
//   GET  /api/canli?gx=ana           canlı meydan (WebSocket). Misafir yalnızca izler
//   POST /api/irc {gx?, mesajlar}    IRC köprüsü (kopru/server.js) Zurna sohbetini Genel akışa yansıtır. Anahtar: IRC_ANAHTAR (gizli)
//   GET  /api/kutu                   kişisel bildirim kutusu (WebSocket): özel mesaj, davet, arkadaşlık
//   GET  /api/sosyal                 arkadaşlar, istekler, engellenenler, özel sohbetler
//   POST /api/arkadas {nick, is}     is: istek | kabul | red | sil
//   POST /api/engel {nick, is}       is: engelle | kaldir
//   POST /api/ozel/davet {nick} · /api/ozel/yanit {id, kabul} · /api/ozel/kapat {id} · /api/ozel/yaz {id, metin}
//   POST /api/ozel/okudu {id} · POST /api/ozel/yaziyor {id} · GET /api/ozel/resim?id=<mesaj>   okundu, yazıyor, özel sohbette resim
//   GET  /api/gecmis                 katıldığın balonlar (son 30 gün, sunucu/gecmis.js)
//   GET  /api/ozel/mesajlar?id=
//   POST /api/sikayet {mesaj, sebep} · GET /api/sikayetlerim
//   GET  /api/ilerleme               görevler, rozetler, unvanlar, yetenekler (sunucu/ilerleme.js, tanımlar ilerleme-tanim.js)
//   POST /api/ilerleme/topla         biten görev ve rozetlerin yıldız tozunu al
//   POST /api/ilerleme/unvan {id} · POST /api/yetenek/gelistir {id} · POST /api/yetenek/not {metin}
//   GET  /api/slot · POST /api/slot/cevir   Şanslı Yonca: günde 10 çevirme, kazanç yıldız tozuna (sunucu/slot.js)
//   POST /api/oyun/bitti {oyun, skor, kazandi, gunluk}   oyun tozu (günde 60), günlük toplama tozu, haftalık skor (sunucu/toz.js)
//   GET  /api/skor?oyun=&hafta=      haftalık skor tablosu (ilk 20 ve senin sıran)
//   POST /api/magaza/al {esya} · POST /api/magaza/giy {yer, esya}   Mağaza: fiyat ve sahiplik sunucuda
//   POST /api/toz/aktar {toz, esyalar}   bir kerelik: tarayıcıda biriken eski toz (en fazla AKTARIM_UST) ve süsler hesaba
//   GET  /api/mod/sikayetler · POST /api/mod/karar {id, hakli, not}   yalnızca MODERATORLER (wrangler.jsonc)
import {json, hata, govdeAl, kokenUygun, ozet} from './yardim.js';
import {semaHazirla} from './veritabani.js';
import {oturumAc, oturumHesap, oturumKapat} from './oturum.js';
import {googleDogrula} from './google.js';
import {baglantiGonder, onaySayfasi, anahtarKullan, epostaGecerli} from './eposta.js';
import {epostaHesap, googleHesap, ben, karakterKur, onayYenile} from './hesap.js';
import {puanVer} from './puan.js';
import {karakterGorunum} from './hesap.js';
export {Meydan} from './meydan.js';
import {ircAd} from './meydan.js';
export {Kutu} from './kutu.js';
import {sikayetEt, sikayetlerim, modListe, modKarar, moderatorMu} from './sikayet.js';
import {cezaOku, cezaSuresi, cezaliIrc, YERALTI} from './ceza.js';
import {rumuzKayit, rumuzGiris, sifreDegistir, nickDurum} from './sifre.js';
import {nickKaydet, nickKaydetKod, nickKaydetOnay, sifirlaKod, sifirlaOnay} from './kayitli.js';
import {ilerlemeDurum, oduluTopla, unvanSec, yetenekGelistir, uzaktaNotu, sayacArt, kaliciVarlik, unvanAdi} from './ilerleme.js';
import {slotDurum, slotCevir} from './slot.js';
import {cuzdan, oyunBitti, magazaAl, giy, tozAktar, skorTablosu, giyimOku} from './toz.js';
import {gorunenSus} from './kurallar.js';
import {sosyalDurum, arkadasIslem, engelIslem, ozelDavet, ozelYanit, ozelKapat, ozelMesajlar, ozelYaz, ozelOkudu, ozelYaziyor, ozelResim} from './sosyal.js';
import {gecmis} from './gecmis.js';
import {denetimSonuc, yasakVar} from './denetim.js';

const SURUM = '3.10.0';
// Oda adı: sürüm öneki değişirse odalar sıfırdan açılır (2.0.1: ilk yayındaki bozuk 'ana' odası bırakıldı)
const odaKimligi = (env, gx) => env.MEYDAN.idFromName('oda2:' + gx);
const sonuc = r => (r.durum === 200 ? json({ok: true, ...Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'durum'))}) : hata(r.hata, r.durum, {alan: r.alan, denetim: r.denetim}));

// Giriş ve kayıt deneme sınırı (Ali onayı 2026-12-20): aynı IP'den dakikada en çok GIRIS_SINIR (10) giriş/şifre isteği,
// KAYIT_SINIR (5) yeni hesap. Sayaçlar Cloudflare'in Rate Limiting bağlantısında tutulur (wrangler.jsonc "ratelimits"), veritabanına yazmaz.
// Bağlantı yoksa (yerel deneme) sınır uygulanmaz.
const GIRIS_YOLLARI = new Set(['/api/giris/rumuz', '/api/giris/google', '/api/giris/eposta', '/api/sifirla/kod', '/api/sifirla/onay', '/api/sifre', '/api/nick-kaydet', '/api/nick-kaydet/kod', '/api/nick-kaydet/onay']);
async function sinirAsildi(env, istek, yol) {
  const sinir = yol === '/api/kayit' ? env.KAYIT_SINIR : GIRIS_YOLLARI.has(yol) ? env.GIRIS_SINIR : null;
  if (!sinir) return false;
  const ip = istek.headers.get('cf-connecting-ip') || 'bilinmiyor';
  try { return !(await sinir.limit({key: ip})).success; } catch (e) { console.log('sınır', e.message); return false; }
}

async function api(istek, env, url) {
  const db = env.DB, yol = url.pathname.replace(/\/+$/, ''), yaz = istek.method === 'POST';
  if (yaz && !kokenUygun(istek)) return hata('İzin verilmeyen kaynak', 403);
  if (yaz && (await sinirAsildi(env, istek, yol))) return hata('Çok fazla deneme yapıldı. Bir dakika bekleyip yeniden dene.', 429);
  if (yol === '/api/durum') return json({surum: SURUM, rumuz: true, google: env.GOOGLE_CLIENT_ID || null, eposta: !!env.EMAIL, kurtarma: !!env.EMAIL});   // kurtarma: "Şifremi unuttum" e-posta gönderimi açılınca kendiliğinden görünür (2026-12-22)   // Ali kararı: ekranda yalnızca rumuz + şifre; Google eski hesaplar için gizli yol (giris.html?google)
  await semaHazirla(db);

  if (yol === '/api/kayit' && yaz) {   // rumuz + şifre + karakter tek adımda
    const g = (await govdeAl(istek)) || {};
    const r = await rumuzKayit(db, g);
    if (r.durum !== 200) return sonuc(r);
    const {hesapId, durum, ...geri} = r;
    return json({ok: true, ...geri}, 200, {'set-cookie': await oturumAc(db, hesapId, g.sifre ? true : 'kalici')});   // şifresiz hesap çereze bağlı: kalıcı oturum
  }
  if (yol === '/api/nick-durum' && !yaz) return sonuc(await nickDurum(db, url.searchParams.get('nick')));
  if (yol === '/api/giris/rumuz' && yaz) {
    const g = (await govdeAl(istek)) || {};
    const r = await rumuzGiris(db, g);
    if (r.durum !== 200) return sonuc(r);
    return json({ok: true}, 200, {'set-cookie': await oturumAc(db, r.hesapId, !!g.hatirla)});
  }
  if (yol === '/api/sifirla/kod' && yaz) return sonuc(await sifirlaKod(env, db, (await govdeAl(istek)) || {}));
  if (yol === '/api/sifirla/onay' && yaz) {
    const g = (await govdeAl(istek)) || {};
    const r = await sifirlaOnay(db, g);
    if (r.durum !== 200) return sonuc(r);
    return json({ok: true}, 200, {'set-cookie': await oturumAc(db, r.hesapId, !!g.hatirla)});
  }
  if (yol === '/api/giris/google' && yaz) {
    const g = await govdeAl(istek);
    let kimlik;
    try { kimlik = await googleDogrula(g && g.credential, env.GOOGLE_CLIENT_ID); } catch (e) { return hata(e.message, 401); }
    const id = await googleHesap(db, kimlik);
    return json({ok: true}, 200, {'set-cookie': await oturumAc(db, id, !!(g && g.hatirla))});
  }
  if (yol === '/api/giris/eposta' && yaz) {
    const g = await govdeAl(istek);
    const e = String((g && g.eposta) || '').trim().toLowerCase();
    if (!epostaGecerli(e)) return hata('Geçerli bir e-posta yaz.', 400);
    return sonuc(await baglantiGonder(env, db, e, !!g.hatirla, url.origin));
  }
  if (yol === '/api/giris/eposta/onay') {
    if (!yaz) return onaySayfasi(url.searchParams.get('t'));
    const form = await istek.formData().catch(() => null);
    const k = await anahtarKullan(db, form && form.get('t'));
    if (!k) return Response.redirect(url.origin + '/giris.html?giris=gecersiz', 303);
    const id = await epostaHesap(db, k.eposta);
    return new Response(null, {status: 303, headers: {location: '/giris.html?giris=tamam', 'set-cookie': await oturumAc(db, id, !!k.hatirla)}});
  }
  if (yol === '/api/cikis' && yaz) return json({ok: true}, 200, {'set-cookie': await oturumKapat(db, istek)});
  if (yol === '/api/canli/saglik') {   // canlı odanın durumu (bağlantı sorunlarını anlamak için)
    try { const r = await env.MEYDAN.get(odaKimligi(env, url.searchParams.get('gx') || 'ana')).fetch('https://meydan/saglik', {headers: {'x-is': 'saglik'}}); return new Response(await r.text(), {status: r.status, headers: {'content-type': 'application/json'}}); }
    catch (e) { return hata('Oda hatası: ' + e.message, 500); }
  }
  if (yol === '/api/sayilar' && !yaz) return sayilar(env, istek);
  if (yol === '/api/canli') return canli(istek, env, url, db);
  if (yol === '/api/irc' && yaz) return ircAl(istek, env, url);

  // Buradan sonrası oturum ister
  const hesap = await oturumHesap(db, istek);
  if (yol === '/api/ben' && !yaz) {   // oturum yoksa da 200: konsolda kırmızı hata çıkmasın
    if (!hesap) return json({hesap: null});
    const k = await db.prepare('SELECT nick_k, kayitli FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
    const c = await cezaOku(db, hesap.id);
    return json({...(await ben(db, hesap)), moderator: moderatorMu(env, k), ceza: {kademe: c.kademe, susturma: c.susturma, uzak: c.uzak}, cuzdan: await cuzdan(db, hesap.id)});
  }   // oturum yoksa da 200: konsolda kırmızı hata çıkmasın
  if (yol === '/api/skor' && !yaz) return sonuc(await skorTablosu(db, hesap, url.searchParams.get('oyun'), url.searchParams.get('hafta') || undefined));
  if (!hesap) return hata('Oturum yok', 401);
  if (yol === '/api/denetle' && yaz) {   // kelime listeleri siteye gitmediği için istemci buraya sorar (moderasyon.js denetimSor)
    if (env.DENETIM_SINIR && !(await env.DENETIM_SINIR.limit({key: String(hesap.id)}).catch(() => ({success: true}))).success) return hata('Çok hızlı gidiyorsun, biraz sonra yeniden dene.', 429);
    const metin = String(((await govdeAl(istek)) || {}).metin || '').trim().slice(0, 280);
    return json({ok: true, denetim: (metin && (denetimSonuc(metin) || {}).denetim) || null, yasak: !!metin && yasakVar(metin)});
  }
  if (yol === '/api/sifre' && yaz) return sonuc(await sifreDegistir(db, hesap, await govdeAl(istek)));
  if (yol === '/api/nick-kaydet' && yaz) return sonuc(await nickKaydet(db, hesap, (await govdeAl(istek)) || {}));   // şu an kullanılan: onaysız
  if (yol === '/api/nick-kaydet/kod' && yaz) return sonuc(await nickKaydetKod(env, db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/nick-kaydet/onay' && yaz) return sonuc(await nickKaydetOnay(db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/karakter' && yaz) return sonuc(await karakterKur(db, hesap, await govdeAl(istek)));
  if (yol === '/api/onay' && yaz) return sonuc(await onayYenile(db, hesap, await govdeAl(istek)));
  if (yol === '/api/kutu') {
    if (istek.method !== 'GET' || istek.headers.get('upgrade') !== 'websocket') return hata('WebSocket bekleniyor', 426);
    if (!kokenUygun(istek)) return hata('İzin verilmeyen kaynak', 403);
    const ileri = new Request(istek); ileri.headers.delete('cookie'); ileri.headers.delete('x-is');
    return env.KUTU.get(env.KUTU.idFromName('kutu:' + hesap.id)).fetch(ileri);
  }
  if (yol === '/api/sosyal' && !yaz) return json(await sosyalDurum(db, hesap));
  if (yol === '/api/ozel/mesajlar' && !yaz) return sonuc(await ozelMesajlar(env, db, hesap, url.searchParams.get('id')));
  if (yol === '/api/ozel/resim' && !yaz) return (await ozelResim(db, hesap, url.searchParams.get('id'))) || hata('Resim bulunamadı.', 404);
  if (yol === '/api/gecmis' && !yaz) return sonuc(await gecmis(db, hesap));
  if (yol === '/api/sikayet' && yaz) return sonuc(await sikayetEt(env, db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/sikayetlerim' && !yaz) return sonuc(await sikayetlerim(db, hesap));
  if (yol.startsWith('/api/mod/')) {
    const k = await db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first();
    if (!moderatorMu(env, k)) return hata('Bu sayfa yalnızca moderatörler için.', 403);
    if (yol === '/api/mod/sikayetler' && !yaz) return sonuc(await modListe(db));
    if (yol === '/api/mod/karar' && yaz) return sonuc(await modKarar(env, db, hesap, k, (await govdeAl(istek)) || {}));
  }
  if (yol === '/api/ilerleme' && !yaz) return sonuc(await ilerlemeDurum(db, hesap));
  if (yol === '/api/ilerleme/topla' && yaz) return sonuc(await oduluTopla(db, hesap));
  if (yol === '/api/slot' && !yaz) return sonuc(await slotDurum(db, hesap));
  if (yol === '/api/slot/cevir' && yaz) return sonuc(await slotCevir(db, hesap));
  if (yol === '/api/oyun/bitti' && yaz) return sonuc(await oyunBitti(db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/magaza/al' && yaz) return sonuc(await magazaAl(db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/magaza/giy' && yaz) return sonuc(await giy(db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/toz/aktar' && yaz) return sonuc(await tozAktar(db, hesap, (await govdeAl(istek)) || {}));
  if (yol === '/api/ilerleme/unvan' && yaz) return sonuc(await unvanSec(db, hesap, await govdeAl(istek)));
  if (yol === '/api/yetenek/gelistir' && yaz) return sonuc(await yetenekGelistir(db, hesap, await govdeAl(istek)));
  if (yol === '/api/yetenek/not' && yaz) return sonuc(await uzaktaNotu(db, hesap, await govdeAl(istek)));
  const SOSYAL = {'/api/arkadas': arkadasIslem, '/api/engel': engelIslem, '/api/ozel/davet': ozelDavet, '/api/ozel/yanit': ozelYanit, '/api/ozel/kapat': ozelKapat, '/api/ozel/yaz': ozelYaz,
    '/api/ozel/okudu': ozelOkudu, '/api/ozel/yaziyor': ozelYaziyor};
  if (SOSYAL[yol] && yaz) {
    const r = await SOSYAL[yol](env, db, hesap, (await govdeAl(istek)) || {});
    if (yol === '/api/ozel/yaz' && r.durum === 200) await sayacArt(db, hesap.id, 'ozel_mesaj');
    return sonuc(r);
  }
  if (yol === '/api/puan' && yaz) {
    const g = (await govdeAl(istek)) || {};
    // Tek emoji kuralı ve herkesin gördüğü sayaç (Ali isteği 2026-12-22): puan emojisi önce mesajın odasında yer ayırır.
    // Kişi bu mesaja tepki verdiyse puan verilmez; puan olmazsa ayrılan yer bırakılır, olursa sayaç herkese yayılır (anonim).
    const emoji = {onay: '✅', kalp: '❤️'}[g.emoji];
    const yerS = emoji && g.mesaj ? await db.prepare('SELECT yer FROM mesaj WHERE id = ?').bind(String(g.mesaj)).first('yer').catch(() => null) : null;
    const oda = yerS ? env.MEYDAN.get(odaKimligi(env, yerS)) : null;
    const pt = (is) => oda.fetch('https://meydan/puan-tepki', {method: 'POST', headers: {'x-is': 'puan-tepki'}, body: JSON.stringify({is, mesaj: String(g.mesaj), hesap: hesap.id, emoji})}).then(x => x.json()).catch(() => ({ok: true}));
    if (oda) { const a = await pt('ayir'); if (!a.ok) return hata(a.hata || 'Bu mesaja emoji verdin.', 409); }
    const r = await puanVer(db, hesap, g);
    if (oda) await pt(r.durum === 200 ? 'yay' : 'birak');
    if (r.durum === 200) await Promise.all([sayacArt(db, hesap.id, 'puan_ver'), sayacArt(db, r.alan, 'puan_al')]);
    if (r.durum === 200 && r.yer) {   // puan alan kişi canlı meydandaysa XP'si anında güncellensin
      const stub = env.MEYDAN.get(odaKimligi(env, r.yer));
      await stub.fetch('https://meydan/bildir', {method: 'POST', headers: {'x-is': 'bildir'}, body: JSON.stringify({hesap: r.alan, xp: r.xp, toplam: r.alanXp})}).catch(() => {});
    }
    delete r.yer; delete r.alan; delete r.alanXp;
    return sonuc(r);
  }
  return hata('Bulunamadı', 404);
}

// IRC köprüsü (Ali isteği 2026-12-19): bilgisayardaki kopru/server.js, Zurna #sohbet mesajlarını buraya yollar.
// Yalnızca doğru anahtarla gelir (Cloudflare'de gizli değişken IRC_ANAHTAR). Anahtar yoksa uç kapalıdır.
async function ircAl(istek, env, url) {
  const beklenen = env.IRC_ANAHTAR || '';
  const gelen = (istek.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!beklenen || !(await anahtarEsit(gelen, beklenen))) return hata('İzin yok', 401);
  const g = (await govdeAl(istek)) || {};
  const gx = /^[a-z0-9-]{1,24}$/.test(g.gx || '') ? g.gx : 'ana';
  let mesajlar = (Array.isArray(g.mesajlar) ? g.mesajlar : []).slice(0, 50);
  const kisiler = Array.isArray(g.kisiler) ? g.kisiler.slice(0, 300).map(String) : undefined;   // kanalda olanlar (kişi listesi)
  if (!mesajlar.length && !kisiler) return json({ok: true, eklenen: 0});
  // Yeraltı (Ali isteği 2026-12-20): şikâyetle cezası süren IRC nick'inin mesajları meydana değil yeraltı odasına düşer.
  // IRC'nin kendisinde yazmaya devam eder (orayı Mithland yönetmez); burada yalnızca okuma yapılır.
  let alti = [];
  if (mesajlar.length) {
    const kimlik = x => 'irc:' + ircAd(x && x.nick).toLowerCase();
    const cezali = await cezaliIrc(env.DB, mesajlar.map(kimlik)).catch(() => new Set());
    if (cezali.size) { alti = mesajlar.filter(x => cezali.has(kimlik(x))); mesajlar = mesajlar.filter(x => !cezali.has(kimlik(x))); }
  }
  if (alti.length) await env.MEYDAN.get(odaKimligi(env, YERALTI)).fetch('https://meydan/irc', {method: 'POST', headers: {'x-is': 'irc'}, body: JSON.stringify({mesajlar: alti, gx: YERALTI})}).catch(e => console.log('yeraltı irc', e.message));
  if (!mesajlar.length && !kisiler) return json({ok: true, eklenen: 0, yeralti: alti.length});
  const r = await env.MEYDAN.get(odaKimligi(env, gx)).fetch('https://meydan/irc', {method: 'POST', headers: {'x-is': 'irc'}, body: JSON.stringify({mesajlar, kisiler, gx})});
  return new Response(await r.text(), {status: r.status, headers: {'content-type': 'application/json'}});
}
const anahtarEsit = async (a, b) => (await ozet(String(a))) === (await ozet(String(b)));

// Şu an hangi galakside kaç kişi var (açılış sayfası ve Keşfet, Ali isteği 2026-12-22). Girişsiz de okunur.
// Her galaksi odası ayrı bir Durable Object: hepsini her istekte uyandırmamak için sonuç 60 sn önbellekte tutulur.
// Galaksi listesi istemcideki galaksiler.js GX ile aynı (yeraltı sayılmaz). IRC'den yansıyan kişiler ana galaksiye sayılır.
const SAYILAN_GX = ['ana', 'muzik', 'yemek', 'sinema', 'futbol', 'kadim', 'derbi', 'yolda', 'gece', 'kahve', 'nobet'];
async function sayilar(env, istek) {
  const anahtar = new Request(new URL('/api/sayilar', istek.url).href), on = caches.default;
  const eski = await on.match(anahtar).catch(() => null);
  if (eski) return eski;
  const n = await Promise.all(SAYILAN_GX.map(gx => env.MEYDAN.get(odaKimligi(env, gx)).fetch('https://meydan/sayi', {headers: {'x-is': 'sayi'}})
    .then(r => r.json()).then(v => v.kisi || 0).catch(() => 0)));
  const galaksiler = Object.fromEntries(SAYILAN_GX.map((gx, i) => [gx, n[i]]));
  const yanit = json({ok: true, toplam: n.reduce((t, x) => t + x, 0), galaksiler, zaman: Date.now()}, 200, {'cache-control': 'public, max-age=60'});
  await on.put(anahtar, yanit.clone()).catch(() => {});
  return new Response(yanit.body, {status: 200, headers: {...Object.fromEntries(yanit.headers), 'cache-control': 'no-store'}});
}

// Canlı meydana bağlan: oturum varsa karakterle, yoksa misafir olarak (yalnızca izler)
async function canli(istek, env, url, db) {
  if (istek.method !== 'GET' || istek.headers.get('upgrade') !== 'websocket') return hata('WebSocket bekleniyor', 426);
  if (!kokenUygun(istek)) return hata('İzin verilmeyen kaynak', 403);   // başka sitelerden açılan bağlantılar (CSWSH)
  let gx = url.searchParams.get('gx') || 'ana';
  if (!/^[a-z0-9-]{1,24}$/.test(gx)) return hata('Geçersiz galaksi', 400);
  const hesap = await oturumHesap(db, istek);
  let kim = {misafir: true};
  if (hesap) {
    const satir = await db.prepare('SELECT * FROM karakter WHERE hesap_id = ?').bind(hesap.id).first(), k = karakterGorunum(satir);
    if (k) kim = {hesap: hesap.id, nick: k.nick, irk: k.irk, av: k.avatar, xp: k.xp, unvan: unvanAdi(satir.unvan), sus: gorunenSus(giyimOku(satir.giyim)),
      kv: await kaliciVarlik(db, hesap.id)};   // kalıcı varlık kademesi: çıkınca uzakta kalma süresi (sunucu/meydan.js)
  }
  // Yeraltı evreni (Ali isteği 2026-12-20): cezası süren kişi hangi galaksiyi isterse istesin yeraltına bağlanır;
  // cezası olmayan (ve misafir) yeraltına giremez, ana galaksiye bağlanır.
  const ceza = kim.hesap ? await cezaSuresi(db, kim.hesap) : null;
  if (ceza) { gx = YERALTI; kim.ceza = ceza; }
  else if (gx === YERALTI) gx = 'ana';
  const stub = env.MEYDAN.get(odaKimligi(env, gx));
  // Tarayıcının asıl isteği (WebSocket başlıklarıyla) olduğu gibi odaya gider; kim olduğu ek başlıkta
  const hedef = new URL(istek.url); hedef.searchParams.set('gx', gx);   // oda galaksiyi adresten okur (yeraltına yönlendirme dahil)
  const ileri = new Request(hedef, istek);
  ileri.headers.set('x-kim', encodeURIComponent(JSON.stringify(kim)));
  ileri.headers.delete('cookie');
  ileri.headers.delete('x-is');   // x-is yalnızca sunucunun kendi iç istekleri içindir (irc, bildir). Tarayıcıdan gelirse odaya geçmez
  return stub.fetch(ileri);
}

export default {
  async fetch(istek, env) {
    const url = new URL(istek.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(istek);
    try { return await api(istek, env, url); }
    catch (e) { console.log('sunucu hatası', e && e.stack); return hata('Sunucuda bir sorun oldu, biraz sonra yeniden dene.', 500); }
  },
};
