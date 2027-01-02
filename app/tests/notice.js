// 联网通知：打开时弹哪个、铃铛红点、新版本提醒；网页、安卓 APP、电脑版；断网、内容写坏
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const ROOT = path.resolve(__dirname, '..', '..'), TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', svg: 'image/svg+xml', json: 'application/json' }, shot = process.argv[2];
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }); await new Promise((ok) => srv.listen(0, ok));
  const HOME = 'http://localhost:' + srv.address().port + '/app/', b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), errors = [], step = (s) => console.log('· ' + s);
  const L = (t) => [{ text: t, url: 'https://example.com/' + encodeURIComponent(t) }], N1 = { id: 'n1', title: '国庆活动', date: '10月1日', pop: true, text: ['第一段', '<b>不能变成标签</b>'], links: L('去看看') }, N2 = { id: 'n2', title: '小消息', pop: false, text: ['不急的事'] };
  const KIND = {
    web: { opt: { viewport: { width: 1280, height: 800 } }, init: () => {} },
    apk: { opt: { viewport: { width: 390, height: 820 }, isMobile: true, hasTouch: true }, init: () => { window.SG_BUILD = { kind: 'apk', v: '2.0.6' }; window.Capacitor = { isNativePlatform: () => true, nativePromise: async () => ({ uri: 'x' }) }; } },
    win: { opt: { viewport: { width: 1360, height: 800 } }, init: () => { window.SG_BUILD = { kind: 'win', v: '2.0.3' }; window.SG_DESKTOP = true; } },
  };
  /** 一台新设备：set 改官网上的通知（null 表示断网），open 打开一次，返回弹窗标题（没弹是 ''） */
  async function device(kind) {
    const k = KIND[kind], c = await b.newContext(k.opt); c.setDefaultTimeout(9000); await c.addInitScript(() => { window.SG_TIP = 1; }); await c.addInitScript(k.init); let body = { notices: [] }, hits = 0, p = null;
    await c.route('**/notice.json', (r) => { hits++; return body === null ? r.abort() : r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: typeof body === 'string' ? body : JSON.stringify(body) }); });
    const D = { c, set: (x) => { body = x; }, get hits() { return hits; }, get p() { return p; }, title: async () => ((await p.isVisible('#modal')) ? (await p.textContent('#modal h3')) : ''), dot: () => p.evaluate(() => document.getElementById('bell').classList.contains('new')), text: () => p.textContent('#modal'), close: async (t) => { await p.click('#modal .foot button:has-text("' + t + '")'); await p.waitForTimeout(150); },
      open: async () => { if (p) await p.close(); p = await c.newPage(); p.on('pageerror', (e) => errors.push(kind + ' ' + e.message)); await p.goto(HOME); await p.waitForFunction(() => window.SG && SG.app && SG.app.undoStore && !document.getElementById('boot')); await p.waitForSelector('#modal:not(.hidden)', { timeout: 1300 }).catch(() => 0); return D.title(); } };
    return D;
  }
  const GUIDE = '欢迎使用 Sogeo 立体几何绘图器', NEWS = '新通知';
  await Promise.all(Object.keys(KIND).map(async (kind) => {
    const d = await device(kind); d.set({ notices: [N1] });
    assert.strictEqual(await d.open(), GUIDE, kind + ' 新来的先看使用说明'); assert.ok(await d.dot(), '新通知亮红点'); await d.close('确认');
    assert.strictEqual(await d.open(), NEWS, kind + ' 没点不再提醒，有新通知：弹通知'); let t = await d.text(); for (const w of ['国庆活动', '第一段', '<b>不能变成标签</b>', '10月1日', '去看看']) assert.ok(t.includes(w), kind + w); assert.ok(!(await d.dot()), '看过就不亮了'); if (shot) { await d.p.waitForTimeout(400); await d.p.screenshot({ path: shot + '/' + kind + '-news.png' }); }
    await d.close('查看使用说明'); assert.strictEqual(await d.title(), GUIDE); await d.close('确认');
    assert.strictEqual(await d.open(), GUIDE, kind + ' 通知看过了：又是使用说明'); await d.close('不再提醒');
    assert.strictEqual(await d.open(), '', kind + ' 点过不再提醒、没有新通知：不弹');
    d.set({ notices: [N2, N1] }); assert.strictEqual(await d.open(), '', kind + ' 普通通知不弹窗'); assert.ok(await d.dot(), '只亮红点');
    await d.p.click('#bell'); await d.p.waitForTimeout(300); assert.strictEqual(await d.title(), '公告'); t = await d.text(); assert.ok(t.indexOf('小消息') < t.indexOf('国庆活动') && t.indexOf('国庆活动') < t.indexOf('使用说明') && t.includes('请尽快接入 API'), '铃铛里：通知在上，说明在下'); assert.ok(!(await d.dot())); if (shot) await d.p.screenshot({ path: shot + '/' + kind + '-bell.png' });
    d.set({ notices: [Object.assign({}, N1, { id: 'n3', title: '又一条' }), N2, N1] }); assert.strictEqual(await d.open(), NEWS, kind + ' 点过不再提醒，要紧的新通知照样弹'); t = await d.text(); assert.ok(t.includes('又一条') && !t.includes('国庆活动'), '只放没看过的'); await d.p.keyboard.press('Escape');
    d.set(null); assert.strictEqual(await d.open(), '', kind + ' 断网'); await d.p.click('#bell'); await d.p.waitForTimeout(200); assert.ok((await d.text()).includes('又一条'), '断网时看得到上次的通知'); if (kind !== 'web') assert.ok((await d.text()).includes('没连上官网'));
    for (const bad of ['<html>', '{"notices":5}', '{"notices":[null,{"id":1},{"id":"x","title":"y","pop":true,"until":"2020-01-01"}],"app":{"apk":{"version":"abc"}},"guide":7}']) { d.set(bad); assert.strictEqual(await d.open(), '', kind + ' 内容写坏了也不影响：' + bad); }
    await d.c.close(); console.log('✓ ' + kind);
  }));

  step('新版本提醒');
  await Promise.all(['apk', 'win', 'web'].map(async (kind) => {
    const d = await device(kind), app = (v) => ({ notices: [], app: { apk: { version: v, text: '修了几个问题', links: L('下载安卓版') }, win: { version: v, links: L('下载安装版').concat(L('下载免安装版'), [{ text: '坏链接', url: 'javascript:alert(1)' }]) } } });
    d.set(app('2.0.3')); await d.open(); await d.close('不再提醒'); assert.strictEqual(await d.open(), '', kind + ' 不比现在新：不提醒'); await d.p.click('#bell'); await d.p.waitForTimeout(200); assert.strictEqual((await d.text()).includes('已是最新'), kind !== 'web');
    d.set(app('2.0.10')); if (kind === 'web') { assert.strictEqual(await d.open(), '', '网页版不提醒'); assert.ok(!(await d.dot())); await d.c.close(); return; }
    assert.strictEqual(await d.open(), NEWS, kind + ' 有新版本（2.0.10 比 2.0.6 新）'); const t = await d.text(); assert.ok(t.includes('有新版本 2.0.10') && !t.includes('坏链接')); assert.strictEqual(await d.p.locator('#modal a.nt-go').count(), kind === 'apk' ? 1 : 2); if (shot) { await d.p.waitForTimeout(400); await d.p.screenshot({ path: shot + '/' + kind + '-update.png' }); }
    await d.close('知道了'); assert.strictEqual(await d.open(), '', '同一个版本只弹一次'); await d.p.click('#bell'); await d.p.waitForTimeout(200); assert.ok((await d.text()).includes('有新版本 2.0.10'), '铃铛里一直看得到'); await d.c.close();
  }));

  step('窗口开着时读到了，版本那行字跟着变；第一次没连上会自己再试');
  { const d = await device('apk'); d.set(null); await d.open(); assert.ok((await d.text()).includes('没连上官网')); d.set({ notices: [], app: {} }); await d.p.waitForFunction(() => document.querySelector('.nt-ver').textContent.includes('已是最新'), null, { timeout: 9000 }); await d.c.close(); }
  step('使用说明也能从官网改；网很慢时不卡住');
  { const d = await device('web'); d.set({ notices: [], guide: { hello: '你好呀', say: ['大字一', '大字二'] } }); await d.open(); await d.close('确认'); await d.open(); const t = await d.text(); assert.ok(t.includes('你好呀') && t.includes('大字二') && !t.includes('可能不准确')); await d.c.close(); }
  { const d = await device('web'); await d.open(); await d.close('确认'); await d.c.unroute('**/notice.json'); await d.c.route('**/notice.json', () => {}); await d.open(); await d.p.waitForSelector('#modal:not(.hidden)', { timeout: 3000 }); assert.strictEqual(await d.title(), GUIDE); await d.c.close(); }
  step('QQ 群：群号大、能复制，官网说明里写了也不重复；哔哩哔哩小字');
  { const d = await device('web'); d.set({ notices: [], guide: { say: ['大字一', '官方 QQ 群：1106992101', '哔哩哔哩：常数在尝数'] } }); await d.c.grantPermissions(['clipboard-read', 'clipboard-write']); await d.open(); await d.close('确认'); await d.open(); assert.strictEqual((await d.text()).split('1106992101').length, 2, '群号只出现一次'); assert.strictEqual((await d.text()).split('常数在尝数').length, 2, '哔哩哔哩只出现一次'); await d.p.click('.tip-qq'); await d.p.waitForTimeout(200); assert.strictEqual(await d.p.evaluate(() => navigator.clipboard.readText()), '1106992101'); assert.ok((await d.text()).includes('已复制')); const z = await d.p.evaluate(() => ['.tip-qq b', '.tip-bili'].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize))); assert.ok(z[0] >= 25 && z[1] <= 14, z.join()); assert.strictEqual(await d.p.getAttribute('.tip-bili a', 'href'), 'https://space.bilibili.com/3546799715387789'); await d.c.close(); }
  step('导出的网页不联网读通知'); { const d = await device('web'); await d.open(); const html = await d.p.evaluate(() => SG.ExportHTML.build(SG.app)); assert.ok(!html.includes('notice.json')); await d.c.close(); }
  assert.deepStrictEqual(errors, []); console.log('notice test passed'); await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
