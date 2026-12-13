"""V62.9'u V62.8'den üretir: uygulama sadeleştirme (giriş/hesap/editör/sunucu altyapısı kaldırıldı), misafir profili + takma ad +
sınıf (ilk açılış tanışma ekranı), eski verinin misafir profiline kayıpsız geçişi, Altın Mod yeniden açık, Elmas sınıf kartlarının
renkleri, içerik havuzundaki tamamlanmış kayıtların yayımlanması, Profilim'de yedekle / geri yükle.

Çalıştırma (depo kökünden):  python3 tools/v62_9/build629.py
Girdi : surumler/din-kulturu-platformu-v62.8.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_9/*.js, v629.css; tools/v62_8/v628_denetim.js, v628_sinif.js, v628.css (yalnız kullanılan bölümleri);
        tools/v62_9/gizlilik/*.html (politika TEK KAYNAĞI, V62.9'dan beri burada).
Çıktı : surumler/din-kulturu-platformu-v62.9.html ve index.html; tools/v62_9/.okunur/v62.9-okunur.html (depoya eklenmez);
        gizlilik.html, hesap-silme.html, yayin/gizlilik-sitesi/.
Veri blokları (müfredat, ilişkiler, sureler-dualar, yıllık plan, oyun, Merak, müzik, görsel) DEĞİŞMEZ. Yayımlama derlemede veriye
yazılmaz: uygulama açılırken SEED kayıtlarının durum alanı bellekte ayarlanır (aşağıda, “içerik yayımlama”).
"""
import hashlib, html as H5, json, os, re, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
V628 = os.path.join(ROOT, 'tools', 'v62_8')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
import paket513  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.8.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.9.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.9-okunur.html')
SURUM, TARIH = 'V62.9', '13 Aralık 2026'
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.9' not in f]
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


IS = re.compile(r'^/\* (?:=+ V[0-9]|===== V)', flags=re.M)


def bolum(bas, yeni=None, what=''):
    """'/* ===================== <bas>' ile başlayan bölümü bir sonraki bölüm işaretine kadar çıkarır (ya da yeni ile değiştirir)."""
    global h
    a = '/* ===================== ' + bas
    assert h.count(a) == 1, ('bölüm işareti', bas, h.count(a))
    i = h.index(a)
    m = IS.search(h, i + len(a))
    assert m, ('bölüm sonu yok', bas)
    eski = h[i:m.start()]
    assert '<script' not in eski and '</script' not in eski and '<style' not in eski
    h = h[:i] + (yeni + '\n\n' if yeni is not None else '/* ===================== ' + bas.split(':')[0] + ': V62.9\'da kaldırıldı ===================== */\n\n') + h[m.start():]
    LOG.append(f'{what or bas[:40]}: {"değiştirildi" if yeni is not None else "kaldırıldı"} ({len(eski.encode())} bayt)')


def oku(*p):
    return open(os.path.join(*p), encoding='utf-8').read()


