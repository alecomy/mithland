// Siteye gidecek kopyayı üretir: public/ (okunaklı kaynak, elle düzenlenir) → yayin/ (karıştırılmış, elle düzenlenmez, depoya girmez).
// Ali isteği (2026-12-22): site kopyalanması zor olsun. Açıklama notları silinir, js dosyaları iki pakette birleşir, adlar kısaltılır.
// Her yayında kendiliğinden çalışır (wrangler.jsonc → build). Bir sorun görürse durur; o zaman yayın yapılmaz, eski sürüm sitede kalır.
//   js/<özet>.js   her sayfanın ortak çekirdeği bir paket, sayfanın kendi dosyaları + kabuk.js bir paket
//   sw.js          DOSYALAR listesi paketlere göre yazılır, SURUM içerikten hesaplanır (elle artırmak gerekmez)
import {readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {parse} from 'acorn';
import {minify} from 'terser';
import {transform} from 'esbuild';

const kok = fileURLToPath(new URL('../', import.meta.url)), KAYNAK = path.join(kok, 'public'), HEDEF = path.join(kok, 'yayin');
const oku = f => readFileSync(path.join(KAYNAK, f), 'utf8');
const yaz = (f, s) => { const h = path.join(HEDEF, f); mkdirSync(path.dirname(h), {recursive: true}); writeFileSync(h, s); };
const ozet = s => createHash('sha256').update(s).digest('hex').slice(0, 10);
const dur = m => { throw new Error('yayin-uret: ' + m); };

const dosyalar = readdirSync(KAYNAK, {recursive: true, withFileTypes: true}).filter(d => d.isFile())
  .map(d => path.relative(KAYNAK, path.join(d.parentPath, d.name)).split(path.sep).join('/')).sort();

// 1) Siteye hiç gitmeyecek dosyalar: deneme-yukle.js listesi (yasaklı kelimeler, denetim, puan hesabı, konu kelimeleri, botlar)
const YUKLE = 'js/cekirdek/deneme-yukle.js';
const gizliBlok = oku(YUKLE).match(/DENEME_DOSYALARI = \[([^\]]*)\]/) || dur('deneme-yukle.js içinde DENEME_DOSYALARI bulunamadı');
const GIZLI = new Set([...gizliBlok[1].matchAll(/'([^']+)'/g)].map(m => m[1]));
for (const f of GIZLI) if (!existsSync(path.join(KAYNAK, f))) dur(f + ' yok (deneme-yukle.js)');
const BOT_YOK = 'window.schedule = function () {}; window.timer = undefined;';   // deneme-yukle.js'in canlıdaki karşılığı
const jsOku = f => (f === YUKLE ? BOT_YOK : oku(f));

// 2) Sayfalar ve yükledikleri dosyalar
const ETIKET = /[ \t]*<script src="(js\/[^"]+)"><\/script>\n?/g;
const sayfalar = dosyalar.filter(f => f.endsWith('.html')).map(ad => ({ad, html: oku(ad), js: [...oku(ad).matchAll(ETIKET)].map(m => m[1])}));
for (const s of sayfalar) for (const f of s.js) if (GIZLI.has(f)) dur(`${s.ad} gizli dosyayı yüklüyor: ${f}`);
const uygulama = sayfalar.filter(s => s.js.at(-1) === 'js/cekirdek/kabuk.js');
let n = 0; while (uygulama.every(s => s.js[n] && s.js[n] === uygulama[0].js[n])) n++;
const parcalar = s => (s.js.length ? (uygulama.includes(s) ? [s.js.slice(0, n), s.js.slice(n)] : [s.js]) : []);

// 3) Ortak adlar: paketler aynı alanı paylaştığı için her üst düzey ad bütün paketlerde aynı kısa ada çevrilir
const tumJs = [...new Set(sayfalar.flatMap(s => s.js))];
const adlar = new Set();
const desen = d => { if (!d) return; if (d.type === 'Identifier') adlar.add(d.name); else if (d.type === 'ObjectPattern') d.properties.forEach(p => desen(p.value || p.argument)); else if (d.type === 'ArrayPattern') d.elements.forEach(desen); else if (d.type === 'AssignmentPattern') desen(d.left); };
for (const f of tumJs) for (const d of parse(jsOku(f), {ecmaVersion: 'latest'}).body) {
  if (d.type === 'VariableDeclaration') d.declarations.forEach(x => desen(x.id));
  else if (d.id) adlar.add(d.id.name);
}
// Adı değişmeyecekler: onclick="..." içinde, window.X ile ve sayfaların satır içi script'inde kullanılanlar
const korunan = new Set(['SAYFA', 'schedule', 'timer']);
const metin = [...tumJs.map(jsOku), ...sayfalar.map(s => s.html)].join('\n');
for (const m of metin.matchAll(/\son(?:click|error|load|input|change|submit|key\w+|pointer\w+)="([^"]*)"/g)) for (const x of m[1].matchAll(/[A-Za-z_$][\w$]*/g)) korunan.add(x[0]);
for (const m of metin.matchAll(/\b(?:window|self|globalThis)\.([A-Za-z_$][\w$]*)/g)) korunan.add(m[1]);
const props = {}, tarayici = new Set(['top', 'self', 'name', 'do', 'if', 'in', 'of', 'as', 'is', 'let', 'new', 'var', 'for', 'try', 'NaN', 'URL', 'CSS']);
const harf = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
let say = 0;
const kisa = () => { for (;;) { const i = say++; const a = harf[i % 52] + (harf + '0123456789')[Math.floor(i / 52) % 62] + (i >= 52 * 62 ? '_' : ''); if (!tarayici.has(a) && !adlar.has(a) && !korunan.has(a)) return a; } };
for (const a of [...adlar].sort((x, y) => (ozet(x) < ozet(y) ? -1 : 1))) if (!korunan.has(a)) props['$' + a] = kisa();

