"""Üç tanıtım filminin müziği (film.json sahne listesinden): python3 tools/tanitim/film_muzik.py uygulama|oyun|ikisi  → .ses/film_<film>.wav
Notalar burada yazılır, FluidR3_GM (MIT) gerçek çalgı örnekleriyle çalınır; yöntem muzik_dikey.py ile aynıdır. Uygulamanın müzikleri kullanılmaz.
120 vuruş/dk: bir ölçü 2 sn, sahne geçişleri ölçü başına düşer. Çark tıkırtıları film.html'deki dönüş açısından hesaplanır."""
import json, os, re, subprocess, sys
import numpy as np
import muzik_dikey as md
from muzik_dikey import m, AKOR, nota_ad, Parca, cal, SR, PIY, YAY, ARP, PIZ, BAS, CEL, MAR, BAK, TIM, VIB, FLU, HRN, TRE, DV
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, LowShelfFilter, HighShelfFilter, Gain, Limiter
from pedalboard.io import AudioFile

FILM = sys.argv[1]; J = json.load(open(os.path.join(md.KOK, 'film.json'))); L = []; a = 0.0
for ad, D in J['filmler'][FILM]: L.append((ad, a, D)); a += D
SURE = md.SURE = a
OYUN = {'cark', 'sorular', 'dortlu', 'halka', 'zirve', 'takim', 'zaman', 'kutuphane', 'liste'}
DZ = {'ders': ['D', 'A', 'Bm', 'G'], 'oyun': ['Em', 'C', 'G', 'D']}
EZGI = {'ders': [[('A4', 0, .5), ('D5', .5, .5), ('F#5', 1, 1), ('E5', 2, .5), ('D5', 2.5, .5), ('A5', 3, 1)], [('E5', 0, 1.5), ('C#5', 1.5, .5), ('E5', 2, 1), ('A4', 3, 1)],
                 [('B4', 0, .5), ('D5', .5, .5), ('F#5', 1, 1), ('B5', 2, 1), ('A5', 3, 1)], [('G5', 0, 1), ('F#5', 1, .5), ('E5', 1.5, .5), ('D5', 2, 2)]],
        'oyun': [[('E5', 0, .4), ('G5', .5, .4), ('B5', 1, .4), ('A5', 1.5, .8), ('G5', 2.5, .4), ('E5', 3, .4), ('G5', 3.5, .4)], [('E5', 0, .4), ('G5', .5, .4), ('C6', 1, .4), ('B5', 1.5, .8), ('G5', 2.5, .4), ('A5', 3, .8)],
                 [('D5', 0, .4), ('G5', .5, .4), ('B5', 1, .4), ('D6', 1.5, .8), ('B5', 2.5, .4), ('A5', 3, .4), ('G5', 3.5, .4)], [('A5', 0, .4), ('F#5', .5, .4), ('D5', 1, .4), ('F#5', 1.5, .8), ('A5', 2.5, .4), ('B5', 3, .4), ('D6', 3.5, .4)]]}
B = .5
def isaretler():
    R = []
    for ad, t0, D in L:
        if ad == 'bildirim':
            z = J['bildirim'][str(D)]; R += [(t0 + z['in'] + .12, 'bildirim'), (t0 + z['cik'] + .1, 'pat'), (t0 + z['dokun'], 'dokun'), (t0 + z['dokun'] + .35, 'gecis'), (t0 + z['ders'] + .2, 'gecis')]
        R += [(t0 + t, k) for t, k in J['isaret'].get(ad, [])]
    return R
