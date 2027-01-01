// 安卓 APP（模拟 Capacitor）：弹窗不提浏览器，图标和官网用外部浏览器打开，保存走“写文件 + 系统分享”
const { chromium } = require('playwright');
const path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), step = (s) => console.log('· ' + s), errors = [];
  const c = await b.newContext({ viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true }); c.setDefaultTimeout(9000);
  await c.addInitScript(() => { window.SG_TIP = 1; window.CALLS = []; window.Capacitor = { isNativePlatform: () => true, nativePromise: async (p, m, o) => { window.CALLS.push([p, m, o.path || o.url, (o.data || '').length]); return { uri: 'file:///cache/' + o.path }; } }; });
  const p = await c.newPage(); p.on('pageerror', (e) => errors.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForSelector('#modal:not(.hidden) .tip-say');
  assert.strictEqual(await p.locator('#boot').count(), 0, '启动动画播完才出弹窗'); { const q = await c.newPage(); await q.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await q.waitForSelector('#boot.sp canvas'); await q.waitForSelector('#boot.sp.go'); assert.ok((await q.textContent('#boot p')).includes('SOGEO')); await q.close(); const r = await c.newPage(); await r.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await r.waitForFunction(() => window.SG && SG.app && SG.app.undoStore); await r.waitForTimeout(150); await r.click('#boot', { force: true }); await r.waitForSelector('#boot', { state: 'detached', timeout: 1200 }); await r.close(); }
  step('弹窗'); const t = await p.textContent('#modal'); for (const w of ['请尽快接入 API', '点这里看教程', '用浏览器打开）', '点顶上的铃铛', '不再提醒']) assert.ok(t.includes(w), w); for (const w of ['请尽量用浏览器', '复制链接', '微信']) assert.ok(!t.includes(w), '不该有 ' + w); assert.strictEqual(await p.getAttribute('a.tip-site', 'target'), '_blank');
  if (process.argv[2]) { await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2] + '/native.png' }); } await p.click('#modal .foot .primary'); await p.waitForSelector('#bell-tip');
  step('左上角图标打开官网'); assert.deepStrictEqual(await p.evaluate(() => { const a = document.querySelector('#topbar a.brand'); return [a.href, a.target]; }), ['https://sogeomath.github.io/', '_blank']);
  step('保存、导出图片走系统分享'); await p.evaluate(() => { SG.AIPrompt.execute(SG.app, [{ op: 'solid', shape: 'cube', a: 2 }]); SG.UI.download('图.json', JSON.stringify(SG.app.fileData()), 'application/json'); }); await p.waitForFunction(() => window.CALLS.length === 2); const k = await p.evaluate(() => window.CALLS); assert.ok(k[0][0] === 'Filesystem' && k[0][1] === 'writeFile' && k[0][3] > 500 && k[1][0] === 'Share' && k[1][2].includes('图.json'), JSON.stringify(k));
  assert.deepStrictEqual(errors, []); console.log('native test passed'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
