/*
 * 安卓 APP、电脑版的启动动画：线框正方体转到正对体对角线的角度，棱上亮出 S（就是官网的标志），再浮出名字。
 * 只在 APP 里用；网页版仍是普通的加载画面。点一下可以跳过。
 */
(function () {
  'use strict';
  const box = document.getElementById('boot'), C = window.Capacitor;
  if (!box || !(window.SG_DESKTOP || (C && C.isNativePlatform && C.isNativePlatform()))) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, END = calm ? 700 : 2500;
  box.className = 'sp'; box.innerHTML = '<style>#boot.sp{display:block;position:fixed;inset:0;z-index:9999;transition:opacity .32s;background:radial-gradient(70% 46% at 50% 40%,#25488f 0,#14264f 46%,#0b1530 100%)}#boot.sp.off{opacity:0;pointer-events:none}#boot.sp canvas{position:absolute;inset:0;width:100%;height:100%}#boot.sp p{position:absolute;left:0;right:0;top:calc(40% + min(30vw,150px));margin:0;text-align:center;color:#fff;font:700 clamp(28px,9vw,44px)/1.3 Inter,system-ui,sans-serif;letter-spacing:.2em;text-indent:.2em}#boot.sp p span{display:inline-block;opacity:0;transform:translateY(16px)}#boot.sp p small{display:block;margin-top:6px;opacity:0;min-height:0;max-width:none;color:#a9c8ff;font:400 clamp(15px,4.4vw,19px)/1.6 system-ui,sans-serif;letter-spacing:.24em;text-indent:.24em}#boot.sp.go p span{opacity:1;transform:none;transition:opacity .45s ease-out,transform .6s cubic-bezier(.2,.8,.2,1)}#boot.sp.go p small{opacity:1;transition:opacity .6s .3s}</style><canvas></canvas><p>' + [...'SOGEO'].map((c, i) => '<span style="transition-delay:' + i * 55 + 'ms">' + c + '</span>').join('') + '<small>立体几何绘图器</small></p>';
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), dpr = Math.min(3, devicePixelRatio || 1);
  const V = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
  const E = []; V.forEach((a, i) => V.forEach((b, j) => { if (j > i && a.filter((v, k) => v !== b[k]).length === 1) E.push([i, j]); }));
  const S = [[0.866, -0.5], [0, -1], [-0.866, -0.5], [0, 0], [0.866, 0.5], [0, 1], [-0.866, 0.5]]; // 正对体对角线时，S 经过的七个顶点
  const clamp = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - Math.pow(1 - clamp(x), 3), io = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  function draw(t) {
    const W = box.clientWidth, H = box.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, H * 0.4); g.lineCap = g.lineJoin = 'round';
    const R = Math.min(W * 0.24, 120), k = out(t / 1250), az = (45 + (1 - k) * 250) * Math.PI / 180, el = (35.264 - (1 - k) * 52) * Math.PI / 180, s = (R / Math.sqrt(8 / 3)) * (0.72 + 0.28 * k), lit = io((t - 1050) / 700), a0 = io((t + 120) / 420);
    const P = V.map(([x, y, z]) => { const u = -x * Math.sin(az) + y * Math.cos(az), d = x * Math.cos(az) + y * Math.sin(az); return [u * s, -(z * Math.cos(el) - d * Math.sin(el)) * s, d * Math.cos(el) + z * Math.sin(el)]; });
    if (lit > 0) { const r = R * (1.1 + 0.9 * lit), q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(120,175,255,' + 0.34 * lit + ')'); q.addColorStop(1, 'rgba(120,175,255,0)'); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); }
    for (const [i, j] of E) { const z = (P[i][2] + P[j][2]) / 2; g.globalAlpha = a0 * (0.34 + 0.3 * clamp((z + 1.4) / 2.8)) * (1 - 0.45 * lit); g.strokeStyle = '#9cc4ff'; g.lineWidth = R * 0.05; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); }
    V.forEach((_, i) => { g.globalAlpha = a0 * 0.9 * (1 - lit); g.fillStyle = '#e3eeff'; g.beginPath(); g.arc(P[i][0], P[i][1], R * 0.05, 0, 7); g.fill(); }); g.globalAlpha = 1;
    if (lit > 0) { // S 沿着棱画出来
      const n = lit * 6, L = S.slice(0, Math.floor(n) + 1).map((p) => [p[0] * R, p[1] * R]), f = n - Math.floor(n), i = Math.floor(n); if (f > 0 && i < 6) L.push([(S[i][0] + (S[i + 1][0] - S[i][0]) * f) * R, (S[i][1] + (S[i + 1][1] - S[i][1]) * f) * R]);
      const q = g.createLinearGradient(-R, -R, R, R); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#cfe3ff'); q.addColorStop(1, '#6fa8ff'); g.strokeStyle = q; g.lineWidth = R * 0.27; g.shadowColor = 'rgba(130,180,255,.75)'; g.shadowBlur = R * 0.3 * dpr; g.beginPath(); L.forEach((p, m) => (m ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.shadowBlur = 0;
      const e = L[L.length - 1]; if (lit < 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0], e[1], R * 0.17, 0, 7); g.fill(); }
    }
  }
  draw(calm ? 9999 : 0); addEventListener('resize', () => { if (box.isConnected && !t0) draw(calm ? 9999 : 0); });
  let t0 = 0;
  /** 程序都准备好了再播，不会卡顿；播完执行 done */
  window.SG_SPLASH = (done) => {
    if (t0) return; t0 = performance.now(); let over = false; const end = () => { if (!over) { over = true; done(); } };
    box.addEventListener('pointerdown', end); setTimeout(end, END + 600); // 万一动画没跑起来，也一定进得去
    const f = (now) => { if (over) return; const t = calm ? 9999 : now - t0; draw(t); if (t > 1450) box.classList.add('go'); if (now - t0 >= END) end(); else requestAnimationFrame(f); }; requestAnimationFrame(f);
  };
})();