def akor_t(t):
    for ad, t0, D in L:
        if t < t0 + D: d = DZ['oyun' if ad in OYUN or (ad == 'bildirim' and FILM == 'oyun') else 'ders']; return AKOR[d[int(t // 2) % 4]]
    return AKOR['D']

def yaz():
    P, R = Parca('mz'), Parca('rt')
    for ch, pr in [(PIY, 0), (YAY, 48), (ARP, 46), (PIZ, 45), (CEL, 8), (VIB, 11), (TRE, 44), (FLU, 73), (HRN, 60)]: P.calgi(ch, pr)
    for ch, pr in [(BAS, 33), (MAR, 12), (BAK, 61), (TIM, 47), (DV, 0)]: R.calgi(ch, pr)
    def tam(t, k, uz=.4, v=100):   # bakır + piyano vuruş
        for n, o in [(k[0], 3), (k[2], 3), (k[0], 4), (k[1], 4), (k[2], 4)]: R.nota(t, uz, BAK, nota_ad(n, o), v); P.nota(t, uz * 1.5, PIY, nota_ad(n, o), v - 14)
    def yayli(t, uz, k, v):
        for n, o in [(k[0], 3), (k[2], 3), (k[1], 4), (k[0], 4)]: P.nota(t, uz, YAY, nota_ad(n, o), v)
    def davul(t, tur):
        if tur == 'hafif': V = [(36, [0, 2], 76), (39, [1, 3], 50), (82, [i / 2 for i in range(8)], 46)]
        elif tur == 'orta': V = [(36, [0, 1.5, 2], 92), (38, [1, 3], 66), (39, [1, 3], 64), (42, [i / 2 for i in range(8)], 56), (54, [.5, 1.5, 2.5, 3.5], 48)]
        else: V = [(36, [0, 1, 2, 3], 98), (39, [1, 3], 84), (38, [1, 3], 72), (42, [i / 4 for i in range(16)], 48), (46, [.5, 1.5, 2.5, 3.5], 56), (54, [i / 2 for i in range(8)], 42)]
        for n, vs, v in V:
            for i, b in enumerate(vs): R.nota(t + b * B, .12, DV, n, v + (8 if b % 1 == 0 else 0) - (i % 2) * 5)
    def bas(t, k, tur):
        r = nota_ad(k[0], 2); r -= 12 if r > m('A2') else 0
        for b, d, o in ([(0, 1.8, 0), (2, 1.4, 0), (3.5, .45, 0)] if tur == 'ders' else [(0, .45, 0), (.75, .2, 0), (1, .4, 12), (1.75, .2, 0), (2, .45, 0), (2.5, .4, 7), (3, .4, 12), (3.5, .4, 0)]): R.nota(t + b * B, d * B, BAS, r + o, 92)
    def dolgu(t):   # ölçünün son vuruşunda tomlar
        for i, n in enumerate([50, 48, 45, 43]): R.nota(t + 1.5 + i * .125, .12, DV, n, 78 + i * 8)

    for si, (ad, t0, D) in enumerate(L):
        oy = ad in OYUN or (ad == 'bildirim' and FILM == 'oyun'); kip = 'oyun' if oy else 'ders'; vurus = ad in ('ad', 'cark', 'son')
        if si: R.nota(t0, 1.6, DV, 49 if vurus else 57, 108 if vurus else 66)
        for bi in range(int(D // 2)):
            t = t0 + bi * 2; i = int(t // 2); k = AKOR[DZ[kip][i % 4]]; sonO = bi == int(D // 2) - 1
            if ad == 'bildirim':
                yayli(t, 2.05, k, 40 + min(bi, 3) * 5)
                arp = [nota_ad(k[0], 4), nota_ad(k[2], 4), nota_ad(k[3], 5), nota_ad(k[1], 5)]
                for j in range(8): P.nota(t + j * .25, .8, PIY, arp[j % 4] + (12 if j >= 4 else 0), 50 + (j % 2) * 5)
                z = J['bildirim'][str(D)]
                if t >= z['cik'] - .5:
                    for j in range(8): P.nota(t + j * .25, .15, PIZ, nota_ad(k[[0, 2, 1, 2][j % 4]], 4), 54 + bi * 4)
                if t >= z['dokun'] - .1: davul(t, 'hafif'); bas(t, k, 'ders')
                if sonO: dolgu(t)
                continue
            if ad == 'bilgi':   # üç vuruş, arada boşluk
                yayli(t, 2.0, k, 52)
                for b in ([0, 2] if bi == 0 else [0]): tam(t + b * B, k, .5, 104); R.nota(t + b * B, .3, DV, 36, 112); R.nota(t + b * B, .3, DV, 39, 90)
                for j in range(8): R.nota(t + j * .25, .1, DV, 42, 44 + 8 * (j % 2))
                if bi: dolgu(t)
                continue
            if ad == 'sira':
                tam(t, k, .4, 96); tam(t + 1, AKOR['A'], .4, 116); R.nota(t + 1, 1, DV, 49, 90)
                for j in range(8): R.nota(t + 1 + j * .125, .1, DV, 38, 50 + j * 8)
                P.cc(t, TRE, 11, 40); P.egri(t, t + 1.95, TRE, 40, 127)
                for n in ['A3', 'C#4', 'E4', 'A4']: P.nota(t, 1.95, TRE, m(n), 84)
                continue
            if ad == 'son':
                if bi == 0:
                    for tt, kk in [(t, AKOR['G']), (t + 1, AKOR['A'])]: tam(tt, kk, .5, 104); yayli(tt, 1.0, kk, 72); R.nota(tt, .5, DV, 36, 110); R.nota(tt, .9, TIM, nota_ad(kk[0], 2), 100)
                    for j, n in enumerate(['A4', 'B4', 'C#5', 'E5', 'A5']): P.nota(t + 1.4 + j * .12, .4, ARP, m(n), 70)
                elif bi == 1:
                    d = AKOR['D']; tam(t, d, 1.0, 112); R.nota(t, 3, DV, 49, 112); R.nota(t, .6, DV, 36, 118); R.nota(t, 2.5, TIM, m('D2'), 118)
                    for n in ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']: P.nota(t, 3.6, YAY, m(n), 72); P.nota(t, 3.6, PIY, m(n), 64)
                    for n, b, dd in [('A5', .5, .5), ('D6', 1, .5), ('F#6', 1.5, 1.5), ('E6', 3, .5), ('D6', 3.5, 3)]: P.nota(t + b * B, dd * B, VIB, m(n), 70); P.nota(t + b * B, dd * B, CEL, m(n), 56)
                    P.egri(t + 2.2, t + 3.9, YAY, 127, 10)
                continue
            if ad == 'kutuphane' and bi == 0:   # gizem: davul susar
                yayli(t, 2.05, AKOR['Em'], 64); R.nota(t, 2.2, TIM, m('E2'), 104); P.cc(t, TRE, 11, 80)
                for n in ['E3', 'B3', 'G4']: P.nota(t, 2.0, TRE, m(n), 58)
                for j, n in enumerate(['E4', 'B4', 'G5', 'F#5', 'E5', 'B4', 'G4', 'B4']): P.nota(t + j * .25, .9, ARP, m(n), 70)
                dolgu(t); continue
            # dolu bölümler
            hafif = ad in ('harita', 'ogretmen') or (ad == 'mod' and bi == 0)
            davul(t, 'tam' if oy else 'hafif' if hafif else 'orta'); bas(t, k, kip); yayli(t, 2.05, k, 46 if oy else 58)
            if oy:
                for n, b, d in EZGI['oyun'][i % 4]:
                    R.nota(t + b * B, d * B, MAR, m(n), 98); R.nota(t + b * B, d * B, MAR, m(n) - 12, 72)
                    if ad in ('halka', 'zirve', 'liste', 'takim'): P.nota(t + b * B, d * B, PIZ, m(n), 84)
                for b in (.5, 1.5, 2.5, 3.5):
                    for n, o in [(k[1], 4), (k[2], 4), (k[0], 5)]: P.nota(t + b * B, .14, PIY, nota_ad(n, o), 60)
                if ad in ('zirve', 'liste', 'cark') : tam(t, k, .22, 84); tam(t + 1.5 * B, k, .16, 74)
            else:
                for j in range(8): P.nota(t + j * .25, .3, PIY, nota_ad(k[[0, 2, 0, 1, 2, 1, 0, 2][j]], [3, 3, 4, 4, 4, 4, 4, 3][j]), 54 + 10 * (j % 2 == 0))
                if ad == 'koridor':
                    for n, b, d in EZGI['ders'][i % 4]: P.nota(t + b * B, d * B, HRN, m(n) - 12 if m(n) > 76 else m(n), 80)
                elif ad == 'harita':
                    for j in range(8): P.nota(t + j * .25, .5, CEL, nota_ad(k[[0, 2, 1, 3][j % 4]], 6 if j % 3 else 5), 62 + 8 * (j % 2))
                    P.nota(t, 1.9, FLU, nota_ad(k[1], 5), 66)
                else:
                    for n, b, d in EZGI['ders'][i % 4]: P.nota(t + b * B, d * B, PIY, m(n) + (12 if ad in ('ad', 'kesif') else 0), 84); P.nota(t + b * B, d * B, VIB, m(n), 60)
                    if ad in ('adim', 'kesif', 'ad'):
                        for j in range(8): R.nota(t + j * .25, .12, MAR, nota_ad(k[[0, 1, 2, 1][j % 4]], 5), 66)
                if vurus and bi == 0: tam(t, k, .5, 108)
            if sonO: dolgu(t)
    # işaretler
    for t, tur in isaretler():
        k = akor_t(t); n = lambda q, o: nota_ad(k[q], o)
        if tur == 'bildirim':
            for x, d in [(n(2, 5), 0), (n(0, 6), .13)]: P.nota(t + d, 1.4, CEL, x, 100); P.nota(t + d, 1.4, VIB, x, 78)
        elif tur == 'dokun': R.nota(t, .06, DV, 76, 84); P.nota(t, .9, ARP, n(0, 5), 82)
        elif tur == 'pat': P.nota(t + .08, .9, VIB, n(2, 5), 66); P.nota(t + .14, .9, VIB, n(0, 6), 60)
        elif tur == 'dogru':
            for j, q in enumerate([(0, 6), (1, 6), (2, 6)]): P.nota(t + j * .08, .9, CEL, n(*q), 82)
        elif tur == 'cark':
            for j in range(1, 36):
                p = (j - .5) * (360 / 7) / 1800
                if p < 1: R.nota(t - .2 + 2.9 * (1 - (1 - p) ** (1 / 3)), .04, DV, 76, 60 + min(40, j))
    return P, R

def efekt():
    y = np.zeros((2, int(SURE * SR) + SR * 3), np.float32); ters = md.tek(49, 124)[:, ::-1]; nz = np.nonzero(np.abs(ters).max(0) > 1e-3)[0]; ters = ters[:, nz[0]:nz[-1] + 1]
    def koy(bitis, uz, g, lp, hp):
        s = Pedalboard([HighpassFilter(hp), LowpassFilter(lp)])(ters[:, -int(uz * SR):].copy(), SR); a = int((bitis - uz) * SR)
        if a < 0: s = s[:, -a:]; a = 0
        y[:, a:a + s.shape[1]] += s * g
    for ad, t0, D in L[1:]: koy(t0 + .1, 1.3 if ad in ('ad', 'cark', 'son') else .6, .6 if ad in ('ad', 'cark', 'son') else .3, 8000, 400)
    for t, k in isaretler():
        if k in ('gecis', 'pat'): koy(t + .12, .4, .22 if k == 'gecis' else .12, 7000, 900)
    return y

def karistir():
    P, R = yaz(); mz, rt, fx = cal(P), cal(R), efekt()
    mz = Pedalboard([HighpassFilter(45), LowShelfFilter(200, -2), HighShelfFilter(6500, 2), Reverb(room_size=.6, damping=.5, wet_level=.2, dry_level=.85, width=1.0), Compressor(-20, 2.2, 20, 220)])(mz, SR)
    rt = Pedalboard([HighpassFilter(32), LowShelfFilter(90, 2), Reverb(room_size=.28, damping=.6, wet_level=.09, dry_level=.95), Compressor(-17, 3, 6, 110)])(rt, SR)
    n = int(SURE * SR); k = mz[:, :n] + rt[:, :n] * .9 + fx[:, :n] * .7
    s = int(.9 * SR); k[:, -s:] *= np.linspace(1, 0, s, dtype=np.float32) ** 1.4
    out = os.path.join(md.KOK, '.ses', f'film_{FILM}.wav'); gain = 0.0
    k = Pedalboard([Compressor(-14, 2, 15, 180)])(k, SR); os.makedirs(os.path.dirname(out), exist_ok=True)
    for _ in range(3):   # −14 LUFS
        y = Pedalboard([Gain(gain), Limiter(-1.3, 100)])(k, SR); y = np.clip(y, -.87, .87)
        with AudioFile(out, 'w', SR, 2) as f: f.write(y)
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; lu = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
        if abs(lu + 14) < .3: break
        gain += -14 - lu
    print('✓', FILM, f'{SURE:.0f} sn', f'{lu} LUFS', f'tepe {20 * np.log10(np.abs(y).max()):.1f} dB')
karistir()
