"""V62.18'i V62.17'den üretir (kullanıcı isteği):
  • Sureler ve Dualar: “PDF’den görüntü olarak aktarıldı …” notu, “Kaynak” bölümü, Fatiha “Kaynak notu”, liste kartlarındaki
    “PDF s.”, giriş satırındaki “Kaynak: …” ve kategori notu ekrandan kaldırılır (kaynak bilgisi seed-sd veri bloğunda aynen durur).
  • Uygulamanın başka yerlerinde görünen kaynak / üretim notları çizimden sonra kaldırılır: V62.Kaynak (tools/v62_18/v6218.js).
  • Genel Ayarlar › “Sürüm bilgisi” bölümü kaldırılır.
Çalıştırma (depo kökünden):  python3 tools/v62_18/build6218.py
Girdi : surumler/din-kulturu-platformu-v62.17.html (değiştirilmez). Çıktı: surumler/…v62.18.html, index.html.
HİÇBİR veri bloğu değişmez (derleme denetler). Web sayfaları (gizlilik vb.) bu sürümde değişmez.
"""
import hashlib, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.17.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.18.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.18-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.18' not in f]
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in OLD}
h = paket513.ac(open(SRC, encoding='utf-8').read())
LOG = []


def rep(a, b, cnt=1, what=''):
    global h
    n = h.count(a)
    assert n == cnt, (what, n, a[:160])
    h = h.replace(a, b)
    LOG.append(f'{what}: {n} yer')


def resub(rx, b, what=''):
    global h
    n = len(re.findall(rx, h, flags=re.S))
    assert n == 1, (what, n)
    h = re.sub(rx, lambda m: b, h, flags=re.S)
    LOG.append(f'{what}: 1 yer')


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


SEED0 = seeds(h)
rep('V31.VER="V62.17"', 'V31.VER="V62.18"', cnt=h.count('V31.VER="V62.17"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.17">', '<meta name="app-version" content="V62.18">', what='sürüm metaverisi')

# ================= Sureler ve Dualar: kaynak bilgisi ekranda yok =================
rep('<p class="sd-mut">PDF’den görüntü olarak aktarıldı; harf, hareke ve ayet işaretleri aynen korunur. Seçilemez ve aramada yer almaz.</p>', '',
    what='SD Arapça metin PDF notu')
rep(' — Arapça metin (PDF görüntüsü)"', ' — Arapça metin"', what='SD görsel açıklaması')
resub(r'const fat=i\.slug==="fatiha"\?`<p class="sd-note">Kaynak notu:[^`]*</p>`:"";', 'const fat="";', what='SD Fatiha kaynak notu')
resub(r'\n <section class="sd-sec"><h2>Kaynak</h2>.*?</section>', '', what='SD Kaynak bölümü')
rep(' Kaynak: ${esc(SD.ld().sources[0]?SD.ld().sources[0].title:"PDF")}.', '', what='SD giriş satırı kaynak')
rep('<p class="sd-mut">${esc(SD.ld().categoryNote||"")}</p>', '', what='SD kategori notu (PDF)')
rep('<small>${esc(t)} · PDF s.${i.page}</small>', '<small>${esc(t)}</small>', what='SD kart PDF sayfası')

# ================= V62.18 modülü =================
JS = open(os.path.join(HERE, 'v6218.js'), encoding='utf-8').read()
assert '</script' not in JS.lower()
for yasak in ('fetch(', 'XMLHttpRequest', 'sendBeacon', 'localStorage', 'sessionStorage'):
    assert yasak not in JS, ('v6218.js içinde olmaması gereken', yasak)
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + JS + '\n' + h[k:]
LOG.append('v6218 js (%d bayt)' % len(JS.encode()))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
for yasak in ('PDF’den görüntü olarak aktarıldı', '<h2>Kaynak</h2>', 'Kaynak notu: Bu PDF', ' · PDF s.${i.page}'):
    assert yasak not in h, ('ekranda kalan kaynak metni', yasak)
for yasak in ('googlesyndication', 'adsbygoogle', 'doubleclick.net', 'ca-app-pub-', '/api/olay', 'sendBeacon'):
    assert yasak not in h, ('HTML içinde olmaması gereken', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", open(os.path.join(ROOT, 'tools', 'v62_6', 'build626.py'), encoding='utf-8').read()).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde (açık metin)!'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
assert 'G.LISANS = "' in h and 'SIL OPEN FONT LICENSE Version 1.1' in h, 'lisans metinleri dosyada olmalı'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)
print('V62.18 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
