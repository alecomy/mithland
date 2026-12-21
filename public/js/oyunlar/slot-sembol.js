// ---------- Slot: sembol çizimleri (merkez 0,0; yaklaşık ±62 piksel) ----------
(() => {
  function rg(c, x, y, r, ...cols) {
    const g = c.createRadialGradient(x, y, 1, x, y, r);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    return g;
  }
  function lg(c, y0, y1, ...cols) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    return g;
  }
  function ball(c, x, y, r, ...cols) {
    c.beginPath(); c.arc(x, y, r, 0, 7);
    c.fillStyle = rg(c, x - r * .35, y - r * .4, r * 1.35, ...cols); c.fill();
  }
  function shine(c, x, y, rx, ry, rot, a = .7) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = `rgba(255,255,255,${a})`; c.fill();
  }
  function leaf(c, x, y, len, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len / 2, -len * .42, len, 0); c.quadraticCurveTo(len / 2, len * .42, 0, 0);
    c.fillStyle = lg(c, -15, 15, '#6fd04a', '#1d7a26'); c.fill();
    c.beginPath(); c.moveTo(3, 0); c.lineTo(len * .85, 0); c.strokeStyle = 'rgba(10,70,15,.6)'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  SLOT.CIZ = {
    C(c) {
      c.strokeStyle = '#4b7a1d'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-26, 14); c.quadraticCurveTo(-16, -30, 12, -52); c.moveTo(28, 18); c.quadraticCurveTo(28, -22, 12, -52); c.stroke();
      leaf(c, 10, -50, 46, .2);
      for (const [x, y] of [[-27, 30], [28, 34]]) {
        ball(c, x, y, 27, '#ff8a80', '#dc1426', '#6d0010'); shine(c, x - 9, y - 11, 8, 5, -.6);
      }
    },
    L(c) {
      c.save(); c.rotate(-.4);
      c.beginPath(); c.moveTo(-64, 0);
      c.bezierCurveTo(-50, -6, -46, -42, 0, -42); c.bezierCurveTo(46, -42, 50, -6, 64, 0);
      c.bezierCurveTo(50, 6, 46, 42, 0, 42); c.bezierCurveTo(-46, 42, -50, 6, -64, 0);
      c.fillStyle = rg(c, -16, -18, 78, '#fffbb0', '#ffdd1f', '#c98a00'); c.fill();
      shine(c, -18, -20, 18, 7, -.35, .65); c.restore();
      leaf(c, 44, -30, 32, -1.2);
    },
    G(c) {
      c.strokeStyle = '#6a4a20'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -34); c.lineTo(6, -58); c.stroke();
      leaf(c, 3, -44, 48, -.15);
      [[4, -24], [3, 0], [2, 24], [1, 47]].forEach(([n, y]) => {
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 27;
          ball(c, x, y, 16, '#d8a5ff', '#7b2cbf', '#2f0a57'); shine(c, x - 5, y - 6, 4, 3, -.6);
        }
      });
    },
    B(c) {
      ball(c, 0, 46, 13, '#ffe9a0', '#b87408', '#5e3500');
      c.beginPath(); c.moveTo(-58, 38); c.quadraticCurveTo(-38, 24, -36, -8); c.quadraticCurveTo(-32, -48, 0, -50);
      c.quadraticCurveTo(32, -48, 36, -8); c.quadraticCurveTo(38, 24, 58, 38); c.closePath();
      const g = c.createLinearGradient(-50, 0, 50, 0);
      ['#a86a05', '#ffe680', '#ffc928', '#9a5b00'].forEach((k, i) => g.addColorStop([0, .3, .6, 1][i], k));
      c.fillStyle = g; c.fill(); c.strokeStyle = '#7a4700'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(-42, 22); c.lineTo(42, 22); c.stroke();
      ball(c, 0, -54, 8, '#fff2b8', '#d08c0c', '#6d4300');
      shine(c, -16, -14, 6, 20, .15, .6);
    },
    S(c) {
      const p = [...Array(10)].map((_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 27 : 64;
        return [Math.cos(a) * r, Math.sin(a) * r + 4];
      });
      p.forEach((q, i) => {
        const n = p[(i + 1) % 10];
        c.beginPath(); c.moveTo(0, 4); c.lineTo(...q); c.lineTo(...n); c.closePath();
        c.fillStyle = i % 2 ? '#ffe25a' : '#f09a00'; c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1; c.stroke();
      });
      c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath();
      c.strokeStyle = '#8a4b00'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
    },
    7(c) {
      c.beginPath();
      [[-46, -56], [48, -56], [48, -30], [6, 58], [-30, 58], [10, -24], [-24, -24], [-30, -10], [-46, -10]].forEach(q => c.lineTo(...q));
      c.closePath(); c.lineJoin = 'round';
      c.strokeStyle = '#5b0008'; c.lineWidth = 15; c.stroke();
      c.strokeStyle = '#ffcf40'; c.lineWidth = 9; c.stroke();
      c.fillStyle = lg(c, -56, 58, '#ff6a55', '#e0101f', '#8d0010'); c.fill();
      c.beginPath(); c.moveTo(-38, -49); c.lineTo(41, -49); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 5; c.stroke();
    },
    D(c) {
      const poly = (col, ...q) => { c.beginPath(); q.forEach(k => c.lineTo(...k)); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.stroke(); };
      const a = [-36, -42], b = [0, -42], d = [36, -42], l = [-62, -12], m = [-22, -12], n = [22, -12], r = [62, -12], t = [0, 58];
      poly('#9be8ff', a, l, m); poly('#e3faff', a, b, m); poly('#b9f1ff', b, m, n); poly('#7fd9fb', b, d, n); poly('#3fb4ea', d, n, r);
      poly('#59c8f5', l, m, t); poly('#c4f3ff', m, n, t); poly('#1583c4', n, r, t);
      c.beginPath(); [a, d, r, t, l].forEach(k => c.lineTo(...k)); c.closePath(); c.strokeStyle = '#0b5c91'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke();
      shine(c, -26, -30, 8, 3, -.6, .95);
    },
    K(c) {
      c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(8, 40, 30, 58); c.strokeStyle = '#1b6b22'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(0, -6); c.rotate(Math.PI / 4 + i * Math.PI / 2);
        c.beginPath(); c.moveTo(0, -2); c.bezierCurveTo(-42, -22, -30, -66, 0, -46); c.bezierCurveTo(30, -66, 42, -22, 0, -2);
        c.fillStyle = rg(c, 0, -36, 40, '#8df06a', '#27a339', '#0c5a1c'); c.fill();
        c.strokeStyle = '#0b4d18'; c.lineWidth = 2.5; c.stroke();
        c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -38); c.strokeStyle = 'rgba(220,255,200,.55)'; c.lineWidth = 2; c.stroke();
        c.restore();
      }
    }
  };
})();
