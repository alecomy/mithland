// ---------- Mithland IRC köprüsü (Zurna #sohbet → Mithland) ----------
// Bilgisayarda çalışır: IRC kanalına bağlanır, kanaldaki mesajları
//   1) http://localhost:WEB_PORT adresindeki kendi sayfasında canlı gösterir,
//   2) MITHLAND_ANAHTAR verilmişse mithland.com'un Genel akışına yollar (sunucu/index.js, /api/irc).
// Yalnızca okur: Mithland'dan IRC'ye mesaj göndermez. Ek paket gerekmez (Node 18 ya da üstü).
// Ayarlar ortam değişkenleriyle gelir (baslat-zurna.sh): IRC_HOST, IRC_PORT, IRC_TLS, IRC_CHANNEL, IRC_NICK, WEB_PORT,
// MITHLAND_ADRES (varsayılan https://mithland.com), MITHLAND_ANAHTAR, MITHLAND_GX (galaksi, varsayılan ana).

import net from 'node:net';
import tls from 'node:tls';
import http from 'node:http';

const A = {
  host: process.env.IRC_HOST || 'irc.zurna.net',
  port: +(process.env.IRC_PORT || 6667),
  tls: /^(1|true|evet)$/i.test(process.env.IRC_TLS || ''),
  kanal: process.env.IRC_CHANNEL || '#sohbet',
  nick: process.env.IRC_NICK || 'midlandayna',
  web: +(process.env.WEB_PORT || 8080),
  adres: (process.env.MITHLAND_ADRES || 'https://mithland.com').replace(/\/+$/, ''),
  anahtar: process.env.MITHLAND_ANAHTAR || '',
  gx: process.env.MITHLAND_GX || 'ana',
};
const son = [];            // son 200 mesaj (sayfa açılınca gösterilir)
const dinleyen = new Set(); // açık sayfalar (SSE)
let kuyruk = [], durum = 'bağlanıyor', deneme = 0, nick = A.nick;
const log = (...x) => console.log(new Date().toLocaleTimeString('tr-TR'), ...x);

// ---------- IRC ----------
function baglan() {
  durum = 'bağlanıyor'; yayinla({tip: 'durum', durum});
  const s = A.tls ? tls.connect({host: A.host, port: A.port, servername: A.host}) : net.connect(A.port, A.host);
  s.setEncoding('utf8');
  const yaz = satir => s.write(satir + '\r\n');
  let tampon = '';
  s.on(A.tls ? 'secureConnect' : 'connect', () => {
    log(`IRC: ${A.host}:${A.port} bağlandı`);
    yaz(`NICK ${nick}`); yaz(`USER ${A.nick} 0 * :Mithland aynasi`);
  });
  s.on('data', parca => {
    tampon += parca;
    const satirlar = tampon.split(/\r?\n/); tampon = satirlar.pop();
    for (const satir of satirlar) isle(satir, yaz);
  });
  const bitti = neden => {
    if (s._bitti) return; s._bitti = true;
    durum = 'koptu'; yayinla({tip: 'durum', durum});
    const bekle = Math.min(60, 5 * 2 ** deneme++);
    log(`IRC bağlantısı koptu (${neden}). ${bekle} sn sonra yeniden denenecek.`);
    setTimeout(baglan, bekle * 1000);
  };
  s.on('error', e => bitti(e.message));
  s.on('close', () => bitti('kapandı'));
}

function isle(satir, yaz) {
  // :kaynak KOMUT param1 param2 :son parametre
  const m = satir.match(/^(?::(\S+) )?(\S+)((?: (?!:)\S+)*)(?: :(.*))?$/);
  if (!m) return;
  const [, kaynak = '', komut, orta, sonParam = ''] = m;
  const kimden = kaynak.split('!')[0], p = orta.trim().split(' ').filter(Boolean);
  if (komut === 'PING') return yaz(`PONG :${sonParam || p[0] || ''}`);
  if (komut === '001') { deneme = 0; log(`IRC: giriş tamam (${nick}), ${A.kanal} kanalına giriliyor`); return yaz(`JOIN ${A.kanal}`); }
  if (komut === '433') { nick = A.nick + '_' + Math.floor(Math.random() * 100); return yaz(`NICK ${nick}`); }   // nick kullanımda
  if (komut === '366') { durum = 'bağlı'; yayinla({tip: 'durum', durum}); return log(`IRC: ${A.kanal} kanalındasın`); }
  if (komut === '474' || komut === '473' || komut === '475') return log(`IRC: kanala girilemedi (${komut}): ${sonParam}`);
  if (komut === 'PRIVMSG' && (p[0] || '').toLowerCase() === A.kanal.toLowerCase()) {
    let text = sonParam, eylem = false;
    const act = text.match(/^\x01ACTION (.*)\x01$/);
    if (act) { text = act[1]; eylem = true; } else if (text.startsWith('\x01')) return;   // diğer CTCP'ler
    text = text.replace(/\x03\d{0,2}(,\d{1,2})?|[\x02\x0f\x16\x1d\x1f]/g, '').trim();   // renk ve biçim kodları
    if (!text) return;
    mesaj({nick: kimden, text: eylem ? `* ${text}` : text, t: Date.now()});
  }
}

