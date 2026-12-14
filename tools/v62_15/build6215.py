"""V62.15'i V62.14'ten üretir: son denetim ve Google Play hazırlığı. YENİ ÖZELLİK YOK.

  • Ad tutarlılığı: uygulamanın tek adı “Din Kültürü Öğrenme Platformu” (Altın üst çubuğu, koridor, rehber, ses kaydı
    künyesi, amblem açıklaması, PWA adı, yedek dosyası açıklaması, sorun bildirimi e-postası, seçim ekranı üst satırı).
    Ders adı “Din Kültürü ve Ahlak Bilgisi” olarak geçtiği yerlerde (ders etiketi) aynen kalır.
  • Gizlilik politikası: tek kaynak artık tools/v62_15/gizlilik/ (“Kısaca” bölümü; cihazda saklama / içerik güncellemesi /
    teknik bağlantı bilgileri / YouTube / e-posta ayrımı; mutlak “hiçbir sunucu” ifadeleri gerçek işleyişe göre düzeltildi).
  • Kullanım koşulları: tek kaynak artık tools/v62_15/kosullar/govde.html (ad + yapay zekâ destekli içerikler maddesi).
  • Uygulama hakkında: “Yapay Zekâ Destekli İçerikler” kartı; “Veriler cihazda” cümlesi internet kullanımını da söyler.
  • Kullanılmayan analiz kodu: POST /api/olay ve /api/altin/politika istek kodları kaynaktan çıkarıldı; V61.Olcum sayaçları
    boş işlev (v6215.js). dk-olcum61 / dk-anon61 kayıtları SİLİNMEZ.

Çalıştırma (depo kökünden):  python3 tools/v62_15/build6215.py
Girdi : surumler/din-kulturu-platformu-v62.14.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
Çıktı : surumler/din-kulturu-platformu-v62.15.html, index.html, gizlilik.html, hesap-silme.html, kullanim-kosullari.html,
        yayin/gizlilik-sitesi/{index,hesap-silme,kullanim-kosullari}.html; tools/v62_15/.okunur/v62.15-okunur.html (depoya eklenmez).
HİÇBİR veri bloğu değişmez (derleme denetler). Müzik ve görsel blokları da veri bloğu sayılır: bayt bayt aynı kalır.
"""
import hashlib, html as H5, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.14.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.15.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.15-okunur.html')
SURUM = 'V62.15'
AD = 'Din Kültürü Öğrenme Platformu'
GIZ_TARIH = '14 Aralık 2026'      # gizlilik politikası (V62.15 metni)
KOSUL_TARIH = '14 Aralık 2026'    # kullanım koşulları (V62.15 metni)
RAPOR = '@'.join(['report.clvr', '.'.join(['gmail', 'com'])])
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.15' not in f]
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
rep('V31.VER="V62.14"', 'V31.VER="V62.15"', cnt=h.count('V31.VER="V62.14"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.14">', '<meta name="app-version" content="V62.15">', what='sürüm metaverisi')

# ================= 1) ad tutarlılığı (yalnız görünen metin; tasarım/sınıf adları aynı) =================
rep('</svg></span>Din Kültürü</button>', f'</svg></span>{AD}</button>', what='ad: eski üst çubuk')
rep('$.innerHTML=`<h1>Din Kültürü</h1>', f'$.innerHTML=`<h1>{AD}</h1>', what='ad: eski ana sayfa başlığı')
rep('artist:"Din Kültürü · Ders Atmosferi"', f'artist:"{AD} · Ders Atmosferi"', what='ad: medya oturumu (kilit ekranı) künyesi')
rep('<dd>Din Kültürü Platformu V31 ses üreticisi</dd>', f'<dd>{AD} ses üreticisi (V31)</dd>', what='ad: ses künyesi')
rep('alt="Din Kültürü Platformu amblemi"', f'alt="{AD} amblemi"', cnt=2, what='ad: amblem açıklaması')
rep('short_name:"Din Kültürü"', f'short_name:"{AD}"', what='ad: web uygulaması kısa adı')
rep('<span><b>Din Kültürü</b><small>', f'<span><b>{AD}</b><small>', cnt=3, what='ad: Altın üst çubuğu ve koridor')
rep('<p>Mevcut Din Kültürü öğrenme platformunu kullanmaya devam et.</p>', f"<p>{AD}'nu kullanmaya devam et.</p>", what='ad: V39 seçim kartı')
rep("{b: 'DKAB Öğrenme Platformu',", f"{{b: '{AD}',", what='ad: ilk açılış rehberi')
rep("aciklama: 'Din Kültürü uygulaması kişisel yedeği.", f"aciklama: '{AD} kişisel yedeği.", what='ad: yedek dosyası açıklaması (özete girmez)')
rep("ek('Uygulama', 'Din Kültürü ' + surum());", f"ek('Uygulama', '{AD} ' + surum());", what='ad: sorun bildirimi e-postası')
rep('<div class="o42-bas"><p class="uye39-k">Din Kültürü ve Ahlak Bilgisi</p>', f'<div class="o42-bas"><p class="uye39-k">{AD}</p>', what='ad: mod seçim ekranı üst satırı')
# Altın üst çubuğunda uzun ad dar ekranda taşmasın (yalnız metin kısaltma; düzen aynı)
CSS_AD = ('.p39-brand>span,.mk40>span{min-width:0}.p39-brand>span>b,.mk40>span>b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
          '@media (max-width:420px){.p39-brand>span>b,.mk40>span>b{white-space:normal;line-height:1.15;font-size:.92em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}}')

# ================= 2) gizlilik politikası (tek kaynak tools/v62_15/gizlilik) =================
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
G15 = oku(HERE, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL))
S15 = oku(HERE, 'gizlilik', 'silme_govde.html')
for t in ('Google ile', 'editör', 'Editör', 'Ekran görüntüsü ekle', 'sunucusuna gönder', 'Çevrimiçi sürüm', 'localStorage', 'sessionStorage', 'IndexedDB',
          'Uygulamanın sunucusu yoktur', 'hiçbir sunucuya bilgi gönderilmez', '“Din Kültürü”', 'Dijital Öğrenme Platformu'):
    assert t not in G15 and t not in S15, ('gizlilik metninde olmaması gereken ifade', t)
