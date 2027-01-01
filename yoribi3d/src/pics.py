"""一覧・手持ちに出す小さな絵をまとめて描く。python3 yoribi3d/src/pics.py [ページ 数 出力先]
ヨリビの形を変えたら実行し、そのあと build.mjs を実行する（要：playwright と Pillow）"""
import sys, io, base64, pathlib, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image
here = pathlib.Path(__file__).resolve().parent
page, n, out = (pathlib.Path(sys.argv[1]).resolve(), int(sys.argv[2]), sys.argv[3]) if len(sys.argv) > 3 else (here.parent / 'index.html', 119, here / 'pics.webp')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(page.parent)))
threading.Thread(target=s.serve_forever, daemon=True).start()
im = Image.new('RGBA', (12 * 160, -(-n // 12) * 160))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_context(viewport={'width': 900, 'height': 900}, service_workers='block').new_page()
    g.goto(f'http://127.0.0.1:{s.server_address[1]}/{page.name}?seed=3&hi=900&jump=start_1f,5,6,n')
    g.wait_for_function("document.title==='ready'", timeout=90000)
    g.evaluate("window.__pics=null;__t.noDraw=true;__t.paused=true")
    for k in range(1, n + 1, 12):
        L = list(range(k, min(n, k + 11) + 1))
        for i, d in zip(L, g.evaluate("async L=>Promise.all(L.map(async n=>(await __game.view.yori(n,80,{})).toDataURL()))", L)):
            im.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA').resize((160, 160), Image.LANCZOS), ((i - 1) % 12 * 160, (i - 1) // 12 * 160))
    b.close()
im.save(out, 'WEBP', quality=80, alpha_quality=85, method=6)
print('ok', out, pathlib.Path(out).stat().st_size)