const AYAR = {ecma: 2020, compress: {passes: 2, toplevel: false}, format: {comments: false, ascii_only: false}};
async function karistir(kod) {
  const r = await minify(kod, {...AYAR, mangle: {toplevel: true, reserved: [...korunan]}, nameCache: {vars: {props: {...props}}}});
  return r.code;
}

// 4) Yaz
rmSync(HEDEF, {recursive: true, force: true});
const paket = new Map();   // kaynak listesi → yayındaki ad
for (const s of sayfalar) for (const p of parcalar(s)) {
  const k = p.join('|'); if (paket.has(k)) continue;
  const kod = await karistir(p.map(jsOku).join('\n;\n')), ad = `js/${ozet(kod)}.js`;
  paket.set(k, ad); yaz(ad, kod);
}
const css = async s => (await transform(s, {loader: 'css', minify: true, target: 'es2022', legalComments: 'none'})).code.trim();
async function htmlYaz(s) {
  const p = parcalar(s).map(x => paket.get(x.join('|')));
  // Dosya etiketleri yerine paketler: ilki ilk etiketin, ikincisi sayfa dosyalarının başladığı yere
  let i = 0; const yer = uygulama.includes(s) ? new Set([0, n]) : new Set([0]);
  let h = s.html.replace(ETIKET, () => (yer.has(i++) ? `<script src="${p.shift()}"></script>\n` : ''));
  h = h.replace(/<!--(?!\[if)[\s\S]*?-->\n?/g, '');
  const bol = h.split(/(<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>)/);
  for (let j = 1; j < bol.length; j += 2) {
    const [, et, ic] = bol[j].match(/^<(script|style)>([\s\S]*)<\/\1>$/);
    // Uygulama sayfalarında satır içi script yalnızca SAYFA adını verir; ötekiler (açılış, slot) kendi başına çalışır
    const kod = et === 'style' ? await css(ic) : (await minify(ic, {...AYAR, mangle: {toplevel: !s.js.some(f => f.includes('ayarlar')), reserved: [...korunan]}})).code;
    bol[j] = `<${et}>${kod}</${et}>`;
  }
  yaz(s.ad, bol.map((x, j) => (j % 2 ? x : x.replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n'))).join(''));
}
for (const s of sayfalar) await htmlYaz(s);
for (const f of dosyalar) {
  if (f.endsWith('.html') || f.startsWith('js/') || f.endsWith('.md') || f === 'sw.js' || f === '.assetsignore') continue;
  if (f.endsWith('.css')) yaz(f, await css(oku(f)));
  else { mkdirSync(path.dirname(path.join(HEDEF, f)), {recursive: true}); copyFileSync(path.join(KAYNAK, f), path.join(HEDEF, f)); }
}

// 5) Service worker: önbellek listesi ve sürüm
const cikan = () => readdirSync(HEDEF, {recursive: true, withFileTypes: true}).filter(d => d.isFile()).map(d => path.join(d.parentPath, d.name)).sort();
const surum = 'mithland-' + ozet(cikan().map(f => path.relative(HEDEF, f) + ozet(readFileSync(f))).join('\n') + oku('sw.js'));
const LISTE = /const DOSYALAR = (\[[^\]]*\]);/, sw = oku('sw.js');
const liste = [...JSON.parse((sw.match(LISTE) || dur('sw.js içinde DOSYALAR bulunamadı'))[1]).filter(f => !f.startsWith('js/')), ...paket.values()];
for (const f of liste) if (f !== './' && !existsSync(path.join(HEDEF, f)) && !existsSync(path.join(HEDEF, f + '.html'))) dur('sw.js DOSYALAR listesindeki dosya yok: ' + f);
yaz('sw.js', (await minify(sw.replace(/const SURUM = '[^']*';/, `const SURUM = '${surum}';`).replace(LISTE, `const DOSYALAR = ${JSON.stringify(liste)};`), {...AYAR, mangle: {toplevel: true}})).code);

// 6) Son kontrol: her paket çözümlenebiliyor mu
const cikti = [...paket.values()].map(f => readFileSync(path.join(HEDEF, f), 'utf8'));
cikti.forEach(k => parse(k, {ecmaVersion: 'latest'}));
console.log(`yayin/ üretildi: ${paket.size} js paketi, ${(cikti.join('').length / 1024).toFixed(0)} KB, ${surum}`);
