// Sohbet denetimini sunucuya kopyalar: istemcideki kelime listeleri ve denetim fonksiyonları tek bir modülde birleşir.
// Her yayında (wrangler deploy) kendiliğinden çalışır (wrangler.jsonc → build). Ali karaliste.js'i değiştirince sunucu da günceller.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const kok = new URL('../', import.meta.url);
const dosyalar = ['yasakli-kelimeler.js', 'karaliste.js', 'denetim.js', 'denetim-ek.js'];
const govde = dosyalar.map(f => `// ===== public/js/cekirdek/${f} =====\n` + readFileSync(new URL('public/js/cekirdek/' + f, kok), 'utf8')).join('\n');
mkdirSync(new URL('sunucu/uretilen/', kok), {recursive: true});
writeFileSync(new URL('sunucu/uretilen/denetim-kelime.js', kok),
  '// OTOMATİK ÜRETİLDİ (arac/denetim-uret.mjs). Elle düzenleme: değişiklik public/js/cekirdek/ altındaki dosyalarda yapılır.\n' +
  govde + '\nexport {icerikBul, anlamKontrol, yasakBul};\n');
console.log('denetim-kelime.js üretildi');

// Konu listesi (IRC köprüsünden gelen mesajları sunucu okur, balonlar gerçek kullanıcılardaki gibi açılsın diye; Ali isteği 2026-12-19)
import vm from 'node:vm';
const konuKod = ['konular.js', 'konu-kelimeler.js', 'galaksiler.js'].map(f => readFileSync(new URL('public/js/cekirdek/' + f, kok), 'utf8')).join('\n');
const konu = vm.runInNewContext(konuKod + '\n;({TOPICS: TOPICS.map(t => ({id: t.id, gx: t.gx, title: t.title, kw: KONU_KW[t.id] || []})), KONU_ESIK})', {});
writeFileSync(new URL('sunucu/uretilen/konular.js', kok),
  '// OTOMATİK ÜRETİLDİ (arac/denetim-uret.mjs). Kaynak: public/js/cekirdek/konular.js, konu-kelimeler.js ve galaksiler.js\n' +
  `export const KONULAR = ${JSON.stringify(konu.TOPICS)};\n`);
console.log('konular.js üretildi');
