// ---------- D1 veritabanı şeması ----------
// Tablolar ilk istekte kendiliğinden kurulur; konsolda komut çalıştırmak gerekmez.
// Şemayı değiştirirsen SEMA_SURUM'u bir artır ve değişikliği ADIMLAR listesinin sonuna ekle (eski adımları silme).
const SEMA_SURUM = 12;
const ADIMLAR = [
  // 1: hesaplar, karakterler, oturumlar, e-posta bağlantıları, mesajlar, puanlar
  `CREATE TABLE IF NOT EXISTS hesap (
    id TEXT PRIMARY KEY, eposta TEXT UNIQUE, google TEXT UNIQUE,
    olusma INTEGER NOT NULL, son_giris INTEGER, durum TEXT NOT NULL DEFAULT 'aktif')`,
  `CREATE TABLE IF NOT EXISTS karakter (
    hesap_id TEXT PRIMARY KEY REFERENCES hesap(id), nick TEXT NOT NULL, nick_k TEXT NOT NULL UNIQUE,
    irk TEXT NOT NULL, avatar INTEGER NOT NULL, cinsiyet TEXT, gercek_cinsiyet TEXT, ayni INTEGER NOT NULL DEFAULT 0,
    dogum TEXT NOT NULL, dil TEXT NOT NULL DEFAULT 'tr', onay_surum TEXT, onay_zaman INTEGER,
    xp INTEGER NOT NULL DEFAULT 0, toz INTEGER NOT NULL DEFAULT 0, gp INTEGER NOT NULL DEFAULT 0, olusma INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS oturum (anahtar TEXT PRIMARY KEY, hesap_id TEXT NOT NULL, bitis INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS oturum_hesap ON oturum(hesap_id)`,
  `CREATE TABLE IF NOT EXISTS eposta_kod (anahtar TEXT PRIMARY KEY, eposta TEXT NOT NULL, hatirla INTEGER NOT NULL, bitis INTEGER NOT NULL, zaman INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS eposta_kod_e ON eposta_kod(eposta, zaman)`,
  `CREATE TABLE IF NOT EXISTS mesaj (id TEXT PRIMARY KEY, hesap_id TEXT NOT NULL, yer TEXT NOT NULL, metin TEXT NOT NULL, zaman INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS mesaj_yer ON mesaj(yer, zaman)`,
  `CREATE TABLE IF NOT EXISTS puan (
    id INTEGER PRIMARY KEY, veren TEXT NOT NULL, alan TEXT NOT NULL, mesaj TEXT NOT NULL, olcut TEXT NOT NULL,
    agirlik REAL NOT NULL, xp INTEGER NOT NULL, gun TEXT NOT NULL, zaman INTEGER NOT NULL, UNIQUE(veren, mesaj))`,
  `CREATE INDEX IF NOT EXISTS puan_veren ON puan(gun, veren, alan)`,
  `CREATE TABLE IF NOT EXISTS sema (ad TEXT PRIMARY KEY, surum INTEGER NOT NULL)`,
  // 11: IRC köprüsünden yansıyan kişilerin XP'si (Ali isteği 2026-12-19). Hesapları yok; nick'e (küçük harf) bağlı. Kimlikleri 'irc:' + nick_k
  `CREATE TABLE IF NOT EXISTS irc_xp (nick_k TEXT PRIMARY KEY, xp INTEGER NOT NULL DEFAULT 0)`,
  // 2: arkadaşlık, engelleme, özel sohbet (3. aşama)
  `CREATE TABLE IF NOT EXISTS arkadas (kimden TEXT NOT NULL, kime TEXT NOT NULL, durum TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (kimden, kime))`,
  `CREATE INDEX IF NOT EXISTS arkadas_kime ON arkadas(kime)`,
  `CREATE TABLE IF NOT EXISTS engel (eden TEXT NOT NULL, edilen TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (eden, edilen))`,
  `CREATE TABLE IF NOT EXISTS ozel (id TEXT PRIMARY KEY, davet_eden TEXT NOT NULL, davetli TEXT NOT NULL, durum TEXT NOT NULL,
    zaman INTEGER NOT NULL, son INTEGER NOT NULL, okudu_a INTEGER NOT NULL DEFAULT 0, okudu_b INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS ozel_a ON ozel(davet_eden, durum)`,
  `CREATE INDEX IF NOT EXISTS ozel_b ON ozel(davetli, durum)`,
  `CREATE TABLE IF NOT EXISTS ozel_mesaj (id TEXT PRIMARY KEY, ozel_id TEXT NOT NULL, hesap TEXT NOT NULL, metin TEXT NOT NULL, t INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ozel_mesaj_o ON ozel_mesaj(ozel_id, t)`,
  // 3: şikâyetler ve cezalar (3b)
  `CREATE TABLE IF NOT EXISTS sikayet (id TEXT PRIMARY KEY, eden TEXT NOT NULL, edilen TEXT NOT NULL, mesaj TEXT NOT NULL, yer TEXT NOT NULL,
    metin TEXT NOT NULL, sebep TEXT NOT NULL, durum TEXT NOT NULL, gerekce TEXT, zaman INTEGER NOT NULL, karar_zaman INTEGER, karar_veren TEXT, kademe INTEGER)`,
  `CREATE INDEX IF NOT EXISTS sikayet_eden ON sikayet(eden, zaman)`,
  `CREATE INDEX IF NOT EXISTS sikayet_durum ON sikayet(durum, zaman)`,
  `CREATE TABLE IF NOT EXISTS ceza (hesap_id TEXT PRIMARY KEY, kademe INTEGER NOT NULL DEFAULT 0, son INTEGER NOT NULL DEFAULT 0,
    susturma INTEGER NOT NULL DEFAULT 0, uzak INTEGER NOT NULL DEFAULT 0, sikayet_kilit INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS giris_deneme (nick_k TEXT NOT NULL, t INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS giris_deneme_nick ON giris_deneme(nick_k, t)`,
  // 6: kayıtlı nick için e-posta onay kodları (kayit = nick kaydı, sifirla = şifremi unuttum)
  `CREATE TABLE IF NOT EXISTS eposta_onay (hesap_id TEXT NOT NULL, amac TEXT NOT NULL, eposta TEXT NOT NULL, kod TEXT NOT NULL, sifre TEXT,
    bitis INTEGER NOT NULL, deneme INTEGER NOT NULL DEFAULT 0, zaman INTEGER NOT NULL, PRIMARY KEY (hesap_id, amac))`,
  `CREATE TABLE IF NOT EXISTS eposta_istek (hesap_id TEXT NOT NULL, t INTEGER NOT NULL)`,
  // 9: ilerleme modülü (sunucu/ilerleme.js): sayaçlar (donem: g:gün, h:pazartesi, t toplam), görev/rozet ödülleri, rozetler, yetenekler
  `CREATE TABLE IF NOT EXISTS sayac (hesap_id TEXT NOT NULL, donem TEXT NOT NULL, anahtar TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (hesap_id, donem, anahtar))`,
  `CREATE TABLE IF NOT EXISTS odul (hesap_id TEXT NOT NULL, donem TEXT NOT NULL, kaynak TEXT NOT NULL, toz INTEGER NOT NULL, toplandi INTEGER NOT NULL DEFAULT 0, zaman INTEGER NOT NULL, PRIMARY KEY (hesap_id, donem, kaynak))`,
  `CREATE TABLE IF NOT EXISTS rozet (hesap_id TEXT NOT NULL, rozet TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (hesap_id, rozet))`,
  `CREATE TABLE IF NOT EXISTS yetenek (hesap_id TEXT NOT NULL, yetenek TEXT NOT NULL, kademe INTEGER NOT NULL DEFAULT 0, gelisen INTEGER, notu TEXT, PRIMARY KEY (hesap_id, yetenek))`,
  // 12: yıldız tozu tek kaynak (sunucu/toz.js, Ali isteği 2026-12-22): her toz hareketi, Mağaza eşyaları, haftalık oyun skorları
  `CREATE TABLE IF NOT EXISTS toz_kayit (id INTEGER PRIMARY KEY, hesap_id TEXT NOT NULL, gun TEXT NOT NULL, kaynak TEXT NOT NULL, miktar INTEGER NOT NULL, islem TEXT NOT NULL, zaman INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS toz_kayit_gun ON toz_kayit(hesap_id, gun, kaynak)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS toz_kayit_islem ON toz_kayit(islem)`,
  `CREATE TABLE IF NOT EXISTS esya (hesap_id TEXT NOT NULL, esya TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (hesap_id, esya))`,
  `CREATE TABLE IF NOT EXISTS skor (hesap_id TEXT NOT NULL, oyun TEXT NOT NULL, hafta TEXT NOT NULL, en_iyi INTEGER NOT NULL DEFAULT 0, oynama INTEGER NOT NULL DEFAULT 0,
    kazanma INTEGER NOT NULL DEFAULT 0, zaman INTEGER NOT NULL, PRIMARY KEY (hesap_id, oyun, hafta))`,
  `CREATE INDEX IF NOT EXISTS skor_tablo ON skor(oyun, hafta, en_iyi)`,
  // 12: arkadaşlar kimin çevrimiçi olduğunu ve hangi galakside olduğunu görür (meydan.js bağlanınca yazar, son sekme kapanınca siler)
  `CREATE TABLE IF NOT EXISTS cevrimici (hesap_id TEXT PRIMARY KEY, gx TEXT NOT NULL, t INTEGER NOT NULL)`,
  // 12: özel sohbette resim (sosyal.js). Resim ayrı tabloda: mesaj listesi hafif kalsın, resim /api/ozel/resim ile ayrıca gelir
  `CREATE TABLE IF NOT EXISTS ozel_resim (mesaj_id TEXT PRIMARY KEY, ozel_id TEXT NOT NULL, tur TEXT NOT NULL, veri TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS mesaj_hesap ON mesaj(hesap_id, zaman)`,
];
// Tek seferlik veri düzeltmeleri: yalnızca veritabanı o sürümün altındaysa çalışır
const TEK_SEFER = {
  4: [`UPDATE karakter SET xp = MAX(xp, 13048) WHERE nick_k = 'al_el'`],
  5: [`ALTER TABLE hesap ADD COLUMN sifre TEXT`],   // Ali kararı (2026-12-17): rumuz + şifreyle giriş (sifre.js)
  // Ali kararı (2026-12-18): geçici nick'ler tekil değil (aynı nick'i başkası da alabilir); yalnızca kayıtlı (e-posta + şifre) nick'ler tekil.
  // SQLite UNIQUE kısıtı kaldırılamadığı için karakter tablosu yeniden kurulur; Google/e-postayla açılmış eski hesaplar kayıtlı sayılır.
  6: [
    `CREATE TABLE karakter_yeni (
      hesap_id TEXT PRIMARY KEY REFERENCES hesap(id), nick TEXT NOT NULL, nick_k TEXT NOT NULL,
      irk TEXT NOT NULL, avatar INTEGER NOT NULL, cinsiyet TEXT, gercek_cinsiyet TEXT, ayni INTEGER NOT NULL DEFAULT 0,
      dogum TEXT NOT NULL, dil TEXT NOT NULL DEFAULT 'tr', onay_surum TEXT, onay_zaman INTEGER,
      xp INTEGER NOT NULL DEFAULT 0, toz INTEGER NOT NULL DEFAULT 0, gp INTEGER NOT NULL DEFAULT 0, olusma INTEGER NOT NULL,
      kayitli INTEGER NOT NULL DEFAULT 0)`,
    `INSERT INTO karakter_yeni SELECT k.hesap_id, k.nick, k.nick_k, k.irk, k.avatar, k.cinsiyet, k.gercek_cinsiyet, k.ayni, k.dogum, k.dil,
      k.onay_surum, k.onay_zaman, k.xp, k.toz, k.gp, k.olusma,
      CASE WHEN h.google IS NOT NULL OR h.eposta IS NOT NULL OR h.sifre IS NOT NULL THEN 1 ELSE 0 END
      FROM karakter k JOIN hesap h ON h.id = k.hesap_id`,
    `DROP TABLE karakter`,
    `ALTER TABLE karakter_yeni RENAME TO karakter`,
    `CREATE UNIQUE INDEX IF NOT EXISTS karakter_kayitli_nick ON karakter(nick_k) WHERE kayitli = 1`,
    `CREATE INDEX IF NOT EXISTS karakter_nick ON karakter(nick_k)`,
  ],
  7: [`ALTER TABLE hesap ADD COLUMN kurtarma TEXT`],   // Ali kararı (2026-12-18): kurtarma e-postası şimdilik onaysız saklanır
  // Ali kararı (2026-12-18): gerçek cinsiyet sorulmaz ve saklanmaz; karakter cinsiyeti avatardan gelir. Eski kayıtlardaki beyan silinir.
  8: [`UPDATE karakter SET gercek_cinsiyet = NULL, ayni = 0`,
      `UPDATE karakter SET cinsiyet = CASE irk || avatar WHEN 'insan0' THEN 'e' WHEN 'insan1' THEN 'e' WHEN 'insan2' THEN 'e' WHEN 'insan3' THEN 'k' WHEN 'insan4' THEN 'k'
        WHEN 'elf0' THEN 'k' WHEN 'elf1' THEN 'k' WHEN 'elf2' THEN 'k' WHEN 'elf3' THEN 'e' WHEN 'elf4' THEN 'e'
        WHEN 'kadim0' THEN 'k' WHEN 'kadim1' THEN 'k' WHEN 'kadim2' THEN 'e' WHEN 'kadim3' THEN 'e' WHEN 'kadim4' THEN 'k' ELSE cinsiyet END`],   // Ali isteği (2026-12-17): moderatör hesabı Al_El level 21 (xpFor(21) = 13048)
  9: [`ALTER TABLE karakter ADD COLUMN unvan TEXT`],   // ilerleme modülü: seçilen unvan (ilerleme-tanim.js UNVANLAR)
  // Ali isteği (2026-12-19): Al_El şifresi sıfırlanır; Ali Google gizli yoluyla girip Profil > Şifre belirle'den yenisini koyar. Kayıtlı nick ve moderatörlük kalır.
  10: [`UPDATE hesap SET sifre = NULL WHERE id IN (SELECT hesap_id FROM karakter WHERE nick_k = 'al_el' AND kayitli = 1)`,
       `DELETE FROM giris_deneme WHERE nick_k = 'al_el'`],
  12: [`ALTER TABLE karakter ADD COLUMN giyim TEXT`,
       `ALTER TABLE mesaj ADD COLUMN balon TEXT`, `ALTER TABLE mesaj ADD COLUMN baslik TEXT`,   // Geçmiş sayfası: hangi balonda yazıldı (sunucudan, 2026-12-22)
       `ALTER TABLE ozel_mesaj ADD COLUMN resim INTEGER NOT NULL DEFAULT 0`],   // takılı eşyalar (JSON): {fx, kanat, aura, cerceve, balon, nick, sus}. sunucu/toz.js
};
let hazir = false;   // aynı sunucu kopyasında şema bir kez kontrol edilir

export async function semaHazirla(db) {
  if (hazir) return;
  let s = 0;
  try { s = (await db.prepare(`SELECT surum FROM sema WHERE ad = 'mithland'`).first('surum')) || 0; } catch (e) { s = 0; }
  if (s < SEMA_SURUM) {
    const tek = Object.entries(TEK_SEFER).filter(([v]) => +v > s).flatMap(([, q]) => q);
    await db.batch([...ADIMLAR.map(q => db.prepare(q)), ...tek.map(q => db.prepare(q)),
      db.prepare(`INSERT INTO sema (ad, surum) VALUES ('mithland', ?) ON CONFLICT(ad) DO UPDATE SET surum = excluded.surum`).bind(SEMA_SURUM)]);
  }
  hazir = true;
}
