/*
 * 把图带到别处：装进链接、复制链接；刚打开时的欢迎提示（建议用浏览器打开）；加载画面。画图页和导出的网页都用。
 */
(function (SG) {
  'use strict';
  const { UI } = SG;
  const { h } = UI;
  const SITE = 'https://sogeomath.github.io/', APP = SITE + 'app/';

  const packed = async (s) => {
    const raw = new TextEncoder().encode(s), z = typeof CompressionStream !== 'undefined';
    const u = z ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()) : raw;
    let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192));
    return (z ? 'z' : 'r') + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  // 图整个放进链接里带过去，不用下载，也不靠两个页面互相传。照片 3 张以内先缩小再一起放；多了或者还是太大，就只带图
  const MAX = 300000, STEPS = [[1400, 0.7], [1100, 0.62], [900, 0.55], [720, 0.5], [560, 0.45]], UA = navigator.userAgent;
  const shrink = (u, side, q) => new Promise((ok) => { const i = new Image(); i.onload = () => { const k = Math.min(1, side / Math.max(i.naturalWidth, i.naturalHeight)), c = h('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', q); ok(s.length < u.length ? s : u); }; i.onerror = () => ok(u); i.src = u; });
  /** 做出带着图的链接。d: { file, name, fileName, images, size }；home 画图页网址。返回 { url, lost 没带上的照片数 } */
  async function link(d, tab, home) {
    const pics = d.images || [], n = pics.length, to = (c) => (home || APP) + '#open=' + tab + ':' + c, one = Object.assign({}, d);
    if (n && n <= 3) for (const s of STEPS) { one.images = await Promise.all(pics.map((u) => shrink(u, ...s))); const c = await packed(JSON.stringify(one)); if (c.length <= MAX) return { url: to(c), lost: 0 }; }
    one.images = [];
    if (n) { one.lost = n; one.from = /^http/.test(location.protocol) ? 'web' : 'file'; }
    return { url: to(await packed(JSON.stringify(one))), lost: n };
  }
  /** 在微信、QQ、别的应用里，或者被关在别的网页的小框里打开：跳转和下载常常用不了，而且不会告诉网页 */
  const boxed = (() => { let f = false; try { f = window.self !== window.top; } catch (e) { f = true; } return f || /MicroMessenger|QQ\/|DingTalk|Lark|Feishu|WeChat|; wv\)/i.test(UA) || (/iPhone|iPad/.test(UA) && !/Safari\//.test(UA)) || /^(blob|data|about|content):/.test(location.protocol); })();
  async function copy(url, box) {
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { const t = h('textarea', { style: { position: 'fixed', left: '-99px', width: '20px' } }); t.value = url; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (x) { /* 下面显示出来 */ } t.remove(); }
    box.innerHTML = '';
    if (ok) { box.append(h('div', { class: 'info' }, '已复制。粘到手机或电脑的浏览器地址栏里打开' + (url === SITE ? '' : '，图就在里面') + '。')); return; }
    const t = h('textarea', { readonly: true, rows: 3, style: { width: '100%', fontSize: '12px' } }); t.value = url;
    box.append(h('div', { class: 'info warn' }, '这里不让自动复制。长按下面的链接，全选、复制，再粘到浏览器里打开：'), t); t.focus(); t.select();
  }

  // ================================================================ 加载画面（样式和文字在页面最前面，程序没下载完就能看到）
  const ready = () => { const b = document.getElementById('boot'); if (!b) return; const off = () => { b.classList.add('off'); setTimeout(() => b.remove(), 320); }; if (window.SG_SPLASH) window.SG_SPLASH(off); else off(); };

  // ================================================================ 欢迎提示
  const CAME = 'sogeo.came', get0 = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set0 = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 存不了，下次还会提示 */ } };
  const QQ = '1106992101', BILI = 'https://space.bilibili.com/3546799715387789';
  /** 官方 QQ 群，点一下复制群号 */
  const group = () => { const t = h('span', { class: 'qq-c' }, '复制群号'); return h('button', { type: 'button', class: 'tip-qq', 'aria-label': '官方 QQ 群 ' + QQ + '，点一下复制群号', onclick: async () => { const box = h('div'); await copy(QQ, box); t.textContent = box.querySelector('textarea') ? '请手动记一下' : '已复制'; setTimeout(() => { t.textContent = '复制群号'; }, 2500); } }, h('span', null, h('small', null, '官方 QQ 群'), h('b', null, QQ)), t); };
  const KEY = 'sogeo.tip2'; // 公告有大改动就换个名字，点过“不再提醒”的人也会再看到一次
  const BELL = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 21.2a2.3 2.3 0 0 0 4 0M12 5V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  /** get(): 返回 { url, lost }，要复制的链接（有公网链接就是当前网址，否则把图装进链接；空画布是官网） */
  function welcome(get) {
    if (window.SG_PREFIX === 'sgskill.') return;
    const bell = h('button', { id: 'bell', title: '公告：使用提醒、接入 AI 的教程', 'aria-label': '公告', html: BELL + '<span>公告</span>', onclick: () => { const b = document.getElementById('bell-tip'); if (b) b.remove(); show(false, true); } });
    const bar = document.querySelector('#topbar .tail') || document.querySelector('#topbar .group:last-child'); if (bar && !document.getElementById('bell')) bar.prepend(bell);
    // 联网通知：有没看过的，铃铛亮红点。导出的网页里没有 SG.Notice，只有使用说明
    const N = SG.Notice, dot = () => { const on = N.unread().any; bell.classList.toggle('new', on); bell.setAttribute('aria-label', on ? '公告，有新通知' : '公告'); };
    if (N) { N.onChange(dot); dot(); N.start(); }
    const muted = get0(KEY) === 'no', came = muted || get0(CAME) === '1';
    if (muted && !N) return;
    try { if (window.parent !== window && window.parent.location.origin === location.origin) return; } catch (e) { /* 在别人的网页里：照常提示 */ }
    if (navigator.webdriver && !window.SG_TIP) return; // 程序自动打开检查时不挡
    // 每次打开最多弹一个：新来的先看使用说明；来过的，有要紧的新通知就弹通知，没有才轮到使用说明
    if (N && came) N.wait(2200).then(later); else later();
    function later() {
      if ((window.SG_SPLASH && document.getElementById('boot')) || !document.getElementById('modal').classList.contains('hidden')) { setTimeout(later, window.SG_SPLASH ? 120 : 400); return; } // 别的对话框关掉以后再出来
      if (N && came && N.unread().pop) news(); else if (!muted) { set0(CAME, '1'); show(true); }
    }
    function news() {
      let box = null; const body = h('div', { class: 'tip' }, N.view()); setTimeout(() => { box = document.querySelector('#modal .modal-box').getBoundingClientRect(); }, 250);
      const p = UI.modal('新通知', body, [{ label: '查看使用说明', value: 'guide' }, { label: '知道了', primary: true, value: 1 }]);
      document.querySelector('#modal .modal-box').classList.add('tip-box'); N.mark();
      p.then((v) => (v === 'guide' ? show() : tuck(box)));
    }
    /** 使用说明；all：从铃铛点开的，最新通知放在上面 */
    function show(first, all) {
      const top = N && all ? N.view(true) : [], G = (N && N.guide()) || {}, own = (G.say || []).filter((x) => !x.includes(QQ) && !x.includes('常数在尝数')), say = own.length ? own : ['目前实测：豆包、千问这些 AI 应用画图可能不准确，画的时间长，结果也不稳定。', '请尽快接入 API，在网页里直接画图，还能用 AI 笔等功能。'];
      const inApp = UI.isApp(); // 安卓 APP、电脑版里：不提“用浏览器打开”和复制链接
      const out = h('div', { class: 'vw-out' }), job = Promise.resolve().then(get); let made = null; job.then((r) => { made = r; }, () => { made = { url: SITE, lost: 0 }; });
      const btn = h('button', { class: 'btn tip-copy', onclick: async () => { const r = made || (await job.catch(() => ({ url: SITE, lost: 0 }))); await copy(r.url, out); if (r.lost) out.append(h('div', { class: 'note' }, '题目照片有 ' + r.lost + ' 张，放不进链接，图不受影响。')); } }, '复制链接');
      setTimeout(() => document.querySelector('#modal .modal-box').classList.add('tip-box'));
      let box = null; setTimeout(() => { box = document.querySelector('#modal .modal-box').getBoundingClientRect(); }, 250);
      const p = UI.modal(top.length ? '公告' : '欢迎使用 Sogeo 立体几何绘图器', h('div', { class: 'tip' }, top, top.length ? h('h4', { class: 'nt-h' }, '使用说明') : null,
        h('p', null, G.hello || '图可以转、可以拖，截面、翻折、动点都能自己动手试。'),
        h('p', { class: 'tip-bell', html: BELL + '<span>关掉以后还想看，点顶上的铃铛。</span>' }),
        h('div', { class: 'tip-say' }, say.map((x) => h('b', null, x)), SG.guideLink()),
        group(),
        h('a', { class: 'tip-site', href: SITE, target: '_blank', rel: 'noopener' }, h('small', null, inApp ? '官网（点这里，用浏览器打开）' : '官网（点这里进入）'), h('b', null, 'sogeomath.github.io')),
        inApp ? null : h('b', { class: 'tip-big' }, '请尽量用浏览器打开，记住上面的官网地址。'),
        inApp ? null : h('p', null, '如果你现在是在豆包、微信这类应用里打开的，编辑、下载、全屏可能用不了。点下面的按钮复制链接，粘到手机或电脑的浏览器里打开，当前的图也会一起过去。已经在浏览器里的不用管。'), inApp ? null : btn, out, h('p', { class: 'tip-bili' }, '哔哩哔哩：', h('a', { href: BILI, target: '_blank', rel: 'noopener' }, '常数在尝数')), N ? N.version() : null),
      [{ label: '不再提醒', onClick: (close) => { set0(KEY, 'no'); close(1); return false; } }, { label: '确认', primary: true, value: 1 }]); if (N && all) N.mark();
      p.then(() => tuck(box, first));
    }
  }
  /** 关掉后缩进铃铛里，让人看到它去哪了；第一次再说一句 */
  function tuck(box, first) {
    const bell = document.getElementById('bell'); if (!bell || !bell.offsetWidth) return;
    const r = bell.getBoundingClientRect(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const end = () => {
      if (!calm) bell.animate([0, -16, 14, -10, 7, 0].map((d) => ({ transform: 'rotate(' + d + 'deg)' })), { duration: 700 });
      if (!first) return;
      const old = document.getElementById('bell-tip'); if (old) old.remove();
      const t = h('div', { id: 'bell-tip', role: 'status', onclick: () => t.remove() }, h('b', null, '公告收在这里了'), h('span', null, '以后还想看，点这个铃铛。')); document.body.append(t);
      const w = t.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w + 34)); t.style.left = x + 'px'; t.style.top = r.bottom + 12 + 'px'; t.style.setProperty('--a', r.left + r.width / 2 - x + 'px'); setTimeout(() => t.remove(), 8000);
    };
    if (calm || !box) { end(); return; }
    const g = h('div', { class: 'tip-fly', style: { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' } }); document.body.append(g);
    const dx = r.left + r.width / 2 - box.left - box.width / 2, dy = r.top + r.height / 2 - box.top - box.height / 2;
    g.animate([{ transform: 'none', opacity: .95 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.05)', opacity: .5 }], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => { g.remove(); end(); }, () => g.remove());
  }

  /** 醒目的教程入口。which：deepseek / minimax / qianwen */
  SG.guideLink = (which) => h('a', { class: 'guide-link', href: SITE + 'guide/' + (which ? '#' + which : ''), target: '_blank', rel: 'noopener' }, h('b', null, '不会接 AI？点这里看教程'), h('span', null, '一步一步教你接 DeepSeek、MiniMax、千问'));

  SG.Share = { SITE, APP, link, copy, boxed, ready, welcome };
})(globalThis.SG = globalThis.SG || {});
