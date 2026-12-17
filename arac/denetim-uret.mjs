// Sohbet denetimini sunucuya kopyalar: istemcideki kelime listeleri ve denetim fonksiyonları tek bir modülde birleşir.
// Her yayında (wrangler deploy) kendiliğinden çalışır (wrangler.jsonc → build). Ali karaliste.js'i değiştirince sunucu da günceller.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const kok = new URL('../', import.meta.url);
const dosyalar = ['yasakli-kelimeler.js', 'karaliste.js', 'denetim.js', 'denetim-ek.js'];
const govde = dosyalar.map(f => `// ===== public/js/cekirdek/${f} =====\n` + readFileSync(new URL('public/js/cekirdek/' + f, kok), 'utf8')).join('\n');
mkdirSync(new URL('sunucu/uretilen/', kok), {recursive: true});
writeFileSync(new URL('sunucu/uretilen/denetim-kelime.js', kok),
  '// OTOMATİK ÜRETİLDİ (arac/denetim-uret.mjs). Elle düzenleme: değişiklik public/js/cekirdek/ altındaki dosyalarda yapılır.\n' +
  govde + '\nexport {icerikBul, anlamKontrol};\n');
console.log('denetim-kelime.js üretildi');
