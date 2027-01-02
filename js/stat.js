/*
 * 访问统计：只记“打开了哪个页面、点了哪个下载”。百度统计的脚本不直接放进本站页面，
 * 关在 stat.html 的隔离小框里跑（sandbox 不给 allow-same-origin），读不到 API Key、图和带图的网址。
 * 只在正式网站上用；安卓 APP、电脑版、导出的网页、自动测试都不统计。
 */
(function () {
  'use strict';
  if (window.SG_STAT) return;
  var test = window.SG_STAT_TEST;
  if (!test && (location.hostname !== 'sogeomath.github.io' || navigator.webdriver || window.SG_BUILD || window.SG_DESKTOP)) return;
  var KEY = 'sogeo.stat', SEND = ['/download/android', '/download/windows-setup', '/download/windows-portable'];
  var page = /^\/(app|guide|skill)\//.exec(location.pathname), box = null, ready = false, wait = [];
  var get = function () { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  // 小框传回来的只当文字存：名字必须是百度自己的编号，内容不能太长，也不含别的字符
  var clean = function (s) { return String(s).slice(0, 3000).split('; ').filter(function (p) { return /^H[Mm][A-Za-z0-9_]{0,60}=[\w.,%|!~:-]{0,400}$/.test(p); }).slice(0, 12).join('; '); };
  window.addEventListener('message', function (e) { if (box && e.source === box.contentWindow && e.data && typeof e.data.sgStat === 'string') { try { localStorage.setItem(KEY, clean(e.data.sgStat)); } catch (x) { /* 存不了就算了 */ } } });
  function open() {
    if (box) return; var ref = ''; try { ref = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch (e) { /* 没有来源 */ } // 来源只给网站名，不给具体网址
    box = document.createElement('iframe'); box.setAttribute('sandbox', 'allow-scripts'); box.setAttribute('aria-hidden', 'true'); box.tabIndex = -1; box.title = ''; box.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    box.name = JSON.stringify({ page: page ? page[0] : '/', ref: ref, jar: clean(get()) }); box.src = '/stat.html';
    box.onload = function () { ready = true; wait.splice(0).forEach(post); }; document.body.appendChild(box);
  }
  function post(p) { box.contentWindow.postMessage({ page: p }, '*'); }
  /** 记一次下载。p 只能是上面三个之一 */
  window.SG_STAT = function (p) { if (SEND.indexOf(p) < 0) return; open(); if (ready) post(p); else wait.push(p); };
  if (document.readyState === 'complete') setTimeout(open, 300); else addEventListener('load', function () { setTimeout(open, 300); });
})();
