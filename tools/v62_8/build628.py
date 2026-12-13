"""V62.8'i V62.7'den üretir: yerel veri mimarisi (sunucusuz çalışma, kişisel yedek), giriş sistemleri (öğrenci Google/misafir ve
editör e-posta + şifre ayrı; eski PIN göçü, e-posta/şifre normalleştirme, tanı), sınıf seçim ekranları (Elmas/Altın), Merak kartında
öğrenciye kaynak satırı yok, merkezi içerik yayını (imzalı, sürümlü paket + manifest; öğrenci güncellemesi; editör İçerik Yayınlama).

Çalıştırma (depo kökünden):  python3 tools/v62_8/build628.py
Girdi : surumler/din-kulturu-platformu-v62.7.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_8/icerik_ayar.json (içerik adresi + GENEL imza anahtarı; gizli bilgi yok),
        icerik/manifest.json + icerik/v/<n>.json (varsa: yayındaki son paket uygulamaya gömülür = taban sürüm),
        tools/v62_8/gizlilik/*.html (politika tek kaynağı, V62.8'den beri burada).
Çıktı : surumler/din-kulturu-platformu-v62.8.html ve index.html; tools/v62_8/.okunur/v62.8-okunur.html (depoya eklenmez);
        gizlilik.html, hesap-silme.html, yayin/gizlilik-sitesi/.
Ders içerikleri, kazanımlar, onay durumları, editör hesabı özeti ve editör şifre kaydı değişmez.
"""
import base64, hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.7.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.8.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.8-okunur.html')
SURUM, TARIH = 'V62.8', '13 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.8' not in f]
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
rep('V31.VER="V62.7"', 'V31.VER="V62.8"', cnt=h.count('V31.VER="V62.7"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.7">', '<meta name="app-version" content="V62.8">', what='sürüm metaverisi')

# --- V62.6 EV.uygula: gömülü merkez paketinin değiştirdiği kayıtların özgün hâli saklanır (V62.8 indirilen paket önce bunları geri koyar) ---
rep("      const f = k.fields || {};\n      ED.FIELDS[c].forEach((a) => { if (Object.prototype.hasOwnProperty.call(f, a) && f[a] !== null) r[a] = f[a]; });",
    "      const f = k.fields || {};\n      EV.ilk = EV.ilk || {}; if (!EV.ilk[c + '|' + k.id]) EV.ilk[c + '|' + k.id] = JSON.parse(JSON.stringify(r));\n      ED.FIELDS[c].forEach((a) => { if (Object.prototype.hasOwnProperty.call(f, a) && f[a] !== null) r[a] = f[a]; });",
    what='EV.uygula: özgün kayıt saklanır')

# --- merkezi içerik: ayar bloğu + taban paket ---
AY = json.load(open(os.path.join(HERE, 'icerik_ayar.json'), encoding='utf-8'))
assert AY['adres'] == '' or re.fullmatch(r'https://[a-z0-9.-]+(/[A-Za-z0-9._~/-]*)?/', AY['adres']), 'içerik adresi yalnız https:// ve / ile biter'
for a in AY['anahtarlar']:
    assert set(a) == {'kty', 'crv', 'x', 'y', 'kid'} and a['kty'] == 'EC' and a['crv'] == 'P-256', 'yalnız GENEL anahtar (x, y) gömülebilir'
ab = json.dumps({k: AY[k] for k in ('adres', 'aralikSaat', 'enBuyukBayt', 'anahtarlar')}, ensure_ascii=False, separators=(',', ':'))
rep('<script type="application/json" id="seed-curriculum">', '<script type="application/json" id="seed-icerik628">' + ab + '</script>\n<script type="application/json" id="seed-curriculum">', what='içerik güncelleme ayarı (adres + genel anahtar)')
MF = os.path.join(ROOT, 'icerik', 'manifest.json')
if os.path.exists(MF):
    import subprocess
    out = subprocess.run(['node', os.path.join(HERE, 'yayinla.js'), '--dogrula'], capture_output=True, text=True, cwd=ROOT)
    assert out.returncode == 0, ('icerik/ doğrulanamadı', out.stdout, out.stderr)
    G = json.loads(json.load(open(MF, encoding='utf-8'))['govde'])
    P = json.load(open(os.path.join(ROOT, 'icerik', G['paket']), encoding='utf-8'))
    TB = {'v': 1, 'surum': P['surum'], 't': P['tarih'], 'kaynak': 'icerik/' + G['paket'], 'aciklama': 'Derlemede gömülen son merkezi içerik paketi (taban sürüm).', 'kayitlar': P['kayitlar']}
else:
    TB = dict(json.load(open(os.path.join(ROOT, 'tools', 'v62_6', 'yayin626.json'), encoding='utf-8')), surum=0)
m = re.search(r'<script type="application/json" id="seed-yayin626">(.*?)</script>', h, flags=re.S)
assert m, 'seed-yayin626 yok'
h = h[:m.start(1)] + json.dumps(TB, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + h[m.end(1):]
LOG.append('taban merkezi paket: sürüm %d, %d kayıt' % (TB['surum'], len(TB['kayitlar'])))

# --- gizlilik metni (tek kaynak tools/v62_8/gizlilik) ---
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


G5, _ = govde(os.path.join(ROOT, 'tools', 'v62_7'))
GOVDE, SILME = govde(HERE)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
rep('METIN: ' + uyg(G5) + ',', 'METIN: ' + uyg(GOVDE) + ',', what='uygulama içi gizlilik metni')

# --- kod ---
js = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() + '\n' for f in ('v628_denetim.js', 'v628_yerel.js', 'v628_icerik.js', 'v628_giris.js', 'v628_sinif.js'))
assert '</script' not in js.lower()
css = open(os.path.join(HERE, 'v628.css'), encoding='utf-8').read()
assert '</style' not in css.lower()
rep('</head>', '<style id="v628-css">' + css + '</style>\n</head>', what='V62.8 CSS (head sonu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v628 js eklendi (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

yeni = seeds(h)
assert yeni.pop('seed-icerik628', None) is not None
yeni.pop('seed-yayin626'); SEED0.pop('seed-yayin626')
assert yeni == SEED0, 'veri/müzik/görsel/tema blokları değişti!'
assert re.findall(r"YONETICI: \[([^\]]*)\]", h) == YON0, 'editör hesabı özeti değişti!'
PIN = re.search(r"assert '(\d{6})' not in h", open(os.path.join(ROOT, 'tools', 'v62_6', 'build626.py'), encoding='utf-8').read()).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
assert 'PRIVATE KEY' not in h and '"d":' not in ab, 'özel anahtar HTML içinde!'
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
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_8/gizlilik)')

print('V62.8 paketli:', len(p.encode('utf-8')), 'bayt')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
