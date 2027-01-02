"""重新打包技能：网页程序更新后，在仓库根目录运行 python3 skill/src/build.py（需要 node）。
产物：skill/sogeo-solid-geometry.zip"""
import re,os,json,base64,shutil,subprocess,zipfile,tempfile
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(H+'/../../app')+'/'; N='sogeo-solid-geometry'; W=tempfile.mkdtemp(); O=W+'/'+N
rd=lambda p:open(R+p,encoding='utf-8').read()
shutil.copytree(H+'/pkg',O) ; os.makedirs(O+'/assets',exist_ok=True); os.makedirs(O+'/references',exist_ok=True)
safe=lambda s:re.sub(r'</(script)',r'<\\/\1',s,flags=re.I).replace('<!--','<\\!--')
html=rd('index.html')
html,n=re.subn(r'  <!-- 访问统计[^\n]*\n[^\n]*\n','',html); assert n==1 # 技能不统计
ver=re.search(r'SG_VER = "(\w+)"',html).group(1)
# 去掉版本核对、外部样式和脚本引用
html=re.sub(r'  <script>\n    // 浏览器会把旧网页留.*?</script>\n','',html,flags=re.S)
html=re.sub(r'  <link rel="stylesheet"[^>]*>\n','',html)
order=re.findall(r'<script src="(js/[^"?]+)',html)
html=re.sub(r'  <script src="js/[^>]*></script>\n','',html)
fonts={f:base64.b64encode(open(R+'fonts/%s.woff2'%f,'rb').read()).decode() for f in ['icons','arrows','inter','sans-ui-400','sans-ui-600']}
css={c:rd('css/%s.css'%c) for c in ['fonts','style','glass','viewer']}
def js(p):
    s=rd(p)
    if p.endswith('vault.js'): s,n=re.subn(r"const CODES = \[[^\]]*\]","const CODES = []",s); assert n==1
    return safe(s)
head='<script>\n/* 离线版：程序文件都在本页里，导出时从这里取 */\nwindow.SG_PREFIX="sgskill.";window.SG_FONTS='+json.dumps(fonts)+''';
(function(){var old=window.fetch;window.fetch=function(u){var p=String(u).split('?')[0],m=/^fonts\\/(.+)\\.woff2$/.exec(p),e;
if(m&&SG_FONTS[m[1]]){var b=atob(SG_FONTS[m[1]]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return Promise.resolve(new Response(new Blob([a])));}
e=/^(js|css)\\//.test(p)&&document.querySelector('[data-src="'+p+'"]');
if(e)return Promise.resolve(new Response(e.textContent));return old.apply(this,arguments);};})();
</script>\n'''
for c in css: head+='<script type="text/plain" data-src="css/%s.css">\n%s\n</script>\n'%(c,safe(css[c]))
head+='''<script>
(function(){['fonts','style','glass'].forEach(function(c){var s=document.querySelector('[data-src="css/'+c+'.css"]').textContent.split('\\n').filter(function(l){return l.indexOf('sans-ext-')<0}).join('\\n');
Object.keys(SG_FONTS).forEach(function(f){s=s.split('../fonts/'+f+'.woff2').join('data:font/woff2;base64,'+SG_FONTS[f])});var e=document.createElement('style');e.textContent=s;document.head.appendChild(e);});})();
</script>\n'''
html=html.replace('</head>',head+'</head>')
body=''.join('<script data-src="%s">\n%s\n</script>\n'%(p,js(p)) for p in order)
body+='<script type="text/plain" data-src="js/ui/viewer.js">\n%s\n</script>\n'%js('js/ui/viewer.js')
body+='<script>\n'+safe(open(H+'/agent.js',encoding='utf-8').read())+'\n</script>\n'
html=html.replace('</body>',body+'</body>')
html=html.replace('测试版标记、','').replace('测试版与正式版在同一个域名下：换一个前缀（见 index.html），数据','可以换一个前缀，数据')
open(O+'/assets/engine.html','w',encoding='utf-8').write(html)
# 提示词：直接取自网页版
js_get="const fs=require('fs');global.window=globalThis;globalThis.SG={V:{},G:{}};const r=f=>{const s=fs.readFileSync('%s'+f,'utf8');const o={};for(const m of s.matchAll(/const ([A-Z_]+) = (`(?:\\\\[\\s\\S]|[^`\\\\])*`);/g))o[m[1]]=eval(m[2]);return o};console.log(JSON.stringify(Object.assign(r('js/ai/prompt.js'),r('js/ai/problem.js'),r('js/ui/ink-ai.js'))))"%R
T=json.loads(subprocess.check_output(['node','-e',js_get]))
print(list(T),ver)
exec(open(H+'/refs.py',encoding='utf-8').read())
Z=os.path.dirname(H)+'/'+N+'.zip'
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED) as z:
    for d,_,fs in os.walk(O):
        for f in sorted(fs): p=os.path.join(d,f); i=zipfile.ZipInfo(N+'/'+os.path.relpath(p,O),(2027,1,1,0,0,0)); i.compress_type=zipfile.ZIP_DEFLATED; i.external_attr=0o644<<16; z.writestr(i,open(p,'rb').read())
print(os.path.getsize(Z))
shutil.rmtree(W)
