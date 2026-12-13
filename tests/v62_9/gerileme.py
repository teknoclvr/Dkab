"""Gerileme: V62.8 ve V62.7 testlerini V62.9 dosyasına yönlendirilmiş kopyalarla çalıştırır.
Çalıştırma (depo kökünden): python3 tests/v62_9/gerileme.py
V62.9 notu: editör girişi (e-posta + şifre, PIN), Google girişi, giriş ekranı ve editör İçerik Yayınlama paneli BİLİNÇLİ OLARAK
kaldırıldı. Eski testlerin bu ekranlara giren kontrolleri ✘ beklenir (çoğu “zaman aşımı/öğe yok” olarak); bunlar gerileme değildir.
Kopyalara yalnız şu eklenir: ilk açılış tanışma ekranı geçilmiş sayılır (dk-profil53 misafir takma adı + sınıf; testin kendi kaydı
varsa sınıfına dokunulmaz, yalnız eksik takma ad eklenir — eski testler takma adsız profil yazar) ve her senaryo bloğu try/catch içine alınır (bir blok kaldırılan ekranda takılırsa ✘ BLOK-n yazılır,
sonraki bloklar çalışmaya devam eder). Kopyalar tests/v62_9/.gerileme/ altına yazılır (depoda değil)."""
import os, re, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(R, 'tests', 'v62_9', '.gerileme'); os.makedirs(D, exist_ok=True)
K0 = "const ROOT = path.resolve(__dirname, '..', '..', '..');"
TANIS = ("\n{const _l = chromium.launch.bind(chromium); chromium.launch = async (...x) => { const br = await _l(...x); const _n = br.newContext.bind(br); "
         "br.newContext = async (...y) => { const c = await _n(...y); await c.addInitScript(() => { try { const k = 'dk-profil53'; let d = null; try { d = JSON.parse(localStorage.getItem(k)); } catch (e) {} "
         "d = d && d.v === 1 && d.h ? d : {v: 1, h: {}}; const m = d.h.misafir = d.h.misafir || {}; if (!m.takma) m.takma = 'Deneme'; if (!m.sinif) m.sinif = 5; localStorage.setItem(k, JSON.stringify(d)); "
         "const _s = Storage.prototype.setItem; Storage.prototype.setItem = function (a, v) { if (this === localStorage && a === k) { try { const x = JSON.parse(v); if (x && x.h && x.h.misafir && !x.h.misafir.takma) { x.h.misafir.takma = 'Deneme'; v = JSON.stringify(x); } } catch (e) {} } return _s.call(this, a, v); }; "
         "} catch (e) {} }); return c; }; return br; };}")


def kopya(src, dst, eski, ver, ekran):
    s = open(os.path.join(R, src), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')")
    s = re.sub(r"path\.join\(ROOT, 'docs', '[^']+_ekran'\)", "path.join(__dirname, '%s')" % ekran, s)
    s = s.replace("din-kulturu-platformu-%s.html" % eski, "din-kulturu-platformu-v62.9.html")
    s = s.replace(ver.replace('.', '\\.'), 'V62\\.9').replace("'%s'" % ver, "'V62.9'")
    s = s.replace("!/v62\\.8/.test(x)", "!/v62\\.9/.test(x)").replace("!/v62\\.7/.test(x)", "!/v62\\.9/.test(x)")
    s = s.replace("require('../v51_3/ac513.js')", "require(path.join(ROOT, 'tests', 'v51_3', 'ac513.js'))")
    s = s.replace("require('../../tools/v62_8/v628_denetim.js')", "require(path.join(ROOT, 'tools', 'v62_8', 'v628_denetim.js'))")
    assert K0 in s, src
    s = s.replace(K0, K0 + TANIS, 1)
    # her senaryo bloğu ayrı denenir: kaldırılan bir ekrana (ör. editör girişi) giren blok hata verirse ✘ yazılır, sonraki bloklar yine çalışır
    satirlar, n = s.split('\n'), 0
    for i, l in enumerate(satirlar):
        if l == '  {': satirlar[i] = '  try {'; n += 1
        elif l == '  }': satirlar[i] = "  } catch (e) { console.log('✘ BLOK-%d çalışamadı (V62.9’da kaldırılan ekran?): ' + String(e && e.message || e).split('\\n')[0].slice(0, 160)); }" % n
    s = '\n'.join(satirlar)
    open(os.path.join(D, dst), 'w', encoding='utf-8').write(s)


kopya('tests/v62_8/test_v628.js', 't628.js', 'v62.8', 'V62.8', 'ekran628')
kopya('tests/v62_7/test_v627.js', 't627.js', 'v62.7', 'V62.7', 'ekran627')
for t in (sys.argv[1:] or ['t627.js', 't628.js']):
    try:
        r = subprocess.run(['node', os.path.join(D, t)], cwd=R, capture_output=True, text=True, timeout=1500)
        out, err, kod = r.stdout, r.stderr, r.returncode
    except subprocess.TimeoutExpired as e:
        out, err, kod = (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'zaman aşımı', -1
    satir = out.splitlines()
    print(t, '✔', sum(l.startswith('✔') for l in satir), '✘', sum(l.startswith('✘') for l in satir))
    print('\n'.join(l[:240] for l in satir if l.startswith('✘') or 'kontrol geçti' in l))
    if kod and not any('kontrol geçti' in l for l in satir): print('  (çıkış kodu %d) %s' % (kod, err.strip().splitlines()[-1:] if err.strip() else ''))
