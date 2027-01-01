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
  const ready = () => { const b = document.getElementById('boot'); if (!b) return; b.classList.add('off'); setTimeout(() => b.remove(), 320); };

  // ================================================================ 欢迎提示
  const KEY = 'sogeo.tip';
  /** get(): 返回 { url, lost }，要复制的链接（有公网链接就是当前网址，否则把图装进链接；空画布是官网） */
  function welcome(get, guide) {
    if (navigator.webdriver && !window.SG_TIP) return; // 程序自动打开检查时不挡
    if (window.SG_PREFIX === 'sgskill.') return;
    try { if (localStorage.getItem(KEY) === 'no') return; } catch (e) { /* 读不了就照常提示 */ }
    try { if (window.parent !== window && window.parent.location.origin === location.origin) return; } catch (e) { /* 在别人的网页里：照常提示 */ }
    const show = () => {
      if (!document.getElementById('modal').classList.contains('hidden')) { setTimeout(show, 400); return; } // 别的对话框关掉以后再出来
      const out = h('div', { class: 'vw-out' }), job = Promise.resolve().then(get); let made = null; job.then((r) => { made = r; }, () => { made = { url: SITE, lost: 0 }; });
      const btn = h('button', { class: 'btn tip-copy', onclick: async () => { const r = made || (await job.catch(() => ({ url: SITE, lost: 0 }))); await copy(r.url, out); if (r.lost) out.append(h('div', { class: 'note' }, '题目照片有 ' + r.lost + ' 张，放不进链接，图不受影响。')); } }, '复制链接');
      UI.modal('欢迎使用 Sogeo 立体几何绘图器', h('div', { class: 'tip' },
        h('p', null, '图可以转、可以拖，截面、翻折、动点都能自己动手试。'),
        guide ? SG.guideLink() : null,
        h('div', { class: 'tip-site' }, h('small', null, '官网'), h('b', null, 'sogeomath.github.io')),
        h('p', null, h('strong', null, '请尽量用浏览器打开。'), '如果你现在是在豆包、微信这类应用里打开的，编辑、下载、全屏可能用不了。点下面的按钮复制链接，粘到手机或电脑的浏览器里打开，当前的图也会一起过去。'),
        h('p', { class: 'note' }, '已经在浏览器里打开的，不用管这条。'), btn, out),
      [{ label: '不再提醒', onClick: (close) => { try { localStorage.setItem(KEY, 'no'); } catch (e) { /* 存不了，下次还会提示 */ } close(1); return false; } }, { label: '确认', primary: true, value: 1 }]);
    };
    show();
  }

  /** 醒目的教程入口。which：deepseek / minimax / qianwen */
  SG.guideLink = (which) => h('a', { class: 'guide-link', href: SITE + 'guide/' + (which ? '#' + which : ''), target: '_blank', rel: 'noopener' }, h('b', null, '不会接 AI？点这里看教程'), h('span', null, '一步一步教你接 DeepSeek、MiniMax、千问'));

  SG.Share = { SITE, APP, link, copy, boxed, ready, welcome };
})(globalThis.SG = globalThis.SG || {});
