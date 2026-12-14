"""V62.10'u V62.9'dan üretir: Sınıfım yönlendirmesi (profil sınıfı), Altın mod düğmesi (altın sikke görünür), Altın üst çubuğunda
Sınıfım düğmesi + altın sınıf seçici, Altın Yolculuk kartlarının kaldırılması (ödül sistemi aynen), Merak “Ayrıntısını konuda oku”
konumu, Merak bildirimine dokunma akışı (seçim/giriş ekranı yok → Elmas ana sayfası, aynı soru), Merak soru havuzu genişletmesi.

Çalıştırma (depo kökünden):  python3 tools/v62_10/build6210.py
Girdi : surumler/din-kulturu-platformu-v62.9.html (değiştirilmez). paket513.ac() ile açılır, sonunda paketlenir.
        tools/v62_10/v6210.js, v6210.css, merak6210.py (+ tools/v62_7/merak627_sorular.json, tools/v62_10/merak6210_yeni.json).
Çıktı : surumler/din-kulturu-platformu-v62.10.html ve index.html; tools/v62_10/.okunur/v62.10-okunur.html (depoya eklenmez);
        tools/v62_10/merak6210_denetim.md.
Değişen veri bloğu YALNIZ seed-merak627 (Merak havuzu; eski 127 soru aynen, yeniler eklendi). Müfredat, ilişkiler, sureler-dualar,
yıllık plan, oyun, müzik, görsel blokları DEĞİŞMEZ (derleme denetler).
"""
import hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'v51_3'))
sys.path.insert(0, HERE)
import paket513  # noqa: E402
import merak6210  # noqa: E402

SRC = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.9.html')
OUT = os.path.join(ROOT, 'surumler', 'din-kulturu-platformu-v62.10.html')
IDX = os.path.join(ROOT, 'index.html')
OKU = os.path.join(HERE, '.okunur', 'v62.10-okunur.html')
OLD = [os.path.join(ROOT, 'surumler', f) for f in os.listdir(os.path.join(ROOT, 'surumler')) if f.endswith('.html') and 'v62.10' not in f]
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


def oku(*p):
    return open(os.path.join(*p), encoding='utf-8').read()


SEED0 = seeds(h)
rep('V31.VER="V62.9"', 'V31.VER="V62.10"', cnt=h.count('V31.VER="V62.9"'), what='sürüm etiketi')
rep('<meta name="app-version" content="V62.9">', '<meta name="app-version" content="V62.10">', what='sürüm metaverisi')

# ---------------- 1) Sınıfım = profil sınıfı (Altın alt menüsü) ----------------
rep("  const sinif = () => { try { const s = +(G.pg || V39.ilr().sonSinif); return (V39.GR || []).includes(s) ? s : 0; } catch (e) { return 0; } };",
    "  /* V62.10: “Sınıfım” = PROFİL sınıfı (V53.Hesap.sinif). Önceden G.pg || sonSinif (son bakılan sınıf) idi: 12. sınıfa bakınca Sınıfım 12'yi açıyordu. */\n"
    "  const sinif = () => { try { const s = +((window.V62 && V62.Sinif10 && V62.Sinif10.benim()) || (typeof V53 !== 'undefined' && V53.Hesap && V53.Hesap.sinif()) || 0); return (V39.GR || []).includes(s) ? s : 0; } catch (e) { return 0; } };",
    what='V50.Nav Sınıfım → profil sınıfı')
rep("['sinif', 'Sınıfım', 'ders', sinif() ? `go('psinif',{pg:${sinif()}})` : \"go('pdunya')\"]",
    "['sinif', 'Sınıfım', 'ders', sinif() ? `go('psinif',{pg:${sinif()}})` : \"V62.Sinif10.sinifima()\"]",
    what='V50.Nav Sınıfım (profil sınıfı yoksa seçici)')

