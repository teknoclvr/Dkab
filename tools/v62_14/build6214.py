"""V62.14'ü V62.13'ten üretir: mod seçim ekranına telif ibaresi ve sol üstte Genel Ayarlar dişlisi, ortak Genel Ayarlar
paneli (V62.Genel; 9 bölüm, mevcut ayar işlevlerini kullanır, yeni kayıt anahtarı yok), ayrı “Kullanım Koşulları ve Fikrî
Mülkiyet Hakları” belgesi (uygulama içi + web sayfası kullanim-kosullari.html). Gizlilik politikası METNİ DEĞİŞMEZ.

Çalıştırma (depo kökünden):  python3 tools/v62_14/build6214.py
Girdi : surumler/din-kulturu-platformu-v62.13.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_14/v6214.js + v6214.css (yeni), kosullar/govde.html (kullanım koşulları TEK KAYNAĞI),
        tools/v62_13/gizlilik/ (gizlilik politikası kaynağı aynen; web sayfaları alt bağlantılarla yeniden yazılır).
Çıktı : surumler/din-kulturu-platformu-v62.14.html, index.html, kullanim-kosullari.html, gizlilik.html, hesap-silme.html,
        yayin/gizlilik-sitesi/{index,hesap-silme,kullanim-kosullari}.html; tools/v62_14/.okunur/v62.14-okunur.html (depoya eklenmez).
HİÇBİR veri bloğu değişmez (derleme denetler).
Telif yılı tek yerde: tools/v62_14/v6214.js › V62.Genel.YIL (web sayfaları da buradan okur).
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.13.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.14.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.14-okunur.html')
V6213 = os.path.join(ROOT, 'tools', 'v62_13')
SURUM = 'V62.14'
GIZ_TARIH = '14 Aralık 2026'      # gizlilik politikası (metin değişmedi; yürürlük aynı)
KOSUL_TARIH = '14 Aralık 2026'    # kullanım koşulları ilk yürürlük
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.14' not in f]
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
GIZ0 = re.search(r'METIN: ("(?:[^"\\]|\\.)*")', h).group(1)   # gizlilik metni (değişmemeli)
rep('V31.VER="V62.13"', 'V31.VER="V62.14"', cnt=h.count('V31.VER="V62.13"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.13">', '<meta name="app-version" content="V62.14">', what='sürüm metaverisi')

# ================= 1) mevcut ayar bölümleri yeniden kullanılabilsin (kopya ayar sistemi kurulmaz) =================
rep("  /* ---------- bölümler ---------- */\n  const B = {};\n  B.alan",
    "  /* ---------- bölümler ---------- */\n  const B = A.B = {};   // V62.14: Genel Ayarlar aynı bölümleri kullanır\n  B.alan",
    what='V47 ayar bölümleri dışa açıldı (V47.Ayar.B)')
# ================= 2) geri tuşu: Genel Ayarlar kayıtları seçim ekranını kapatmasın =================
rep("    if (V42._uyeH && $id('uye39')) V39.secim(false);\n  });",
    "    if (V42._uyeH && $id('uye39') && !(history.state && (history.state.u42 || history.state.ga614))) V39.secim(false);   // V62.14\n  });",
    what='V42 geri dinleyicisi (ga614 kaydı)')

# ================= 3) kullanım koşulları metni + V62.14 modülü =================
JS = oku(HERE, 'v6214.js')
CSS = oku(HERE, 'v6214.css')
YIL = re.search(r"V62\.Genel = \{YIL: (\d{4}),", JS).group(1)
KG = oku(HERE, 'kosullar', 'govde.html')
for b in ('Bölüm A — Kullanım Koşulları', 'Bölüm B — Fikrî Mülkiyet ve Telif Hakları', '3. İzin verilmeyen kullanımlar', '4. Kullanıcının sorumlulukları',
          '5. Uygulamaya ait haklar', '6. Korumanın sınırları', '7. Üçüncü taraflara ait içerikler', 'münhasır bir hak iddia edilmez', 'ilgili hak sahiplerine aittir'):
    assert b in KG, ('kullanım koşullarında eksik', b)
for yasak in ('localStorage', 'sessionStorage', 'IndexedDB', 'editör', 'Google ile'):
    assert yasak not in KG, ('kullanım koşullarında olmaması gereken ifade', yasak)
assert '{{' not in KG.replace('{{GIZLILIK}}', '').replace('{{RAPOR}}', '').replace('{{YIL}}', '')
KG_APP = KG.replace('{{GIZLILIK}}', 'gizlilik.html').replace('{{RAPOR}}', '%%RAPOR%%').replace('{{YIL}}', YIL)
js_metin = json.dumps(KG_APP, ensure_ascii=False).replace('</', '<\\/')
assert JS.count("'%%KOSUL_METIN%%'") == 1 and JS.count("'%%KOSUL_TARIH%%'") == 1
# açık kaynak lisans metinleri (özgün metin; yazı tipleri V62.5'ten, pako npm paketi 1.0.11'den)
AYRAC = '\n\n' + '=' * 60 + '\n\n'
OFL_I, OFL_L = oku(ROOT, 'tools', 'v62_5', 'yazi', 'OFL-inter.txt'), oku(ROOT, 'tools', 'v62_5', 'yazi', 'OFL-literata.txt')
LIS = AYRAC.join([
    'Inter — ' + OFL_I.split('\n', 1)[0] + '\nLiterata — ' + OFL_L.split('\n', 1)[0] + '\n\nInter ve Literata yazı tipleri SIL Open Font License 1.1 ile lisanslanmıştır:\n\n' + OFL_I.split('\n', 2)[2].strip(),
    'pako 1.0.11 — MIT License\n\n' + oku(HERE, 'lisans', 'pako-LICENSE.txt').strip(),
    'pako 1.0.11 — zlib kaynaklı kod (Zlib License)\n\n' + oku(HERE, 'lisans', 'pako-zlib.txt').strip()])
for z in ('SIL OPEN FONT LICENSE Version 1.1', 'Permission is hereby granted, free of charge', 'This notice may not be removed or altered', 'The Inter Project Authors', 'The Literata Project Authors'):
    assert z in LIS, ('lisans metninde eksik', z)
assert JS.count("'%%LISANS%%'") == 1
JS = JS.replace("'%%LISANS%%'", json.dumps(LIS, ensure_ascii=False).replace('</', '<\\/'))
JS = JS.replace("'%%KOSUL_METIN%%'", js_metin).replace("'%%KOSUL_TARIH%%'", json.dumps(KOSUL_TARIH, ensure_ascii=False))
for x in (JS, CSS):
    assert '</script' not in x.lower() and '</style' not in x.lower()
rep('</head>', '<style id="v6214-css">' + CSS + '</style>\n</head>', what='V62.14 CSS (head sonu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + JS + '\n' + h[k:]
LOG.append('v6214 js (%d bayt), css (%d bayt); telif yılı %s' % (len(JS.encode()), len(CSS.encode()), YIL))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
assert re.search(r'METIN: ("(?:[^"\\]|\\.)*")', h).group(1) == GIZ0, 'gizlilik politikası metni değişti!'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|',
              "tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim'):
    assert yasak not in h, ('kaldırılan altyapı/özellik HTML içinde', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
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

# ================= web sayfaları (aynı adresler + yeni kullanim-kosullari.html) =================
b5 = oku(ROOT, 'tools', 'v62_5', 'build625.py')
STIL = re.search(r"STIL = '''(.*?)'''", b5, flags=re.S).group(1)
EK_STIL = '''<style>
nav.alt{margin:26px 0 0;padding:14px 0 0;border-top:1px solid var(--cizgi);font-size:.9rem;color:var(--soluk);display:flex;flex-wrap:wrap;gap:6px 14px}
nav.alt a[aria-current]{font-weight:700;text-decoration:none;color:var(--yazi)}
.kk-giris{background:var(--kart);border:1px solid var(--cizgi);border-left:4px solid var(--vurgu);border-radius:14px;padding:12px 18px}
section.kk-bolum{background:none;border:0;padding:0 2px;margin:30px 0 0}section.kk-bolum h2{font-size:.95rem;letter-spacing:.06em;text-transform:uppercase}
.kk-telif{text-align:center;color:var(--soluk);font-size:.9rem;margin-top:16px}
</style>'''
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
G13 = oku(V6213, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL))
S13 = oku(V6213, 'gizlilik', 'silme_govde.html')
RAPOR_WEB = f'<a href="mailto:{RAPOR}">{RAPOR}</a>'


def sayfa(baslik, aciklama, gv, tarih, adlar, simdi):
    AC = ' aria-current="page"'
    nav = ' · '.join(f'<a href="{u}"{AC if k == simdi else ""}>{a}</a>' for k, a, u in adlar)
    return f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik} — Din Kültürü ve Ahlak Bilgisi</title>
<meta name="description" content="{aciklama}">
<meta name="robots" content="index,follow">
{STIL}
{EK_STIL}
</head>
<body>
<main>
<h1>{baslik}</h1>
<p class="ust">Din Kültürü ve Ahlak Bilgisi — Dijital Öğrenme Platformu (Android uygulaması “Din Kültürü” ve web sürümü) · Yürürlük: {tarih} · Uygulama sürümü {SURUM[1:]}</p>
{gv}
<nav class="alt" aria-label="Belgeler">{nav}</nav>
</main>
</body>
</html>
'''


def yaz(yol, s):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'w', encoding='utf-8').write(s)


for kok, giz in ((ROOT, 'gizlilik.html'), (os.path.join(ROOT, 'yayin', 'gizlilik-sitesi'), 'index.html')):
    gu = giz if giz != 'index.html' else './'
    ADLAR = [('g', 'Gizlilik Politikası', gu), ('k', 'Kullanım Koşulları', 'kullanim-kosullari.html'), ('s', 'Hesap ve Veri Silme', 'hesap-silme.html')]
    yaz(os.path.join(kok, giz), sayfa('Gizlilik Politikası', 'Din Kültürü ve Ahlak Bilgisi öğrenme uygulamasının gizlilik politikası.',
                                      G13.replace('{{SILME}}', 'hesap-silme.html').replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 'g'))
    yaz(os.path.join(kok, 'hesap-silme.html'), sayfa('Hesap ve Veri Silme', 'Din Kültürü ve Ahlak Bilgisi uygulamasında verilerinizi silme.',
                                                     S13.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 's'))
    yaz(os.path.join(kok, 'kullanim-kosullari.html'), sayfa('Kullanım Koşulları ve Fikrî Mülkiyet Hakları',
                                                            'Din Kültürü ve Ahlak Bilgisi öğrenme uygulamasının kullanım koşulları ve fikrî mülkiyet hakları.',
                                                            KG.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB).replace('{{YIL}}', YIL), KOSUL_TARIH, ADLAR, 'k'))
for f in ('gizlilik.html', 'hesap-silme.html', 'kullanim-kosullari.html', 'yayin/gizlilik-sitesi/index.html', 'yayin/gizlilik-sitesi/hesap-silme.html', 'yayin/gizlilik-sitesi/kullanim-kosullari.html'):
    s = oku(ROOT, f)
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower(), ('web sayfasında kullanıcı adı/depo adı var', f)
    adresler = set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}', s))
    assert adresler == {RAPOR}, ('web sayfasında yalnız sorun bildirme adresi olmalı', f, adresler)
    assert PIN not in s
LOG.append('web: kullanim-kosullari.html (yeni) + gizlilik/hesap-silme (metin aynı, alt bağlantılar eklendi)')

print('V62.14 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