function mesaj(x) {
  son.push(x); if (son.length > 200) son.shift();
  yayinla({tip: 'mesaj', m: x});
  if (A.anahtar) kuyruk.push(x);
}

// ---------- Mithland'a gönderim (2 sn'de bir toplu) ----------
async function gonder() {
  if (!kuyruk.length) return;
  const paket = kuyruk.splice(0, 50);
  try {
    const r = await fetch(`${A.adres}/api/irc`, {method: 'POST', headers: {'content-type': 'application/json', authorization: `Bearer ${A.anahtar}`}, body: JSON.stringify({gx: A.gx, mesajlar: paket})});
    if (r.status === 401) { log('Mithland: anahtar kabul edilmedi (IRC_ANAHTAR ile MITHLAND_ANAHTAR aynı mı?)'); return; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
  } catch (e) {
    log('Mithland gönderimi olmadı:', e.message);
    kuyruk = paket.concat(kuyruk).slice(-300);   // sonra yeniden dene
  }
}
if (A.anahtar) setInterval(gonder, 2000);

// ---------- Yerel sayfa: http://localhost:WEB_PORT ----------
function yayinla(v) { const s = `data: ${JSON.stringify(v)}\n\n`; for (const r of dinleyen) r.write(s); }
const SAYFA = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mithland aynası</title><style>body{margin:0;background:#0d1028;color:#f2ecdc;font:16px/1.5 system-ui,sans-serif}
header{padding:14px 18px;background:#1c2244;display:flex;gap:12px;align-items:center}h1{font-size:20px;margin:0}#d{font-size:13px;opacity:.8}
#l{list-style:none;margin:0;padding:12px 18px;max-width:900px}li{padding:4px 0;border-bottom:1px solid #ffffff14}b{color:#e8b75a}time{opacity:.6;font-size:13px;margin-right:8px}</style></head>
<body><header><h1>${A.kanal} · ${A.host}</h1><span id="d">bağlanıyor</span></header><ul id="l"></ul><script>
const l=document.getElementById('l'),d=document.getElementById('d');
function ekle(m){const li=document.createElement('li'),t=document.createElement('time'),b=document.createElement('b');
t.textContent=new Date(m.t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});b.textContent=m.nick+': ';
li.append(t,b,document.createTextNode(m.text));l.append(li);if(l.children.length>300)l.firstChild.remove();scrollTo(0,document.body.scrollHeight)}
const es=new EventSource('/akis');es.onmessage=e=>{const v=JSON.parse(e.data);if(v.tip==='mesaj')ekle(v.m);else if(v.tip==='durum')d.textContent=v.durum;else if(v.tip==='hepsi'){l.textContent='';v.son.forEach(ekle);d.textContent=v.durum}};
es.onerror=()=>d.textContent='köprüye bağlanılamıyor';</script></body></html>`;

http.createServer((istek, yanit) => {
  if (istek.url === '/akis') {
    yanit.writeHead(200, {'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', connection: 'keep-alive'});
    yanit.write(`data: ${JSON.stringify({tip: 'hepsi', son, durum})}\n\n`);
    dinleyen.add(yanit); istek.on('close', () => dinleyen.delete(yanit));
    return;
  }
  if (istek.url === '/son') { yanit.writeHead(200, {'content-type': 'application/json; charset=utf-8'}); return yanit.end(JSON.stringify(son)); }
  yanit.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); yanit.end(SAYFA);
}).listen(A.web, () => log(`Sayfa: http://localhost:${A.web}  ·  Mithland'a gönderim: ${A.anahtar ? A.adres : 'kapalı (MITHLAND_ANAHTAR yok)'}`));
setInterval(() => yayinla({tip: 'nabiz'}), 25000);   // açık sayfaların bağlantısı düşmesin

baglan();
