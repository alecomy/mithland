# Mithland IRC köprüsü (Zurna #sohbet → Mithland)

`server.js` bilgisayarda (ya da sunucuda) çalışır. Zurna'daki `#sohbet` kanalına `midlandayna` adıyla girer ve kanalda yazılanları:

1. kendi sayfasında gösterir: http://localhost:8080 (yanındaki `public/index.html` ile; canlı akış `/events`)
2. `anahtar.txt` varsa mithland.com'un ana galaksisindeki **Genel** akışa yollar. Orada IRC nick'i olduğu gibi görünür; kanaldaki herkes sağdaki kişi listesinde de çıkar.

IRC kullanıcıları kayıtlılarla aynı kurala göre level atlar: ilk mesajlarında Level 1 olurlar, sonra Mithland'daki kişiler mesajlarını puanladıkça XP kazanırlar.

Her IRC kullanıcısı Mithland'ın kendi ırk ve avatarlarından birini (insan, elf, kadim × 5) seçmiş gibi görünür. Seçim rastgeledir ama nick'e bağlıdır: aynı kişi her gelişinde aynı avatarla görünür.

claude.ai'deki Mithland önizlemesi dışarıya hiç bağlanamaz (tarayıcı izin vermez), bu yüzden IRC orada görünmez; canlı akış mithland.com'da çalışır.

Yalnızca okur: Mithland'dan IRC'ye mesaj gitmez. Link, küfür gibi Mithland denetimine takılan IRC mesajları meydana yazılmaz.

## Bir kez yapılacaklar
1. Node 18 ya da üstü kurulu olsun (`node -v`). Ek paket gerekmez.
2. Bir anahtar uydur (uzun, rastgele bir yazı). Cloudflare'de Worker'a gizli değişken olarak ekle:
   `npx wrangler secret put IRC_ANAHTAR` (ya da panelde Worker `ali` → Settings → Variables and Secrets → Add → Secret, adı `IRC_ANAHTAR`).
3. Aynı yazıyı bu klasörde `anahtar.txt` dosyasına koy. Bu dosya GitHub'a gönderilmez (.gitignore).

## Çalıştırma
```
sh baslat-zurna.sh
```
Ekranda "#sohbet kanalındasın" yazınca mesajlar akmaya başlar. Durdurmak için Ctrl+C.

Başka kanal: `IRC_CHANNEL="#kanal" sh baslat-zurna.sh`. Başka galaksi: `MITHLAND_GX=gece sh baslat-zurna.sh`.

## Botlar
Köprü kanaldaki botları ayıklar; sitede yalnızca gerçek kişiler ve onların mesajları görünür. Bot sayılanlar:
- sunucunun bot işareti olanlar (WHO yanıtında B bayrağı),
- servisler ve adı bot ya da serv ile bitenler (ChanServ, KelimeBot gibi),
- gerçek adında "bot" geçenler,
- `IRC_BOTLAR` ile elle yazılanlar: `IRC_BOTLAR="Radyo,DJ_Kaya" sh baslat-zurna.sh`

Kanal duyuruları (NOTICE) da siteye gitmez. Yerel sayfada (http://localhost:8080) herkes görünmeye devam eder.