for b in ('Kısaca', '1. Uygulama ve geliştirici bilgileri', '2. Hangi veriler işleniyor?', '3. Veriler nerede saklanıyor?', '4. İnternet bağlantısı ve içerik güncellemeleri',
          '5. Sorun bildirimi ve e-posta ile iletişim', '6. Bildirimler ve izinler', '7. Verilerin saklanma süresi ve silinmesi', '8. Kullanıcı hakları ve iletişim'):
    assert f'<h2>{b}</h2>' in G15, ('gizlilik başlığı eksik', b)
for z in ('cihazınızda saklanır', 'standart teknik bağlantı bilgilerini', 'YouTube\'a yalnız', 'ancak siz Gönder\'e dokunursanız', 'İçerik güncellemesi internet kullanır', AD,
          'kaldırıp yeniden kurmak'):
    assert z in G15, ('gizlilik metninde olması gereken ifade', z)
assert '{{' not in G15.replace('{{SILME}}', '').replace('{{RAPOR}}', '') and '{{' not in S15.replace('{{GIZLILIK}}', '').replace('{{RAPOR}}', '')
RAPOR_APP = '<a href="mailto:%%RAPOR%%">%%RAPOR%%</a>'
uyg = json.dumps(G15.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim').replace('{{RAPOR}}', RAPOR_APP),
                 ensure_ascii=False).replace('</', '<\\/')
GRE = re.compile(r'(const P = V62\.Gizlilik5 = \{URL: "[^"]*", METIN: )("(?:[^"\\]|\\.)*")(, TARIH: )("(?:[^"\\]|\\.)*")')
assert len(GRE.findall(h)) == 1, 'gizlilik metni bulunamadı'
h = GRE.sub(lambda m: m.group(1) + uyg + m.group(3) + json.dumps(GIZ_TARIH, ensure_ascii=True), h)
LOG.append('uygulama içi gizlilik metni (V62.15, Kısaca + 8 başlık)')

# ================= 3) kullanım koşulları (tek kaynak tools/v62_15/kosullar) =================
JS14 = oku(ROOT, 'tools', 'v62_14', 'v6214.js')
YIL = re.search(r"V62\.Genel = \{YIL: (\d{4}),", JS14).group(1)
KG = oku(HERE, 'kosullar', 'govde.html')
for b in ('Bölüm A — Kullanım Koşulları', 'Bölüm B — Fikrî Mülkiyet ve Telif Hakları', '7. Üçüncü taraflara ait içerikler', 'münhasır bir hak iddia edilmez',
          'ilgili hak sahiplerine aittir', 'Yapay zekâ destekli içerikler', 'Lyria', 'ChatGPT', AD):
    assert b in KG, ('kullanım koşullarında eksik', b)
