// ---------- Kişisel bildirim kutusu: her hesabın kendi küçük odası (Durable Object + WebSocket) ----------
// Özel mesaj, özel sohbet daveti ve arkadaşlık isteği kişi hangi galaksideyse anında ulaşsın diye.
// Kutu bir şey saklamaz: kalıcı kayıt D1'de (sunucu/sosyal.js). Kutu yalnızca açık sekmelere haber iletir.
import {DurableObject} from 'cloudflare:workers';

export class Kutu extends DurableObject {
  async fetch(istek) {
    if (istek.headers.get('x-is') === 'bildir') {
      const v = await istek.text();
      for (const ws of this.ctx.getWebSockets()) try { ws.send(v); } catch (e) {}
      return new Response('ok');
    }
    if (istek.headers.get('upgrade') !== 'websocket') return new Response('WebSocket bekleniyor', {status: 426});
    const [istemci, sunucu] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(sunucu);
    return new Response(null, {status: 101, webSocket: istemci});
  }
  async webSocketMessage(ws, v) { if (v === 'ping') ws.send('pong'); }
  async webSocketClose(ws) { try { ws.close(); } catch (e) {} }
}

// Bir hesaba haber gönder (açık sekmesi yoksa sessizce geçer)
export async function haberVer(env, hesapId, veri) {
  try {
    await env.KUTU.get(env.KUTU.idFromName('kutu:' + hesapId)).fetch('https://kutu/bildir', {method: 'POST', headers: {'x-is': 'bildir'}, body: JSON.stringify(veri)});
  } catch (e) { console.log('kutu', e.message); }
}
