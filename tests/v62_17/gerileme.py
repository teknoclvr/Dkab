"""Gerileme: V62.16 ve V62.15 testlerini V62.17 dosyasına yönlendirilmiş kopyalarla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_17/gerileme.py [t6216.js|t6215.js]
Kopyada yalnız dosya adı, sürüm metni, Android paket sürümü, e-postadaki/yedekteki sürüm ve ekran klasörü değişir; senaryolar aynen çalışır.
“Önceki sürümle veri bloğu karşılaştırması” önceki sürümün kendi öncülüyle yapılır.
Her senaryo bloğu try/catch içine alınır (bir blok takılırsa ✘ BLOK-n yazılır, sonrakiler çalışır).
BİLİNÇLİ ✘ (V62.17 isteği gereği, raporda tek tek): uygulama İÇİNDEKİ gizlilik politikası / kullanım koşulları metnini,
Hakkında'daki Reklamlar / Yapay Zekâ / açık kaynak kartlarını ya da gizlilik penceresini arayan kontroller (V62.17'de belgeler
yalnız internet sitesinde); V62.15 testinin 8 başlık / izin / köprü kontrolleri (V62.16'da zaten bilinçli ✘).
Kopyada test düzeltmeleri: Y4 okumadan önce V38.ready bekler (IndexedDB yüklemesi; veri kaybı değil, test zamanlaması);
V62.15 Y1/Y5 Genel Ayarlar'da “gizlilik” bölümüne dokunuyordu — V62.17'de yedekle/geri yükle/sil düğmeleri “Verilerim”
(data-b="veri") bölümünde, kopyada bu bölüme dokunulur (yedekleme/geri yükleme/silme kontrolleri aynen çalışır).
Kopyalar tests/v62_17/.gerileme/ altına yazılır (depoda değil)."""
import os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_17', '.gerileme'); os.makedirs(D, exist_ok=True)
Y = '62.17'


def kopya(src, dst, ekran, eski, onceki):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    ek = eski.replace('.', '\\.')
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = s.replace("path.join(ROOT, 'docs', 'V%s_ekran')" % eski, "path.join(__dirname, '%s')" % ekran)
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("'surumler/din-kulturu-platformu-v%s.html'" % onceki, "'surumler/din-kulturu-platformu-v%s.html'" % eski)
    s = s.replace("const F = 'surumler/din-kulturu-platformu-v%s.html'" % eski, "const F = 'surumler/din-kulturu-platformu-v%s.html'" % Y)
    s = s.replace('V31\\.VER="V%s"' % ek, 'V31\\.VER="V62\\.17"')
    s = s.replace("/v%s|" % ek, "/v62\\.1[5-7]|").replace("!/v%s/.test(x)" % ek, "!/v62\\.1[3-7]/.test(x)")
    s = s.replace("paket: '%s (%s)'" % (eski, eski.replace('.', '')), "paket: '62.17 (6217)'")
    s = s.replace("/%s \\(%s\\)/" % (ek, eski.replace('.', '')), "/62\\.17 \\(6217\\)/").replace("“%s (%s)”" % (eski, eski.replace('.', '')), "“62.17 (6217)”")
    s = s.replace("/%s/.test(sv)" % ek, "/62\\.17/.test(sv)").replace("/%s/.test(s.surum.t)" % ek, "/62\\.17/.test(s.surum.t)")
    s = s.replace("' V%s')" % eski, "' V62.17')").replace("=== 'V%s'" % eski, "=== 'V62.17'")
    s = s.replace('Din Kültürü Öğrenme Platformu V%s' % eski, 'Din Kültürü Öğrenme Platformu V62.17')
    # Y4 (V62.15 testi): geri yüklemeden sonra IndexedDB (öğretmen notları/sınavları) V38.ready bitmeden okunuyordu → yavaş
    # çalışmada “sınavlar boş” görünüyordu (veri kaybı değil; ready sonrası kayıt yedektekiyle aynı). Kopyada önce V38.ready beklenir.
    s = s.replace("const r = await ev(p, () => ({ilk: window.__ilk || null, notlar: V38.mem.notlar",
                  "const r = await ev(p, async () => { await V38.ready; return 0; }).then(() => ev(p, () => ({ilk: window.__ilk || null, notlar: V38.mem.notlar")
    s = s.replace("sinif: V53.Hesap.sinif(), tn: !!document.getElementById('tn629')}));", "sinif: V53.Hesap.sinif(), tn: !!document.getElementById('tn629')})));")
    s = s.replace(".ga614-s[data-b=\"gizlilik\"]", ".ga614-s[data-b=\"veri\"]")
    satirlar, n, acik = s.split('\n'), 0, False
    for i, l in enumerate(satirlar):
        if l == '  {': satirlar[i] = '  try {'; n += 1; acik = True
        elif l.startswith('  ') and not l.startswith('   ') and l.rstrip().endswith('{') and l != '  {': acik = False
        elif l == '  }' and acik: satirlar[i] = "  } catch (e) { console.log('✘ BLOK-%d çalışamadı: ' + String(e && e.message || e).split('\\n')[0].slice(0, 160)); }" % n
    open(os.path.join(D, dst), 'w', encoding='utf-8').write('\n'.join(satirlar))


kopya('tests/v62_16/test_v6216.js', 't6216.js', 'ekran6216', '62.16', '62.15')
kopya('tests/v62_15/test_v6215.js', 't6215.js', 'ekran6215', '62.15', '62.14')
for t in (sys.argv[1:] or ['t6216.js', 't6215.js']):
    try:
        r = subprocess.run(['node', os.path.join(D, t)], cwd=R, capture_output=True, text=True, timeout=2400)
        out, err, kod = r.stdout, r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        out, err, kod = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'zaman aşımı', -1
    satir = out.splitlines()
    open(os.path.join(D, t + '.log'), 'w', encoding='utf-8').write(out + '\n' + err)
    print(t, '✔', sum(l.startswith('✔') for l in satir), '✘', sum(l.startswith('✘') for l in satir))
    print('\n'.join(l[:500] for l in satir if l.startswith('✘') or 'geçti' in l))
    if kod and not any('geçti' in l for l in satir): print('  (çıkış kodu %d) %s' % (kod, err.strip().splitlines()[-1:] if err.strip() else ''))