# ---------------- 2) Altın mod düğmesi: sikke SVG'si gizlenmesin ----------------
rep("button[onclick*=\"go('editor')\"],button[onclick*=\"V51.editorGiris\"],.ed51-giris,.o44-ed,.ap51{display:none!important}",
    "button[onclick*=\"go('editor')\"],button[onclick*=\"V51.editorGiris\"],.ed51-giris,.o44-ed,.ap51:not(svg){display:none!important}",
    what='V62.9 gizleme kuralı altın sikkeyi (svg.ap51) kapsamaz')

# ---------------- 3) Merak: konu açılınca kart konumu (tahmini kaydırma yerine ölçülen konum) ----------------
rep("if (M._kart && M.kartKoy()) { const k = document.querySelector('#tb .mk627'); if (k && !M._kart.kaydi) { M._kart.kaydi = 1; setTimeout(() => { try { k.scrollIntoView({block: 'start'}); scrollBy(0, -70); } catch (x) {} }, 60); } }",
    "if (M._kart && M.kartKoy()) { const k = document.querySelector('#tb .mk627'); if (k && !M._kart.kaydi) { M._kart.kaydi = 1; if (M.yerlesSonra) M.yerlesSonra(M._kart.bolum ? 'bolum' : 'kart'); } }",
    what='V62.7 Merak kartı konumu → V62.Konum')

# ---------------- 4) Merak havuzu ----------------
m = re.search(r'(<script type="application/json" id="seed-merak627">)(.*?)(</script>)', h, flags=re.S)
eski = json.loads(m.group(2))
onceki = [x['id'] for x in eski['liste'] if x['y']]
blok, rapor = merak6210.uret(h, onceki)
E = {x['id']: x for x in eski['liste']}
for x in blok['liste']:                       # eski sorular aynen (kimlik, metin, cevap, bağ, yayın durumu)
    if x['id'] in E:
        o = E[x['id']]
        for f in ('s', 'c', 't', 'h', 'sd', 'ay', 'y', 'g', 'sn', 'sl', 'a'):
            assert o.get(f) == x.get(f), ('eski Merak sorusu değişti', x['id'], f)
assert set(E) <= {x['id'] for x in blok['liste']}, 'eski Merak sorusu eksik'
yeniJ = json.dumps(blok, ensure_ascii=False, separators=(',', ':'))
assert '</' not in yeniJ
h = h[:m.start(2)] + yeniJ + h[m.end(2):]
open(os.path.join(HERE, 'merak6210_denetim.md'), 'w', encoding='utf-8').write(rapor)
Y = [x for x in blok['liste'] if x['y']]
LOG.append('Merak havuzu: %d soru (%d yayında); V62.9: %d (%d yayında); yeni %d' % (len(blok['liste']), len(Y), len(eski['liste']), len(onceki), len(blok['liste']) - len(eski['liste'])))

# ---------------- 5) CSS + JS ----------------
css = oku(HERE, 'v6210.css')
assert '</style' not in css.lower()
rep('</head>', '<style id="v6210-css">' + css + '</style>\n</head>', what='V62.10 CSS (head sonu)')
js = oku(HERE, 'v6210.js')
assert '</script' not in js.lower()
k = h.index('/* ===== V31 son ===== */')
h = h[:k] + js + '\n' + h[k:]
LOG.append('v6210 js (%d bayt), css (%d bayt)' % (len(js.encode()), len(css.encode())))

# ---------------- denetimler ----------------
S1 = seeds(h)
assert set(S1) == set(SEED0), 'veri bloğu eklendi/kayboldu'
for b in S1:
    if b != 'seed-merak627':
        assert S1[b] == SEED0[b], ('veri bloğu değişti!', b)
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

print('V62.10 paketli:', len(p.encode('utf-8')), 'bayt (okunur', len(h.encode('utf-8')), ')')
print('\n'.join(LOG))
print('değişmeyen veri blokları:', len(S1) - 1, '| eski sürüm dosyaları değişmedi:', len(keep))
