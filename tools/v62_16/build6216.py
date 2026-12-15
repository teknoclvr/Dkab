"""V62.16'yı V62.15'ten üretir: öğretmen üst çubuğu + Android uygulamasına çocuklara uygun AdMob (yalnız TEST reklamı).

  • Öğretmen Modu üst çubuğunda uygulama adı yazısı gizlenir (amblem ve “Ana sayfa” erişilebilir adı kalır); dar ekranda ad,
    ses/arama/ayar simgelerinin altına taşıyordu.
  • V62.Reklam (v6216.js): Android'e yalnız {tur:'reklam', goster} bilgisi verir. goster:true yalnız Elmas ana sayfa, Altın ana
    ekranı ve mod seçim ekranında; ders, test, oyun, Kur'an/sureler-dualar, Merak, ayarlar, öğretmen, editör, açık pencere,
    klavye durumlarında false. Web sürümünde hiçbir şey yapmaz. Reklamın kendisi Android'de (Reklam.java).
  • Gizlilik: tek kaynak tools/v62_16/gizlilik/ (“Kısaca” + 9 başlık; yeni 5. bölüm “Reklamlar (yalnız Android uygulaması)”).
  • Kullanım koşulları: tek kaynak tools/v62_16/kosullar/govde.html (7. bölüme üçüncü taraf reklamları maddesi).
  • Uygulama hakkında: “reklam yoktur” cümlesi düzeltildi, “Reklamlar (Android uygulaması)” kartı.

Çalıştırma (depo kökünden):  python3 tools/v62_16/build6216.py
Girdi : surumler/din-kulturu-platformu-v62.15.html (değiştirilmez). Çıktı: surumler/…v62.16.html, index.html, web sayfaları.
HİÇBİR veri bloğu değişmez (müzik ve görsel dahil; derleme denetler).
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.15.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.16.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.16-okunur.html')
SURUM = 'V62.16'
AD = 'Din Kültürü Öğrenme Platformu'
GIZ_TARIH = '15 Aralık 2026'      # gizlilik politikası (V62.16 metni)
KOSUL_TARIH = '15 Aralık 2026'    # kullanım koşulları (V62.16 metni)
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.16' not in f]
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
rep('V31.VER="V62.15"', 'V31.VER="V62.16"', cnt=h.count('V31.VER="V62.15"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.15">', '<meta name="app-version" content="V62.16">', what='sürüm metaverisi')

# ================= 1) öğretmen üst çubuğu: uygulama adı yazısı gizli (amblem kalır) =================
# Elmas/öğretmen ortak üst çubuğu header.top > button.brand (amblem + ad metni). Öğretmen ekranında (body[data-ogrt37]) dar
# telefonda ad metni sağdaki simgelerin altına taşıyordu. V42'nin dar ekran yöntemiyle (font-size:0) yalnız metin gizlenir;
# düğme, amblem ve aria-label="Ana sayfa" aynen kalır. Elmas/Altın üst çubukları değişmez.
CSS_OG = ('body[data-ogrt37] header.top .brand{font-size:0;gap:0;flex:none;min-width:44px;justify-content:center}'
          'body[data-ogrt37] header.top .brand .logo{font-size:1rem}')

# ================= 2) gizlilik politikası (tek kaynak tools/v62_16/gizlilik) =================
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
G15 = oku(HERE, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL))
S15 = oku(HERE, 'gizlilik', 'silme_govde.html')
for t in ('Google ile', 'editör', 'Editör', 'Ekran görüntüsü ekle', 'sunucusuna gönder', 'Çevrimiçi sürüm', 'localStorage', 'sessionStorage', 'IndexedDB',
          'Uygulamanın sunucusu yoktur', 'hiçbir sunucuya bilgi gönderilmez', '“Din Kültürü”', 'Dijital Öğrenme Platformu',
          'reklam, satın alma', 'reklam ya da izleme hizmeti yoktur', 'reklamsız uygulama'):
    assert t not in G15 and t not in S15, ('gizlilik metninde olmaması gereken ifade', t)
GIZ_B = ('Kısaca', '1. Uygulama ve geliştirici bilgileri', '2. Hangi veriler işleniyor?', '3. Veriler nerede saklanıyor?', '4. İnternet bağlantısı ve içerik güncellemeleri',
         '5. Reklamlar (yalnız Android uygulaması)', '6. Sorun bildirimi ve e-posta ile iletişim', '7. Bildirimler ve izinler', '8. Verilerin saklanma süresi ve silinmesi',
         '9. Kullanıcı hakları ve iletişim')
assert re.findall(r'<h2>([^<]+)</h2>', G15) == list(GIZ_B), re.findall(r'<h2>([^<]+)</h2>', G15)
for z in ('cihazınızda saklanır', 'standart teknik bağlantı bilgilerini', 'YouTube\'a yalnız', 'ancak siz Gönder\'e dokunursanız', 'İçerik güncellemesi internet kullanır', AD,
          'kaldırıp yeniden kurmak', 'AdMob', 'Google Mobile Ads SDK', 'çocuklara yönelik', 'rıza yaşının altındaki kullanıcı', '“G” (genel izleyici)', 'IP adresi',
          'reklamla etkileşimler', 'tanılama bilgileri', 'Web sürümünde reklam', 'reklam kimliği iznini kaldırmıştır', 'yeniden pazarlama',
          'reklam alanı hiç görünmez', 'policies.google.com/technologies/partner-sites', 'Uygulama yaş sormaz'):
    assert z in G15, ('gizlilik metninde olması gereken ifade', z)
assert '{{' not in G15.replace('{{SILME}}', '').replace('{{RAPOR}}', '') and '{{' not in S15.replace('{{GIZLILIK}}', '').replace('{{RAPOR}}', '')
RAPOR_APP = '<a href="mailto:%%RAPOR%%">%%RAPOR%%</a>'
uyg = json.dumps(G15.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim').replace('{{RAPOR}}', RAPOR_APP),
                 ensure_ascii=False).replace('</', '<\\/')
GRE = re.compile(r'(const P = V62\.Gizlilik5 = \{URL: "[^"]*", METIN: )("(?:[^"\\]|\\.)*")(, TARIH: )("(?:[^"\\]|\\.)*")')
assert len(GRE.findall(h)) == 1, 'gizlilik metni bulunamadı'
h = GRE.sub(lambda m: m.group(1) + uyg + m.group(3) + json.dumps(GIZ_TARIH, ensure_ascii=True), h)
LOG.append('uygulama içi gizlilik metni (V62.16, Kısaca + 9 başlık, 5. bölüm reklamlar)')

# ================= 3) kullanım koşulları (tek kaynak tools/v62_16/kosullar) =================
JS14 = oku(ROOT, 'tools', 'v62_14', 'v6214.js')
YIL = re.search(r"V62\.Genel = \{YIL: (\d{4}),", JS14).group(1)
KG = oku(HERE, 'kosullar', 'govde.html')
for b in ('Bölüm A — Kullanım Koşulları', 'Bölüm B — Fikrî Mülkiyet ve Telif Hakları', '7. Üçüncü taraflara ait içerikler', 'münhasır bir hak iddia edilmez',
          'ilgili hak sahiplerine aittir', 'Yapay zekâ destekli içerikler', 'Lyria', 'ChatGPT', AD, 'Üçüncü taraf reklamları', 'AdMob',
          'önerildiği ya da onaylandığı anlamına gelmez', 'ilgili reklamverenler sorumludur'):
    assert b in KG, ('kullanım koşullarında eksik', b)
for yasak in ('localStorage', 'sessionStorage', 'IndexedDB', 'editör', 'Google ile', '“Din Kültürü”', 'Dijital Öğrenme Platformu', 'ticari lisans'):
    assert yasak not in KG, ('kullanım koşullarında olmaması gereken ifade', yasak)
KG_APP = KG.replace('{{GIZLILIK}}', 'gizlilik.html').replace('{{RAPOR}}', '%%RAPOR%%').replace('{{YIL}}', YIL)
KRE = re.compile(r'(const K = V62\.Kosullar = \{TARIH: )("(?:[^"\\]|\\.)*")(, METIN: )("(?:[^"\\]|\\.)*")')
assert len(KRE.findall(h)) == 1, 'kullanım koşulları metni bulunamadı'
h = KRE.sub(lambda m: m.group(1) + json.dumps(KOSUL_TARIH, ensure_ascii=False) + m.group(3) + json.dumps(KG_APP, ensure_ascii=False).replace('</', '<\\/'), h)
LOG.append('uygulama içi kullanım koşulları (V62.16)')

# ================= 4) Uygulama hakkında =================
rep('<li><b>Çevrimdışı çalışır:</b> Ders içerikleri uygulamanın içindedir. Hesap, giriş, reklam ve satın alma yoktur.</li>',
    '<li><b>Çevrimdışı çalışır:</b> Ders içerikleri uygulamanın içindedir. Hesap, giriş ve satın alma yoktur.</li>'
    '<li><b>Reklamlar:</b> Android uygulamasında yalnız ana ekranların altında ve mod seçim ekranında, “Reklam” etiketli küçük bir alan bulunur. Dersler, testler, oyunlar, Kur\'an-ı Kerim, sureler ve dualar ile Öğretmen Modu reklamsızdır. Web sürümünde reklam yoktur.</li>',
    what='Hakkında: çevrimdışı / reklam cümlesi')
rep('<li><b>Veriler cihazda:</b> Kayıtlarınız yalnız bu cihazda saklanır; geliştiriciye ya da bir sunucuya gönderilmez. İnternet yalnız ders içeriği güncellemesi, saat doğrulaması ve sizin açtığınız bağlantılar (YouTube, e-posta, dış siteler) için kullanılır.</li>',
    '<li><b>Veriler cihazda:</b> Kayıtlarınız yalnız bu cihazda saklanır; geliştiriciye, bir sunucuya ya da reklam hizmetine gönderilmez. İnternet yalnız ders içeriği güncellemesi, saat doğrulaması, sizin açtığınız bağlantılar (YouTube, e-posta, dış siteler) ve Android uygulamasında ana ekran reklamı için kullanılır.</li>',
    what='Hakkında: veriler cihazda cümlesi')
RK = ("    + kart('Reklamlar (Android uygulaması)', `<p>Android uygulamasında reklamlar <b>Google AdMob</b> (Google Mobile Ads SDK) ile gösterilir.</p>"
      "<ul class=\"ga614-l\"><li>Reklam istekleri <b>çocuklara yönelik</b> olarak işaretlenir; kişiselleştirilmiş reklam ve yeniden pazarlama yapılmaz, reklam kimliği kullanılmaz, reklam içeriği en fazla genel izleyici (G) düzeyindedir.</li>"
      "<li>Yalnız Elmas ve Altın ana ekranlarının altında ve mod seçim ekranında; tam ekran, geçiş ve ödüllü reklam yoktur.</li>"
      "<li>İnternet yoksa ya da reklam yüklenemezse alan görünmez; uygulama aynen çalışır.</li></ul>"
      "<p class=\"ga614-n\">Reklam hizmetinin işlediği bilgiler: Gizlilik politikası, 5. bölüm. Reklam içerikleri reklamverenlere aittir.</p>`, 'ga614-rk')\n")
rep("    + kart('Açık kaynak bileşenler',", RK + "    + kart('Açık kaynak bileşenler',", what='Hakkında: Reklamlar kartı')

# ================= 5) V62.16 modülü + CSS =================
JS = oku(HERE, 'v6216.js')
assert '</script' not in JS.lower()
for yasak in ('fetch(', 'XMLHttpRequest', 'sendBeacon', 'googlesyndication', 'doubleclick', 'adsbygoogle', 'localStorage', 'ca-app-pub'):
    assert yasak not in JS, ('v6216.js içinde olmaması gereken', yasak)
rep('</head>', '<style id="v6216-css">' + CSS_OG + '</style>\n</head>', what='V62.16 CSS (öğretmen üst çubuğu)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + JS + '\n' + h[k:]
LOG.append('v6216 js (%d bayt)' % len(JS.encode()))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
assert '/api/olay' not in h and '/api/altin/politika' not in h, 'kaldırılan analiz/politika istek kodu HTML içinde (son denetim)'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|',
              "tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim', 'sendBeacon'):
    assert yasak not in h, ('kaldırılan altyapı/özellik HTML içinde', yasak)
for yasak in ('googlesyndication', 'adsbygoogle', 'doubleclick.net', 'ca-app-pub-'):
    assert yasak not in h, ('HTML içinde web reklam kodu / reklam kimliği', yasak)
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

# ================= web sayfaları (aynı adresler) =================
b5 = oku(ROOT, 'tools', 'v62_5', 'build625.py')
STIL = re.search(r"STIL = '''(.*?)'''", b5, flags=re.S).group(1)
EK_STIL = '''<style>
nav.alt{margin:26px 0 0;padding:14px 0 0;border-top:1px solid var(--cizgi);font-size:.9rem;color:var(--soluk);display:flex;flex-wrap:wrap;gap:6px 14px}
nav.alt a[aria-current]{font-weight:700;text-decoration:none;color:var(--yazi)}
.kk-giris{background:var(--kart);border:1px solid var(--cizgi);border-left:4px solid var(--vurgu);border-radius:14px;padding:12px 18px}
section.kk-bolum{background:none;border:0;padding:0 2px;margin:30px 0 0}section.kk-bolum h2{font-size:.95rem;letter-spacing:.06em;text-transform:uppercase}
.kk-telif{text-align:center;color:var(--soluk);font-size:.9rem;margin-top:16px}
section.ozet{border-left:4px solid var(--vurgu)}
</style>'''
RAPOR_WEB = f'<a href="mailto:{RAPOR}">{RAPOR}</a>'


def sayfa(baslik, aciklama, gv, tarih, adlar, simdi):
    AC = ' aria-current="page"'
    nav = ' · '.join(f'<a href="{u}"{AC if k == simdi else ""}>{a}</a>' for k, a, u in adlar)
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
<p class="ust">{AD} (Android uygulaması ve web sürümü) · Yürürlük: {tarih} · Uygulama sürümü {SURUM[1:]}</p>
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


for kok, giz in ((ROOT, 'gizlilik.html'), (os.path.join(ROOT, 'yayin', 'gizlilik-sitesi'), 'index.html')):
    gu = giz if giz != 'index.html' else './'
    ADLAR = [('g', 'Gizlilik Politikası', gu), ('k', 'Kullanım Koşulları', 'kullanim-kosullari.html'), ('s', 'Hesap ve Veri Silme', 'hesap-silme.html')]
    yaz(os.path.join(kok, giz), sayfa('Gizlilik Politikası', f'{AD} uygulamasının gizlilik politikası.',
                                      G15.replace('{{SILME}}', 'hesap-silme.html').replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 'g'))
    yaz(os.path.join(kok, 'hesap-silme.html'), sayfa('Hesap ve Veri Silme', f'{AD} uygulamasında verilerinizi silme.',
                                                     S15.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB), GIZ_TARIH, ADLAR, 's'))
    yaz(os.path.join(kok, 'kullanim-kosullari.html'), sayfa('Kullanım Koşulları ve Fikrî Mülkiyet Hakları',
                                                            f'{AD} uygulamasının kullanım koşulları ve fikrî mülkiyet hakları.',
                                                            KG.replace('{{GIZLILIK}}', gu).replace('{{RAPOR}}', RAPOR_WEB).replace('{{YIL}}', YIL), KOSUL_TARIH, ADLAR, 'k'))
for f in ('gizlilik.html', 'hesap-silme.html', 'kullanim-kosullari.html', 'yayin/gizlilik-sitesi/index.html', 'yayin/gizlilik-sitesi/hesap-silme.html', 'yayin/gizlilik-sitesi/kullanim-kosullari.html'):
    s = oku(ROOT, f)
    assert 'thrclvr' not in s.lower() and 'github' not in s.lower(), ('web sayfasında kullanıcı adı/depo adı var', f)
    adresler = set(re.findall(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}', s))
    assert adresler == {RAPOR}, ('web sayfasında yalnız sorun bildirme adresi olmalı', f, adresler)
    assert PIN not in s and '“Din Kültürü”' not in s
LOG.append('web: gizlilik / hesap-silme / kullanim-kosullari (V62.16 metinleri, aynı adresler)')

print('V62.16 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
