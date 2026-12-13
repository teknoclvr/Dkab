"""V62.7'yi V62.6'dan üretir: DKAB Merak Köşesi (günde bir merak sorusu; Android devam eden bildirim + uygulama içi keşif).

Çalıştırma (depo kökünden):  python3 tools/v62_7/build627.py
Girdi : surumler/din-kulturu-platformu-v62.6.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_7/merak627_sorular.json (soru havuzu tek kaynağı), merak627_kararlar.json (editör kararları),
        tools/v62_7/gizlilik/*.html (politika tek kaynağı, V62.7'den beri burada).
Çıktı : surumler/din-kulturu-platformu-v62.7.html ve index.html; tools/v62_7/.okunur/v62.7-okunur.html (depoya eklenmez);
        tools/v62_7/merak627_denetim.md (soru havuzu denetim raporu); gizlilik.html, hesap-silme.html, yayin/gizlilik-sitesi/.

V62.7 (ders içerikleri, kazanımlar, onay durumları, editör hesabı değişmez):
  • seed-merak627   soru havuzu: her cevap ders kitabı anlatımından (doğrulama kodu g, V45 sınıfı A) ya da Sureler ve Dualar
                    mealinden BİREBİR parçalar; tutmayan, riskli ya da editörün reddettiği soru yayımlanmaz (y:0). Günlük sıra derlemede.
                    Android derlemesi (app/build.gradle.kts) aynı bloğu assets/merak627.json olarak çıkarır (bildirim aynı kaynaktan).
  • v627_merak.js   V62.Merak: günün sorusu (Android'de uygulamanın seçimi), ana sayfa Keşif kartı, dokununca konu + Merak kartı
                    ya da keşif ekranı (merak627), Ayarlar › Bildirimler bölümü, editör denetim ekranı (V38 k:'merak627').
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
sys.path.insert(0, HERE)
import paket513  # noqa: E402
import merak627  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.6.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.7.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.7-okunur.html')
SURUM, TARIH = 'V62.7', '13 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.7' not in f]
md = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()
keep = {f: md(f) for f in OLD}
h = paket513.ac(open(SRC, encoding='utf-8').read())
LOG = []


def rep(a, b, cnt=1, what=''):
    global h
    n = h.count(a)
    assert n == cnt, (what, n, a[:140])
    h = h.replace(a, b)
    LOG.append(f'{what}: {n} yer')


def seeds(s):
    return {m.group(1): hashlib.sha256(m.group(2).encode()).hexdigest()
            for m in re.finditer(r'<script type="(?:application/json|text/plain)" id="([^"]+)">(.*?)</script>', s, flags=re.S)}


SEED0 = seeds(h)
YON0 = re.findall(r"YONETICI: \[([^\]]*)\]", h)
assert len(YON0) == 1, 'T.YONETICI bulunamadı'
rep('V31.VER="V62.6"', 'V31.VER="V62.7"', cnt=h.count('V31.VER="V62.6"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.6">', '<meta name="app-version" content="V62.7">', what='sürüm metaverisi')

# --- DKAB Merak Köşesi soru havuzu (kaynak denetimiyle) ---
MB, RAPOR = merak627.uret(h)
L = MB['liste']
assert len({q['id'] for q in L}) == len(L), 'merak: yinelenen kimlik'
assert all(re.fullmatch(r'MK-[A-Z0-9]{1,8}', q['id']) for q in L), 'merak: kimlik biçimi (Android yalnız MK-… kabul eder)'
YAY = [q for q in L if q['y'] == 1]
assert len(YAY) >= 60, ('merak: yayındaki soru az', len(YAY))
assert all(not q.get('sorun') for q in YAY), 'merak: sorunlu soru yayında!'
mblok = json.dumps(MB, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
rep('<script type="application/json" id="seed-curriculum">', '<script type="application/json" id="seed-merak627">' + mblok + '</script>\n<script type="application/json" id="seed-curriculum">', what='Merak Köşesi soru havuzu (%d soru, %d yayında)' % (len(L), len(YAY)))
open(os.path.join(HERE, 'merak627_denetim.md'), 'w', encoding='utf-8').write(RAPOR)

# --- gizlilik metni (tek kaynak tools/v62_7/gizlilik) ---
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EPI = AYAR.get('iletisimEposta', '').strip()
assert EPI == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EPI), 'iletisimEposta biçimi geçersiz'
ILT = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
       'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi.')


def govde(kok):
    g = open(os.path.join(kok, 'gizlilik', 'govde.html'), encoding='utf-8').read().replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ILT)
    s = open(os.path.join(kok, 'gizlilik', 'silme_govde.html'), encoding='utf-8').read().replace('{{ILETISIM}}', ILT)
    return g, s


def uyg(g):
    return json.dumps(g.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim'), ensure_ascii=False).replace('</', '<\\/')


G5, _ = govde(os.path.join(ROOT, 'tools', 'v62_6'))
GOVDE, SILME = govde(HERE)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
rep('METIN: ' + uyg(G5) + ',', 'METIN: ' + uyg(GOVDE) + ',', what='uygulama içi gizlilik metni')

# --- kod ---
js = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() + '\n' for f in ('v627_merak.js',))
assert '</script' not in js.lower()
css = open(os.path.join(HERE, 'v627.css'), encoding='utf-8').read()
assert '</style' not in css.lower()
rep('</head>', '<style id="v627-css">' + css + '</style>\n</head>', what='V62.7 CSS (head sonu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v627 js eklendi (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

yeni = seeds(h)
assert yeni.pop('seed-merak627', None) is not None
assert yeni == SEED0, 'veri/müzik/görsel/tema blokları değişti!'
assert re.findall(r"YONETICI: \[([^\]]*)\]", h) == YON0, 'editör hesabı özeti değişti!'
PIN = re.search(r"assert '(\d{6})' not in h", open(os.path.join(ROOT, 'tools', 'v62_6', 'build626.py'), encoding='utf-8').read()).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# --- gizlilik sayfaları (web), V62.5 ile aynı biçim ---
sys.argv = [sys.argv[0]]
b5 = open(os.path.join(ROOT, 'tools', 'v62_5', 'build625.py'), encoding='utf-8').read()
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
for s in (open(os.path.join(ROOT, 'gizlilik.html'), encoding='utf-8').read(), open(os.path.join(ROOT, 'yayin', 'gizlilik-sitesi', 'index.html'), encoding='utf-8').read()):
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower() and not re.search(r'@gmail\.com', s), 'gizlilik sayfasında kullanıcı adı/kişisel adres var'
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_7/gizlilik)')

print('V62.7 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
