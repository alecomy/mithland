// IRC -> Web ayna (test düzeneği)
// Bir IRC kanalına bot olarak bağlanır, kanaldaki nick listesini ve mesajları
// tarayıcıya canlı (Server-Sent Events) aktarır. Ek paket gerektirmez: node server.js
// Mithland eki (2026-12-19): MITHLAND_ANAHTAR verilince mesajlar ve kanaldaki kişiler mithland.com'a da gider
// (sunucu/index.js /api/irc). Orada Genel akışta "nick·zurna" adıyla, Mithland'ın kendi avatarlarından biriyle görünür.
'use strict';
const net = require('net');
const tls = require('tls');
const http = require('http');
const fs = require('fs');
const path = require('path');

const cfg = {
  ircHost: process.env.IRC_HOST || 'irc.libera.chat',
  ircPort: Number(process.env.IRC_PORT || 6697),
  ircTls: (process.env.IRC_TLS || 'true') === 'true',
  nick: process.env.IRC_NICK || 'webayna' + Math.floor(Math.random() * 1000),
  channel: process.env.IRC_CHANNEL || '#webayna-test',
  channelKey: process.env.IRC_CHANNEL_KEY || '',
  password: process.env.IRC_PASS || '',          // sunucu şifresi (PASS)
  nickservPass: process.env.NICKSERV_PASS || '', // isteğe bağlı
  webPort: Number(process.env.WEB_PORT || 8080),
  history: Number(process.env.HISTORY || 200),
  mithAdres: (process.env.MITHLAND_ADRES || 'https://mithland.com').replace(/\/+$/, ''),
  mithAnahtar: process.env.MITHLAND_ANAHTAR || '',
  mithGx: process.env.MITHLAND_GX || 'ana',
};

// ---- Durum ----
const users = new Map(); // nick(lower) -> { nick, prefix }
const history = [];      // son mesajlar
const clients = new Set();

function push(evt) {
  evt.time = Date.now();
  if (evt.type === 'msg' || evt.type === 'event') {
    history.push(evt);
    if (history.length > cfg.history) history.shift();
  }
  const data = `data: ${JSON.stringify(evt)}\n\n`;
  for (const res of clients) res.write(data);
  mithland(evt);
}

// ---- Mithland'a gönderim: 2 sn'de bir toplu ----
let mKuyruk = [], mKisiDegisti = true;
function mithland(evt) {
  if (!cfg.mithAnahtar) return;
  if (evt.type === 'msg') mKuyruk.push({nick: evt.nick, text: evt.action ? `* ${evt.text}` : evt.text, t: evt.time});
  if (evt.type === 'users' || evt.type === 'status') mKisiDegisti = true;
}
async function mithlandGonder() {
  if (!mKuyruk.length && !mKisiDegisti) return;
  const mesajlar = mKuyruk.splice(0, 50), kisiDegisti = mKisiDegisti;
  mKisiDegisti = false;
  const govde = {gx: cfg.mithGx, mesajlar};
  if (kisiDegisti) govde.kisiler = userList().map(u => u.nick).slice(0, 300);
  try {
    const r = await fetch(`${cfg.mithAdres}/api/irc`, {method: 'POST', headers: {'content-type': 'application/json', authorization: `Bearer ${cfg.mithAnahtar}`}, body: JSON.stringify(govde)});
    if (r.status === 401) return console.log('[mithland] anahtar kabul edilmedi: IRC_ANAHTAR ile anahtar.txt aynı mı?');
    if (!r.ok) throw new Error('HTTP ' + r.status);
  } catch (e) {
    console.log('[mithland] gönderilemedi:', e.message);
    mKuyruk = mesajlar.concat(mKuyruk).slice(-300); if (kisiDegisti) mKisiDegisti = true;
  }
}
if (cfg.mithAnahtar) { setInterval(mithlandGonder, 2000); setInterval(() => { mKisiDegisti = true; }, 5 * 60e3); }
function userList() {
  return [...users.values()].sort((a, b) => rank(a.prefix) - rank(b.prefix) || a.nick.localeCompare(b.nick, 'tr'));
}
function rank(p) { return { '~': 0, '&': 1, '@': 2, '%': 3, '+': 4 }[p] ?? 5; }
function sendUsers() { push({ type: 'users', users: userList() }); }

// ---- IRC ----
let sock, buf = '', currentNick = cfg.nick, reconnectDelay = 5000;

function raw(line) { if (sock && !sock.destroyed) sock.write(line + '\r\n'); }

function connect() {
  console.log(`[irc] ${cfg.ircHost}:${cfg.ircPort} (tls=${cfg.ircTls}) bağlanılıyor...`);
  const opts = { host: cfg.ircHost, port: cfg.ircPort };
  sock = cfg.ircTls ? tls.connect({ ...opts, servername: cfg.ircHost }) : net.connect(opts);
  sock.setEncoding('utf8');
  sock.on(cfg.ircTls ? 'secureConnect' : 'connect', () => {
    reconnectDelay = 5000;
    if (cfg.password) raw(`PASS ${cfg.password}`);
    raw(`NICK ${currentNick}`);
    raw(`USER ${currentNick} 0 * :IRC Web Ayna`);
  });
  sock.on('data', d => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, '');
      buf = buf.slice(i + 1);
      if (line) handle(line);
    }
  });
  sock.on('error', e => console.log('[irc] hata:', e.message));
  sock.on('close', () => {
    console.log(`[irc] bağlantı koptu, ${reconnectDelay / 1000} sn sonra tekrar`);
    users.clear(); sendUsers();
    push({ type: 'status', online: false });
    setTimeout(connect, reconnectDelay);
    reconnectDelay = Math.min(reconnectDelay * 2, 120000);
  });
}

