"""V62.17'yi V62.16'dan üretir: belgeler (gizlilik politikası, kullanım koşulları, yapay zekâ içerikleri, açık kaynak lisansları)
uygulamanın içinden kaldırılır ve yalnız internet sitesinde yayımlanır (kullanıcı isteği).

  • Uygulama içi gizlilik politikası ve kullanım koşulları metinleri HTML'den çıkarılır (V62.Gizlilik5.METIN, V62.Kosullar.METIN boş).
  • Genel Ayarlar: “Belgeler” grubu (Gizlilik politikası, Kullanım koşulları, Fikrî mülkiyet) yok; yerine “Verilerim” (aynı yedekle /
    geri yükle / sil düğmeleri). Uygulama hakkında: yalnız tanıtım kartı + çevrimiçi “Gizlilik politikası” bağlantısı + telif satırı
    (Yapay Zekâ Destekli İçerikler, Reklamlar, Açık kaynak bileşenler, Belgeler kartları kaldırıldı). Sürüm bilgisi: “Belgelerin
    yürürlük tarihi” kartı kaldırıldı.
  • Uygulamada TEK belge bağlantısı kalır: “Gizlilik politikası” → çevrimiçi sayfa (tools/v62_5/ayar.json › gizlilikUrl). Google Play,
    gizlilik politikasına uygulama içinden de ulaşılmasını ister; bu yüzden bağlantı kaldırılmaz.
  • Açık kaynak lisans metinleri (OFL 1.1, MIT, Zlib) lisansların gereği olarak HTML içinde, ekranda gösterilmeyen V62.Genel.LISANS
    metni olarak kalır.
  • Web sitesi (depo kökü + yayin/gizlilik-sitesi/): gizlilik politikası, hesap ve veri silme, kullanım koşulları, YENİ yapay zekâ
    destekli içerikler ve açık kaynak lisansları sayfaları. Tek kaynak tools/v62_17/{gizlilik,kosullar,yz}/.

Çalıştırma (depo kökünden):  python3 tools/v62_17/build6217.py
Girdi : surumler/din-kulturu-platformu-v62.16.html (değiştirilmez). Çıktı: surumler/…v62.17.html, index.html, web sayfaları.
HİÇBİR veri bloğu değişmez (müzik ve görsel dahil; derleme denetler).
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.16.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.17.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.17-okunur.html')
SURUM = 'V62.17'
AD = 'Din Kültürü Öğrenme Platformu'
GIZ_TARIH = '15 Aralık 2026'      # gizlilik politikası (V62.17 metni)
KOSUL_TARIH = '15 Aralık 2026'    # kullanım koşulları (V62.17 metni)
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.17' not in f]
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


def oku(*p):
    return open(os.path.join(*p), encoding='utf-8').read()


SEED0 = seeds(h)
rep('V31.VER="V62.16"', 'V31.VER="V62.17"', cnt=h.count('V31.VER="V62.16"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.16">', '<meta name="app-version" content="V62.17">', what='sürüm metaverisi')

AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GIZ_URL = AYAR.get('gizlilikUrl', '').strip()
assert re.match(r'^https://[a-z0-9.-]+(/[A-Za-z0-9._~/-]*)?$', GIZ_URL), ('gizlilikUrl https adresi olmalı', GIZ_URL)

# ================= 1) uygulama içi metinler çıkarılır =================
GRE = re.compile(r'(const P = V62\.Gizlilik5 = \{URL: "[^"]*", METIN: )("(?:[^"\\]|\\.)*")(, TARIH: )("(?:[^"\\]|\\.)*")')
assert len(GRE.findall(h)) == 1, 'gizlilik metni bulunamadı'
h = GRE.sub(lambda m: m.group(1) + '""' + m.group(3) + json.dumps(GIZ_TARIH, ensure_ascii=True), h)
h = re.sub(r'(const P = V62\.Gizlilik5 = \{URL: )"[^"]*"', lambda m: m.group(1) + json.dumps(GIZ_URL), h, count=1)
LOG.append('uygulama içi gizlilik metni çıkarıldı (METIN boş)')
KRE = re.compile(r'(const K = V62\.Kosullar = \{TARIH: )("(?:[^"\\]|\\.)*")(, METIN: )("(?:[^"\\]|\\.)*")')
assert len(KRE.findall(h)) == 1, 'kullanım koşulları metni bulunamadı'
h = KRE.sub(lambda m: m.group(1) + json.dumps(KOSUL_TARIH, ensure_ascii=False) + m.group(3) + '""', h)
LOG.append('uygulama içi kullanım koşulları çıkarıldı (METIN boş)')

# ================= 2) Genel Ayarlar (V62.14 modülü) =================
rep("  const B = {};\n  B.genel = () => {", "  const B = G.B = {};\n  B.genel = () => {", what='Genel Ayarlar bölüm çizicileri dışa açık (G.B)')
rep("  const GRUP = [['ayar', 'Ayarlar'], ['belge', 'Belgeler'], ['uyg', 'Uygulama']];", "  const GRUP = G.GRUP = [['ayar', 'Ayarlar'], ['belge', 'Belgeler'], ['uyg', 'Uygulama']];", what='Genel Ayarlar grupları dışa açık (G.GRUP)')
# Uygulama hakkında: yalnız ilk (tanıtım) kartı kalır
resub(r"\n    \+ kart\('Yapay Zekâ Destekli İçerikler'.*?\n    \+ `<p class=\"ga614-tl\">\$\{esc\(G\.telif\(\)\)\}</p>`;\n  B\.surum = \(\) => \{",
      ";\n  B.surum = () => {", what='Hakkında: YZ / Reklamlar / Açık kaynak / Belgeler kartları kaldırıldı')
resub(r" \+ kart\('Belgelerin yürürlük tarihi', `<dl class=\"ga614-svl\">.*?</dl>`\)", '', what='Sürüm bilgisi: belgelerin yürürlük tarihi kaldırıldı')
# panel içindeki gizlilik.html bağlantısı artık Verilerim'e değil çevrimiçi sayfaya gider (V62.5 yakalayıcısı → V62.Belge.ac)
rep("    else if (ic && /(^|\\/)gizlilik\\.html(\\?|#|$)/.test(h)) hedef = 'gizlilik';\n", '', what='Genel Ayarlar gizlilik bağlantı yakalayıcısı kaldırıldı')
rep('Öğrenme alanı seçmeden ulaşabileceğin ortak ayarlar ve belgeler.', 'Öğrenme alanı seçmeden ulaşabileceğin ortak ayarlar.', what='Genel Ayarlar giriş cümlesi')
# Ayarlar › Verilerim: “Kullanım koşulları” bağlantısı eklenmez (Genel Ayarlar bağlantısı kalır)
rep("'$1 · <a href=\"kullanim-kosullari.html\">Kullanım koşulları</a> · <a href=\"#\" onclick=\"event.preventDefault();V62.Genel.ac()\">Genel Ayarlar</a>'",
    "'$1 · <a href=\"#\" onclick=\"event.preventDefault();V62.Genel.ac()\">Genel Ayarlar</a>'", what='Ayarlar › Verilerim: kullanım koşulları bağlantısı kaldırıldı')
assert "kart('Yapay Zekâ Destekli İçerikler'" not in h and 'Lisans metinlerini göster' not in h and "kart('Belgelerin yürürlük tarihi'" not in h

# ================= 3) V62.17 modülü + CSS =================
JS = oku(HERE, 'v6217.js')
assert '</script' not in JS.lower() and JS.count("'%%GIZ_URL%%'") == 1
for yasak in ('fetch(', 'XMLHttpRequest', 'sendBeacon', 'localStorage', 'sessionStorage'):
    assert yasak not in JS, ('v6217.js içinde olmaması gereken', yasak)
JS = JS.replace("'%%GIZ_URL%%'", json.dumps(GIZ_URL))
CSS = ('.bl617-s{margin:.2rem 0 0}.bl617-s a.bl617{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:3px}')
rep('</head>', '<style id="v6217-css">' + CSS + '</style>\n</head>', what='V62.17 CSS')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + JS + '\n' + h[k:]
LOG.append('v6217 js (%d bayt)' % len(JS.encode()))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
for yasak in ('Bölüm A — Kullanım Koşulları', '1. Uygulama ve geliştirici bilgileri', 'Google AI Pro', 'SynthID', 'Hangi veriler işleniyor?'):
    assert yasak not in h, ('uygulama içinde kalan belge metni', yasak)
# lisans metinleri gereği HTML içinde (gösterilmez)
LISM = re.search(r"G\.LISANS = (\"(?:[^\"\\]|\\.)*\");", h)
assert LISM, 'lisans metni HTML içinde yok'
LIS = json.loads(LISM.group(1))
for z in ('SIL OPEN FONT LICENSE Version 1.1', 'Permission is hereby granted, free of charge', 'This notice may not be removed or altered', 'The Inter Project Authors', 'The Literata Project Authors'):
    assert z in LIS, ('lisans metninde eksik', z)
assert '/api/olay' not in h and '/api/altin/politika' not in h
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|',
              "tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim', 'sendBeacon',
              'googlesyndication', 'adsbygoogle', 'doubleclick.net', 'ca-app-pub-'):
    assert yasak not in h, ('HTML içinde olmaması gereken', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde (açık metin)!'
assert "['report.clvr', ['gmail', 'com'].join('.')].join('@')" in h, 'sorun bildirme adresi yok'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
assert h.count('<title>' + AD + '</title>') == 1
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
G17 = oku(HERE, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL))
S17 = oku(HERE, 'gizlilik', 'silme_govde.html')
KG = oku(HERE, 'kosullar', 'govde.html')
YZ = oku(HERE, 'yz', 'govde.html')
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
<p class="ust">{AD} (Android uygulaması ve web sürümü){tr} · Uygulama sürümü {SURUM[1:]}</p>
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
    assert 'thrclvr' not in s.lower(), ('web sayfasında kullanıcı adı/depo adı var', f)
    if ad != 'acik-kaynak-lisanslari.html':   # lisans metni bileşenlerin kendi telif satırlarını (github adresleri) taşır
        assert 'github' not in s.lower(), ('web sayfasında GitHub adı var', f)
        adresler = set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}', s))
        assert adresler == {RAPOR}, ('web sayfasında yalnız sorun bildirme adresi olmalı', f, adresler)
    assert PIN not in s and '“Din Kültürü”' not in s
LOG.append('web: %d sayfa (gizlilik, hesap-silme, kullanim-kosullari, yapay-zeka-icerikleri, acik-kaynak-lisanslari × 2 yer)' % len(SAYFALAR))

print('V62.17 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
