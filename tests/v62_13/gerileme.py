"""Gerileme: V62.12 testlerini V62.13 dosyasına yönlendirilmiş bir kopyayla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_13/gerileme.py
Kopyada yalnız dosya adı, sürüm metni ve ekran klasörü değişir; senaryolar aynen çalışır. Her senaryo bloğu try/catch içine alınır
(bir blok takılırsa ✘ BLOK-n yazılır, sonrakiler çalışır). V62.12 testi veri bloklarını V62.11 ile karşılaştırır; V62.13'te hiçbir veri
bloğu değişmediği için fark beklenmez. BİLİNÇLİ ✘ beklenenler (V62.13'te kaldırılan özellikler): ekran görüntüsü kutusu/önizlemesi ve
ekran-al iletisi, “Ekran görüntüsü: Ekte” satırı, EkranSaglayici sağlayıcısı, gizlilik metnindeki eski “Sorun bildirme (e-posta)” başlığı,
öğretmen listesinde “E-posta uygulamasında açıldı”, Profilim'deki “Sorun bildir” kartı (.sb612-gir). Kopyalar tests/v62_13/.gerileme/ altına yazılır (depoda değil)."""
import os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_13', '.gerileme'); os.makedirs(D, exist_ok=True)


def kopya(src, dst, ekran):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = s.replace("path.join(ROOT, 'docs', 'V62.12_ekran')", "path.join(__dirname, '%s')" % ekran)
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("const F = 'surumler/din-kulturu-platformu-v62.12.html'", "const F = 'surumler/din-kulturu-platformu-v62.13.html'")
    s = s.replace('V31\\.VER="V62\\.12"', 'V31\\.VER="V62\\.13"').replace("!/v62\\.12/.test(x)", "!/v62\\.(12|13)/.test(x)").replace("'paket: '62.12 (6212)'", "'paket: '62.13 (6213)'").replace('Din Kültürü V62.12', 'Din Kültürü V62.13')
    satirlar, n, acik = s.split('\n'), 0, False
    for i, l in enumerate(satirlar):
        if l == '  {': satirlar[i] = '  try {'; n += 1; acik = True
        elif l.startswith('  ') and not l.startswith('   ') and l.rstrip().endswith('{') and l != '  {': acik = False
        elif l == '  }' and acik: satirlar[i] = "  } catch (e) { console.log('✘ BLOK-%d çalışamadı: ' + String(e && e.message || e).split('\\n')[0].slice(0, 160)); }" % n
    open(os.path.join(D, dst), 'w', encoding='utf-8').write('\n'.join(satirlar))


kopya('tests/v62_12/test_v6212.js', 't6212.js', 'ekran6212')
for t in (sys.argv[1:] or ['t6212.js']):
    try:
        r = subprocess.run(['node', os.path.join(D, t)], cwd=R, capture_output=True, text=True, timeout=1800)
        out, err, kod = r.stdout, r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        out, err, kod = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'zaman aşımı', -1
    satir = out.splitlines()
    print(t, '✔', sum(l.startswith('✔') for l in satir), '✘', sum(l.startswith('✘') for l in satir))
    print('\n'.join(l[:400] for l in satir if l.startswith('✘') or 'geçti' in l))
    if kod and not any('geçti' in l for l in satir): print('  (çıkış kodu %d) %s' % (kod, err.strip().splitlines()[-1:] if err.strip() else ''))
