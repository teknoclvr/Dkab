"""V62.22'yi V62.21'den üretir: bildirim izni ilk açılışta sorulur (kullanıcı: “ilk başta bildirimin iznini istemiyor, yeni yükleyen
biri nereden bilecek”).
  • v6222.js (V62.Izin22): tanışma ekranından hemen sonra bir kez #iz6222 → “Bildirimleri aç” → Android izin penceresi.
  • v6222.css: ekran + ana sayfadaki Merak kartının izin düğmesi belirgin.
  • HİÇBİR veri bloğu değişmez; Android kodu, izinler ve belgeler (gizlilik 7. bölüm zaten “İzin istenir” der) değişmez → web sayfaları yazılmaz.
Çalıştırma (depo kökünden):  python3 tools/v62_22/build6222.py
Girdi : surumler/din-kulturu-platformu-v62.21.html (değiştirilmez). Çıktı: surumler/…v62.22.html, index.html.
"""
import hashlib, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SD = os.path.join(ROOT, 'surumler')
SRC = os.path.join(SD, 'din-kulturu-platformu-v62.21.html')
OUT = os.path.join(SD, 'din-kulturu-platformu-v62.22.html')
OKU = os.path.join(HERE, '.okunur', 'v62.22-okunur.html')
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in (os.path.join(SD, x) for x in os.listdir(SD) if x.endswith('.html') and 'v62.22' not in x)}
oku = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
h = paket513.ac(oku(SRC))


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


SEED0 = seeds(h)
n = h.count('V31.VER="V62.21"'); assert n >= 1
h = h.replace('V31.VER="V62.21"', 'V31.VER="V62.22"')
assert h.count('<meta name="app-version" content="V62.21">') == 1
h = h.replace('<meta name="app-version" content="V62.21">', '<meta name="app-version" content="V62.22">')

CSS, JS = oku(HERE, 'v6222.css'), oku(HERE, 'v6222.js')
assert '</style' not in CSS.lower() and '</script' not in JS.lower()
for yasak in ('fetch(', 'XMLHttpRequest', 'sendBeacon', 'http'):
    assert yasak not in JS, ('v6222.js içinde olmaması gereken', yasak)
JS_IM = '/* ===== V31 son ===== */'
k = h.index(JS_IM); h = h[:k] + JS + '\n' + h[k:]
assert h.count('</head>') == 1
h = h.replace('</head>', '<style id="v6222-css">' + CSS + '</style>\n</head>')

assert seeds(h) == SEED0, 'veri bloğu değişti!'
assert 'thrclvr' not in h.lower()
for yasak in ('googlesyndication', 'adsbygoogle', 'doubleclick.net', 'ca-app-pub-', '/api/olay', 'sendBeacon', 'PRIVATE KEY'):
    assert yasak not in h, ('HTML içinde olmaması gereken', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde (açık metin)!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
for f in (OUT, os.path.join(ROOT, 'index.html')):
    open(f, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)
print('V62.22 paketli:', len(p.encode()), 'bayt | veri blokları:', len(SEED0), '(hiçbiri değişmedi) | eski sürüm dosyaları değişmedi:', len(keep))
