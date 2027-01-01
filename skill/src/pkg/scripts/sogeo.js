#!/usr/bin/env node
/*
 * Sogeo 立体几何：把作图指令（spec.json）变成可交互的 HTML，并自动检查。
 *   node sogeo.js make spec.json -o 图.html [--image 题目.png ...] [--force]
 *   node sogeo.js edit 旧图.html spec.json -o 新图.html [--image ...]
 *   node sogeo.js describe 图.html            看图里有什么（改图之前先看）
 *   node sogeo.js check 图.html [--offline]   用真实的鼠标操作检查，并放到网站上再验一遍；也可以写发布后的网址
 * 需要 Playwright 和 Chromium。退出码：0 正常；1 失败；2 生成了，但有问题要处理。
 */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process'), { pathToFileURL } = require('url');
const SITE = process.env.SOGEO_SITE || 'https://sogeomath.github.io/app/', ENGINE = path.join(__dirname, '..', 'assets', 'engine.html');
const say = (...a) => console.log(...a), die = (m) => { console.error('✗ ' + m); process.exit(1); };

function playwright() {
  const sh = (c) => { try { return execSync(c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };
  const tries = [() => process.env.PLAYWRIGHT_PATH, () => 'playwright', () => 'playwright-core', () => path.join(process.cwd(), 'node_modules', 'playwright'), () => { const r = sh('npm root -g'); return r && path.join(r, 'playwright'); }, () => { const r = sh('npm root -g'); return r && path.join(r, '@playwright/test', 'node_modules', 'playwright'); },
    () => { for (const py of ['python3', 'python']) { const r = sh(py + ' -c "import playwright,os;print(os.path.dirname(playwright.__file__))"'); if (r) return path.join(r, 'driver', 'package'); } return ''; }];
  for (const t of tries) { const p = t(); if (!p) continue; try { const m = require(p); if (m.chromium) return m; } catch (e) { /* 换下一个 */ } }
  die('没有找到 Playwright。任选一种安装：\n  npm i playwright && npx playwright install chromium\n  pip install playwright && playwright install chromium\n装不了时，看 SKILL.md 里“没有脚本环境时”。');
}
async function launch() {
  const pw = playwright(), proxy = process.env.HTTPS_PROXY || process.env.https_proxy, base = proxy ? { proxy: { server: proxy, bypass: process.env.NO_PROXY || process.env.no_proxy || undefined } } : {}, errs = [];
  const exe = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter((p) => p && fs.existsSync(p));
  for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }, ...exe.map((p) => ({ executablePath: p }))]) { try { return { pw, b: await pw.chromium.launch(Object.assign({}, base, o)) }; } catch (e) { errs.push(e.message.split('\n')[0]); } }
  die('浏览器打不开。先运行 npx playwright install chromium（或 playwright install chromium），或用环境变量 CHROME_PATH 指定 Chrome 的位置。\n  ' + errs[0]);
}
async function engine(b) {
  const page = await b.newPage({ viewport: { width: 1366, height: 820 }, reducedMotion: 'reduce' }), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(ENGINE).href);
  await page.waitForFunction(() => window.Sogeo, null, { timeout: 20000 }).catch(() => die('引擎没有启动：' + errors.join('；')));
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  return page;
}
/** 读一张已有的图：导出的 .html，或网站保存的 .json */
const load = (f) => { try { return fs.readFileSync(f); } catch (e) { return die('读不到文件：' + f); } };
function readPack(f) {
  const s = load(f).toString('utf8');
  if (/^\s*\{/.test(s)) { try { return JSON.parse(s); } catch (e) { die(f + ' 不是正确的 JSON：' + e.message); } }
  const i = s.indexOf('window.SG_DATA='), j = i < 0 ? -1 : s.indexOf(';</script>', i);
  if (j < 0) die(f + ' 不是 Sogeo 导出的网页');
  return JSON.parse(s.slice(i + 15, j));
}
function readSpec(f) {
  let s = load(f).toString('utf8').replace(/^\uFEFF/, '').trim();
  const m = /```(?:json)?\s*([\s\S]*?)```/.exec(s); if (m) s = m[1];
  try { const d = JSON.parse(s); return Array.isArray(d) ? { commands: d } : d; } catch (e) { die(f + ' 不是正确的 JSON：' + e.message + '（数字要写成小数，不能写 √2；不能有注释和多余的逗号）'); }
}
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
function args(argv) { const o = { _: [], image: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a === '-o' || a === '--out') o.out = argv[++i]; else if (a === '--image') o.image.push(argv[++i]); else if (a.startsWith('--')) o[a.slice(2)] = true; else o._.push(a); } return o; }
const images = (l) => l.map((f) => { const t = MIME[path.extname(f).slice(1).toLowerCase()]; if (!t) die('图片要用 png、jpg、webp 或 gif：' + f); return 'data:' + t + ';base64,' + load(f).toString('base64'); });

