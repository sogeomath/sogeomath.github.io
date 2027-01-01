/*
 * 导出的可交互网页的外壳（只在导出的文件里运行）：能转图、缩放、拖动点和滑动条，看题目、控件、数据；不能改图。
 */
(function (SG) {
  'use strict';
  const { UI, V } = SG;
  const { h } = UI;
  const D = window.SG_DATA, $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------ 页面
  // “图标 文字”：手机上只留图标
  const B = (act, label, title, cls) => { const i = label.search(/^[^\x00-\x7f] /) ? -1 : 2; return h('button', { 'data-act': act, title, class: cls || '' }, i < 0 ? label : [label.slice(0, i), h('span', { class: 'vw-t' }, label.slice(i))]); };
  const pane = (t) => h('div', { class: 'pane', id: 'pane-' + t });
  document.body.append(
    h('header', { id: 'topbar' }, h('div', { class: 'brand', html: D.logo + '<span class="nm"><b>SOGEO</b><span class="vw-name"></span></span>' }),
      h('div', { class: 'group vw-views' }, h('span', { class: 'lbl' }, '视图'), B('view:32:18', '斜视', '默认斜视图'), B('view:0:0', '正', '正视图'), B('view:90:0', '侧', '侧视图'), B('view:0:89.9', '俯', '俯视图'), B('oblique', '斜二测', '斜二测画法'), B('fit', '适应', '适应窗口')),
      h('div', { class: 'group' }, B('labels', 'Aa 标签', '显示 / 隐藏点的标签'), B('reset', '↩ 复原', '回到刚打开时的样子')),
      h('div', { class: 'spacer' }),
      h('div', { class: 'group' }, B('panel', '☰ 面板', '显示 / 收起右侧面板'), B('go:board', '⛶ 黑板', '到官网画图器用黑板模式讲课'), B('go:pen', '✎ 批注', '到官网画图器在图上写字、批注'), B('go:ai', '✦ AI 辅助', '到官网画图器用 AI 接着画', 'accent'), B('go:edit', '▭ 编辑', '到官网画图器编辑这张图', 'accent vw-edit'))),
    h('div', { id: 'main' },
      h('section', { id: 'stage' }, h('canvas', { id: 'cv' }), h('div', { id: 'hud', class: 'hidden' }), h('div', { id: 'viewctl' }), h('button', { id: 'vw-pen', 'data-act': 'go:pen', title: '画笔：到官网画图器在图上写字、批注', html: '<svg viewBox="0 0 24 24"><path d="M4.5 19.5l1.1-4.6L16.2 4.3a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L9.1 18.4z" fill="currentColor" fill-opacity=".14"/><path d="M4.5 19.5l1.1-4.6L16.2 4.3a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L9.1 18.4zM14.2 6.3l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' }), h('div', { id: 'zoomctl' }, B('zoomIn', '＋', '放大'), B('zoomOut', '－', '缩小'))),
      h('aside', { id: 'side' }, h('div', { class: 'tabs' }), h('div', { class: 'tabpanes' }, pane('problem'), pane('controls'), pane('data')))),
    h('div', { id: 'modal', class: 'hidden' }, h('div', { class: 'modal-box' })), h('div', { id: 'toast' }));

  Object.assign(document.querySelector('.vw-name'), { textContent: D.name, title: D.name });

  // ------------------------------------------------------------ 只读的操作方式
  const I = SG.Interact.prototype, can = I.canDrag;
  // 只能拖动点，不能挪顶点、自由点。固定的点如果有滑动条管着，也可以直接拖
  const slid = (o) => { const pb = app.problem, l = ((pb && pb.panel && pb.panel.params) || []).concat(app.controls.filter((c) => c.type === 'slider')); return l.some((c) => app.S.get(c.target) === o); };
  I.canDrag = function (o) {
    if (!o || o.type !== 'point' || ['free', 'solidVertex'].includes(o.def.kind)) return false;
    return can.call(this, o.locked && slid(o) ? Object.assign({}, o, { locked: false }) : o);
  };
  I.canDir = () => false;
  I.setTool = function (id) { if (id !== 'select') return; this.toolId = 'select'; this.reset(); this.app.emit('tool', 'select'); };
  I.onKey = function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape') this.app.select([]); else if (e.key === 'f' || e.key === 'F') this.app.fit(); };
  SG.TextUI.labelMenu = () => {};
  SG.TextUI.editExisting = () => {};
  SG.TextUI.editHere = () => true;

  const app = (SG.app = new SG.App());
  app.viewOnly = true;
  app.autosave = () => {};
  app.saveSettings = () => {};
  Object.assign(app.view, D.view);
  app.attach($('cv'));
  app.ui = new SG.Interact(app);
  app._vc = new SG.ViewCtl(app);
  app.ink = new SG.Ink(app, app.ui);
  new SG.ProblemUI.ProblemPanel(app, {});
  new SG.Controls.ControlsPanel(app);
  app.hudUI = new SG.HUD(app);

  // ------------------------------------------------------------ 数据：点到什么看什么
  const line = SG.Panels.valueLine, sec = (t, ...x) => h('div', { class: 'sec' }, h('h5', null, t), ...x);
  const TYPE = { point: '点', segment: '线段', line: '直线', ray: '射线', polygon: '多边形 / 面', plane: '平面', circle: '圆', curve: '曲线', surface: '曲面', sphere: '球', solid: '立体', measure: '度量', flat: '截面图', param: '参数', fold: '翻折', trace: '轨迹', mark: '标注' };
  const coord = (o) => '(' + app.S.localPt(o).map((v) => { const e = SG.Exact.recognize(v); return e || SG.Exact.fmtNum(v, 4); }).join(', ') + ')';
  const text = (label, s) => h('div', { class: 'field' }, h('label', null, label), h('span', null, s));
  function solidVals(o) {
    if (o.dim === 2) return [];
    const out = [];
    for (const [k, l] of [['mVolume', '体积'], ['mSurface', '表面积']]) try { out.push(line(l, SG.Kinds[k].eval({ solid: o.id }, app.S.ctx).value)); } catch (e) { /* 算不出就不显示 */ }
    return out;
  }
  function facts(o) {
    const S = app.S, v = o.v, out = [];
    if (!v || o.err) return out;
    if (o.type === 'point') out.push(text('坐标', coord(o)));
    else if (o.type === 'segment') out.push(line('长度', V.dist(v.a, v.b)));
    else if (o.type === 'polygon') out.push(line('面积', SG.G.polyArea(v.pts)), line('周长', v.pts.reduce((t, p, i) => t + V.dist(p, v.pts[(i + 1) % v.pts.length]), 0)));
    else if (o.type === 'circle') { out.push(line('半径', v.r)); if (!v.clip) out.push(line('周长', 2 * Math.PI * v.r), line('面积', Math.PI * v.r * v.r)); }
    else if (o.type === 'sphere') out.push(line('半径', v.r), line('表面积', 4 * Math.PI * v.r * v.r), line('体积', (4 / 3) * Math.PI * v.r ** 3));
    else if (o.type === 'solid') out.push(...solidVals(o));
    else if (o.type === 'measure') { const f = SG.Measure.format(v); out.push(text('数值', f.main + (f.exact ? ' = ' + f.exact : ''))); }
    void S;
    return out;
  }
  let openPts = false;
  function renderData() {
    const p = $('pane-data'), S = app.S, sel = app.selected(), name = (o) => h('span', { class: 'vw-n', html: UI.nameHTML(S.displayName(o)) });
    p.innerHTML = '';
    if (sel.length) for (const o of sel.slice(0, 6)) { const so = o.parent && S.map.get(o.parent); p.append(sec([TYPE[o.type] || '', '　', name(o)], ...facts(o), so && so.type === 'solid' ? h('div', { class: 'btnrow' }, h('button', { onclick: () => app.select(so.id) }, '看整个立体')) : null)); }
    else p.append(h('div', { class: 'empty' }, '点一下图里的点、线、面或立体，这里会显示它的长度、面积、体积等数据。'));
    const ms = S.objects.filter((o) => o.type === 'measure' && o.v && !o.err);
    if (ms.length) p.append(sec('度量', ms.map((m) => { const f = SG.Measure.format(m.v); return h('div', { class: 'mcard' + (app.sel.includes(m.id) ? ' sel' : ''), onclick: () => app.select(m.id) }, h('div', { class: 't' }, name(m)), h('span', { class: 'v' }, f.main), f.exact ? h('span', { class: 'e' }, '　= ' + f.exact) : null); })));
    const so = S.objects.filter((o) => (o.type === 'solid' || o.type === 'sphere') && o.v && !o.err && !o.hidden && !app.sel.includes(o.id));
    if (so.length) p.append(...so.slice(0, 8).map((o) => { const f = facts(o); return f.length ? sec([TYPE[o.type], '　', name(o)], ...f) : ''; }));
    const pts = S.objects.filter((o) => o.type === 'point' && o.name && o.v && !o.err && !o.hidden);
    if (pts.length) { const d = h('details', { class: 'pp-text', open: openPts }, h('summary', null, '各点坐标'), pts.map((o) => h('div', { class: 'field' }, h('label', null, name(o)), h('span', null, coord(o))))); d.addEventListener('toggle', () => { openPts = d.open; }); p.append(d); }
  }

  // ------------------------------------------------------------ 标签页
  const tabs = document.querySelector('#side .tabs');
  const has = { problem: !!D.file.problem, controls: (D.file.controls || []).length > 0 || ((D.file.scene || {}).objects || []).some((o) => o.type === 'param'), data: true };
  const show = (t) => { const list = [...tabs.querySelectorAll('button')], at = (n) => list.findIndex((b) => b.dataset.tab === n), old = tabs.querySelector('.active'); $('side').dataset.dir = !old || at(t) >= at(old.dataset.tab) ? 'r' : 'l'; for (const b of list) b.classList.toggle('active', b.dataset.tab === t); for (const p of document.querySelectorAll('#side .pane')) p.classList.toggle('active', p.id === 'pane-' + t); if (t === 'data') renderData(); };
  for (const [t, l] of [['problem', '题目'], ['controls', '控制'], ['data', '数据']]) if (has[t]) tabs.append(h('button', { 'data-tab': t, onclick: () => show(t) }, l));
  const isData = () => (tabs.querySelector('.active') || {}).dataset.tab === 'data';
  let liveT = 0;
  app.on('change', () => { if (isData()) renderData(); });
  app.on('live', () => { const n = performance.now(); if (n - liveT > 100 && isData()) { liveT = n; renderData(); } });
  app.on('select', () => { if (app.sel.length && !isData()) show('data'); else if (isData()) renderData(); });
  const panel = (on) => { document.body.classList.toggle('side-hidden', !on); document.querySelector('[data-act=panel]').classList.toggle('on', on); app.render(); };

  // ------------------------------------------------------------ 打开图
  function load() {
    for (const k of Object.keys(app.runners || {})) app.runners[k].stop(true);
    app.loadData(JSON.parse(JSON.stringify(D.file)), false);
    if (app.problem) app.problem.images = D.images.map((u) => ({ dataUrl: u }));
    app.emit('problem');
    const c = app.canvas, k = Math.min(c.clientWidth / D.size[0], c.clientHeight / D.size[1]);
    if (isFinite(k) && k > 0) { app.cam.scale *= k; app.cam.panX *= k; app.cam.panY *= k; }
    const s = app.S.objects.map((o) => o.id), b = s.length && app.screenBox(s); // 原来有一部分在屏幕外，或窗口形状差很多时，重新摆正
    if (b && (b[0] < 0 || b[1] < 0 || b[2] > c.clientWidth || b[3] > c.clientHeight)) app.fit();
    app.undoStack = [];
    app.emit('viewmode'); app.render();
  }

  // ------------------------------------------------------------ 跳到官网画图器
  const { boxed, copy } = SG.Share;
  const current = () => ({ file: JSON.parse(JSON.stringify(app.fileData())), name: D.name, fileName: D.fileName, images: D.images, size: [app.canvas.clientWidth, app.canvas.clientHeight] });
  const link = (tab) => SG.Share.link(current(), tab, D.home);
  const saveAll = () => UI.download(D.name + '.json', JSON.stringify(Object.assign(current().file, { images: D.images })), 'application/json');
  /** 先只问要不要去；点了确定，才给出没反应时的办法 */
  async function go(tab) {
    const { url, lost } = await link(tab), say = { ai: '前往官网画图器内，用 AI 继续编辑', board: '前往官网画图器内，用黑板打开', pen: '前往官网画图器内，在图上批注', edit: '前往官网画图器内继续编辑' }[tab];
    const out = h('div', { class: 'vw-out' }), pics = D.images.length;
    const ask = h('div', { class: 'vw-ask' }, h('b', { class: 'vw-big' }, say), h('p', null, '点“确定”会打开网页，这张图会一起带过去。不用下载 APP。'),
      lost ? h('div', { class: 'info warn' }, '题目照片' + (lost > 3 ? '有 ' + lost + ' 张，数量太多' : '太大') + '，不会一起带过去，图可以照常编辑。') : null);
    const help = h('div', { class: 'vw-help hidden' }, h('b', { class: 'vw-big' }, '正在打开官网画图器…'), h('p', null, h('strong', null, '已经打开了，就不用管这里，'), '关掉这个提示就行。'),
      h('p', null, '没有反应的话，' + (boxed ? '可能是这个应用不让打开网页，' : '') + '点“复制链接”，粘到手机或电脑的浏览器里打开，图就在里面。'),
      lost ? h('p', null, '需要题目照片的话，点“保存图的文件”，再到官网画图器里点“打开”。') : null,
      h('div', { class: 'btnrow' }, h('button', { class: 'vw-copy', onclick: () => copy(url, out) }, '复制链接'), h('button', { class: 'vw-save', onclick: () => { saveAll(); out.innerHTML = ''; out.append(h('div', { class: 'note' }, '存好以后，在官网画图器里点“打开”，选这个文件。' + (boxed ? '这里可能不让下载，没有开始的话，还是用“复制链接”。' : '没有开始下载的话，用“复制链接”。'))); } }, pics ? '保存图的文件（含照片）' : '保存图的文件')), out);
    const body = h('div', { class: 'vw-go' }, ask, help), done = UI.modal({ ai: 'AI 辅助', board: '黑板', pen: '批注', edit: '编辑' }[tab], body, [{ label: '取消', value: null }]), foot = body.closest('.modal-box').querySelector('.foot'), close = foot.querySelector('button');
    // 用真正的链接，不用程序弹窗口，不容易被拦
    const a = h('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener', onclick: () => {
      const gone = () => { if (document.hidden) { off(); if (body.isConnected && !lost) close.click(); } }, off = () => document.removeEventListener('visibilitychange', gone); // 真的离开这一页了，就是打开了，自动关掉（照片没带上时留着，要用“保存图的文件”）
      document.addEventListener('visibilitychange', gone); setTimeout(off, 5000);
      setTimeout(() => { ask.classList.add('hidden'); help.classList.remove('hidden'); close.textContent = '关闭'; a.textContent = '再试一次'; }, 350);
    } }, '确定');
    foot.append(a);
    await done;
  }

  // ------------------------------------------------------------ 按钮
  const act = {
    view: (a, e) => app.setView(+a, +e), fit: () => app.fit(), reset: () => { load(); UI.toast('已回到刚打开时的样子'); }, labels: () => { const p = app.S.objects.filter((o) => o.type === 'point' && !o.hidden), on = p.some((o) => !o.style.label); for (const o of p) o.style.label = on; app.render(); },
    oblique: () => { if (!app.figs.turnable()) return; app.cam.mode = app.cam.mode === 'oblique' ? 'ortho' : 'oblique'; app.cam.yaw = 0; app.cam.update(); if (app.figs.list.length < 2) app.fit(); app.emit('viewmode'); app.render(); },
    panel: () => panel(document.body.classList.contains('side-hidden')),
    zoomIn: () => app.ui.zoomAt(app.cam.w / 2, app.cam.h / 2, 1.25), zoomOut: () => app.ui.zoomAt(app.cam.w / 2, app.cam.h / 2, 0.8), go,
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const [n, ...a] = b.dataset.act.split(':'); if (act[n]) act[n](...a); });
  app.on('viewmode', () => document.querySelector('[data-act=oblique]').classList.toggle('on', app.cam.mode === 'oblique'));

  panel(true);
  show(has.problem ? 'problem' : has.controls ? 'controls' : 'data');
  load();
  SG.Motion.start(app);
  app.render();
  SG.Share.ready();
  // 有公网链接就复制它（图和照片都在里面）；只是一个文件、或被套在别的网页里时，把图装进画图页的链接
  SG.Share.welcome(() => (/^https?:/.test(location.protocol) && window.self === window.top ? { url: location.href, lost: 0 } : link('edit')));
})(globalThis.SG = globalThis.SG || {});
