/* 页面上的立体图：自己算投影、遮挡和截面，不依赖任何库 */
(function () {
  'use strict';
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]), norm = (a) => mul(a, 1 / (len(a) || 1)), lerp = (a, b, t) => add(a, mul(sub(b, a), t)), mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, seg = (p, a, b) => ease((p - a) / (b - a)), RAD = Math.PI / 180;
  const INK = '#0c1733', BLUE = '#2457e6', AMBER = '#f2a33a', RUST = '#b4560d';

  /** 视角：az 水平角、el 俯仰角（度） */
  function camera(az, el, cx, cy, k) {
    const a = az * RAD, e = el * RAD, d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)], r = [-Math.sin(a), Math.cos(a), 0], u = cross(d, r);
    return { d, r, u, k, cx, cy, p: (v) => [cx + k * dot(v, r), cy - k * dot(v, u)] };
  }
  /** 凸多面体：faces 的顶点按外侧看逆时针排（自动校正） */
  function solid(V, F, names) {
    const c = mul(V.reduce(add, [0, 0, 0]), 1 / V.length), faces = F.map((f) => { const n = norm(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[1]]))); return dot(n, sub(V[f[0]], c)) < 0 ? { v: f.slice().reverse(), n: mul(n, -1) } : { v: f, n }; }), E = new Map();
    faces.forEach((f, i) => f.v.forEach((a, j) => { const b = f.v[(j + 1) % f.v.length], k = a < b ? a + '_' + b : b + '_' + a; if (!E.has(k)) E.set(k, { a, b, f: [] }); E.get(k).f.push(i); }));
    return { V, faces, edges: [...E.values()], names, c };
  }
  const cube = (s) => { const V = [[s, -s, -s], [s, s, -s], [-s, s, -s], [-s, -s, -s], [s, -s, s], [s, s, s], [-s, s, s], [-s, -s, s]]; return solid(V, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1']); };
  const front = (S, C, i) => dot(S.faces[i].n, C.d) > 1e-6;
  /** 平面 n·x = c 截凸多面体：返回按顺序排好的顶点，以及每条边落在哪个面上 */
  function section(S, n, c) {
    const P = [];
    S.edges.forEach((e) => { const a = dot(n, S.V[e.a]) - c, b = dot(n, S.V[e.b]) - c; if (a > 0 !== b > 0) P.push({ p: lerp(S.V[e.a], S.V[e.b], a / (a - b)), f: e.f }); });
    if (P.length < 3) return null;
    const o = mul(P.reduce((s, q) => add(s, q.p), [0, 0, 0]), 1 / P.length), x = norm(sub(P[0].p, o)), y = cross(norm(n), x);
    P.forEach((q) => { const w = sub(q.p, o); q.a = Math.atan2(dot(w, y), dot(w, x)); }); P.sort((a, b) => a.a - b.a);
    let area = 0; P.forEach((q, i) => { area += len(cross(sub(q.p, o), sub(P[(i + 1) % P.length].p, o))) / 2; });
    return { pts: P.map((q) => q.p), face: P.map((q, i) => q.f.find((f) => P[(i + 1) % P.length].f.includes(f))), o, x, y, area };
  }

  // ------------------------------------------------------------ 画
  const path = (g, l, close) => { g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
  function stroke(g, l, o) { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.c || INK; g.lineWidth = o.w || 2; if (o.a != null) g.globalAlpha *= o.a; if (o.dash) g.setLineDash([7, 6.5]); path(g, l, o.close); g.stroke(); g.restore(); }
  const dot2 = (g, p, r, c) => { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = c || INK; g.fill(); };
  /** 立体的棱：两侧的面都背着你，就是虚线 */
  function edges(g, S, C, o) {
    o = o || {};
    const hid = S.edges.filter((e) => !e.f.some((i) => front(S, C, i))), vis = S.edges.filter((e) => e.f.some((i) => front(S, C, i)));
    if (o.only !== 'front') hid.forEach((e) => stroke(g, [C.p(S.V[e.a]), C.p(S.V[e.b])], { w: (o.w || 2) * 0.82, dash: true, a: 0.75, c: o.c }));
    if (o.only !== 'back') vis.forEach((e) => stroke(g, [C.p(S.V[e.a]), C.p(S.V[e.b])], { w: o.w || 2, c: o.c }));
  }
  function glass(g, S, C, a) { // 朝着你的面：一层很淡的玻璃
    S.faces.forEach((f, i) => { if (!front(S, C, i)) return; const q = f.v.map((v) => C.p(S.V[v])), k = dot(f.n, C.d), x = q.map((p) => p[0]), y = q.map((p) => p[1]), h = g.createLinearGradient(Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)); h.addColorStop(0, 'rgba(255,255,255,' + 0.5 * a + ')'); h.addColorStop(1, 'rgba(120,165,255,' + (0.05 + 0.13 * k) * a + ')'); path(g, q, true); g.fillStyle = h; g.fill(); });
  }
  function label(g, t, x, y, o) {
    o = o || {}; const z = o.z || 21, m = /^([A-Za-z]+)(\d)$/.exec(t); g.save(); g.fillStyle = o.c || INK; g.textBaseline = 'middle'; g.textAlign = 'left';
    const F = (s, it) => (it === false ? '' : 'italic ') + (o.b || 400) + ' ' + s + 'px "SG Label", Georgia, serif'; g.font = F(z, o.it); const a = m ? m[1] : t, w = g.measureText(a).width; g.fillText(a, x - w / 2, y); if (m) { g.font = F(z * 0.64, o.it); g.fillText(m[2], x + w / 2 + 1, y + z * 0.26); } g.restore();
  }
  function names(g, S, C, z) { const o = C.p(S.c); S.V.forEach((v, i) => { const n = S.names && S.names[i]; if (!n) return; const p = C.p(v), d = [p[0] - o[0], p[1] - o[1]], l = Math.hypot(...d) || 1; dot2(g, p, 3); label(g, n, p[0] + (d[0] / l) * z * 0.95, p[1] + (d[1] / l) * z * 0.95, { z }); }); }
  function plate(g, q, a) { const x = q.map((p) => p[0]), y = q.map((p) => p[1]), h = g.createLinearGradient(Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)); h.addColorStop(0, 'rgba(255,205,120,' + 0.82 * a + ')'); h.addColorStop(0.55, 'rgba(246,166,60,' + 0.66 * a + ')'); h.addColorStop(1, 'rgba(226,112,38,' + 0.6 * a + ')'); path(g, q, true); g.fillStyle = h; g.fill(); }
  function cut(g, S, C, K, w, a) { const q = K.pts.map(C.p); plate(g, q, a == null ? 1 : a); q.forEach((p, i) => { const f = K.face[i]; stroke(g, [p, q[(i + 1) % q.length]], { c: RUST, w: w || 2, dash: f == null || !front(S, C, f) }); }); q.forEach((p) => dot2(g, p, 3.2, RUST)); }
  function ball(g, C, o, r, a, solidLine) {
    const p = C.p(o), R = r * C.k; if (R < 1) return; g.save(); g.globalAlpha *= a; const h = g.createRadialGradient(p[0] - R * 0.35, p[1] - R * 0.4, R * 0.05, p[0], p[1], R); h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(0.5, 'rgba(190,214,255,.72)'); h.addColorStop(1, 'rgba(120,160,235,.5)'); g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fillStyle = h; g.fill(); g.restore();
    const circ = (from, to) => { const l = []; for (let i = 0; i <= 60; i++) { const t = mix(from, to, i / 60), v = add(o, add(mul(C.r, r * Math.cos(t)), mul(norm([C.d[0], C.d[1], 0]), r * Math.sin(t)))); l.push(C.p(v)); } return l; }, ring = []; for (let i = 0; i <= 90; i++) ring.push([p[0] + R * Math.cos((i / 45) * Math.PI), p[1] + R * Math.sin((i / 45) * Math.PI)]);
    stroke(g, ring, { w: 1.8, dash: !solidLine }); stroke(g, circ(0, Math.PI), { w: 1.4, dash: !solidLine, a: 0.8 }); stroke(g, circ(Math.PI, 2 * Math.PI), { w: 1.4, dash: true, a: 0.6 });
  }

  // ------------------------------------------------------------ 画布
  function stage(cv, draw) {
    const g = cv.getContext('2d'); let on = false, raf = 0, W = 0, H = 0; const size = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); };
    const tick = (t) => { raf = 0; if (!W) size(); if (W) { g.clearRect(0, 0, W, H); draw(g, W, H, t); } if (on) raf = requestAnimationFrame(tick); }, kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    new ResizeObserver(() => { size(); kick(); }).observe(cv); new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on) kick(); }).observe(cv); if (document.fonts) document.fonts.ready.then(kick);
    return { kick };
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 第一屏：平面沿体对角线扫过正方体。can: 拖动转图；range: 滑动条；tell(边数, 面积) */
  function hero(cv, range, tell) {
    const S = cube(1), n = norm([1, 1, 1]), M = Math.sqrt(3); let az = 9, el = 16, vx = 0, held = null, auto = !calm(), sweep = !calm(), t0 = 0, last = 0, c = 0.18, born = performance.now();
    stage(cv, (g, W, H, t) => {
      const dt = Math.min(50, t - last) / 1000; last = t;
      if (!held) { az += vx * dt; vx *= Math.pow(0.06, dt); if (auto && Math.abs(vx) < 9) az += 7 * dt; }
      if (sweep) { t0 += dt; c = 1.34 * Math.sin(t0 * 0.42 + 0.15); range.value = Math.round(((c / 1.66 + 1) / 2) * 1000); }
      const k = Math.min(W / 3.75, H / 3.7), C = camera(az, el, W / 2, H / 2, k), K = section(S, n, c), z = clamp(k * 0.15, 16, 25), b = calm() ? 1 : ease((t - born) / 1100), w = clamp(k * 0.0155, 1.7, 2.8);
      const gl = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, k * 2); gl.addColorStop(0, 'rgba(255,214,150,.34)'); gl.addColorStop(0.45, 'rgba(255,226,180,.12)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      g.globalAlpha = b; edges(g, S, C, { w, only: 'back' });
      stroke(g, [C.p(mul(n, -M)), C.p(mul(n, M))], { c: BLUE, w: 1.5, dash: true, a: 0.85 });
      if (K) cut(g, S, C, K, w); dot2(g, C.p(mul(n, c)), 3.4, BLUE); glass(g, S, C, 0.55); edges(g, S, C, { w, only: 'front' }); names(g, S, C, z); g.globalAlpha = 1;
      tell(K ? K.pts.length : 0, K ? K.area : 0);
    });
    cv.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY, t: performance.now() }; vx = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); });
    cv.addEventListener('pointermove', (e) => { if (!held) return; const dx = e.clientX - held.x, dy = e.clientY - held.y, n1 = performance.now(), d = Math.max(8, n1 - held.t); az -= dx * 0.42; el = clamp(el + dy * 0.3, -70, 78); vx = clamp(mix(vx, (-dx * 0.42 * 1000) / d, 0.5), -260, 260); held = { x: e.clientX, y: e.clientY, t: n1 }; });
    const up = () => { held = null; cv.classList.remove('held'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (!k) return; e.preventDefault(); auto = false; az += k[0]; el = clamp(el + k[1], -70, 78); });
    range.addEventListener('input', () => { sweep = false; c = ((range.value / 1000) * 2 - 1) * 1.66; });
  }

  // ------------------------------------------------------------ 随滚动演示的五个动作
  const ring = (n, r, z, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 || 0) + (i / n) * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a), z]; });
  const SCENES = [
    function grow(g, W, H, p, k0, say) { // 底面 → 柱 → 台 → 锥
      const h = 2.3 * seg(p, 0.08, 0.42), s = 1 - 0.5 * seg(p, 0.48, 0.66) - 0.5 * seg(p, 0.74, 0.92), n = 5, z0 = -1.15, A = ring(n, 1.25, z0, 0.3), C = camera(22 + p * 26, 17, W / 2, H * 0.52, k0), N = ['A', 'B', 'C', 'D', 'E'];
      if (h < 0.02) { const q = A.map(C.p); path(g, q, true); g.fillStyle = 'rgba(36,87,230,.12)'; g.fill(); stroke(g, q, { close: true, w: 2.2 }); q.forEach((v, i) => { dot2(g, v, 3); label(g, N[i], v[0] + (v[0] - W / 2) * 0.13, v[1] + (v[1] - q.reduce((a, b) => a + b[1], 0) / n) * 0.34 + 2, { z: 21 }); }); say(0); return; }
      let S; const side = A.map((_, i) => [i, (i + 1) % n]);
      if (s < 0.004) S = solid(A.concat([[0, 0, z0 + h]]), [A.map((_, i) => i)].concat(side.map(([i, j]) => [i, j, n])), N.concat('P')); else S = solid(A.concat(ring(n, 1.25 * s, z0 + h, 0.3)), [A.map((_, i) => i), A.map((_, i) => n + i)].concat(side.map(([i, j]) => [i, j, n + j, n + i])), N.concat(s < 0.3 ? [] : N.map((x) => x + '1')));
      const q = S.faces[0].v.map((i) => C.p(S.V[i])); path(g, q, true); g.fillStyle = 'rgba(36,87,230,.12)'; g.fill(); edges(g, S, C, { w: 2.3, only: 'back' }); glass(g, S, C, 0.6); edges(g, S, C, { w: 2.3, only: 'front' }); names(g, S, C, 21); say(s > 0.97 ? 1 : s > 0.02 ? 2 : 3);
    },
    function turn(g, W, H, p, k0, say) { // 转一圈，虚线自己换
      const S = solid([[1.3, 0, 0], [0, 1.3, 0], [-1.3, 0, 0], [0, -1.3, 0], [0, 0, 1.55], [0, 0, -1.55]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 0, 5]], ['A', 'B', 'C', 'D', 'P', 'Q']), C = camera(20 + p * 330, 15 + 9 * Math.sin(p * 6.28), W / 2, H / 2, k0);
      edges(g, S, C, { w: 2.3, only: 'back', c: BLUE }); glass(g, S, C, 0.7); edges(g, S, C, { w: 2.5, only: 'front' }); names(g, S, C, 21); say(S.edges.filter((e) => !e.f.some((i) => front(S, C, i))).length);
    },
    function lift(g, W, H, p, k0, say) { // 正方体里两两相切的四个球：截面 BDD₁B₁ 过两个球心，取出来正对着你
      const S = cube(1), rr = 2 - Math.SQRT2, c = 1 - rr, O = [[c, -c, -c], [-c, c, -c], [-c, -c, c], [c, c, c]], e = seg(p, 0.36, 0.74), a = seg(p, 0.08, 0.26), wide = W > H * 1.05, C = camera(-17 + 10 * (1 - e), 15, W / 2 - (wide ? W * 0.25 * e : 0), H / 2 + (wide ? 0 : H * 0.2 * e), k0 * mix(1.06, wide ? 0.6 : 0.62, e)), T = [W / 2 + (wide ? W * 0.235 : 0), H / 2 - (wide ? 0 : H * 0.26)], s = k0 * (wide ? 0.66 : 0.7);
      const pts = [[1, 1, -1], [1, 1, 1], [-1, -1, 1], [-1, -1, -1]], X = Math.SQRT1_2, n = [X, -X, 0], at = (x, y) => [x * X, x * X, y], flat = (x, y) => [T[0] + s * x, T[1] - s * y], near = O.slice().sort((u, v) => dot(u, C.d) - dot(v, C.d));
      const loop = (x, y, f) => Array.from({ length: 72 }, (_, i) => f(x + rr * Math.cos((i / 36) * Math.PI), y + rr * Math.sin((i / 36) * Math.PI)));
      const behind = near.filter((o) => dot(o, n) < -0.01), on = near.filter((o) => Math.abs(dot(o, n)) < 0.01), fore = near.filter((o) => dot(o, n) > 0.01);
      edges(g, S, C, { w: 2.2, only: 'back' }); behind.forEach((o) => ball(g, C, o, rr, 0.9, true)); on.forEach((o) => ball(g, C, o, rr, 0.9, true));
      const disc = (f, al, w) => { for (const x of [-rr, rr]) { const l = loop(x, c, f); path(g, l, true); g.fillStyle = 'rgba(36,87,230,' + 0.17 * al + ')'; g.fill(); stroke(g, l, { close: true, c: BLUE, w }); } };
      if (a > 0) { g.save(); g.globalAlpha *= a * mix(1, 0.72, e); const q = pts.map(C.p); g.save(); g.globalAlpha *= 0.72; plate(g, q, 1); g.restore(); stroke(g, [q[0], q[3]], { c: RUST, w: 2, dash: true }); stroke(g, [q[1], q[2]], { c: RUST, w: 2.2 }); disc((x, y) => C.p(at(x, y)), 1, 2); g.restore(); }
      fore.forEach((o) => ball(g, C, o, rr, 0.8, true)); glass(g, S, C, 0.28); edges(g, S, C, { w: 2.2, only: 'front' }); names(g, S, C, mix(20, 17, e));
      if (e > 0.001) {
        const f = (x, y) => { const u = C.p(at(x, y)), v = flat(x, y); return [mix(u[0], v[0], e), mix(u[1], v[1], e)]; }, q = [[Math.SQRT2, -1], [Math.SQRT2, 1], [-Math.SQRT2, 1], [-Math.SQRT2, -1]].map((v) => f(...v));
        g.save(); g.shadowColor = 'rgba(160,90,20,.28)'; g.shadowBlur = 34 * e; g.shadowOffsetY = 16 * e; plate(g, q, 1); g.restore(); stroke(g, q, { close: true, c: RUST, w: 2.4 }); disc(f, 1.3, 2.3);
        const b = seg(p, 0.74, 0.86); if (b > 0) { // 看清楚：切点、半径、点名
          g.save(); g.globalAlpha *= b; const z = clamp(s * 0.17, 14, 19), o3 = flat(-rr, c), o4 = flat(rr, c); stroke(g, [o3, o4], { c: BLUE, w: 1.7 }); stroke(g, [o4, flat(rr, 1)], { c: RUST, w: 2 }); label(g, 'r', o4[0] + z * 0.6, (o4[1] + flat(0, 1)[1]) / 2, { z, c: RUST });
          [o3, o4].forEach((v) => dot2(g, v, 3.2, BLUE)); [flat(0, c), flat(-rr, 1), flat(rr, 1)].forEach((v) => { dot2(g, v, 4.6, '#fff'); dot2(g, v, 3.2, RUST); }); label(g, 'O1', o3[0] - 2, o3[1] + z, { z, c: BLUE }); label(g, 'O2', o4[0] - 2, o4[1] + z, { z, c: BLUE });
          [['D1', -1, 1], ['B1', 1, 1], ['D', -1, -1], ['B', 1, -1]].forEach(([t, x, y]) => { const v = flat(x * Math.SQRT2, y); dot2(g, v, 3.2, RUST); label(g, t, v[0], v[1] - y * z * 1.05, { z }); }); g.restore();
        }
      }
      say(e > 0.5 ? 1 : 0);
    },
    function fold(g, W, H, p, k0, say) { // 正方形沿对角线折起来
      const phi = 90 * seg(p, 0.1, 0.5) + 42 * seg(p, 0.64, 0.84) - 42 * seg(p, 0.86, 1), f = phi * RAD, R = 1.42, O = [0, 0, 0], B = [0, R, 0], D = [0, -R, 0], Cc = [-R, 0, 0], A0 = [R, 0, 0], A = [R * Math.cos(f), 0, R * Math.sin(f)], C = camera(38 + p * 16, 21, W / 2, H * 0.6, k0 * 1.04), T = { up: [A, B, D], low: [Cc, B, D] };
      const behind = (v, t) => { // 点 v 是不是被三角形 t 挡住
        const [a, b, c] = t, q = C.p(v), [x, y, z] = t.map(C.p), den = (y[0] - x[0]) * (z[1] - x[1]) - (z[0] - x[0]) * (y[1] - x[1]); if (Math.abs(den) < 1) return false;
        const u = ((q[0] - x[0]) * (z[1] - x[1]) - (z[0] - x[0]) * (q[1] - x[1])) / den, w = ((y[0] - x[0]) * (q[1] - x[1]) - (q[0] - x[0]) * (y[1] - x[1])) / den; if (u < 0.005 || w < 0.005 || u + w > 0.995) return false;
        return dot(add(a, add(mul(sub(b, a), u), mul(sub(c, a), w))), C.d) > dot(v, C.d) + 0.01;
      };
      const wire = (a, b, o) => { let run = [a], h = null; for (let i = 0; i < 40; i++) { const m = lerp(a, b, (i + 0.5) / 40), x = behind(m, T.up) || behind(m, T.low), e = lerp(a, b, (i + 1) / 40); if (h !== null && x !== h) { stroke(g, run.map(C.p), Object.assign({}, o, { dash: h || o.dash })); run = [run[run.length - 1]]; } h = x; run.push(e); } stroke(g, run.map(C.p), Object.assign({}, o, { dash: h || o.dash })); };
      if (phi > 1) { stroke(g, [B, A0, D].map(C.p), { w: 1.5, dash: true, a: 0.35 }); const arc = []; for (let i = 0; i <= 30; i++) { const t = (f * i) / 30; arc.push(C.p([R * Math.cos(t), 0, R * Math.sin(t)])); } stroke(g, arc, { c: RUST, w: 1.4, dash: true, a: 0.6 }); }
      const low = () => { path(g, T.low.map(C.p), true); g.fillStyle = 'rgba(90,140,245,.3)'; g.fill(); }, up = () => plate(g, T.up.map(C.p), 0.9), first = dot(add(A, O), C.d) < dot(add(Cc, O), C.d); if (first) { up(); low(); } else { low(); up(); }
      const w = { w: 2.3 }, bl = { c: BLUE, w: 2 }; for (const [a, b] of [[B, Cc], [Cc, D], [B, D], [A, B], [A, D]]) wire(a, b, w); wire(A, O, bl); wire(Cc, O, bl); if (phi > 8) wire(A, Cc, { c: RUST, w: 2.2 });
      const o2 = C.p(O), put = (v, n, dx, dy, c) => { const q = C.p(v); dot2(g, q, 3.2, c); label(g, n, q[0] + dx, q[1] + dy, { z: 21, c }); }; put(A, 'A', 0, -20); put(B, 'B', 18, 6); put(Cc, 'C', -4, -19); put(D, 'D', -18, 6); put(O, 'O', 3, 20, BLUE); void o2; say(Math.round(phi));
    },
    function spheres(g, W, H, p, k0, say) { // 内切、棱切、外接
      const S = cube(0.88), r = [0, 1, Math.SQRT2, Math.sqrt(3)], q = seg(p, 0.06, 0.26) + seg(p, 0.42, 0.58) + seg(p, 0.72, 0.88), i = Math.min(2, Math.floor(q)), R = 0.88 * mix(r[i], r[i + 1], q - i), C = camera(26 + p * 30, 16, W / 2, H / 2, k0);
      ball(g, C, [0, 0, 0], R, 0.9, R > 0.9); edges(g, S, C, { w: 2.2, only: 'back' }); edges(g, S, C, { w: 2.2, only: 'front' }); dot2(g, C.p([0, 0, 0]), 3.2, BLUE); label(g, 'O', C.p([0, 0, 0])[0] + 15, C.p([0, 0, 0])[1] - 12, { z: 20, c: BLUE });
      const to = q < 1.5 ? [0, 0.88, 0] : q < 2.5 ? [0, 0.88, -0.88] : [0.88, 0.88, -0.88]; if (q > 0.95) { stroke(g, [C.p([0, 0, 0]), C.p(to)], { c: BLUE, w: 1.8, dash: true }); dot2(g, C.p(to), 3.6, BLUE); } say(q < 0.9 ? 0 : q < 1.5 ? 1 : q < 2.5 ? 2 : 3);
    },
    function least(g, W, H, p, k0, say) { // 动点 M：线段 ME 的长随位置变化
      const wide = W > H * 1.05, S = cube(1), C = camera(-52, 19, W / 2 - (wide ? W * 0.16 : 0), H / 2 - (wide ? 0 : H * 0.13), k0 * (wide ? 0.84 : 0.72)), t = clamp(p < 0.72 ? 0.04 + 0.92 * (0.5 - 0.5 * Math.cos(seg(p, 0.05, 0.72) * Math.PI * 1.0)) : mix(0.96, 0.5, seg(p, 0.72, 0.9)), 0, 1), B = S.V[1], D = S.V[3], E = lerp(S.V[2], S.V[6], 0.5), P = (s) => lerp(B, D, s), F = (s) => len(sub(P(s), E)), M0 = P(t);
      edges(g, S, C, { w: 2.1, only: 'back' }); stroke(g, [C.p(B), C.p(D)], { w: 1.8, dash: true }); path(g, [C.p(M0), C.p(E), C.p(S.V[2])], true); g.fillStyle = 'rgba(242,163,58,.26)'; g.fill(); stroke(g, [C.p(M0), C.p(S.V[2])], { c: RUST, w: 1.7, dash: true }); stroke(g, [C.p(M0), C.p(E)], { c: BLUE, w: 2.6, dash: true }); glass(g, S, C, 0.35); edges(g, S, C, { w: 2.1, only: 'front' }); names(g, S, C, 19);
      const e = C.p(E), m = C.p(M0); dot2(g, e, 3.6); label(g, 'E', e[0] + 15, e[1], { z: 20 }); dot2(g, m, 6, '#fff'); dot2(g, m, 4.6, BLUE); label(g, 'M', m[0] - 4, m[1] + 19, { z: 20, c: BLUE });
      const gw = wide ? W * 0.3 : W * 0.62, gh = wide ? H * 0.34 : H * 0.2, x0 = wide ? W * 0.655 : W * 0.19, y0 = wide ? H * 0.67 : H * 0.94, X = (s) => x0 + gw * s, Y = (v) => y0 - ((v - 1.45) / 0.95) * gh, l = []; for (let i = 0; i <= 60; i++) l.push([X(i / 60), Y(F(i / 60))]);
      stroke(g, [[x0, y0 - gh * 1.06], [x0, y0], [x0 + gw * 1.06, y0]], { w: 1.4, a: 0.5 }); stroke(g, l, { c: BLUE, w: 2.6 }); stroke(g, [[x0, Y(Math.sqrt(3))], [X(0.5), Y(Math.sqrt(3))], [X(0.5), y0]], { c: RUST, w: 1.3, dash: true, a: seg(p, 0.7, 0.86) }); label(g, '√3', x0 - 19, Y(Math.sqrt(3)), { z: 17, c: RUST, it: false }); stroke(g, [[X(t), y0], [X(t), Y(F(t))]], { c: BLUE, w: 1.2, a: 0.5 }); dot2(g, [X(t), Y(F(t))], 6.4, '#fff'); dot2(g, [X(t), Y(F(t))], 4.8, BLUE); label(g, 'ME', x0 + 2, y0 - gh * 1.06 - 15, { z: 17 });
      say(F(t));
    },
  ];
  /** 左右两栏的滚动演示。steps：文字块；say(第几步, 数据) */
  function story(cv, steps, say) {
    let cur = -1;
    stage(cv, (g, W, H) => {
      const vh = innerHeight, narrow = innerWidth < 900, mid = narrow ? vh * 0.74 : vh * 0.52; let best = 0, bd = 1e9; steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < bd) { bd = d; best = i; } });
      const r = steps[best].getBoundingClientRect(), L = r.height, p = clamp((mid - r.top) / L, 0, 1), first = best === 0, final = best === steps.length - 1, a = Math.min(first ? 1 : seg(p, 0, 0.09), final ? 1 : 1 - seg(p, 0.93, 1)), k = Math.min(W / 4.1, H / 3.7);
      if (best !== cur) { cur = best; steps.forEach((s, i) => s.classList.toggle('on', i === best)); } g.globalAlpha = a; SCENES[best](g, W, H, clamp((p - 0.06) / 0.86, 0, 1), k, (d) => say(best, d)); g.globalAlpha = 1;
    });
  }
  /** 结尾的小图：慢慢转的六边形截面 */
  function coda(cv) { const S = cube(1), n = norm([1, 1, 1]); stage(cv, (g, W, H, t) => { const s = calm() ? 0 : t / 1000, C = camera(24 + s * 9, 20, W / 2, H / 2, Math.min(W, H) / 3.6), K = section(S, n, 0.9 * Math.sin(s * 0.5)), c = 'rgba(214,228,255,.9)'; edges(g, S, C, { w: 1.6, only: 'back', c }); if (K) { plate(g, K.pts.map(C.p), 0.95); stroke(g, K.pts.map(C.p), { close: true, c: '#ffd699', w: 1.8 }); } edges(g, S, C, { w: 1.9, only: 'front', c }); }); }
  window.Geo = { hero, story, coda };
})();
