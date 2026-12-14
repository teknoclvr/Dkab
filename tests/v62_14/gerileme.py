"""Gerileme: V62.13 testlerini V62.14 dosyasına yönlendirilmiş bir kopyayla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_14/gerileme.py
Kopyada yalnız dosya adı, sürüm metni ve ekran klasörü değişir; senaryolar aynen çalışır. Her senaryo bloğu try/catch içine alınır
(bir blok takılırsa ✘ BLOK-n yazılır, sonrakiler çalışır). V62.13 testi veri bloklarını V62.12 ile karşılaştırır; V62.14'te hiçbir veri
bloğu değişmediği için fark beklenmez. Bilinçli ✘ beklenmez (V62.14 yalnız ekleme yapar). Kopyalar tests/v62_14/.gerileme/ altına yazılır (depoda değil)."""
import os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_14', '.gerileme'); os.makedirs(D, exist_ok=True)


def kopya(src, dst, ekran):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = s.replace("path.join(ROOT, 'docs', 'V62.13_ekran')", "path.join(__dirname, '%s')" % ekran)
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("const F = 'surumler/din-kulturu-platformu-v62.13.html'", "const F = 'surumler/din-kulturu-platformu-v62.14.html'")
    s = s.replace('V31\\.VER="V62\\.13"', 'V31\\.VER="V62\\.14"').replace("!/v62\\.13/.test(x)", "!/v62\\.(13|14)/.test(x)").replace("paket: '62.13 (6213)'", "paket: '62.14 (6214)'").replace('Din Kültürü V62.13', 'Din Kültürü V62.14')
    satirlar, n, acik = s.split('\n'), 0, False
    for i, l in enumerate(satirlar):
        if l == '  {': satirlar[i] = '  try {'; n += 1; acik = True
        elif l.startswith('  ') and not l.startswith('   ') and l.rstrip().endswith('{') and l != '  {': acik = False
        elif l == '  }' and acik: satirlar[i] = "  } catch (e) { console.log('✘ BLOK-%d çalışamadı: ' + String(e && e.message || e).split('\\n')[0].slice(0, 160)); }" % n
    open(os.path.join(D, dst), 'w', encoding='utf-8').write('\n'.join(satirlar))


kopya('tests/v62_13/test_v6213.js', 't6213.js', 'ekran6213')
for t in (sys.argv[1:] or ['t6213.js']):
    try:
        r = subprocess.run(['node', os.path.join(D, t)], cwd=R, capture_output=True, text=True, timeout=1800)
        out, err, kod = r.stdout, r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        out, err, kod = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'zaman aşımı', -1
    satir = out.splitlines()
    print(t, '✔', sum(l.startswith('✔') for l in satir), '✘', sum(l.startswith('✘') for l in satir))
    print('\n'.join(l[:400] for l in satir if l.startswith('✘') or 'geçti' in l))
    if kod and not any('geçti' in l for l in satir): print('  (çıkış kodu %d) %s' % (kod, err.strip().splitlines()[-1:] if err.strip() else ''))
