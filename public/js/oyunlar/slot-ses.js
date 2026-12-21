// ---------- Slot: sesler (dosya indirmez, tarayıcıda üretilir) ----------
SLOT.ses = {
  acik: true, ctx: null, son: 0,
  hazir() {
    if (!this.acik) return false;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.ctx = new AC(); this.cikis = c.createDynamicsCompressor(); this.ana = c.createGain(); this.ana.gain.value = .5;
      this.cikis.connect(this.ana).connect(c.destination);
      this.hisirti = c.createBuffer(1, c.sampleRate * .3, c.sampleRate);
      const d = this.hisirti.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },
  zarf(ses, t, sure) { const g = this.ctx.createGain(); g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(.0001, t + sure); g.connect(this.cikis); return g; },
  nota(f, sure = .15, ses = .2, tip = 'sine', bekle = 0, f2 = f) {
    if (!this.hazir()) return;
    const t = this.ctx.currentTime + bekle, o = this.ctx.createOscillator();
    o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    o.connect(this.zarf(ses, t, sure)); o.start(t); o.stop(t + sure);
  },
  vur(f, sure, ses, bekle = 0) {
    if (!this.hazir()) return;
    const t = this.ctx.currentTime + bekle, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter();
    s.buffer = this.hisirti; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2;
    s.connect(b).connect(this.zarf(ses, t, sure)); s.start(t); s.stop(t + sure);
  },
  tik() { const n = performance.now(); if (n - this.son > 42) { this.son = n; this.vur(1900, .025, .16); } },
  dugme() { this.vur(1100, .04, .3); this.nota(190, .05, .15, 'triangle'); },
  kol() { for (let i = 0; i < 5; i++) this.vur(2400 - i * 220, .03, .32, i * .035); this.nota(110, .2, .35, 'sine', .18, 50); },
  dur() { this.nota(130, .14, .6, 'sine', 0, 48); this.vur(700, .07, .55); },
  heyecan() { this.nota(240, 1.3, .09, 'triangle', 0, 760); },
  toz() { const f = 1900 + Math.random() * 500; this.nota(f, .16, .07, 'triangle'); this.nota(f * 1.51, .12, .035); },
  kazanc(duzey) {
    const n = [523, 659, 784, 1047, 1319, 1568];
    for (let r = 0; r <= duzey; r++) n.slice(0, 3 + duzey).forEach((f, i) => { this.nota(f, .3, .14, 'triangle', r * .62 + i * .09); this.nota(f * 2, .2, .04, 'sine', r * .62 + i * .09); });
  },
  degistir() { this.acik = !this.acik; if (this.ctx) this.ana.gain.value = this.acik ? .5 : 0; return this.acik; },
  kapat() { if (this.ctx) { this.ctx.close().catch(() => {}); this.ctx = null; } }
};
