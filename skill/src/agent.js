/*
 * 在浏览器页面里运行的接口（engine.html 已经带上了它）：
 *   await Sogeo.make(spec, { base, images, force })  作图或改图，返回 { ok, error, problems, extrema, message, html, json, … }
 *   Sogeo.describe(base)                             把一张图变成给 AI 看的 JSON
 * spec 的写法见 SKILL.md；用的是网页版同一套指令、检查和导出程序。
 */
(function (SG) {
  'use strict';
  const app = SG.app, P = SG.Problem, clone = (x) => JSON.parse(JSON.stringify(x));
  app.autosave = () => {}; // 不在浏览器里留记录
  const quiet = () => { const t = document.getElementById('toast'); if (t) t.innerHTML = ''; };

  function open(base) {
    const f = base.file || base;
    if (!f.scene || !Array.isArray(f.scene.objects)) throw new Error('这不是绘图器的文件（找不到图形数据）');
    app.loadData(clone(f), false);
    if (!app.S.objects.length && f.scene.objects.length) throw new Error('图形数据读不出来');
    app.fileName = base.fileName || null;
    if (app.problem) app.problem.images = (base.images || []).map((u, i) => ({ dataUrl: u, name: '图 ' + (i + 1) }));
  }
  function addControls(ctls, made, fig) {
    ctls = Array.isArray(ctls) ? clone(ctls) : [];
    for (const o of SG.Params.loose(app.S, ctls.concat(app.controls), fig)) if (made.includes(o.id)) ctls.push({ type: 'slider', label: o.def.label || o.name, target: o.name, key: 'val', min: o.def.min, max: o.def.max, pin: true });
    return ctls.length ? SG.Controls.addAI(app, ctls, fig) : null;
  }
  /** 控件、面板里引用的名称是不是都找得到 */
  function refs() {
    const S = app.S, out = [], pb = app.problem && app.problem.panel, has = (n) => !!(S.get(n) || (SG.Params.find && SG.Params.find(S, n)));
    const acts = (l, where) => { for (const a of l || []) { for (const t of a.targets || []) if (!has(t)) out.push(where + '：找不到对象 "' + t + '"'); if (a.do === 'extremum' && a.index != null && !((pb && pb.extrema) || [])[a.index]) out.push(where + '：没有第 ' + (a.index + 1) + ' 个最值'); if (a.param != null && typeof a.param === 'string' && !((pb && pb.params) || []).some((p) => p.id === a.param || p.target === a.param) && !has(a.param)) out.push(where + '：没有参数 "' + a.param + '"'); if (a.target != null && typeof a.target === 'string' && !has(a.target)) out.push(where + '：找不到对象 "' + a.target + '"'); } };
    for (const c of app.controls) { if (c.type === 'slider') { try { P.resolveParam(app, c); } catch (e) { out.push('滑动条“' + (c.label || '') + '”：' + e.message); } } if (c.type === 'toggle') for (const t of c.targets || []) if (!has(t)) out.push('开关“' + (c.label || '') + '”：找不到对象 "' + t + '"'); acts(c.actions, '按钮“' + (c.label || '') + '”'); }
    for (const p of (pb && pb.params) || []) { try { P.resolveParam(app, p); } catch (e) { out.push('参数“' + (p.label || p.id) + '”：' + e.message); } }
    for (const b of (pb && pb.buttons) || []) acts(b.actions, '按钮“' + (b.label || '') + '”');
    return out;
  }
  function extrema() {
    const pb = app.problem;
    return ((pb && pb.panel && pb.panel.extrema) || []).map((ex) => {
      const res = P.scanExtremum(app, pb.panel, ex), c = P.compare(ex, res), e = res.ok && SG.Exact.recognize(res.value);
      return { label: ex.label, type: ex.type, status: c.status, 程序算出: res.ok ? SG.Exact.fmtNum(res.value, 6) + (e ? '（= ' + e + '）' : '') : null, 程序的位置: res.ok ? res.at : null, 你给的: ex.ai || null, 说明: c.text || res.message || undefined, 取样: c.status === 'mismatch' ? (res.samples || []).slice(0, 12) : undefined };
    });
  }
  function measures() {
    return app.S.objects.filter((o) => o.type === 'measure' && o.v).map((o) => { const f = SG.Measure.format(o.v); return app.S.displayName(o) + ' = ' + f.main + (f.exact ? '（= ' + f.exact + '）' : ''); });
  }

  async function make(spec, opts) {
    opts = opts || {};
    const out = { ok: false, problems: [] }, S = app.S, images = (opts.images || spec.images || []).slice();
    const cmds = Array.isArray(spec.commands) ? clone(spec.commands) : [], info = spec.info && (String(spec.info.text || '').trim() || String(spec.info.solid || '').trim()) ? clone(spec.info) : null;
    try {
      if (opts.base) { // ---- 改已有的图
        open(opts.base);
        for (const n of spec.removeControls === 'all' ? app.controls.map((c) => c.id) : [].concat(spec.removeControls || [])) {
          const c = app.controls.find((x) => x.id === n || x.label === n);
          if (!c) throw new Error('removeControls：没有控件 "' + n + '"');
          if (app.hudHas('ctl', c.id)) app.hudToggle('ctl', c.id, false);
          app.setControls(app.controls.filter((x) => x !== c));
        }
        const made = cmds.length ? SG.AIPrompt.execute(app, cmds).created : [];
        if (spec.panel) { if (app.problem) app.problem.panel = P.addParams(app, clone(spec.panel)); else app.setProblem({ info: info || { title: spec.name || '' }, panel: P.addParams(app, clone(spec.panel)), message: '', thought: '', createdAt: Date.now(), state: {} }); }
        if (info && app.problem) app.problem.info = Object.assign({}, app.problem.info, info);
        if (images.length && app.problem) app.problem.images = images.map((u, i) => ({ dataUrl: u, name: '图 ' + (i + 1) }));
        addControls(spec.controls, made);
        const bad = SG.Params.verify(app, spec.checks, '');
        if (bad && spec.checks) throw new Error(bad);
      } else if (info) { // ---- 根据题目新画
        if (!cmds.length) throw new Error('spec.commands 是空的，没有作图指令');
        const data = { commands: cmds, panel: clone(spec.panel || {}), checks: spec.checks, message: spec.message || '', thought: spec.thought || '' };
        if (info.figure && info.figure.points && !info.figure.aspect && images.length) info.figure.aspect = await aspect(images[(info.figure.image || 1) - 1] || images[0]);
        SG.ProblemUI.buildFromData(app, info, data, images.map((u, i) => ({ dataUrl: u, name: '图 ' + (i + 1) })), !!(info.figure && info.figure.has), !opts.force);
        out.problems.push(...(app.problem.warnings || []));
        addControls(spec.controls, []);
      } else { // ---- 没有题目，按要求画
        if (!cmds.length) throw new Error('spec.commands 是空的，没有作图指令');
        const made = SG.AIPrompt.execute(app, cmds).created;
        const bad = opts.force ? '' : SG.AIPrompt.fakeSolid(app) || P.motionByControls(app, spec.request || '', spec.controls) || SG.Params.verify(app, spec.checks, spec.request || '');
        if (bad) throw new Error(bad);
        addControls(spec.controls, made);
      }
      if (spec.hud) for (const k of [].concat(spec.hud)) { const pr = app.problem && app.problem.panel, i = ((pr && pr.buttons) || []).findIndex((b) => b.label === k), q = ((pr && pr.params) || []).find((x) => x.id === k); if (q) app.hudToggle('pprm', q.id, true); else if (i >= 0) app.hudToggle('pbtn', String(i), true); else throw new Error('hud：没有参数或按钮 "' + k + '"'); }
      S.recompute();
      const dead = S.objects.filter((o) => o.err);
      if (dead.length) throw new Error('有对象画不出来：' + dead.slice(0, 5).map((o) => S.displayName(o) + '（' + o.err + '）').join('；'));
      out.problems.push(...refs());
      out.extrema = extrema();
      for (const e of out.extrema) if (e.status === 'mismatch' || e.status === 'error') out.problems.push('最值“' + e.label + '”对不上：程序算出 ' + e.程序算出 + '，你给的是 ' + JSON.stringify(e.你给的) + (e.说明 ? '（' + e.说明 + '）' : ''));
      app.sel = [];
      app.afterChange();
      const v = spec.view;
      if (v === 'figure') { if (app.problem && app.problem.figureView) P.applyView(app, app.problem.figureView); else out.problems.push('没有识别到示意图的点，不能与原图同视角'); } else if (v && v.az != null) app.setView(+v.az, +v.el || 0);
      if (!opts.base || cmds.length || v) app.gather();
      app.fileName = String(spec.name || app.fileName || (app.problem && app.problem.info && app.problem.info.title) || '').trim() || null;
      app.draw();
      await new Promise((r) => setTimeout(r, 450)); // 等过渡动画走完
      app.draw();
      Object.assign(out, { ok: true, name: app.baseName(), message: spec.message || '', measures: measures(), counts: count(), html: (await SG.ExportHTML.build(app)).replace(/"home":"[^"]*"/, '"home":"https://sogeomath.github.io/app/"'), json: JSON.stringify(app.fileData()) });
    } catch (e) { out.error = e.message; } finally { quiet(); }
    return out;
  }
  const count = () => { const c = {}; for (const o of app.S.objects) if (!o.hidden) c[o.type] = (c[o.type] || 0) + 1; return c; };
  const aspect = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.naturalHeight / i.naturalWidth); i.onerror = () => ok(undefined); i.src = u; });
  function describe(base) {
    if (base) open(base);
    const pb = app.problem, d = { scene: SG.AIPrompt.describeScene(app, app.figs.list.map((f) => f.id)) };
    if (pb) Object.assign(d, { info: pb.info, panel: pb.panel, extrema: extrema() });
    if (app.controls.length) d.controls = app.controls;
    const ink = app.ink.strokes.length;
    if (ink) d.note = '图上有 ' + ink + ' 笔手写字迹，看截图';
    quiet();
    return d;
  }
  window.Sogeo = { make, describe, app };
})(globalThis.SG);