// ================================================================ 生成、改图
async function make(a, edit) {
  const [x, y] = a._, specFile = edit ? y : x;
  if (!specFile) die(edit ? '用法：edit 旧图.html spec.json -o 新图.html' : '用法：make spec.json -o 图.html');
  const spec = readSpec(specFile), base = edit ? readPack(x) : null, out = path.resolve(a.out || specFile.replace(/(\.spec)?\.json$/i, '') + '.html'), stem = out.replace(/\.html?$/i, '');
  const { b } = await launch(), page = await engine(b);
  const r = await page.evaluate(([s, o]) => Sogeo.make(s, o), [spec, { base, images: images(a.image), force: !!a.force }]);
  if (!r.ok) { say('✗ 没有画成：' + r.error + '\n\n改好 ' + path.basename(specFile) + ' 后重新运行。画布会从头画，所以要给出完整的指令' + (edit ? '（改图时只写这次要改的部分，旧图没有被动过）' : '') + '。'); await b.close(); process.exit(1); }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, r.html); fs.writeFileSync(stem + '.json', r.json);
  await page.locator('#stage').screenshot({ path: stem + '.png' });
  await b.close();
  say('✓ 已生成：\n  ' + out + '（交给用户的成品）\n  ' + stem + '.json（自己留着，以后改图用；用户要才给）\n  ' + stem + '.png（截图，请看一眼）');
  say('\n图里有：' + Object.entries(r.counts).map(([k, n]) => k + ' ' + n).join('，'));
  if (r.measures.length) say('度量：\n  ' + r.measures.join('\n  '));
  for (const e of r.extrema || []) say('最值“' + e.label + '”：程序算出 ' + e.程序算出 + '，位置 ' + JSON.stringify(e.程序的位置) + ' → ' + ({ ok: '✓ 和你的一致', multi: '值一致，位置不同（可能有多个最值点）', mismatch: '✗ 和你的对不上', noai: '你没有给出数值', error: '✗ 算不出来' }[e.status] || e.status));
  if (r.problems.length) { say('\n⚠ 有问题要处理：\n- ' + r.problems.join('\n- ')); const m = (r.extrema || []).filter((e) => e.取样); if (m.length) say('\n对不上的最值，取样如下（[参数值, 目标量]），按 references/check.md 找原因：\n' + JSON.stringify(m.map((e) => ({ label: e.label, 取样: e.取样 })))); process.exit(2); }
  say('\n接着运行 check，再看截图。');
}
async function describe(a) {
  if (!a._[0]) die('用法：describe 图.html');
  const { b } = await launch(), page = await engine(b), stem = path.resolve(a._[0]).replace(/\.(html?|json)$/i, '');
  let d; try { d = await page.evaluate((p) => { const r = Sogeo.describe(p); Sogeo.app.draw(); return r; }, readPack(a._[0])); } catch (e) { await b.close(); die(e.message.split('\n')[0]); }
  await page.waitForTimeout(300); const shot = stem + '.现在.png'; await page.locator('#stage').screenshot({ path: shot }); await b.close();
  say(JSON.stringify(d)); say('\n截图：' + shot);
}

