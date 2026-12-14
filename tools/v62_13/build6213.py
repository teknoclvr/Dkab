"""V62.13'ü V62.12'den üretir: sorun bildirme sadeleştirme (bildirim geçmişi ve ekran görüntüsü kaldırıldı), gizlilik politikası
yeniden yazıldı (uygulama içinde çevrimdışı; “Çevrimiçi sürümü aç” bağlantısı kaldırıldı), Öğretmen Modu'nda öğretmenin kendi
yıllık plan dosyalarını ekleme ve yönetme (V62.OgYP).

Çalıştırma (depo kökünden):  python3 tools/v62_13/build6213.py
Girdi : surumler/din-kulturu-platformu-v62.12.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_12/v6212.js + v6212.css (HTML içindeki V62.12 bloğunu bulmak için), tools/v62_13/v6213_sorun.js/.css (yerine
        geçen), v6213_ogyp.js/.css (yeni), gizlilik/ (politika TEK KAYNAĞI artık burada).
Çıktı : surumler/din-kulturu-platformu-v62.13.html, index.html, gizlilik.html, hesap-silme.html, yayin/gizlilik-sitesi/;
        tools/v62_13/.okunur/v62.13-okunur.html (depoya eklenmez).
HİÇBİR veri bloğu değişmez (derleme denetler). Çevrimiçi gizlilik sayfaları silinmez; yeniden yazılır (Play Console adresi aynı).
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.12.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.13.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.13-okunur.html')
V6212 = os.path.join(ROOT, 'tools', 'v62_12')
SURUM, TARIH = 'V62.13', '14 Aralık 2026'
# Sorun bildirme adresi (kullanıcının belirlediği; gizli değildir). Parçalardan kurulur: HTML'de düz adres aranır ve bulunmamalıdır.
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.13' not in f]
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
rep('V31.VER="V62.12"', 'V31.VER="V62.13"', cnt=h.count('V31.VER="V62.12"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.12">', '<meta name="app-version" content="V62.13">', what='sürüm metaverisi')

# ================= 1) sorun bildirme: V62.12 bloğu yerine V62.13 =================
js12, css12 = oku(V6212, 'v6212.js'), oku(V6212, 'v6212.css')
js13, css13 = oku(HERE, 'v6213_sorun.js'), oku(HERE, 'v6213_sorun.css')
for x in (js13, css13):
    assert '</script' not in x.lower() and '</style' not in x.lower()
rep(js12, js13, what='V62.Sorun (geçmiş ve ekran görüntüsü kaldırıldı)')
rep('<style id="v6212-css">' + css12 + '</style>', '<style id="v6212-css">' + css13 + '</style>', what='V62.12 CSS (ekran görüntüsü kuralları çıkarıldı)')

# ================= 2) gizlilik metni (tek kaynak tools/v62_13/gizlilik) =================
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EPI = AYAR.get('iletisimEposta', '').strip()
assert EPI == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EPI), 'iletisimEposta biçimi geçersiz'
# V62.12 metnini HTML içinde bulmak için V62.12 derlemesindeki aynı değerler
ILT12 = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
         'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi; uygulama içinden <b>Sorun bildir</b> düğmesiyle de ulaşabilirsiniz.')


def govde(kok, ilt):
    g = oku(kok, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ilt)
    s = oku(kok, 'gizlilik', 'silme_govde.html').replace('{{ILETISIM}}', ilt)
    return g, s


def uyg(g):
    return json.dumps(g.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim'), ensure_ascii=False).replace('</', '<\\/')


G12, _ = govde(V6212, ILT12)
G13, S13 = govde(HERE, '')
for t in ('Google ile', 'editör', 'Editör', 'Ekran görüntüsü ekle', 'sunucusuna gönder', 'Çevrimiçi sürüm', 'localStorage', 'sessionStorage', 'IndexedDB'):
    assert t not in G13 and t not in S13, ('gizlilik metninde kaldırılması istenen ifade', t)
for b in ('1. Uygulama ve geliştirici bilgileri', '2. Hangi veriler işleniyor?', '3. Veriler nerede saklanıyor?', '4. İnternet bağlantısı ve içerik güncellemeleri',
          '5. Sorun bildirimi ve e-posta ile iletişim', '6. Bildirimler ve izinler', '7. Verilerin saklanma süresi ve silinmesi', '8. Kullanıcı hakları ve iletişim'):
    assert f'<h2>{b}</h2>' in G13, ('gizlilik başlığı eksik', b)
# uygulama içinde adres çalışma anında V62.Sorun.alici()'dan yazılır (HTML'de düz adres olmasın)
RAPOR_APP = '<a href="mailto:%%RAPOR%%">%%RAPOR%%</a>'
RAPOR_WEB = f'<a href="mailto:{RAPOR}">{RAPOR}</a>'
assert '{{' not in G13.replace('{{SILME}}', '').replace('{{RAPOR}}', '') and '{{' not in S13.replace('{{GIZLILIK}}', '').replace('{{RAPOR}}', '')
rep('METIN: ' + uyg(G12) + ',', 'METIN: ' + uyg(G13.replace('{{RAPOR}}', RAPOR_APP)) + ',', what='uygulama içi gizlilik metni (V62.13, 8 başlık)')
rep('TARIH: "7 Aral\\u0131k 2026"', 'TARIH: "14 Aral\\u0131k 2026"', what='gizlilik yürürlük tarihi (uygulama içi)')
# “Çevrimiçi sürümü aç” bağlantısı kaldırıldı; politika internetsiz okunur. (Çevrimiçi sayfa ve Play Console adresi duruyor.)
rep('''<p class="small g625-alt">${P.URL ? `<a class="g625-dis" href="${esc(P.URL)}" target="_blank" rel="noopener">Çevrimiçi sürümü aç</a>` : ''}</p></div>`''',
    '''</div>`''', what='gizlilik penceresi: çevrimiçi bağlantı kaldırıldı')
rep('${P.METIN}', "${String(P.METIN).split('%%RAPOR%%').join(esc((V62.Sorun && V62.Sorun.alici) ? V62.Sorun.alici() : 'Sorun bildir formundaki adres'))}",
    what='gizlilik penceresi: iletişim adresi')
rep('''bağlantıları önce uygulama içinde açılır (internetsiz de okunur); pencerede “Çevrimiçi sürümü aç” bağlantısı derlemedeki
     adrese (tools/v62_5/ayar.json › gizlilikUrl) gider. Adres değişirse V62.Hizmet.GIZLILIK_URL de değişir.''',
    '''bağlantıları uygulama içinde açılır (internetsiz de okunur). V62.13: pencerede çevrimiçi sürüm bağlantısı yok; çevrimiçi
     sayfa (tools/v62_5/ayar.json › gizlilikUrl, Play Console) ayrıca yayında kalır. Adres değişirse V62.Hizmet.GIZLILIK_URL de değişir.''',
    what='V62.5 açıklaması güncellendi')

# ================= 3) öğretmen yıllık plan dosyaları =================
cssy = oku(HERE, 'v6213_ogyp.css')
jsy = oku(HERE, 'v6213_ogyp.js')
assert '</style' not in cssy.lower() and '</script' not in jsy.lower()
rep('</head>', '<style id="v6213-css">' + cssy + '</style>\n</head>', what='V62.13 CSS (head sonu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + jsy + '\n' + h[k:]
LOG.append('v6213_ogyp js (%d bayt), css (%d bayt)' % (len(jsy.encode()), len(cssy.encode())))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|'):
    assert yasak not in h, ('kaldırılan altyapı HTML içinde', yasak)
for yasak in ("tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'sb612-cek', 'Ekran görüntüsü ekle', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim'):
    assert yasak not in h, ('V62.13\'te kaldırılan özellik HTML içinde', yasak)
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

# ================= gizlilik sayfaları (web; aynı adreslerde kalır) =================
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
    yaz(os.path.join(kok, giz), sayfa('Gizlilik Politikası', 'Din Kültürü ve Ahlak Bilgisi öğrenme uygulamasının gizlilik politikası.',
                                      G13.replace('{{SILME}}', sil).replace('{{RAPOR}}', RAPOR_WEB)))
    yaz(os.path.join(kok, sil), sayfa('Hesap ve Veri Silme', 'Din Kültürü ve Ahlak Bilgisi uygulamasında verilerinizi silme.',
                                      S13.replace('{{GIZLILIK}}', giz if giz != 'index.html' else './').replace('{{RAPOR}}', RAPOR_WEB)))
for s in (oku(ROOT, 'gizlilik.html'), oku(ROOT, 'yayin', 'gizlilik-sitesi', 'index.html'), oku(ROOT, 'hesap-silme.html')):
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower(), 'gizlilik sayfasında kullanıcı adı/depo adı var'
    adresler = set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}', s))
    assert adresler == {RAPOR}, ('gizlilik sayfasında yalnız sorun bildirme adresi olmalı', adresler)
    assert 'Çevrimiçi sürüm' not in s
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_13/gizlilik; aynı adresler)')

print('V62.13 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