for yasak in ('localStorage', 'sessionStorage', 'IndexedDB', 'editör', 'Google ile', '“Din Kültürü”', 'Dijital Öğrenme Platformu', 'ticari lisans'):
    assert yasak not in KG, ('kullanım koşullarında olmaması gereken ifade', yasak)
KG_APP = KG.replace('{{GIZLILIK}}', 'gizlilik.html').replace('{{RAPOR}}', '%%RAPOR%%').replace('{{YIL}}', YIL)
KRE = re.compile(r'(const K = V62\.Kosullar = \{TARIH: )("(?:[^"\\]|\\.)*")(, METIN: )("(?:[^"\\]|\\.)*")')
assert len(KRE.findall(h)) == 1, 'kullanım koşulları metni bulunamadı'
h = KRE.sub(lambda m: m.group(1) + json.dumps(KOSUL_TARIH, ensure_ascii=False) + m.group(3) + json.dumps(KG_APP, ensure_ascii=False).replace('</', '<\\/'), h)
LOG.append('uygulama içi kullanım koşulları (V62.15)')

# ================= 4) Uygulama hakkında: yapay zekâ destekli içerikler =================
rep('<li><b>Veriler cihazda:</b> Kayıtlarınız yalnız bu cihazda saklanır; hiçbir sunucuya gönderilmez.</li>',
    '<li><b>Veriler cihazda:</b> Kayıtlarınız yalnız bu cihazda saklanır; geliştiriciye ya da bir sunucuya gönderilmez. İnternet yalnız ders içeriği güncellemesi, saat doğrulaması ve sizin açtığınız bağlantılar (YouTube, e-posta, dış siteler) için kullanılır.</li>',
    what='Hakkında: veriler cihazda cümlesi')
YZ = ("    + kart('Yapay Zekâ Destekli İçerikler', `<p>Uygulamadaki bazı müzik ve görseller yapay zekâ araçlarıyla oluşturulmuştur.</p>"
      "<ul class=\"ga614-l\"><li><b>Müzikler</b> (ses panelindeki “Müzikler”): Google Gemini uygulamasının müzik oluşturma özelliğiyle, <b>Lyria</b> modeli kullanılarak oluşturuldu. "
      "Üretimde geliştiricinin kişisel Google hesabındaki, öğrenci teklifiyle edinilmiş <b>Google AI Pro</b> aboneliği kullanıldı. "
      "Google'ın yapay zekâ ile üretilen seslere eklediği <b>SynthID</b> filigranını kaldırmaya yönelik bir işlem yapılmamıştır; uygulamadaki kopyalar yalnız dosya boyutu için sıkıştırılmıştır.</li>"
      "<li><b>Görseller</b> (mod seçim ekranındaki Elmas ve Altın kütüphane görselleri): <b>OpenAI ChatGPT</b> ile oluşturulan yapay zekâ görselleridir. "
      "</li></ul><p class=\"ga614-n\">Müzik ve görsellerin özgün dosyaları, üretim bilgisini taşıyan içerik kimlik bilgileriyle (C2PA) birlikte geliştiricide saklanmaktadır.</p>"
      "<p class=\"ga614-n\">Bu içerikler, oluşturuldukları hizmetlerin kullanım koşullarına tabidir. Ayrıntı: Kullanım koşulları, 7. bölüm.</p>`, 'ga614-yz')\n")
rep("    + kart('Açık kaynak bileşenler',", YZ + "    + kart('Açık kaynak bileşenler',", what='Hakkında: Yapay Zekâ Destekli İçerikler kartı')

# ================= 5) kullanılmayan analiz/sunucu istek kodu =================
CEK = re.search(r"  E\.cek = async function \(\) \{\n    const u = E\.adres\(\); if \(!u\) return \{ok: false, neden: 'sunucu yok'\};\n.*?\n  \};\n", h, flags=re.S)
assert CEK and '/api/altin/politika?k=' in CEK.group(0) and CEK.group(0).count('\n') < 12
rep(CEK.group(0), "  E.cek = async function () { return {ok: false, neden: 'sunucu yok'}; };   // V62.15: sunucudan politika okuma kodu kaldırıldı\n",
    what='V61 E.cek (GET /api/altin/politika) kaldırıldı')
