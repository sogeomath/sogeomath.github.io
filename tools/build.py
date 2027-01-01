"""改了文案后运行：python3 tools/build.py 。只把网页用到的字装进字体文件，并给 css、js 加版本号。需要 fonttools、brotli、node；原字体会自动下载到系统临时目录。"""
import os, re, sys, subprocess, tempfile, urllib.request, hashlib, json
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
SRC = os.environ.get('FONT_SRC') or os.path.join(tempfile.gettempdir(), 'sogeo-fonts'); os.makedirs(SRC, exist_ok=True)
G = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
def src(n, u):
    p = os.path.join(SRC, n)
    if not os.path.exists(p): urllib.request.urlretrieve(G + u, p)
    return p
rd = lambda p: open(R + p, encoding='utf-8').read()
html, js = rd('index.html'), rd('js/text.js') + rd('js/geo.js') + rd('js/site.js')
text = re.sub(r'<script.*?</script>|<[^>]*>', '', html, flags=re.S) + js
cjk = sorted({c for c in text if ord(c) > 0x2000})
head = re.sub(r'<[^>]*>', '', ''.join(re.findall(r'<(?:h1|h2|h3|b)[ >].*?</(?:h1|h2|h3|b)>', html, flags=re.S))) + ''.join(re.findall(r"cap: \[.*?\],\n", js, flags=re.S)) + '千问AI平台其他兼容的接口'
serif = sorted({c for c in head if ord(c) > 0x2000} | set('√π'))
LAT = [chr(i) for i in range(0x20, 0x7f)] + [chr(i) for i in range(0xa0, 0x100)] + list('–—‘’“”…√π→²·−')
def make(path, chars, axes, out, feats=('kern', 'liga', 'tnum', 'lnum', 'mark', 'mkmk', 'palt')):
    f = TTFont(path); o = subset.Options(); o.layout_features = list(feats); o.flavor = 'woff2'; o.hinting = False; o.name_IDs = [1, 2, 13, 14]; s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f)
    if axes: f = instancer.instantiateVariableFont(f, axes)
    f.flavor = 'woff2'; f.save(R + 'fonts/' + out); print(out, os.path.getsize(R + 'fonts/' + out))
make(src('NotoSerifSC.ttf', 'notoserifsc/NotoSerifSC%5Bwght%5D.ttf'), serif, {'wght': 700}, 'serif-zh.woff2')
make(src('NotoSansSC.ttf', 'notosanssc/NotoSansSC%5Bwght%5D.ttf'), cjk, {'wght': (400, 600)}, 'sans-zh.woff2')
make(src('SS4.ttf', 'sourceserif4/SourceSerif4%5Bopsz,wght%5D.ttf'), LAT, {'opsz': 36, 'wght': (400, 700)}, 'serif-en.woff2')
make(src('SS4i.ttf', 'sourceserif4/SourceSerif4-Italic%5Bopsz,wght%5D.ttf'), [chr(i) for i in range(0x30, 0x7b)], {'opsz': 20, 'wght': 400}, 'label.woff2')
make(src('Inter.ttf', 'inter/Inter%5Bopsz,wght%5D.ttf'), LAT, {'opsz': 16, 'wght': (400, 600)}, 'sans-en.woff2')
v = hashlib.sha1(b''.join(open(R + d + '/' + f, 'rb').read() for d in ('css', 'js', 'fonts') for f in sorted(os.listdir(R + d)))).hexdigest()[:8]
html = re.sub(r'((?:href|src)="(?:css|js)/[^"?]+)(?:\?v=\w+)?"', r'\1?v=' + v + '"', html); open(R + 'index.html', 'w', encoding='utf-8').write(html); print(v)
