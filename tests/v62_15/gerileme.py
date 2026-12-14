"""Gerileme: V62.14 ve V62.13 testlerini V62.15 dosyasına yönlendirilmiş kopyalarla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_15/gerileme.py [t6214.js|t6213.js]
Kopyada yalnız dosya adı, sürüm metni, Android paket sürümü, e-postadaki uygulama adı ve ekran klasörü değişir; senaryolar aynen çalışır.
Her senaryo bloğu try/catch içine alınır (bir blok takılırsa ✘ BLOK-n yazılır, sonrakiler çalışır).
BİLİNÇLİ ✘ (V62.15 isteği gereği): gizlilik politikası metninin V62.13 ile “aynen aynı” olması (V62.15'te gerçek ağ işleyişine göre
yeniden yazıldı) ve eski metindeki ifadeleri birebir arayan kontroller. Kopyalar tests/v62_15/.gerileme/ altına yazılır (depoda değil)."""
import os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_15', '.gerileme'); os.makedirs(D, exist_ok=True)


def kopya(src, dst, ekran, eski):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = s.replace("path.join(ROOT, 'docs', 'V%s_ekran')" % eski, "path.join(__dirname, '%s')" % ekran)
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("const F = 'surumler/din-kulturu-platformu-v%s.html'" % eski, "const F = 'surumler/din-kulturu-platformu-v62.15.html'")
    e = eski.replace('.', '\\\\.')
    s = s.replace('V31\\.VER="V%s"' % eski.replace('.', '\\.'), 'V31\\.VER="V62\\.15"')
    s = s.replace("!/v%s/.test(x)" % eski.replace('.', '\\.'), "!/v62\\.(13|14|15)/.test(x)")
    s = s.replace("paket: '%s (%s)'" % (eski, eski.replace('.', '')), "paket: '62.15 (6215)'")
    s = s.replace("/%s \\(%s\\)/" % (eski.replace('.', '\\.'), eski.replace('.', '')), "/62\\.15 \\(6215\\)/").replace("“%s (%s)”" % (eski, eski.replace('.', '')), "“62.15 (6215)”")
    s = s.replace("/%s/.test(s.surum.t)" % eski.replace('.', '\\.'), "/62\\.15/.test(s.surum.t)")
    s = s.replace('Din Kültürü V%s' % eski, 'Din Kültürü Öğrenme Platformu V62.15')
    satirlar, n, acik = s.split('\n'), 0, False
    for i, l in enumerate(satirlar):
        if l == '  {': satirlar[i] = '  try {'; n += 1; acik = True
        elif l.startswith('  ') and not l.startswith('   ') and l.rstrip().endswith('{') and l != '  {': acik = False
        elif l == '  }' and acik: satirlar[i] = "  } catch (e) { console.log('✘ BLOK-%d çalışamadı: ' + String(e && e.message || e).split('\\n')[0].slice(0, 160)); }" % n
    open(os.path.join(D, dst), 'w', encoding='utf-8').write('\n'.join(satirlar))


kopya('tests/v62_14/test_v6214.js', 't6214.js', 'ekran6214', '62.14')
kopya('tests/v62_13/test_v6213.js', 't6213.js', 'ekran6213', '62.13')
for t in (sys.argv[1:] or ['t6214.js', 't6213.js']):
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