function parse(line) {
  let prefix = '', rest = line;
  if (rest.startsWith('@')) rest = rest.slice(rest.indexOf(' ') + 1); // IRCv3 etiketleri
  if (rest.startsWith(':')) { const s = rest.indexOf(' '); prefix = rest.slice(1, s); rest = rest.slice(s + 1); }
  const params = [];
  while (rest) {
    if (rest.startsWith(':')) { params.push(rest.slice(1)); break; }
    const s = rest.indexOf(' ');
    if (s < 0) { params.push(rest); break; }
    params.push(rest.slice(0, s)); rest = rest.slice(s + 1);
  }
  const cmd = params.shift();
  return { nick: prefix.split('!')[0], cmd, params };
}

const isChan = t => t && t.toLowerCase() === cfg.channel.toLowerCase();
const stripColors = s => s.replace(/\x03\d{0,2}(,\d{1,2})?|[\x02\x0F\x16\x1D\x1F\x1E\x11]/g, '');

function handle(line) {
  const m = parse(line);
  const p = m.params;
  switch (m.cmd) {
    case 'PING': raw(`PONG :${p[0]}`); break;
    case '001':
      currentNick = p[0];
      if (cfg.nickservPass) raw(`PRIVMSG NickServ :IDENTIFY ${cfg.nickservPass}`);
      raw(`JOIN ${cfg.channel}${cfg.channelKey ? ' ' + cfg.channelKey : ''}`);
      push({ type: 'status', online: true, channel: cfg.channel, server: cfg.ircHost });
      console.log(`[irc] bağlandı, nick=${currentNick}, ${cfg.channel} kanalına giriliyor`);
      break;
    case '433': currentNick = currentNick + '_'; raw(`NICK ${currentNick}`); break; // nick kullanımda
    case '353': // NAMES
      if (isChan(p[2])) for (const n of p[3].split(' ').filter(Boolean)) {
        const pre = /^[~&@%+]/.test(n) ? n[0] : '';
        const nick = n.replace(/^[~&@%+]+/, '');
        if (nick.toLowerCase() !== currentNick.toLowerCase()) users.set(nick.toLowerCase(), { nick, prefix: pre });
      }
      break;
    case '366': if (isChan(p[0]) || isChan(p[1])) sendUsers(); break;
    case 'JOIN':
      if (!isChan(p[0])) break;
      if (m.nick.toLowerCase() === currentNick.toLowerCase()) { users.clear(); break; }
      users.set(m.nick.toLowerCase(), { nick: m.nick, prefix: '' });
      push({ type: 'event', text: `${m.nick} odaya katıldı` }); sendUsers();
      break;
    case 'PART': case 'KICK': {
      if (!isChan(p[0])) break;
      const who = m.cmd === 'KICK' ? p[1] : m.nick;
      if (who.toLowerCase() === currentNick.toLowerCase()) { setTimeout(() => raw(`JOIN ${cfg.channel}`), 5000); break; }
      users.delete(who.toLowerCase());
      push({ type: 'event', text: m.cmd === 'KICK' ? `${who} odadan atıldı (${m.nick})` : `${who} odadan ayrıldı` }); sendUsers();
      break;
    }
    case 'QUIT':
      if (users.delete(m.nick.toLowerCase())) { push({ type: 'event', text: `${m.nick} çıktı${p[0] ? ' (' + p[0] + ')' : ''}` }); sendUsers(); }
      break;
    case 'NICK': {
      const u = users.get(m.nick.toLowerCase());
      if (m.nick.toLowerCase() === currentNick.toLowerCase()) currentNick = p[0];
      if (u) { users.delete(m.nick.toLowerCase()); u.nick = p[0]; users.set(p[0].toLowerCase(), u); push({ type: 'event', text: `${m.nick} artık ${p[0]}` }); sendUsers(); }
      break;
    }
    case 'MODE': // +o/+v gibi değişiklikler: listeyi tazele
      if (isChan(p[0])) { users.clear(); raw(`NAMES ${cfg.channel}`); }
      break;
    case 'PRIVMSG': case 'NOTICE': {
      if (!isChan(p[0])) break;
      let text = p[1] || '', action = false;
      if (text.startsWith('\x01ACTION ')) { action = true; text = text.slice(8).replace(/\x01$/, ''); }
      else if (text.startsWith('\x01')) break; // diğer CTCP'ler
      push({ type: 'msg', nick: m.nick, text: stripColors(text), action });
      break;
    }
  }
}

// ---- Web ----
const pub = path.join(__dirname, 'public');
http.createServer((req, res) => {
  if (req.url === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
    res.write(`data: ${JSON.stringify({ type: 'init', channel: cfg.channel, server: cfg.ircHost, online: !!(sock && !sock.destroyed && sock.readyState === 'open'), users: userList(), history })}\n\n`);
    clients.add(res);
    const ka = setInterval(() => res.write(': ka\n\n'), 25000);
    req.on('close', () => { clients.delete(res); clearInterval(ka); });
    return;
  }
  const file = req.url === '/' ? 'index.html' : path.basename(req.url.split('?')[0]);
  fs.readFile(path.join(pub, file), (err, data) => {
    if (err) { res.writeHead(404); return res.end('Bulunamadı'); }
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(cfg.webPort, () => console.log(`[web] http://localhost:${cfg.webPort} adresinde yayında · Mithland: ${cfg.mithAnahtar ? cfg.mithAdres : 'kapalı (anahtar.txt yok)'}`));

connect();