// ================================================================ 检查（下面的函数在网页里运行）
function inPage() {
  const app = SG.app, S = app.S, r = (x) => Math.round(x * 1e5) / 1e5;
  const geo = () => JSON.stringify(S.objects.map((o) => [o.id, o.hidden ? 0 : 1, o.type === 'point' ? o.v && o.v.map(r) : o.type === 'sphere' || o.type === 'circle' ? o.v && [o.v.c.map(r), r(o.v.r)] : o.type === 'param' ? o.v && r(o.v.value) : o.type === 'solid' && o.v && o.v.curved ? [r(o.v.curved.r1), r(o.v.curved.r2), r(o.v.curved.h)] : o.type === 'trace' ? (o.data || []).length : 0]));
  window.__chk = {
    geo, view: () => JSON.stringify([app.cam.az, app.cam.el, app.cam.yaw, app.cam.mode].map((x) => (typeof x === 'number' ? r(x) : x))), dead: () => S.objects.filter((o) => o.err).map((o) => S.displayName(o) + '：' + o.err),
    toast: () => { const t = document.getElementById('toast'), e = t ? [...t.querySelectorAll('.err')].map((x) => x.textContent) : []; if (t) t.innerHTML = ''; return e; },
    look: () => {
      app.draw();
      const W = app.canvas.clientWidth, H = app.canvas.clientHeight, L = app.dl.hits.labels.map((l) => { const o = S.map.get(l.of || l.id); return Object.assign({ n: o ? (o.type === 'mark' ? '文字“' + String(o.def.text).slice(0, 12) + '”' : S.displayName(o)) : '?' }, l); }), hit = [], out = [];
      L.forEach((a, i) => { if (a.x < -2 || a.y < -2 || a.x + a.w > W + 2 || a.y + a.h > H + 2) out.push(a.n); L.slice(i + 1).forEach((c) => { const w = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), h = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (w > 0 && h > 0 && w * h > 0.35 * Math.min(a.w * a.h, c.w * c.h)) hit.push(a.n + ' 和 ' + c.n); }); });
      const d = app.canvas.getContext('2d').getImageData(0, 0, app.canvas.width, app.canvas.height).data; let ink = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 600) ink++;
      const noName = S.objects.filter((o) => o.type === 'point' && !o.hidden && o.name && !o.style.label).map((o) => o.name);
      return { labels: L.length, hit, out, ink, noName, n: S.objects.length };
    },
    drags: () => S.objects.filter((o) => o.type === 'point' && !o.hidden && o.v && app.ui.canDrag(o)).map((o) => { const p = app.figs.camOf(o.id).project(o.v), q = app.canvas.getBoundingClientRect(), d = o.def, a = S.map.get(d.a), b = S.map.get(d.b); let u = [18, 12]; if (d.kind === 'onLine' && a && b) { const A = app.figs.camOf(o.id).project(a.v), B = app.figs.camOf(o.id).project(b.v), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, s = d.t > 0.5 ? -1 : 1; u = [((B[0] - A[0]) / l) * s * Math.min(40, l * 0.35), ((B[1] - A[1]) / l) * s * Math.min(40, l * 0.35)]; } return { n: o.name, x: p[0] + q.left, y: p[1] + q.top, dx: u[0], dy: u[1] }; }),
  };
}
class Report {
  constructor() { this.bad = []; this.warn = []; }
  ok(c, name, why) { if (c) say('  ✓ ' + name); else { this.bad.push(name + (why ? '：' + why : '')); say('  ✗ ' + name + (why ? '：' + why : '')); } return c; }
  hint(t) { this.warn.push(t); say('  · ' + t); }
}
/** 逐个试滑动条、按钮、开关。scope：在哪些面板里找 */
async function controls(page, R, tag, touch) {
  const q = (f, x) => page.evaluate(f, x), geo = () => q(() => __chk.geo()), stop = () => q(() => { for (const k of Object.keys(SG.app.runners || {})) SG.app.runners[k].stop(true); }), press = (l) => (touch ? l.tap({ timeout: 4000 }) : l.click({ timeout: 4000 }));
  for (const tab of ['problem', 'controls']) {
    const t = page.locator('#side [data-tab=' + tab + ']'); if (!(await t.count())) continue;
    await press(t); await page.waitForTimeout(150);
    const pane = page.locator('#pane-' + tab), name = { problem: '题目', controls: '控制' }[tab];
    const rs = pane.locator('input[type=range]:visible'), n = await rs.count();
    for (let i = 0; i < n; i++) {
      const s = rs.nth(i), lab = await s.evaluate((e) => { const p = (e.closest('.pp-param, .cw') || e.closest('.param-row, .field')); const l = p && (p.querySelector('.pp-plabel, .cw-label, label, b') || (p.parentElement && p.parentElement.querySelector('.pp-plabel, .cw-label'))); const t = (l && l.firstChild ? l.firstChild.textContent : '').trim(); return (/^[-\d.]*°?$/.test(t) && p && p.parentElement ? p.parentElement.textContent.trim().slice(0, 16) : t) || '未命名'; }); let moved = false; const mark = async () => { moved = moved || +(await s.inputValue()) !== v0; };
      await s.scrollIntoViewIfNeeded(); await stop();
      const g0 = await geo(), v0 = +(await s.inputValue()), at = async (k) => { const r = await s.boundingBox(); return [r.x + 9 + (r.width - 18) * k, r.y + r.height / 2]; }, seen = new Set(), dead = [];
      const lim = await s.evaluate((e) => [+e.min, +e.max]), k0 = (v0 - lim[0]) / (lim[1] - lim[0] || 1);
      if (touch) { for (const k of [0.15, 0.85]) { const p = await at(k); await page.touchscreen.tap(...p); await page.waitForTimeout(60); seen.add(await geo()); await mark(); dead.push(...(await q(() => __chk.dead()))); } } else {
        const p = await at(k0), far = k0 > 0.5 ? 0.06 : 0.94; await page.mouse.move(...p); await page.mouse.down();
        for (const k of [0.25, 0.5, 0.75, 1]) { await page.mouse.move(...(await at(k0 + (far - k0) * k)), { steps: 3 }); await page.waitForTimeout(40); seen.add(await geo()); await mark(); dead.push(...(await q(() => __chk.dead()))); }
        await page.mouse.up();
        for (const k of [0, 1]) { await page.mouse.click(...(await at(k))); await page.waitForTimeout(40); dead.push(...(await q(() => __chk.dead()))); }
      }
      seen.delete(g0);
      R.ok(moved && seen.size > 0, tag + '滑动条“' + lab + '”拖得动、图跟着变', !moved ? '拖不动' : '拖了图没有变');
      if (dead.length) R.ok(false, tag + '滑动条“' + lab + '”整个范围都画得出来', [...new Set(dead)].slice(0, 3).join('；'));
    }
    if (touch) continue;
    for (const c of await pane.locator('.cw-toggle input:visible').all()) { const g = await geo(); await c.click(); const g1 = await geo(); await c.click(); const l = (await c.evaluate((e) => e.parentElement.textContent)).trim(); R.ok(g1 !== g, tag + '开关“' + l + '”能显示 / 隐藏'); }
    const bs = pane.locator('.pp-btn:visible, .cw-button:visible, .pp-card button:visible'), m = await bs.count();
    for (let i = 0; i < m; i++) {
      const c = bs.nth(i); if (!(await c.isVisible().catch(() => false))) continue;
      const l = await c.evaluate((e) => (e.querySelector('b') || e).textContent.trim()); await stop(); await q(() => __chk.toast());
      await pane.locator('input[type=range]').evaluateAll((l) => l.forEach((e) => { e.value = +e.min + (e.max - e.min) * 0.13; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); })); await q(() => { SG.app.setView(50, 30); }); await page.waitForTimeout(60); // 先把图挪到别的状态，才看得出按钮有没有用
      const st = () => q(() => __chk.geo() + __chk.view() + SG.app.S.objects.length + [...document.querySelectorAll('.pp-msg, .cp-msg, #pane-problem .info, #pane-controls .info')].map((e) => e.textContent).join()), a0 = await st();
      await c.scrollIntoViewIfNeeded(); await c.click(); let ch = false; for (let k = 0; k < 12 && !ch; k++) { await page.waitForTimeout(100); ch = (await st()) !== a0; }
      await page.waitForTimeout(700); const er = (await q(() => __chk.toast())).concat(await q(() => __chk.dead()));
      if (er.length) R.ok(false, tag + name + '按钮“' + l + '”', er.slice(0, 2).join('；')); else if (ch) R.ok(true, tag + name + '按钮“' + l + '”有反应'); else R.hint(tag + name + '按钮“' + l + '”按了没看出变化（如果图已经在那个状态，就是正常的）');
      await stop();
    }
  }
}
async function check(a) {
  const f = a._[0]; if (!f) die('用法：check 图.html');
  const web = /^https?:\/\//.test(f), file = web ? '' : path.resolve(f), stem = web ? path.resolve('链接') : file.replace(/\.html?$/i, ''), R = new Report(), { b } = await launch(), url = web ? f : pathToFileURL(file).href;
  let pack = web ? null : readPack(file);
  if (web) {
    const t = await b.newPage(); await t.goto(url, { timeout: 45000 }).catch((e) => die('网址打不开：' + e.message.split('\n')[0])); await t.waitForTimeout(2500);
    pack = await t.evaluate(() => window.SG_DATA || null).catch(() => null); const inner = !pack && (await Promise.all(t.frames().map((x) => x.evaluate(() => !!window.SG_DATA).catch(() => false)))).some(Boolean); await t.close();
    if (!pack) { await b.close(); die(inner ? '平台把网页套在了小框里，脚本查不了。请用你的浏览器打开这个网址，亲手试：转图、拖滑动条、点“编辑”能不能跳过去。' : '这个网址打开后不是 Sogeo 的图，确认发布的是生成的那个 HTML。'); }
  }
  const open = async (o, label) => { const c = await b.newContext(Object.assign({ reducedMotion: 'reduce' }, o)), p = await c.newPage(), errs = []; p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); }); await p.goto(url); await p.waitForFunction(() => window.SG && SG.app && SG.app.dl, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); R.ok(await p.evaluate(() => !!(window.SG && SG.app && SG.app.dl)), label + '能打开'); await p.evaluate(inPage); return { c, p, errs }; };
  const q = (p, fn, x) => p.evaluate(fn, x);

  say('\n【1】电脑上打开');
  let { c, p, errs } = await open({ viewport: { width: 1366, height: 820 } }, '网页');
  const L = await q(p, () => __chk.look()), n0 = L.n;
  R.ok(L.ink > 200, '图画出来了'); R.ok(!(await q(p, () => __chk.dead())).length, '没有画坏的对象');
  R.ok(!L.out.length, '标签都在画面里', L.out.join('、')); if (L.hit.length) R.hint('标签叠在一起：' + L.hit.slice(0, 6).join('；') + '（可以换个默认视角，或隐藏次要的标签）');
  if (L.noName.length) R.hint('这些点没有显示名字：' + L.noName.join('、'));
  await p.screenshot({ path: stem + '.检查-电脑.png' });
  const cv = await p.locator('#cv').boundingBox(), v0 = await q(p, () => __chk.view()); await p.mouse.move(cv.x + 16, cv.y + cv.height - 16); await p.mouse.down(); await p.mouse.move(cv.x + 110, cv.y + cv.height - 50, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(150);
  const flatOnly = await q(p, () => SG.app.figs.list.length > 0 && !SG.app.figs.spinner()); R.ok(flatOnly || (await q(p, () => __chk.view())) !== v0, '按住空白处能转图'); await p.click('[data-act=reset]'); await p.waitForTimeout(300); R.ok((await q(p, () => __chk.view())) === v0, '“复原”能回到原来的样子');
  const ds = await q(p, () => __chk.drags()); for (const d of ds.slice(0, 4)) { await p.click('[data-act=reset]'); await p.waitForTimeout(150); const g = await q(p, () => __chk.geo()); await p.mouse.move(d.x, d.y); await p.mouse.down(); await p.mouse.move(d.x + d.dx, d.y + d.dy, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100); if ((await q(p, () => __chk.geo())) !== g) R.ok(true, '点 ' + d.n + ' 能直接拖'); else R.hint('点 ' + d.n + ' 没拖动（可能被别的点盖住）'); }
  await p.click('[data-act=reset]'); await p.waitForTimeout(200);
  await controls(p, R, '', false);
  await p.click('#side [data-tab=data]'); await p.waitForTimeout(200); R.ok((await p.textContent('#pane-data')).trim().length > 4, '“数据”页有内容');
  await p.click('[data-act=reset]'); await p.waitForTimeout(200);
  const need = ((pack.file.problem && pack.file.problem.panel && pack.file.problem.panel.params) || []).length + (pack.file.controls || []).filter((x) => x.type === 'slider').length; if (!need && ds.length) R.hint('图里有能动的点（' + ds.map((d) => d.n).join('、') + '），但没有给滑动条');

  say('\n【2】手机上打开');
  const ph = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, '手机上'), P1 = await q(ph.p, () => __chk.look()); R.ok(!P1.out.length, '标签都在画面里', P1.out.join('、')); await ph.p.screenshot({ path: stem + '.检查-手机.png' }); await controls(ph.p, R, '手机：', true); errs.push(...ph.errs); await ph.c.close();

  say('\n【3】右上角跳转，放到网站上再验一遍');
  for (const [k, w] of [['board', '黑板'], ['pen', '批注'], ['ai', 'AI 辅助'], ['edit', '编辑']]) R.ok(await p.locator('#topbar [data-act="go:' + k + '"]').isVisible(), '有“' + w + '”按钮');
  let up = !a.offline;
  if (up) { const t = await c.newPage(); try { const r = await t.goto(SITE, { timeout: 30000 }); up = r && r.ok(); } catch (e) { up = false; R.hint('网站打不开（' + e.message.split('\n')[0].slice(0, 120) + '）'); } await t.close(); }
  if (!up) R.hint('没有联网验证：这台机器打不开 ' + SITE + '，这一步跳过了，要告诉用户');
  else {
    await p.click('#topbar [data-act="go:edit"]'); await p.waitForSelector('#modal:not(.hidden)'); R.ok(await p.isVisible('#modal .vw-copy') && await p.isVisible('#modal .vw-save'), '有“复制链接”和“下载”'); const [w] = await Promise.all([c.waitForEvent('page', { timeout: 15000 }), p.click('#modal .foot .primary')]); const we = []; w.setDefaultTimeout(15000); w.on('pageerror', (e) => we.push(e.message));
    const came = await w.waitForFunction((n) => window.SG && SG.app && SG.app.S.objects.length === n, n0, { timeout: 30000 }).then(() => true, () => false); await w.waitForTimeout(700);
    R.ok(w.url().startsWith(SITE) && came, '点“编辑”跳到网站，图完整带过去', '网站上有 ' + (await q(w, () => (window.SG && SG.app ? SG.app.S.objects.length : 0)).catch(() => 0)) + ' 个对象，应有 ' + n0);
    const pics = (pack.images || []).length, got = came ? await q(w, () => ((SG.app.problem && SG.app.problem.images) || []).length) : 0;
    if (pics) { if (got === pics) R.ok(true, pics + ' 张题目照片也带过去了'); else { R.hint(pics + ' 张题目照片没有带到网站上（' + (pics > 3 ? '超过 3 张' : '压缩后还是太大') + '），网站会提示用户，图不受影响'); await w.click('#modal .foot .primary').catch(() => {}); } }
    if (came) { await q(w, inPage); const W = await q(w, () => __chk.look()); R.ok(!(await q(w, () => __chk.dead())).length && W.ink > 200, '网站上画得出来'); R.ok(W.labels >= L.labels, '网站上标签齐全'); await w.screenshot({ path: stem + '.检查-网站.png' }); await controls(w, R, '网站：', false); }
    errs.push(...we.map((e) => '网站：' + e)); await w.close();
  }
  R.ok(!errs.length, '全程没有报错', [...new Set(errs)].slice(0, 4).join('；'));
  await b.close();
  say('\n截图：' + ['电脑', '手机', '网站'].map((x) => stem + '.检查-' + x + '.png').filter((x) => fs.existsSync(x)).join('\n      '));
  say(R.bad.length ? '\n✗ 有 ' + R.bad.length + ' 处不对：\n- ' + R.bad.join('\n- ') : '\n✓ 全部通过' + (R.warn.length ? '（另有 ' + R.warn.length + ' 条提示，见上面的“·”）' : '') + '。请再看一遍截图。');
  process.exit(R.bad.length ? 1 : 0);
}

const a = args(process.argv.slice(3)), cmd = process.argv[2];
({ make: () => make(a), edit: () => make(a, true), describe: () => describe(a), check: () => check(a) }[cmd] || (async () => { say(fs.readFileSync(__filename, 'utf8').split('*/')[0].split('/*')[1].replace(/^ \* ?/gm, '')); process.exit(cmd ? 1 : 0); }))().catch((e) => die(e.stack || e.message));
void os;