SEED0 = seeds(h)
rep('V31.VER="V62.8"', 'V31.VER="V62.9"', cnt=h.count('V31.VER="V62.8"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.8">', '<meta name="app-version" content="V62.9">', what='sürüm metaverisi')

# ---------------- 1) giriş / hesap / editör / sunucu altyapısı ----------------
bolum('V46.0: hesap', oku(HERE, 'v629_hesap46.js'), 'V46 hesap → yerel (Google/sunucu yok, birleştirme aynen)')
bolum('V51.1: Editör Onay Alanı — toplu işlemler', None, 'V51.1 editör toplu işlemleri')
bolum("V51.5: editör PIN'i", None, 'V51.5 editör PIN')
bolum('V51.6: Android uygulamasında (APK) Google ile giriş', oku(HERE, 'v629_android.js'), 'V51.6 → yalnız V51.Android.mi')
bolum('V51.8: Altın Mod geçici olarak kapalı', oku(HERE, 'v629_altin.js'), 'V51.8 Altın kilidi → Altın açık')
bolum('V51.9: Yönetici girişi', None, 'V51.9 yönetici girişi')
bolum('V62.5 (erken)', None, 'V62.5 erken giriş işareti')
bolum('V52.0: Sunucusuz Google ile giriş', None, 'V52.0 Google')
bolum('V52.1: Telefondaki Google hesabıyla giriş', None, 'V52.1 hesap seçici')
bolum('V52.2: Tek yönetici', None, 'V52.2 tek yönetici + Android bulut yedeği')
bolum('V52.3: Ayrı giriş ekranı', None, 'V52.3 giriş ekranı')
# misafir geçişi V53 hesap kasasından ÖNCE çalışmalı
rep('/* ===================== V53.0 (1/3):', oku(HERE, 'v629_gecis.js') + '\n\n/* ===================== V53.0 (1/3):', what='V62.Gecis (V53 öncesi)')
rep("  if (typeof V46 === 'undefined' || !V46.Hesap || !window.V52) return;", "  if (typeof V46 === 'undefined' || !V46.Hesap) return;", what='V53 (1/3): V52 koşulu')
bolum('V61.0 (3/4): editör', None, 'V61 editör Altın Mod Yönetimi / İstatistikler')
bolum('V62.1 (2/2): DKAB sunucusuna bağlanma', oku(HERE, 'v629_hizmet.js'), 'V62.1 hizmet → yerel silme')
bolum('V62.5: Doğrulanmış Google girişi', None, 'V62.5 Google')
bolum('V62.6: Editör girişi', None, 'V62.6 editör girişi')
for b in ('V62.8: Merkezi içerik paketi', 'V62.8: Yerel veri mimarisi', 'V62.8: Merkezi içerik yayını', 'V62.8: Giriş sistemleri', 'V62.8: Sınıf seçim ekranları'):
    bolum(b, None, b)   # yeniden eklenir (aşağıda), giriş kaldırıldı

# ---------------- 2) V62.2 dondurma kaldırılır: ilerleme ve test sonuçları yine cihazda saklanır ----------------
rep("  S.DK2 = ['prog', 'cards', 'wrong', 'mt', 'tests', 'gscore', 'ghist'];", "  S.DK2 = []; /* V62.9: ilerleme, test, kart ve oyun puanları yeniden yalnız bu cihazda saklanır */", what='V62.2 dk2 dondurma kaldırıldı')
rep("  S.ILR = ['t', 'z'];", "  S.ILR = []; /* V62.9 */", what='V62.2 dk-ilerleme39 dondurma kaldırıldı')

# ---------------- 3) içerik yayımlama (bellekte; veri bloğu değişmez) ----------------
YAYIN = r'''
/* V62.9 içerik yayımlama: editör onay akışı kaldırıldı. Tamamlanmış (boş olmayan) konu, soru ve kartlar YAYINDA sayılır; boş/eksik
   kayıtların durumu DEĞİŞMEZ (sessizce yayımlanmaz, sayıları window.V629Y'de). Reddedilen / yayından kaldırılan / arşivlenen kayıtlara dokunulmaz.
   Kimlik, kaynak, kazanım eşleşmesi ve içerik alanları aynen kalır; yalnız status alanı bellekte değişir. */
(function(){var Y=window.V629Y={v:1,konu:{y:0,b:0},soru:{y:0,b:0},kart:{y:0,b:0},bos:[]},ACIK={draft:1,review:1,taslak:1,incelemede:1,'':1};
function d(v){return v==null||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length)}
function uy(r){return r&&!r.archived&&ACIK[r.status==null?'':String(r.status)]}
function yap(L,k,tam){(L||[]).forEach(function(r){if(!uy(r))return;if(tam(r)){r.status='published';Y[k].y++;}else{Y[k].b++;Y.bos.push(r.id);}});}
try{yap(SEED["data/topics.json"],'konu',function(r){return !d(r.title)&&!d(r.sections);});
yap(SEED["data/questions.json"],'soru',function(r){if(d(r.text))return false;if(Array.isArray(r.options)){if(!r.options.length)return false;if(typeof r.answer==='number')return r.answer>=0&&r.answer<r.options.length;}return !(d(r.answer)&&r.answer!==0);});
yap(SEED["data/flashcards.json"],'kart',function(r){return !d(r.question)&&!d(r.answer);});}catch(e){Y.hata=String(e&&e.message||e);}})();
'''
rep('SEED["data/videos.json"]=SEED["data/videos.json"].concat(CUR.videosV2||[]);', 'SEED["data/videos.json"]=SEED["data/videos.json"].concat(CUR.videosV2||[]);' + YAYIN, what='içerik yayımlama (SEED durum alanı)')

# ---------------- 4) Altın erişim politikası: herkese açık (gömülü) ----------------
m = re.search(r'/\*POLITIKA61\*/(\{.*?\})/\*POLITIKA61\*/', h)
assert m and h.count('/*POLITIKA61*/') == 2
pol = json.loads(m.group(1))
pol.update(genel='acik', kilit=False, t=int(time.time() * 1000))
h = h[:m.start(1)] + json.dumps(pol, ensure_ascii=False, separators=(',', ':')) + h[m.end(1):]
LOG.append('V61 gömülü politika: genel=acik (Altın herkese açık)')

# ---------------- 5) gizlilik metni (tek kaynak tools/v62_9/gizlilik) ----------------
AYAR = json.load(open(os.path.join(ROOT, 'tools', 'v62_5', 'ayar.json'), encoding='utf-8'))
GEL = AYAR.get('gelistirici', '').strip() or 'Uygulamanın Google Play\'deki geliştirici hesabı (geliştirici adı Google Play mağaza sayfasında yazar).'
EPI = AYAR.get('iletisimEposta', '').strip()
assert EPI == '' or re.fullmatch(r'[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}', EPI), 'iletisimEposta biçimi geçersiz'
ILT = (f'<a href="mailto:{H5.escape(EPI)}">{H5.escape(EPI)}</a>' if EPI else
       'Google Play mağaza sayfasındaki <b>Geliştirici iletişim bilgileri</b> bölümünde yazan e-posta adresi.')


def govde(kok):
    g = oku(kok, 'gizlilik', 'govde.html').replace('{{GELISTIRICI}}', H5.escape(GEL)).replace('{{ILETISIM}}', ILT)
    s = oku(kok, 'gizlilik', 'silme_govde.html').replace('{{ILETISIM}}', ILT)
    return g, s


def uyg(g):
    return json.dumps(g.replace('{{SILME}}', '#veri625').replace('Hesap ve veri silme sayfası', 'Ayarlar › Verilerim'), ensure_ascii=False).replace('</', '<\\/')


G8, _ = govde(V628)
GOVDE, SILME = govde(HERE)
assert '{{' not in GOVDE.replace('{{SILME}}', '') and '{{' not in SILME.replace('{{GIZLILIK}}', '')
rep('METIN: ' + uyg(G8) + ',', 'METIN: ' + uyg(GOVDE) + ',', what='uygulama içi gizlilik metni')

# ---------------- 6) CSS ----------------
c8 = oku(V628, 'v628.css')
for bas in ('/* ---------- Elmas “Sınıflar” kartları', '/* ---------- APK giriş ekranı: editör seçeneği', '/* ---------- editör: İçerik Yayınlama'):
    i = c8.index(bas)
    j = c8.find('/* ----------', i + 10)
    c8 = c8[:i] + (c8[j:] if j >= 0 else '')
css = c8 + '\n' + oku(HERE, 'v629.css')
assert '</style' not in css.lower()
rep('<style id="v628-css">', '<style id="v628-css-eski" hidden media="not all">', what='V62.8 CSS bloğu devre dışı (yeniden ekleniyor)')
i = h.index('<style id="v628-css-eski"'); j = h.index('</style>', i) + len('</style>')
h = h[:i] + h[j:]
rep('</head>', '<style id="v629-css">' + css + '</style>\n</head>', what='V62.9 CSS (head sonu)')

# ---------------- 7) JS (V31 son'dan önce) ----------------
js = ''.join(oku(*p) + '\n' for p in ((V628, 'v628_denetim.js'), (HERE, 'v629_yerel.js'), (HERE, 'v629_icerik.js'), (V628, 'v628_sinif.js'), (HERE, 'v629_misafir.js')))
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v629 js eklendi (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

# ---------------- denetimler ----------------
assert seeds(h) == SEED0, 'veri/müzik/görsel/tema blokları değişti!'
for yasak in ('V52.Google = ', 'V62.Editor = ', 'V51.EdPin = ', 'GoogleG', 'credential-manager', 'accounts.google.com/gsi', 'dkab521|'):
    assert yasak not in h, ('kaldırılan altyapı HTML içinde', yasak)
PIN = re.search(r"assert '(\d{6})' not in h", oku(ROOT, 'tools', 'v62_6', 'build626.py')).group(1)
assert PIN not in h, 'açık metin PIN HTML içinde!'
assert not re.search(r'[A-Za-z0-9._%+-]+@gmail\.com', h), 'gmail adresi HTML içinde!'
assert 'PRIVATE KEY' not in h, 'özel anahtar HTML içinde!'
os.makedirs(os.path.dirname(OKU), exist_ok=True)
open(OKU, 'w', encoding='utf-8').write(h)
p = paket513.paketle(h)
assert paket513.ac(p) == h, 'paket açılınca okunur sürümle aynı değil!'
open(OUT, 'w', encoding='utf-8').write(p)
open(IDX, 'w', encoding='utf-8').write(p)
for f, v in keep.items():
    assert md(f) == v, ('eski sürüm dosyası değişti', f)

# ---------------- gizlilik sayfaları (web) ----------------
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
LOG.append('gizlilik sayfaları yeniden yazıldı (tools/v62_9/gizlilik)')

print('V62.9 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('veri blokları aynı:', len(SEED0), '| eski sürüm dosyaları değişmedi:', len(keep))
