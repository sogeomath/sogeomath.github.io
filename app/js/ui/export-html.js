/*
 * 导出可交互网页：把绘图、题目面板、控件的代码和这张图的数据装进一个 HTML 文件，没网也能打开。
 * 不含任何密钥、激活码、AI 接口代码；外壳见 viewer.js。
 * "黑板 / 批注 / AI 辅助 / 编辑"跳到网页版，并把图直接交过去（receive）。
 */
(function (SG) {
  'use strict';
  const { UI } = SG;
  const { h } = UI;
  const FILES = ['core/vec', 'core/exact', 'core/style', 'core/scene', 'core/solids', 'core/measure', 'core/commands', 'core/textvars', 'core/shapes', 'render/camera', 'render/renderer', 'render/backend', 'core/figs', 'core/flat', 'core/params',
    'ui/dom', '#stubs', 'ui/select', 'ui/app', 'ui/tools', 'ui/interact', 'ui/panels', 'ui/textui', 'ui/viewctl', 'ai/prompt', 'ai/problem', 'ui/actions', 'ui/controls', 'ui/hud', 'ui/problem-ui', 'ui/ink', 'ui/motion', 'ui/share', 'ui/viewer'];
  const CSS = ['fonts', 'style', 'glass', 'viewer'], FONTS = ['icons', 'arrows', 'inter', 'sans-ui-400', 'sans-ui-600'];
  // 看图用不到的模块：换成空壳。设置不读也不写，互不影响
  const STUBS = "(function(SG){SG.viewOnly=true;SG.UI.LS.get=function(k,d){return d};SG.UI.LS.set=function(){};SG.Keys={list:function(){return[]},has:function(){return false}};SG.InkAI=function(){return new Proxy({},{get:function(){return function(){return null}}})};SG.Quick={render:function(){},actions:function(){return[]}}})(globalThis.SG);";

  // 加载画面放在最前面，后面的字体、程序还没下载完就能看到
  const BOOT = '<div id="boot"><style>#boot{position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:16px;background:linear-gradient(180deg,#d3e2ff,#f2f6ff);color:#17305f;font:600 17px/1.7 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;text-align:center;transition:opacity .3s}#boot.off{opacity:0;pointer-events:none}#boot i{width:44px;height:44px;border-radius:50%;border:4px solid #b7cdfb;border-top-color:#2457e6;animation:bt .9s linear infinite}@keyframes bt{to{transform:rotate(1turn)}}#boot u{display:block;width:220px;height:6px;border-radius:6px;background:#c6d8fb;overflow:hidden}#boot u::after{content:"";display:block;height:100%;width:var(--w,8%);border-radius:6px;background:#2457e6;transition:width .4s}#boot small{min-height:3.4em;max-width:19em;font-weight:400;font-size:14px;color:#4c6190}#boot button{font:inherit;padding:8px 22px;border:0;border-radius:99px;background:#2457e6;color:#fff}</style><i></i><span>正在打开这张图…</span><u></u><small></small></div>';
  const url = (p) => p + (window.SG_VER ? '?v=' + window.SG_VER : '');
  async function get(p, type) {
    let r;
    try { r = await fetch(url(p)); } catch (e) { r = null; }
    if (!r || !r.ok) throw new Error(/^http/.test(location.protocol) ? '读取程序文件失败，请检查网络后重试' : '请在网页版里导出（直接双击打开的本地页面读不到程序文件）');
    return type === 'b64' ? new Promise((ok) => r.blob().then((b) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.readAsDataURL(b); })) : r.text();
  }
  /** 给 AI 看的说明文字很长，看图用不到，去掉 */
  const strip = (s) => s.replace(/const ([A-Z_]+) = `(?:\\[\s\S]|[^`\\])*`;/g, "const $1 = '';");
  const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

  function data(app) {
    const d = JSON.parse(JSON.stringify(app.fileData())), v = {}, pb = app.problem;
    for (const k of ['axes', 'axisNumbers', 'ground', 'grid3d', 'coords', 'workGrid', 'showDots', 'hiddenMode', 'fontSize', 'lineScale', 'upright', 'gridStep', 'turnAll', 'magnet', 'snapGrid', 'snapStep']) if (app.view[k] !== undefined) v[k] = app.view[k];
    return { file: d, view: v, name: app.baseName(), logo: document.querySelector('#topbar .brand svg').outerHTML, fileName: app.fileName || null, images: ((pb && pb.images) || []).map((i) => i && i.dataUrl).filter(Boolean), home: /^http/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://sogeomath.github.io/app/', size: [app.canvas.clientWidth, app.canvas.clientHeight] };
  }
  async function build(app) {
    const D = data(app);
    const [js, css, fonts] = await Promise.all([
      Promise.all(FILES.map(async (f) => (f === '#stubs' ? STUBS : safe(f.startsWith('ai/') ? strip(await get('js/' + f + '.js')) : await get('js/' + f + '.js'))))),
      Promise.all(CSS.map((f) => get('css/' + f + '.css'))),
      Promise.all(FONTS.map((f) => get('fonts/' + f + '.woff2', 'b64'))),
    ]);
    let style = css.join('\n').split('\n').filter((l) => !l.includes('sans-ext-')).join('\n');
    FONTS.forEach((f, i) => { style = style.split('../fonts/' + f + '.woff2').join('data:font/woff2;base64,' + fonts[i]); });
    const json = JSON.stringify(D).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));
    return '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + UI.esc(D.name) + '</title>\n</head>\n<body class="viewer">\n' + BOOT + '\n<style>\n' + style.replace(/<\/style/gi, '<\\/style') + '\n</style>\n' +
      '<noscript>请用浏览器打开，并允许运行脚本。</noscript>\n<script>window.SG_PREFIX="sgview.";window.SG_DATA=' + json + ';</script>\n' + js.map((s) => '<script>\n' + s + '\n</script>').join('\n') + '\n</body>\n</html>\n';
  }
  async function save(app, name) { UI.download(name + '.html', await build(app), 'text/html'); }

  // ================================================================ 网站这边：接收从文件带来的图
  const KEY = 'sg.import';
  const unpack = async (s) => {
    const b = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return s[0] === 'z' ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b);
  };
  /** “打开”的文件：.json，或导出的可交互网页 .html。返回 { file, images, name } */
  function parse(text) {
    const i = text.indexOf('window.SG_DATA='), j = i < 0 ? -1 : text.indexOf(';</script>', i);
    if (j > 0) return JSON.parse(text.slice(i + 15, j));
    if (/^\s*</.test(text)) throw new Error('这个网页不是 Sogeo 导出的');
    const d = JSON.parse(text);
    return d.file ? d : { file: d, images: d.images };
  }
  async function openText(app, text, fname) {
    const d = parse(text);
    if (!(await SG.Archive.guard(app))) return;
    app.loadData(Object.assign({}, d.file, { images: d.images || d.file.images }));
    app.fileName = d.fileName || fname.replace(/\.(json|html?)$/i, '');
    app.fit();
    if (app.problem) app.emit('openProblemTab');
    UI.toast('已打开 ' + fname, 'ok');
  }
  /** 网址里带着图；以前导出的文件在图大时由那个文件直接发过来 */
  async function receive(app) {
    const m = /^#open=(ai|edit|board|pen):(\w[\w-]*)?$/.exec(location.hash);
    const take = async (pack) => {
      try { sessionStorage.setItem(KEY, JSON.stringify(pack)); } catch (e) { /* 太大就不留底 */ }
      await accept(app, pack);
      sessionStorage.removeItem(KEY);
    };
    if (!m) { // 上次没确认完就刷新了（例如网页自动更新）
      let old = null;
      try { old = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* 忽略 */ }
      if (old) await take(old);
      return;
    }
    history.replaceState(null, '', location.pathname + location.search);
    if (m[2]) {
      try { await take({ tab: m[1], data: JSON.parse(await unpack(m[2])) }); } catch (e) { console.warn(e); UI.toast('带过来的图读不出来，请在那个文件里改用“下载 .json”', 'err', 6000); }
      return;
    }
    if (!window.opener) { SG.Share.ready(); UI.toast('没有收到图，请回到那个文件再点一次', 'err', 6000); return; }
    return new Promise((over) => {
    const from = window.opener;
    const got = (e) => { if (e.source !== from || !e.data || e.data.sogeo !== 'file' || !e.data.data) return; window.removeEventListener('message', got); clearTimeout(late); take({ tab: m[1], data: e.data.data }).then(over, over); };
    const late = setTimeout(() => { window.removeEventListener('message', got); UI.toast('没有收到图，请回到那个文件再点一次', 'err', 6000); over(); }, 8000);
    window.addEventListener('message', got);
    from.postMessage({ sogeo: 'ready' }, '*'); // 只说"我好了"，不带任何内容
    });
  }
  async function accept(app, { tab, data: d }) {
    SG.Share.ready();
    if (!(await SG.Archive.guard(app))) return; // 画布上有没存过的图：先问要不要存档
    const f = d.file || d;
    app.loadData(f);
    if (!app.S.objects.length && ((f.scene || {}).objects || []).length) return; // 读不了时 loadData 已经提示
    app.fileName = d.fileName || null;
    if (app.problem && Array.isArray(d.images)) app.problem.images = d.images.filter((x) => /^data:image\//.test(x)).map((x, i) => ({ dataUrl: x, name: '图 ' + (i + 1) }));
    if (d.size) { const c = app.canvas, k = Math.min(c.clientWidth / d.size[0], c.clientHeight / d.size[1]); if (k > 0 && isFinite(k)) { app.cam.scale *= k; app.cam.panX *= k; app.cam.panY *= k; } }
    app.render(); app.autosave();
    if (tab === 'ai') app.emit('openTab', 'ai');
    else if (tab === 'board') app.board.set(true);
    else if (tab === 'pen') { app.ink.setOn(true); app.ink.set('tool', 'pen'); } else if (app.problem) app.emit('openProblemTab');
    UI.toast('已打开 ' + (d.name || '图形') + '，可以继续编辑了', 'ok');
    if (d.lost) UI.modal('题目照片没有带过来', h('div', { style: { lineHeight: 1.9 } }, (d.lost > 3 ? '题目照片有 ' + d.lost + ' 张，数量太多' : '题目照片太大') + '，没有传过来。图、滑动条和题目文字都在，可以照常编辑。', h('div', { class: 'note' }, d.from === 'file' ? '需要照片的话：点顶栏的“打开”，直接选你刚才那个 HTML 文件。也可以在那个文件里点“下载（含照片）”，再打开下载的文件。' : '需要照片的话：回到刚才那个网页，点“下载（含照片）”，再点这里顶栏的“打开”，选下载好的文件。')), [{ label: '知道了', primary: true, value: 1 }]);
  }

  SG.ExportHTML = { build, save, receive, data, parse, openText };
})(globalThis.SG = globalThis.SG || {});
