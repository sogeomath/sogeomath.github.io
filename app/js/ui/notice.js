/*
 * 联网通知：打开时从官网读 notice.json（通知、最新版本号、使用说明里的话），记住看过哪些。
 * 只读取，不上传任何东西。读不到就用上次读到的；导出的网页里没有这个文件，不联网。
 * 怎么弹、铃铛怎么亮，在 share.js 里。格式见 docs/notice.md。
 */
(function (SG) {
  'use strict';
  const { UI } = SG, { h } = UI;
  const SITE = 'https://sogeomath.github.io/', SAVED = 'sogeo.notice', SEEN = 'sogeo.notice.seen';
  const URL_ = UI.isApp() ? SITE + 'notice.json' : /^http/.test(location.protocol) ? new URL('../notice.json', location.href.split('#')[0]).href : '';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 存不了：下次再读 */ } };
  const str = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : ''), web = (u) => (/^https:\/\//.test(u) ? u : ''), arr = (a) => (Array.isArray(a) ? a : []);
  const isVer = (v) => /^\d+(\.\d+){1,3}$/.test(v), newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const links = (a) => arr(a).map((l) => ({ text: str(l && l.text, 30), url: web(l && l.url) })).filter((l) => l.text && l.url).slice(0, 4);
  /** 只留认得的内容；格式不对返回 null */
  function clean(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.notices)) return null;
    const app = {}, w = d.guide || {};
    for (const k of ['apk', 'win']) { const a = (d.app || {})[k]; if (a && isVer(a.version)) app[k] = { version: a.version, text: str(a.text, 300), links: links(a.links) }; }
    return { app, guide: { hello: str(w.hello, 200), say: arr(w.say).map((s) => str(s, 200)).filter(Boolean).slice(0, 4) },
      notices: d.notices.map((n) => n && { id: str(n.id, 60), title: str(n.title, 60), date: str(n.date, 20), until: str(n.until, 10), text: arr(n.text).map((s) => str(s, 600)).filter(Boolean).slice(0, 8), links: links(n.links), pop: n.pop === true }).filter((n) => n && n.id && n.title).slice(0, 10) };
  }
  let info = clean(load(SAVED, null)), online = false, at = 0, job = null, why = ''; const subs = [];
  /** 去官网读一次。读完（或者没读到）都算结束 */
  function pull(again) {
    if (!URL_) return Promise.resolve();
    at = Date.now(); const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    return fetch(URL_, { cache: 'no-store', credentials: 'omit', signal: c.signal }).then((r) => (r.ok ? r.json() : null)).then((d) => { const n = clean(d); if (n) { info = n; online = true; why = ''; save(SAVED, n); } else why = '内容不对'; }).catch((e) => { why = String(e); /* 没网：用上次的，过一会儿再试一次 */ if (!again) setTimeout(() => pull(true), 6000); }).then(() => { clearTimeout(t); subs.forEach((f) => f()); });
  }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const list = () => (info ? info.notices.filter((n) => !n.until || n.until >= today()) : []);
  const B = () => { const b = window.SG_BUILD; return b && isVer(b.v) ? b : null; }; // 打包时写进去的：{ kind: 'apk' | 'win', v: '2.0.6' }
  /** 有更新的版本时返回它 */
  const update = () => { const b = B(), a = b && info && info.app[b.kind]; return a && a.links.length && newer(a.version, b.v) ? a : null; };
  const seen = () => load(SEEN, []), fresh = (id) => !seen().includes(id), verId = (u) => 'v' + u.version;
  /** 没看过的：{ update, notices, pop 要不要弹窗 } */
  function unread() { const u = update(), ns = list().filter((n) => fresh(n.id)), nu = u && fresh(verId(u)) ? u : null; return { update: nu, notices: ns, any: !!nu || ns.length > 0, pop: !!nu || ns.some((n) => n.pop) }; }
  function mark() { const u = update(), ids = list().map((n) => n.id).concat(u ? verId(u) : []); save(SEEN, [...new Set(seen().concat(ids))].slice(-60)); subs.forEach((f) => f()); }

  const go = (l, k) => h('a', { class: 'btn nt-go' + (k ? '' : ' primary'), href: l.url, target: '_blank', rel: 'noopener' }, l.text);
  const upCard = (u) => h('section', { class: 'nt nt-up' }, h('h4', null, '有新版本 ' + u.version), h('p', null, '你现在用的是 ' + B().v + '。' + (B().kind === 'apk' ? '下载后打开安装，直接盖在旧版上，画的图还在。' : '安装版直接盖着装；免安装版用新文件换掉旧的。画的图还在。')), u.text ? h('p', null, u.text) : null, h('div', { class: 'nt-a' }, u.links.map(go)));
  const card = (n) => h('section', { class: 'nt' }, h('h4', null, n.title, n.date ? h('time', null, n.date) : null), n.text.map((s) => h('p', null, s)), n.links.length ? h('div', { class: 'nt-a' }, n.links.map(go)) : null);
  /** 通知的内容。all：铃铛里看，不管看没看过；否则只放没看过的 */
  function view(all) { const q = all ? { update: update(), notices: list().slice(0, 3) } : unread(); return [q.update ? upCard(q.update) : null, ...q.notices.slice(0, 5).map(card)].filter(Boolean); }
  /** APP、电脑版里：当前版本是不是最新 */
  function version() { const b = B(); if (!b) return null; const p = h('p', { class: 'nt-ver' }), put = () => { p.textContent = '当前版本 ' + b.v + (update() ? '，有新版本 ' + update().version : online ? '，已是最新' : why ? '（没连上官网，暂时不知道有没有新版）' : '，正在看有没有新版…'); }; put(); subs.push(put); return p; } // 窗口开着时读到了，字跟着变

  /** 开始读；最多等 ms 毫秒（已经知道有要弹的就不等） */
  function wait(ms) { start(); return unread().pop ? Promise.resolve() : Promise.race([job, new Promise((ok) => setTimeout(ok, ms))]); }
  function start() { if (job) return; job = pull(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - at > 36e5) pull(); }); } // 放在后台很久再回来：再读一次，只亮红点
  SG.Notice = { start, why: () => why, wait, unread, mark, view, version, guide: () => (info ? info.guide : {}), onChange: (f) => subs.push(f), clean, newer };
})(globalThis.SG = globalThis.SG || {});
