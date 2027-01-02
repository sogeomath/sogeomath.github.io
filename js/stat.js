/*
 * 访问统计（百度统计）：只记“打开了哪个页面、点了哪个下载、停留多久”。
 * 不加载、不运行百度的任何程序，只按它的格式请求一张计数用的小图片，所以它碰不到 API Key、图和题目。
 * 发出去的每一项都写在下面的 hit() 里：网址只有页面名，不带 # 后面的图；来源只给网站名。
 * 只在正式网站上用；安卓 APP、电脑版、导出的网页、自动测试都不统计。
 */
(function () {
  'use strict';
  if (window.SG_STAT) return;
  if (!window.SG_STAT_TEST && (location.hostname !== 'sogeomath.github.io' || navigator.webdriver || window.SG_BUILD || window.SG_DESKTOP)) return;
  var ID = '41f8c56f65cf01ff579e7d7bdbc2d05c', GIF = 'https://hm.baidu.com/hm.gif?', KEY = 'sogeo.stat', HOME = 'https://sogeomath.github.io';
  var DOWN = { '/download/android': '下载安卓版', '/download/windows-setup': '下载安装版', '/download/windows-portable': '下载免安装版' };
  var at = /^\/(app|guide|skill)\//.exec(location.pathname), page = HOME + (at ? at[0] : '/'), now = Math.round(Date.now() / 1000);
  // 访客编号：随机生成，只用来分清新老访客。times 是最近几次来的时间，隔半小时以上算新的一次
  var me = {}; try { me = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* 第一次来，或者旧格式 */ }
  var times = (Array.isArray(me.times) ? me.times : []).filter(function (t) { return t > 0; }).slice(-4), id = /^[0-9A-F]{16}$/.test(me.id) ? me.id : '';
  if (!id) id = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
  var kind = times.length ? (times.length < 4 ? 2 : 3) : 1, last = times.length ? times[times.length - 1] : '';
  if (now - (me.seen || 0) > 1800) times = times.concat(now).slice(-4);
  try { localStorage.setItem(KEY, JSON.stringify({ id: id, times: times, seen: now })); } catch (e) { /* 存不了就当新访客 */ }
  var from = ''; try { from = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch (e) { /* 没有来源 */ }

  function hit(o) {
    var q = { hca: id, cc: 1, ck: 1, cl: screen.colorDepth + '-bit', ds: screen.width + 'x' + screen.height, vl: innerHeight, ep: o.ep, et: o.et || 0, ja: 0, ln: String(navigator.language).toLowerCase(), lo: 0, lt: last,
      rnd: Math.round(Math.random() * 2147483647), si: ID, su: o.su, v: '1.2.85', lv: kind, api: o.api, sn: now % 65535, r: 0, ww: innerWidth, u: o.u, tt: o.tt }, s = [];
    for (var k in q) if (q[k] !== undefined && q[k] !== '') s.push(k + '=' + encodeURIComponent(q[k]));
    return GIF + s.join('&');
  }
  var img = function (u) { var i = new Image(); i.referrerPolicy = 'strict-origin'; i.src = u; }; // 百度要看到是从哪个网站来的才算数；只给网站名
  img(hit({ su: from, u: page, tt: at ? { app: 'Sogeo 网页版', guide: 'Sogeo 接入教程', skill: 'Sogeo 作图技能' }[at[1]] : 'Sogeo 官网' }));
  /** 记一次下载。p 只能是上面三个之一 */
  window.SG_STAT = function (p) { if (DOWN.hasOwnProperty(p)) img(hit({ su: page, u: HOME + p, tt: DOWN[p], api: '4_0' })); };
  // 离开时告诉它停留了多久
  var t0 = Date.now(), seen = 0, from1 = document.hidden ? 0 : t0;
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (from1) seen += Date.now() - from1; from1 = 0; } else from1 = Date.now(); });
  addEventListener('pagehide', function () { try { fetch(hit({ et: 3, ep: (Date.now() - t0) + ',' + (seen + (from1 ? Date.now() - from1 : 0)), su: from, u: page }), { mode: 'no-cors', keepalive: true, referrerPolicy: 'strict-origin' }); } catch (e) { /* 不要紧 */ } });
})();
