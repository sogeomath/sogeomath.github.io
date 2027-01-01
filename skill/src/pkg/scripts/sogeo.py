#!/usr/bin/env python3
"""没有 Node 但装了 Python 版 Playwright 时用：python sogeo.py make spec.json -o 图.html（参数与 sogeo.js 完全一样）。
Python 版 Playwright 自带 Node，这里只是用它来运行 sogeo.js。"""
import os, shutil, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
env = dict(os.environ)
node = shutil.which("node")
try:
    import playwright
    driver = os.path.join(os.path.dirname(playwright.__file__), "driver")
    env.setdefault("PLAYWRIGHT_PATH", os.path.join(driver, "package"))
    own = os.path.join(driver, "node.exe" if os.name == "nt" else "node")
    if os.path.exists(own):
        node = own
except ImportError:
    pass
if not node:
    sys.exit("没有找到 Node，也没有 Python 版 Playwright。请先运行：pip install playwright && playwright install chromium")
sys.exit(subprocess.call([node, os.path.join(here, "sogeo.js")] + sys.argv[1:], env=env))
