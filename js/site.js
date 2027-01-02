(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ------------------------------------------------------------ 语言
  const zh = {}, zhA = {}; for (const e of $$('[data-i]')) zh[e.dataset.i] = e.innerHTML; for (const e of $$('[data-ia]')) zhA[e.dataset.ia] = e.getAttribute('aria-label') || e.alt;
  zh.title = document.title;
  let L = TEXT[root.lang === 'en' ? 'en' : 'zh'], demo = 'sphere', lastCap = [0, 0], lastRead = '';
  function apply(l, keep) {
    const en = l === 'en'; L = TEXT[l]; root.lang = en ? 'en' : 'zh-CN'; document.title = en ? L.title : zh.title;
    for (const e of $$('[data-i]')) { const t = en ? L[e.dataset.i] : zh[e.dataset.i]; if (t != null) e.innerHTML = t; }
    for (const e of $$('[data-ia]')) { const t = en ? L[e.dataset.ia] : zhA[e.dataset.ia]; if (t) e.tagName === 'IMG' ? (e.alt = t) : e.setAttribute('aria-label', t); }
    for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
    for (const f of $$('.strip figure')) f.querySelector('img').alt = f.querySelector('figcaption').textContent;
    $('#prompt').textContent = L.prompt; $('#demo-p').textContent = L.demo[demo]; $('#play img').alt = L.demo[demo]; lastRead = ''; caption(...lastCap);
    if (keep) try { localStorage.setItem('sogeo.lang', l); } catch (e) { /* 存不了就算了 */ }
  }
  for (const b of $$('[data-lang]')) b.addEventListener('click', () => { const go = () => apply(b.dataset.lang, true); if (document.startViewTransition && !calm) document.startViewTransition(go); else go(); });
  // ------------------------------------------------------------ 图
  const cap = $('#cap'); function caption(i, d) { lastCap = [i, d]; const c = L.cap[i], t = typeof c === 'function' ? c(d) : c[d]; if (cap.textContent !== t) cap.textContent = t; }
  const read = $('#read'); let first = true;
  Geo.hero($('#hero'), $('#cut'), (n, s) => { const t = n ? L.poly(n, s.toFixed(2)) : L.none; if (t !== lastRead) { lastRead = t; read.innerHTML = t; } if (first) { first = false; root.classList.add('ready'); } });
  Geo.story($('#story-c'), $$('.steps article'), caption); Geo.coda($('#coda'));
  apply(root.lang === 'en' ? 'en' : 'zh');
  // ------------------------------------------------------------ 导航
  const nav = $('#nav'), burger = $('.burger'), menu = (on) => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
  const dark = $('.class'), bar = () => { nav.classList.toggle('solid', scrollY > 24); const r = dark.getBoundingClientRect(); nav.classList.toggle('on-dark', r.top < 40 && r.bottom > 92); }; addEventListener('scroll', bar, { passive: true }); bar();
  burger.addEventListener('click', () => menu(!nav.classList.contains('open'))); $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  const links = $$('#menu a'), spy = new IntersectionObserver((es) => { for (const e of es) { const a = links.find((x) => x.hash === '#' + e.target.id); if (a) a.classList.toggle('here', e.isIntersecting); } }, { rootMargin: '-45% 0px -50% 0px' }); for (const a of links) { const t = $(a.hash); if (t) spy.observe(t); }
  // ------------------------------------------------------------ 真图
  const frame = $('#frame'), play = $('#play');
  function run() { const f = document.createElement('iframe'); f.src = 'demos/' + demo + '.html'; f.title = L.demo[demo]; f.className = 'loading'; f.addEventListener('load', () => f.classList.remove('loading')); frame.replaceChildren(f); }
  play.addEventListener('click', run);
  const tabs = $$('[data-demo]'); function pick(b) { const live = !!$('iframe', frame); demo = b.dataset.demo; for (const t of tabs) { t.setAttribute('aria-selected', t === b); t.tabIndex = t === b ? 0 : -1; } $('#demo-p').textContent = L.demo[demo]; $('#demo-open').href = 'demos/' + demo + '.html'; if (live) run(); else { const i = $('#play img'); i.src = 'assets/demo-' + demo + '.webp'; $('#play source').srcset = 'assets/demo-' + demo + '-m.webp'; i.alt = L.demo[demo]; } }
  tabs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); } }); });
  // ------------------------------------------------------------ 下载：照常下载，同时说明怎么装、没反应怎么办
  const dlg = $('#dl'), UA = navigator.userAgent, inBox = /MicroMessenger|QQ\/|QQBrowser\/.*MQQ|DingTalk|Lark|Feishu|; wv\)/i.test(UA), apple = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), TAG = { apk: 'tag/v2.0.7', setup: 'tag/win-v2.0.3', portable: 'tag/win-v2.0.3' };
  { const q = $('#qq-c'), num = $('.qq b').textContent; q.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(num); } catch (x) { const i = document.createElement('textarea'); i.value = num; document.body.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); } const en = L === TEXT.en; q.textContent = ok ? (en ? 'Copied' : '已复制') : num; setTimeout(() => { q.textContent = L === TEXT.en ? L.qqC : zh.qqC; }, 2500); }); }
  for (const a of $$('[data-dl]')) a.addEventListener('click', (e) => {
    const k = a.dataset.dl, D = L.dl, no = apple && k === 'apk', stop = inBox || no; if (stop) e.preventDefault(); else if (window.SG_STAT) window.SG_STAT('/download/' + { apk: 'android', setup: 'windows-setup', portable: 'windows-portable' }[k]);
    $('#dl-t').textContent = no ? D.web : inBox ? D.boxed : D.going(D.name[k]);
    $('#dl-b').innerHTML = (no ? [D.ios] : inBox ? [D.wx, D.how[k]] : [D.ok, D.no, D.how[k]]).concat(no ? [] : D.alt.replace('@', 'https://github.com/zhengjy654321/Solid-geometry-drawing/releases/' + TAG[k])).map((x) => '<p>' + x + '</p>').join('');
    const c = $('#dl-c'), go = $('#dl-a'); c.hidden = no; c.textContent = D.copy; go.textContent = no ? D.web : D.again; go.href = no ? 'app/' : a.href;
    c.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(a.href); } catch (x) { const i = document.createElement('textarea'); i.value = a.href; dlg.append(i); i.select(); ok = document.execCommand('copy'); i.remove(); } c.textContent = ok ? L.dl.copied : a.href; };
    if (!dlg.open) dlg.showModal();
  });
  $('.dl-x').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  // ------------------------------------------------------------ 复制
  for (const copy of $$('.copy')) { let ct = 0;
    copy.addEventListener('click', async () => { const s = copy.querySelector('span'), now = L; let ok = true; try { await navigator.clipboard.writeText(L.prompt); } catch (e) { const r = document.createRange(); r.selectNodeContents($('#prompt')); const q = getSelection(); q.removeAllRanges(); q.addRange(r); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } } s.textContent = ok ? now.copied : now.copyFail; copy.classList.toggle('done', ok); clearTimeout(ct); ct = setTimeout(() => { s.innerHTML = L === TEXT.en ? L.copy : zh.copy; copy.classList.remove('done'); }, 2600); });
  }
  // ------------------------------------------------------------ 自动轮播：看得见时才走，用户动过就停
  const tabKeys = (list, pick) => list.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(b, true)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = list[(i + d + list.length) % list.length]; n.focus(); pick(n, true); } }); });
  const mark = (list, b) => { for (const t of list) { t.setAttribute('aria-selected', t === b); t.tabIndex = t === b ? 0 : -1; } };
  function rota(el, next) { let on = !calm, seen = false, due = false, tm = 0; const fire = () => { due = false; if (on) next(); }; new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && due) fire(); }, { threshold: .45 }).observe(el); return { later(ms) { clearTimeout(tm); if (on) tm = setTimeout(() => { if (seen && !document.hidden) fire(); else due = true; }, ms); }, stop() { on = false; clearTimeout(tm); }, start() { on = !calm; due = false; clearTimeout(tm); }, get on() { return on; } }; }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { penR.later(1000); boardR.later(1000); } });
  // ------------------------------------------------------------ AI 笔：手写与画好的图，左右拖着对比
  const swipe = $('#swipe'), wipe = $('#wipe'), pens = $$('[data-pen]'); let wr = 0; const setW = (v) => { wipe.value = v; swipe.style.setProperty('--x', v + '%'); swipe.classList.toggle('w', v > 14); swipe.classList.toggle('d', v < 46); }, stopW = () => cancelAnimationFrame(wr);
  const penR = rota(swipe, () => pickPen(pens[(pens.findIndex((t) => t.getAttribute('aria-selected') === 'true') + 1) % pens.length]));
  // 第一轮三个全播完、跳回第一个之前，滑条拖不动，左边的例子也点不动
  let lap1 = !calm; const lock = () => { wipe.disabled = lap1; swipe.classList.toggle('lock', lap1); pens.forEach((b) => b.setAttribute('aria-disabled', lap1)); }; lock();
  function showW(wait) { stopW(); if (calm) { setW(50); return; } setW(100); const t0 = performance.now() + wait; const f = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 1150)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; setW(100 - 100 * e); if (k < 1) wr = requestAnimationFrame(f); else penR.later(1300); }; wr = requestAnimationFrame(f); }
  const mine = () => { if (wipe.disabled) return; stopW(); penR.later(3000); }; wipe.addEventListener('pointerdown', mine); wipe.addEventListener('input', () => { mine(); setW(+wipe.value); }); setW(100);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); showW(700); } }, { threshold: .55 }).observe(swipe);
  function pickPen(b, user) { if (user && lap1) return; if (!user && b === pens[0]) { lap1 = false; lock(); } const k = b.dataset.pen, im = [$('.before', swipe), $('.after', swipe)]; mark(pens, b); stopW(); setW(100); im[0].src = 'assets/pen/' + k + '1.webp'; im[1].src = 'assets/pen/' + k + '2.webp'; Promise.all(im.map((i) => i.decode().catch(() => 0))).then(() => { if (b.getAttribute('aria-selected') === 'true') showW(600); }); }
  tabKeys(pens, pickPen);
  // ------------------------------------------------------------ 黑板
  const boards = $$('[data-board]'), views = $$('#board img'), boardR = rota($('#board'), () => pickBoard(boards[(boards.findIndex((t) => t.getAttribute('aria-selected') === 'true') + 1) % boards.length]));
  // 第一轮没放完时点按钮不响应；之后点了就跳过去，再接着往后放
  let round = !calm; const holdB = () => boards.forEach((b) => b.setAttribute('aria-disabled', round)); holdB();
  function pickBoard(b, user) { if (user && round) return; if (!user && b === boards[0]) { round = false; holdB(); } mark(boards, b); const v = views[+b.dataset.board]; v.loading = 'eager'; v.decode().catch(() => 0).then(() => { if (b.getAttribute('aria-selected') === 'true') views.forEach((x) => x.classList.toggle('on', x === v)); }); boardR.later(2500); }
  tabKeys(boards, pickBoard); boardR.later(2500);
  // ------------------------------------------------------------ 作品横条：鼠标也能拖
  // 一直循环着滚：划一下只是加速，按住不动才拽得住，松手接着滚
  const strip = $('#strip');
  if (!calm) {
    const own = [...strip.children]; own.forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.inert = true; strip.append(c); }); strip.classList.add('auto');
    const V = 48; let seen = false, raf = 0, last = 0, x = 0, v = V, g = null;
    const tick = (t) => {
      raf = seen ? requestAnimationFrame(tick) : 0; const d = Math.min(50, t - last) / 1000, w = strip.children[own.length].offsetLeft - own[0].offsetLeft; last = t;
      if (Math.abs(strip.scrollLeft - x) > 2) x = strip.scrollLeft; // 滚轮、键盘滚过
      if (g && (g.moved || t - g.t > 260)) { x -= g.dx; g.v = g.v * 0.8 + (d ? -g.dx / d : 0) * 0.2; g.dx = 0; } else { v += (V - v) * Math.min(1, d * 1.6); x += v * d; if (g) g.dx = 0; }
      x = ((x % w) + w) % w; strip.scrollLeft = x;
    };
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(strip);
    strip.addEventListener('pointerdown', (e) => { if (!e.isPrimary || e.button) return; g = { id: e.pointerId, x: e.clientX, x0: e.clientX, t: performance.now(), dx: 0, v: 0, moved: false }; strip.classList.add('held'); });
    addEventListener('pointermove', (e) => { if (!g || e.pointerId !== g.id) return; if (!g.moved && Math.abs(e.clientX - g.x0) > 5) g.moved = true; g.dx += e.clientX - g.x; g.x = e.clientX; });
    const off = (e) => { if (!g || e.pointerId !== g.id) return; if (g.moved) v = Math.max(-2600, Math.min(2600, g.v)); g = null; strip.classList.remove('held'); }; addEventListener('pointerup', off); addEventListener('pointercancel', off);
    strip.addEventListener('contextmenu', (e) => e.preventDefault()); // 长按是拽住，不弹菜单
  }
  // ------------------------------------------------------------ 界面图：滚进来时放平
  const tilt = $('.tilt'), flat = () => { const r = tilt.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.85))); tilt.style.setProperty('--p', p.toFixed(3)); }; if (!calm) { addEventListener('scroll', flat, { passive: true }); flat(); }
})();
