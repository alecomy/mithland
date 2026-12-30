# Mithland (mithland.com)

Yazı tabanlı galaktik sohbet evreni. Cloudflare Worker olarak yayında.

- `public/` : uygulamanın sayfaları, kodu ve görselleri (eski `motor/canli` klasörü). Haritası: `HARITA.md`.
- `yayin/` : siteye giden karıştırılmış kopya. Her yayında `public/`'ten kendiliğinden üretilir (`arac/yayin-uret.mjs`), depoda durmaz, elle düzenlenmez.
- `sunucu/` : Cloudflare Worker kodu. Yalnızca `/api/` adresleri buraya gelir.
- `wrangler.jsonc` : Worker adı (`ali`), veritabanı (D1, `DB`), Google Client ID, e-posta bağlantısı.

## Yayın
GitHub'a her gönderimde Cloudflare (Workers Builds) kendiliğinden `npx wrangler deploy` çalıştırır. Panelden zip yüklemek gerekmez.

## Bilgisayarda deneme
```
npm install
npx wrangler dev
```
Sonra tarayıcıda http://localhost:8787 aç. Yerel veritabanı `.wrangler/` klasöründe durur.