KAY = re.search(r"    const u = E\.adres\(\), o = \(\(\) => \{ try \{ return V46\.Hesap\.oku\(\); \} catch \(x\) \{ return \{\}; \} \}\)\(\);\n    if \(u && o\.oturum\) \{\n.*?\n    \} else if \(u\) sun = \{[^\n]*\};\n", h, flags=re.S)
assert KAY and "method: 'PUT'" in KAY.group(0) and KAY.group(0).count('\n') < 12
rep(KAY.group(0), '    // V62.15: sunucuya yazma kodu kaldırıldı; karar yalnız bu cihazda.\n', what='V61 E.kaydet sunucu bölümü kaldırıldı')
GON = re.search(r"  O\.gonder = async function \(\) \{\n    const u = E\.adres\(\); if \(!u\) return \{ok: false, neden: 'sunucu yok'\};\n.*?\n    return O\._g;\n  \};\n", h, flags=re.S)
assert GON and "'/api/olay'" in GON.group(0) and GON.group(0).count('\n') < 16
rep(GON.group(0), "  O.gonder = async function () { return {ok: false, neden: 'ölçüm gönderimi yok'}; };   // V62.15: ölçüm gönderim kodu kaldırıldı\n",
    what='V61 O.gonder (POST /api/olay) kaldırıldı')
rep('(cihaz düzeyi, 120 gün). Sunucu adresi varsa son 3 gün POST /api/olay ile gönderilir (değerler toplanmaz, en büyüğü\n     alınır: yeniden gönderim çift saymaz).',
    '(cihaz düzeyi, 120 gün). V62.2\'den beri yazılmaz; V62.15\'te gönderim kodu kaldırıldı, sayaçlar boş işlev.',
    what='V61 açıklama satırı (ölçüm)')
rep('Sunucu bağlıyken sunucunun kendi saatiyle\n       tuttuğu günler esas alınır (POST /api/olay yanıtı).',
    '(V62.15: sunucu günü yok; gün = cihazın\n       yerel takvim günü + V62.Zaman doğrulaması.)', what='V61 açıklama satırı (sunucu günü)')
rep('gömülü (derlemede tools/v61/politika.json) · sunucu (adres varsa GET /api/altin/politika) · bu cihaz (editör, dk-altinpol61).',
    'gömülü (derlemede tools/v61/politika.json) · bu cihaz (editör, dk-altinpol61); V62.15: sunucu kaynağı kodu kaldırıldı.', what='V61 açıklama satırı (politika)')
for _p in ('/api/olay', '/api/altin/politika'):
    for _m in re.finditer(re.escape(_p), h): print('KALAN', _p, repr(h[_m.start() - 250:_m.start() + 80]))
assert '/api/olay' not in h and '/api/altin/politika' not in h, 'kaldırılan analiz/politika istek kodu HTML içinde'

# ================= 6) V62.15 modülü (ölçüm sayaçları boş işlev) + ad CSS'i =================
JS = oku(HERE, 'v6215.js')
assert '</script' not in JS.lower()
rep('</head>', '<style id="v6215-css">' + CSS_AD + '</style>\n</head>', what='V62.15 CSS (uzun ad kısaltma)')
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + JS + '\n' + h[k:]
LOG.append('v6215 js (%d bayt)' % len(JS.encode()))

# ================= denetimler =================
S1 = seeds(h)
assert S1 == SEED0, 'veri bloğu değişti!'
assert '/api/olay' not in h and '/api/altin/politika' not in h, 'kaldırılan analiz/politika istek kodu HTML içinde (son denetim)'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|',
              "tur: 'ekran-al'", "tur: 'ekran-sil'", 'S.ekranAl', 'Çevrimiçi sürümü aç', '<summary>Önceki bildirimlerim', 'sendBeacon'):
    assert yasak not in h, ('kaldırılan altyapı/özellik HTML içinde', yasak)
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
LOG.append('web: gizlilik / hesap-silme / kullanim-kosullari (V62.15 metinleri, aynı adresler)')

print('V62.15 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1), '| eski sürüm dosyaları değişmedi:', len(keep))
