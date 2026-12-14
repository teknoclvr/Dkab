"""V62.12'yi V62.11'den üretir: Altın Oyun Dünyası telefon düzeni (kök neden: ızgara öğesi min-width), dikey sınıf seçici,
tablet iki sütun; bütün sorun bildirme noktalarını tek ortak e-posta sistemine (V62.Sorun) bağlama; gizlilik metni.

Çalıştırma (depo kökünden):  python3 tools/v62_12/build6212.py
Girdi : surumler/din-kulturu-platformu-v62.11.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_12/v6212.js, v6212.css, gizlilik/ (politika TEK KAYNAĞI artık burada).
Çıktı : surumler/din-kulturu-platformu-v62.12.html, index.html, gizlilik.html, hesap-silme.html, yayin/gizlilik-sitesi/;
        tools/v62_12/.okunur/v62.12-okunur.html (depoya eklenmez).
HİÇBİR veri bloğu değişmez (derleme denetler).
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.11.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.12.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.12-okunur.html')
V629 = os.path.join(ROOT, 'tools', 'v62_9')
SURUM, TARIH = 'V62.12', '14 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.12' not in f]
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


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


def oku(*p):
    return open(os.path.join(*p), encoding='utf-8').read()


SEED0 = seeds(h)
rep('V31.VER="V62.11"', 'V31.VER="V62.12"', cnt=h.count('V31.VER="V62.11"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.11">', '<meta name="app-version" content="V62.12">', what='sürüm metaverisi')

# ================= 1) gizlilik metni (tek kaynak tools/v62_12/gizlilik) =================
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EPI = AYAR.get('iletisimEposta', '').strip()
assert EPI == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EPI), 'iletisimEposta biçimi geçersiz'
ILT = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
       'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi; uygulama içinden <b>Sorun bildir</b> düğmesiyle de ulaşabilirsiniz.')
ILT9 = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
        'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi.')


def govde(kok, ilt):
    g = oku(kok, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ilt)
    s = oku(kok, 'gizlilik', 'silme_govde.html').replace('{{ILETISIM}}', ilt)
    return g, s


def uyg(g):
    return json.dumps(g.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim'), ensure_ascii=False).replace('</', '<\\/')


G9, _ = govde(V629, ILT9)
GOVDE, SILME = govde(HERE, ILT)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
rep('METIN: ' + uyg(G9) + ',', 'METIN: ' + uyg(GOVDE) + ',', what='uygulama içi gizlilik metni (sorun bildirme)')

# ================= 2) CSS + JS =================
css = oku(HERE, 'v6212.css')
assert '</style' not in css.lower()
rep('</head>', '<style id="v6212-css">' + css + '</style>\n</head>', what='V62.12 CSS (head sonu)')
js = oku(HERE, 'v6212.js')
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v6212 js (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|'):
    assert yasak not in h, ('kaldırılan altyapı HTML içinde', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
# Kişisel/editör e-postası yok. Tek e-posta adresi, kullanıcının belirlediği sorun bildirme adresidir; JS'te parçalardan kurulur.
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde (açık metin)!'
assert "['report.clvr', ['gmail', 'com'].join('.')].join('@')" in h, 'sorun bildirme adresi yok'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# ================= gizlilik sayfaları (web) =================
b5 = oku(ROOT, 'tools', 'v62_5', 'build625.py')
STIL = re.search(r"STIL = '''(.*?)'''", b5, flags=re.S).group(1)


def sayfa(baslik, aciklama, gv):
    return f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik} — Din Kültürü ve Ahlak Bilgisi</title>
<meta name="description" content="{aciklama}">
<meta name="robots" content="index,follow">
{STIL}
</head>
<body>
<main>
<h1>{baslik}</h1>
<p class="ust">Din Kültürü ve Ahlak Bilgisi — Dijital Öğrenme Platformu (Android uygulaması “Din Kültürü” ve web sürümü) · Yürürlük: {TARIH} · Uygulama sürümü {SURUM[1:]}</p>
{gv}
</main>
</body>
</html>
'''


def yaz(yol, s):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'w', encoding='utf-8').write(s)


for kok, giz, sil in ((ROOT, 'gizlilik.html', 'hesap-silme.html'), (os.path.join(ROOT, 'yayin', 'gizlilik-sitesi'), 'index.html', 'hesap-silme.html')):
    yaz(os.path.join(kok, giz), sayfa('Gizlilik Politikası', 'Din Kültürü ve Ahlak Bilgisi öğrenme uygulamasının gizlilik politikası.', GOVDE.replace('{{SILME}}', sil)))
    yaz(os.path.join(kok, sil), sayfa('Hesap ve Veri Silme', 'Din Kültürü ve Ahlak Bilgisi uygulamasında verilerinizi silme.', SILME.replace('{{GIZLILIK}}', giz if giz != 'index.html' else './')))
for s in (oku(ROOT, 'gizlilik.html'), oku(ROOT, 'yayin', 'gizlilik-sitesi', 'index.html')):
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower() and not re.search(r'@gmail\.com', s), 'gizlilik sayfasında kullanıcı adı/kişisel adres var'
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_12/gizlilik)')

print('V62.12 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
