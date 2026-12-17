"""V62.20'yi V62.19'dan üretir (kullanıcı isteği: GitHub kullanıcı adı teknoclvr oldu; ana depo teknoclvr/Dkab, belgeler teknoclvr/Dikab):
  • Gizlilik politikası bağlantısı yeni adrese: tools/v62_5/ayar.json › gizlilikUrl = https://teknoclvr.github.io/Dikab/
    (V62.Belge.URL, V62.Gizlilik5.URL, V62.Hizmet.GIZLILIK_URL). Eski kullanıcı adı (thrclvr1) HTML'de kalmaz.
  • Belgelerde “web sürümü” ifadeleri yok: gizlilik TEK KAYNAĞI tools/v62_20/gizlilik/, koşullar tools/v62_20/kosullar/ (YZ tools/v62_17/yz/).
  • HİÇBİR veri bloğu değişmez (derleme denetler). Yalnız sürüm etiketi ve üç adres.
Çalıştırma (depo kökünden):  python3 tools/v62_20/build6220.py
Girdi : surumler/din-kulturu-platformu-v62.19.html (değiştirilmez). Çıktı: surumler/…v62.20.html, index.html, web sayfaları.
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
V17 = os.path.join(ROOT, 'tools', 'v62_17')
V20 = HERE
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.19.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.20.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.20-okunur.html')
SURUM = 'V62.20'
AD = 'Din Kültürü Öğrenme Platformu'
GIZ_TARIH = '17 Aralık 2026'      # gizlilik politikası (V62.20 metni: web sürümü ifadesi yok)
KOSUL_TARIH = '17 Aralık 2026'    # kullanım koşulları (V62.20 metni: web sürümü ifadesi yok)
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
ESKI_URL = 'https://thrclvr1.github.io/Dikab/'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.20' not in f]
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
rep('V31.VER="V62.19"', 'V31.VER="V62.20"', cnt=h.count('V31.VER="V62.19"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.19">', '<meta name="app-version" content="V62.20">', what='sürüm metaverisi')

AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GIZ_URL = AYAR.get('gizlilikUrl', '').strip()
assert re.match(r'^https://[a-z0-9.-]+(/[A-Za-z0-9._~/-]*)?$', GIZ_URL), ('gizlilikUrl https adresi olmalı', GIZ_URL)
assert 'thrclvr' not in GIZ_URL and GIZ_URL.startswith('https://teknoclvr.github.io/'), 'gizlilikUrl yeni kullanıcı adını göstermeli'

# ================= 1) gizlilik bağlantısı yeni kullanıcı adıyla =================
rep(f"H.GIZLILIK_URL = {json.dumps(ESKI_URL)};", f"H.GIZLILIK_URL = {json.dumps(GIZ_URL)};", what='V62.Hizmet gizlilik adresi')
rep(f'const P = V62.Gizlilik5 = {{URL: {json.dumps(ESKI_URL)}', f'const P = V62.Gizlilik5 = {{URL: {json.dumps(GIZ_URL)}', what='V62.Gizlilik5 adresi')
rep(f'const B = V62.Belge = {{URL: {json.dumps(ESKI_URL)}}};', f'const B = V62.Belge = {{URL: {json.dumps(GIZ_URL)}}};', what='V62.Belge adresi (uygulamadaki tek bağlantı)')

# ================= denetimler =================
S1 = seeds(h)
fark = {k for k in S1 if S1[k] != SEED0.get(k)} | (set(SEED0) - set(S1))
assert not fark, ('veri bloğu değişti', fark)
assert 'thrclvr' not in h.lower(), 'eski kullanıcı/depo adı HTML içinde kaldı'
assert h.count(GIZ_URL) == 3
for yasak in ('googlesyndication', 'adsbygoogle', 'doubleclick.net', 'ca-app-pub-', '/api/olay', '/api/altin/politika', 'sendBeacon'):
    assert yasak not in h, ('HTML içinde olmaması gereken', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde (açık metin)!'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
LISM = re.search(r"G\.LISANS = (\"(?:[^\"\\]|\\.)*\");", h)
assert LISM, 'lisans metni HTML içinde yok'
LIS = json.loads(LISM.group(1))
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# ================= web sitesi (belgelerin tek yayın yeri) =================
JS14 = oku(ROOT, 'tools', 'v62_14', 'v6214.js')
YIL = re.search(r"V62\.Genel = \{YIL: (\d{4}),", JS14).group(1)
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
G17 = oku(V20, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL))
S17 = oku(V20, 'gizlilik', 'silme_govde.html')
KG = oku(V20, 'kosullar', 'govde.html')
YZ = oku(V17, 'yz', 'govde.html')
for t in ('Google ile', 'editör', 'Editör', 'localStorage', 'sessionStorage', 'IndexedDB', '“Din Kültürü”', 'Dijital Öğrenme Platformu',
          'Genel Ayarlar › Gizlilik politikası'):
    assert t not in G17 and t not in S17 and t not in KG and t not in YZ, ('belgede olmaması gereken ifade', t)
assert 'Belgelerin yeri' in G17 and 'Genel Ayarlar › Verilerim' in G17 and 'Genel Ayarlar › Verilerim' in S17
assert '{{YZ}}' in KG and '{{LISANS}}' in KG and '{{KOSULLAR}}' in YZ
b5 = oku(ROOT, 'tools', 'v62_5', 'build625.py')
STIL = re.search(r"STIL = '''(.*?)'''", b5, flags=re.S).group(1)
EK_STIL = '''<style>
nav.alt{margin:26px 0 0;padding:14px 0 0;border-top:1px solid var(--cizgi);font-size:.9rem;color:var(--soluk);display:flex;flex-wrap:wrap;gap:6px 14px}
nav.alt a[aria-current]{font-weight:700;text-decoration:none;color:var(--yazi)}
.kk-giris{background:var(--kart);border:1px solid var(--cizgi);border-left:4px solid var(--vurgu);border-radius:14px;padding:12px 18px}
section.kk-bolum{background:none;border:0;padding:0 2px;margin:30px 0 0}section.kk-bolum h2{font-size:.95rem;letter-spacing:.06em;text-transform:uppercase}
.kk-telif{text-align:center;color:var(--soluk);font-size:.9rem;margin-top:16px}
section.ozet{border-left:4px solid var(--vurgu)}
pre.lisans{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.82rem;line-height:1.45;background:var(--kart);border:1px solid var(--cizgi);border-radius:12px;padding:14px}
</style>'''
RAPOR_WEB = f'<a href="mailto:{RAPOR}">{RAPOR}</a>'
LIS_GOVDE = ('<section class="ozet">\n<h2>Kısaca</h2>\n<p>Uygulamada aşağıdaki açık kaynak bileşenler kullanılır. Lisansların özgün (İngilizce) metinleri, '
             'bileşenlerin telif bildirimleriyle birlikte aşağıdadır. Aynı metinler uygulama dosyasının içinde de bulunur.</p>\n<ul>\n'
             '<li><b>Inter</b> ve <b>Literata</b> yazı tipleri — SIL Open Font License 1.1</li>\n'
             '<li><b>pako</b> 1.0.11 (veri sıkıştırma kitaplığı) — MIT ve Zlib lisansları</li>\n</ul>\n</section>\n'
             '<section>\n<h2>Lisans metinleri</h2>\n<pre class="lisans" lang="en">' + H5.escape(LIS) + '</pre>\n</section>')


def sayfa(baslik, aciklama, gv, tarih, adlar, simdi):
    AC = ' aria-current="page"'
    nav = ' · '.join(f'<a href="{u}"{AC if k == simdi else ""}>{a}</a>' for k, a, u in adlar)
    tr = f' · Yürürlük: {tarih}' if tarih else ''
    return f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik} — {AD}</title>
<meta name="description" content="{aciklama}">
<meta name="robots" content="index,follow">
{STIL}
{EK_STIL}
</head>
<body>
<main>
<h1>{baslik}</h1>
<p class="ust">{AD} (Android uygulaması){tr} · Uygulama sürümü {SURUM[1:]}</p>
{gv}
<nav class="alt" aria-label="Belgeler">{nav}</nav>
<p class="kk-telif">© {YIL} {AD}. Tüm hakları saklıdır.</p>
</main>
</body>
</html>
'''


def yaz(yol, s):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'w', encoding='utf-8').write(s)


SAYFALAR = []
for kok, giz in ((ROOT, 'gizlilik.html'), (os.path.join(ROOT, 'yayin', 'gizlilik-sitesi'), 'index.html')):
    gu = giz if giz != 'index.html' else './'
    ADLAR = [('g', 'Gizlilik Politikası', gu), ('k', 'Kullanım Koşulları', 'kullanim-kosullari.html'), ('s', 'Hesap ve Veri Silme', 'hesap-silme.html'),
             ('y', 'Yapay Zekâ Destekli İçerikler', 'yapay-zeka-icerikleri.html'), ('l', 'Açık Kaynak Lisansları', 'acik-kaynak-lisanslari.html')]
    ics = {
        giz: sayfa('Gizlilik Politikası', f'{AD} uygulamasının gizlilik politikası.',
                   G17.replace('{{SILME}}', 'hesap-silme.html').replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 'g'),
        'hesap-silme.html': sayfa('Hesap ve Veri Silme', f'{AD} uygulamasında verilerinizi silme.',
                                  S17.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 's'),
        'kullanim-kosullari.html': sayfa('Kullanım Koşulları ve Fikrî Mülkiyet Hakları', f'{AD} uygulamasının kullanım koşulları ve fikrî mülkiyet hakları.',
                                         KG.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB).replace('{{YIL}}', YIL)
                                         .replace('{{YZ}}', 'yapay-zeka-icerikleri.html').replace('{{LISANS}}', 'acik-kaynak-lisanslari.html'), KOSUL_TARIH, ADLAR, 'k'),
        'yapay-zeka-icerikleri.html': sayfa('Yapay Zekâ Destekli İçerikler', f'{AD} uygulamasındaki yapay zekâ ile oluşturulan müzik ve görseller.',
                                            YZ.replace('{{KOSULLAR}}', 'kullanim-kosullari.html').replace('{{RAPOR}}', RAPOR_WEB), KOSUL_TARIH, ADLAR, 'y'),
        'acik-kaynak-lisanslari.html': sayfa('Açık Kaynak Lisansları', f'{AD} uygulamasında kullanılan açık kaynak bileşenlerin lisansları.', LIS_GOVDE, '', ADLAR, 'l'),
    }
    for ad, ic in ics.items():
        assert '{{' not in ic, ('doldurulmamış yer tutucu', ad)
        yaz(os.path.join(kok, ad), ic)
        SAYFALAR.append((os.path.relpath(os.path.join(kok, ad), ROOT), ad))
for f, ad in SAYFALAR:
    s = oku(ROOT, f)
    assert 'thrclvr' not in s.lower() and 'teknoclvr' not in s.lower(), ('web sayfasında kullanıcı adı/depo adı var', f)
    assert 'web sürüm' not in s.lower(), ('web sayfasında web sürümü ifadesi', f)
    if ad != 'acik-kaynak-lisanslari.html':   # lisans metni bileşenlerin kendi telif satırlarını (github adresleri) taşır
        assert 'github' not in s.lower(), ('web sayfasında GitHub adı var', f)
        adresler = set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}', s))
        assert adresler == {RAPOR}, ('web sayfasında yalnız sorun bildirme adresi olmalı', f, adresler)
    assert PIN not in s and '“Din Kültürü”' not in s
LOG.append('web: %d sayfa (gizlilik, hesap-silme, kullanim-kosullari, yapay-zeka-icerikleri, acik-kaynak-lisanslari × 2 yer)' % len(SAYFALAR))


G19 = G17 + S17
for yasak in ('Ders içeriği güncellemeleri (etkin)', 'İçerik güncellemesi internet kullanır', 'içerik paketini indirir', 'imzası ve özeti uygulamada doğrulanır'):
    assert yasak not in G19, ('gizlilik metninde kalan eski içerik güncellemesi ifadesi', yasak)
assert 'Ders içeriği güncellemeleri (kapalı)' in G17
for yasak in ('web sürüm', 'Web sürüm', 'yalnız Android', 'Android sürümünde reklam', 'Android sürümündeki'):
    assert yasak not in G19 + KG, ('belgede kalan web sürümü/başka sürüm ifadesi', yasak)
print('V62.20 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('veri blokları:', len(S1), '(hiçbiri değişmedi) | eski sürüm dosyaları değişmedi:', len(keep))
