"""Gerileme: Merak/bildirim/tanışma ekranına dokunan eski testler (V62.4, V62.7, V62.9, V62.10) hem V62.21 hem V62.22 ile
çalışır, sonuçlar karşılaştırılır. Eski testlerin sonraki sürümlerde bilinçli geçmeyen kontrolleri vardır; aranan şey V62.22'de YENİ ✘ olmamasıdır.
Çalıştırma (depo kökünden): python3 tests/v62_22/gerileme.py [v62_7 …]   Kopyalar tests/v62_22/.gerileme/ (depoda değil)."""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); D = os.path.join(R, 'tests', 'v62_22', '.gerileme')
os.makedirs(D, exist_ok=True)


def calis(a):
    k, y = a; n = k.replace('v62_', ''); ad = f'{k}__{y}'
    s = open(os.path.join(R, 'tests', k, f'test_v62{n}.js'), encoding='utf-8').read()
    s = s.replace("path.resolve(__dirname, '..', '..')", "path.resolve(__dirname, '..', '..', '..')").replace("require('../v51_3/ac513.js')", "require('../../v51_3/ac513.js')")
    s = re.sub(r"path\.join\(ROOT, 'docs', 'V62\.\d+_ekran'\)", f"path.join(__dirname, '{ad}')", s)
    s, c = re.subn(rf"din-kulturu-platformu-v62\.{n}\.html", f"din-kulturu-platformu-v62.{y}.html", s)
    f = os.path.join(D, ad + '.js'); open(f, 'w', encoding='utf-8').write(s)
    try: o = subprocess.run(['node', f], cwd=R, capture_output=True, text=True, timeout=1500); t = o.stdout + '\n' + o.stderr
    except subprocess.TimeoutExpired as e: t = (e.stdout or b'').decode() + '\nZAMAN ASIMI'
    open(f + '.log', 'w', encoding='utf-8').write(t)
    return a, c, {l[2:].split('  — ')[0]: l[0] for l in t.splitlines() if l[:1] in '✔✘' and l.strip()}, t


K = sys.argv[1:] or ['v62_4', 'v62_7', 'v62_9', 'v62_10']
with ThreadPoolExecutor(4) as x: S = {a: (c, r, t) for a, c, r, t in x.map(calis, [(k, y) for k in K for y in (21, 22)])}
for k in K:
    c, e, te = S[(k, 21)]; _, y, ty = S[(k, 22)]
    yeni = [a for a in y if y[a] == '✘' and e.get(a) != '✘']; eksik = [a for a in e if a not in y]
    print(k, f'(yönlendirme {c})', 'V62.21 ✔', list(e.values()).count('✔'), '✘', list(e.values()).count('✘'), '| V62.22 ✔', list(y.values()).count('✔'), '✘', list(y.values()).count('✘'), '| YENİ ✘:', yeni, '| çalışmayan:', eksik)
