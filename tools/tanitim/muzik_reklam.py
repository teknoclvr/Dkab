"""“Geçemezsin + Kapı” reklamının (V62.21, 16:9, 32 sn) müziği ve ses efektleri — gerçek çalgı örnekleriyle (FluidR3_GM, MIT).

Yöntem ve gerekenler muzik_dikey.py ile aynıdır (MIDI → FluidSynth → pedalboard); yardımcılar oradan alınır. Uygulamanın müzikleri kullanılmaz.
Kullanım (depo kökünden):  python3 tools/tanitim/muzik_reklam.py   → tools/tanitim/.ses/muzik_reklam_16x9.wav

Zamanlar sahne_reklam.html ile eştir: 0.12/0.55/1.05 yazı · 2/3/4 geri sayım · 5.0–5.7 TAM SESSİZLİK · 5.7 “Geçmedin” · 7.0 “Çünkü merak ettin” ·
9.0/9.5/10.0 kapı vuruşu · 10.7 kapı aralanır · 12.0 ışık + müzik (120 BPM) · 14/16/18/20/22 kapıdan geçiş · 24–25 hızlı kesmeler ·
25.0–25.4 sessizlik · 25.4 “Merak ettin” · 26.5 “Öğrenmeye başladın bile” · 28.6 kapanış.
"""
import os
import numpy as np
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, LowShelfFilter, HighShelfFilter, Gain, Limiter
from pedalboard.io import AudioFile
import muzik_dikey as D
D.SURE = SURE = 32.0
from muzik_dikey import Parca, cal, isle, m, AKOR, nota_ad, SR, tek, KOK

PIY, YAY, KON, ARP, TRE, KOR, HRN, TRP, CEL, PIZ = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10      # yumuşak kanallar
TAI, BAS, BAK, TIM, CEL2, DV = 0, 1, 2, 3, 4, 9                                       # vurmalı kanallar

def muzik():
    P = Parca('r_muzik'); R = Parca('r_ritim')
    for ch, pr in [(PIY, 0), (YAY, 48), (KON, 43), (ARP, 46), (TRE, 44), (KOR, 52), (HRN, 60), (TRP, 56), (CEL, 8), (PIZ, 45)]: P.calgi(ch, pr)
    for ch, pr in [(TAI, 116), (BAS, 43), (BAK, 61), (TIM, 47), (CEL2, 42), (DV, 0)]: R.calgi(ch, pr)

    # ---- kanca: her satırda derin vuruş; geri sayımda büyüyen gerilim, 5.0'da bıçak gibi kesilir ----
    for t, v in [(.12, 84), (.55, 92), (1.05, 108)]: R.nota(t, .5, TAI, m('D3'), v); R.nota(t, .4, TIM, m('D2'), v - 10)
    for i, t in enumerate((2.0, 3.0, 4.0)):
        R.nota(t, .9, TAI, m('A2'), 112 + 5 * i); R.nota(t, .9, TAI, m('D3'), 108 + 6 * i); R.nota(t, .8, TIM, m('D2'), 118); R.nota(t, .5, DV, 41, 110)
        for j in range(4): R.nota(t + j * .25, .05, DV, 76 if j % 2 == 0 else 77, (74 if j == 0 else 46) + 10 * i)      # saat tiktağı
        for j in range(4 * (i + 1)): R.nota(t + j / (4 * (i + 1)), .1, CEL2, m('D3'), 50 + 14 * i)                       # sıklaşan viyolonsel
    P.cc(2.0, TRE, 11, 20); P.egri(2.0, 4.95, TRE, 20, 127)
    for n in ['D3', 'D#3', 'A3', 'D4']: P.nota(2.0, 2.97, TRE, m(n), 88)

    # ---- “Geçmedin.” / “Çünkü merak ettin.”: tek piyano ezgisi (A–D–F#), kapanışta kornoyla geri gelir ----
    P.nota(5.7, 1.6, PIY, m('A4'), 62); P.nota(5.7, 2.4, PIY, m('D3'), 54)
    P.nota(7.0, 1.5, PIY, m('D5'), 66); P.nota(7.45, 1.5, PIY, m('F#5'), 60); P.nota(7.0, 1.8, PIY, m('B2'), 56); P.nota(7.0, 1.8, PIY, m('F#4'), 48)

    # ---- karanlıkta kapı: çok alçak kontrbas, sonra yaylı titremesi + timpani çevirmesi büyür ----
    P.cc(8.5, KON, 11, 0); P.egri(8.5, 10.2, KON, 0, 70); P.egri(10.2, 11.95, KON, 70, 127)
    for n in ['D1', 'D2']: P.nota(8.5, 3.48, KON, m(n), 84)
    P.cc(10.3, TRE, 11, 0); P.egri(10.35, 11.95, TRE, 0, 127)
    for n in ['D3', 'A3', 'D4', 'E4', 'A4']: P.nota(10.35, 1.62, TRE, m(n), 100)
    R.cc(10.6, TIM, 11, 10); R.egri(10.6, 11.96, TIM, 10, 127); t = 10.6
    while t < 11.95: R.nota(t, .1, TIM, m('A2'), 104); t += .05
    R.cc(11.99, TIM, 11, 127)
    for j, n in enumerate(['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6']): P.nota(11.45 + j * .085, .6, ARP, m(n), 50 + j * 8)

    # ---- patlama ve koşu (12–24): 120 BPM, D – D/F# – Bm – G – Em – A ----
    B = .5; DZ = ['D', 'Bm', 'G', 'D', 'Em', 'A']
    EZ = [[('D5', 0, 1.5), ('F#5', 1.5, .5), ('A5', 2, 2)], [('F#5', 0, 1.5), ('E5', 1.5, .5), ('D5', 2, 2)], [('B4', 0, 1), ('D5', 1, 1), ('G5', 2, 2)],
          [('F#5', 0, 1.5), ('G5', 1.5, .5), ('A5', 2, 2)], [('G5', 0, 1), ('A5', 1, 1), ('B5', 2, 2)], [('A5', 0, 2), ('C#6', 2, 2)]]
    for i, ak in enumerate(DZ):
        t = 12.0 + 2 * i; k = AKOR[ak]; g = i / 5
        for n, o in [(k[0], 2), (k[0], 3), (k[2], 3), (k[1], 4), (k[2], 4)]: P.nota(t, 1.98, YAY, nota_ad(n, o), 80 + 10 * g)
        for n, o in [(k[0], 4), (k[2], 4), (k[1], 5)]: P.nota(t, 1.98, KOR, nota_ad(n, o), 58 + 14 * g)
        for n, b, d in EZ[i]:
            P.nota(t + b * B, d * B * .98, HRN, m(n) - 12, 100); P.nota(t + b * B, d * B * .98, TRP, m(n) - (12 if i < 3 else 0), 70 + 12 * g)
            P.nota(t + b * B, d * B, YAY, m(n), 74 + 10 * g)
        # viyolonsel onaltılıkları
        os_ = [nota_ad(k[0], 3), nota_ad(k[0], 3), nota_ad(k[2], 3), nota_ad(k[0], 3), nota_ad(k[1], 4), nota_ad(k[0], 3), nota_ad(k[2], 3), nota_ad(k[0], 3)]
        for j in range(16): R.nota(t + j * .125, .1, CEL2, os_[j % 8], 92 if j % 4 == 0 else 70); P.nota(t + j * .125, .1, PIZ, os_[j % 8] + 12, 60 if j % 4 == 0 else 44)
        for j in range(4): R.nota(t + j * B, B * .9, BAS, nota_ad(k[0], 2) - (12 if m(k[0] + '2') > m('E2') else 0), 104)
        # davullar: taiko deseni + bas davul + trampet
        for b, v in [(0, 122), (.75, 84), (1.5, 98), (2, 116), (2.75, 84), (3, 96), (3.5, 108)]: R.nota(t + b * B, .3, TAI, m('D3') if v > 100 else m('A3'), v)
        for j in (0, 1.5, 2, 3.5): R.nota(t + j * B, .2, DV, 36, 108)
        for j in (1, 3): R.nota(t + j * B, .2, DV, 38, 98); R.nota(t + j * B, .2, DV, 39, 60)
        for j in range(8): R.nota(t + j * B / 2, .08, DV, 42, 62 if j % 2 else 78)
        # kapıdan geçiş vuruşu
        R.nota(t, 1.6, DV, 49 if i % 2 == 0 else 57, 116); R.nota(t, .9, TIM, nota_ad(k[0], 2), 118)
        for n, o in [(k[0], 3), (k[2], 3), (k[0], 4), (k[1], 4)]: R.nota(t, .32, BAK, nota_ad(n, o), 108)
        for j in range(4): R.nota(t + 1.75 + j * .0625, .06, DV, 45 - 2 * (j // 2), 78 + j * 8)                      # tom geçişi
    # hızlı kesmeler: sekiz vuruş, yükselen
    for j in range(8):
        t = 24 + j * .125; v = 88 + j * 5
        R.nota(t, .1, DV, 38, v); R.nota(t, .12, TAI, m('D3'), v); R.nota(t, .1, DV, 36, v)
        for n in ['A3', 'E4', 'A4'] if j < 7 else ['A3', 'C#4', 'E4', 'A4', 'A5']: R.nota(t, .09, BAK, m(n) + (j // 4) * 0, v)
        P.nota(t, .11, YAY, m(['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'][j]), 100); P.nota(t, .11, YAY, m(['A5', 'B5', 'C#6', 'D6', 'E6', 'F#6', 'G6', 'A6'][j]), 90)

    # ---- sessizlikten sonra ezgi (piyano), sonra sıcak çözülme ----
    P.nota(25.4, 1.5, PIY, m('A4'), 62); P.nota(25.4, 2.2, PIY, m('D3'), 52)
    P.nota(26.5, 1.6, PIY, m('D5'), 66); P.nota(26.95, 1.7, PIY, m('F#5'), 62); P.nota(26.5, 2.0, PIY, m('G2'), 56); P.nota(26.5, 2.0, PIY, m('B3'), 46)
    P.nota(27.6, 1.0, PIY, m('E5'), 54); P.nota(27.6, 1.0, PIY, m('A2'), 52)
    P.cc(27.4, YAY, 11, 10); P.egri(27.45, 28.55, YAY, 10, 110)
    for n in ['A2', 'E3', 'A3', 'C#4']: P.nota(27.45, 1.13, YAY, m(n), 66)
    for j, n in enumerate(['D4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']): P.nota(28.3 + j * .04, 2.4, ARP, m(n), 48 + j * 5)
    P.cc(28.58, YAY, 11, 120)
    R.nota(28.6, 3.0, TIM, m('D2'), 104); R.nota(28.6, 3.5, DV, 49, 84); R.nota(28.6, 1.0, TAI, m('D3'), 92)
    for n in ['D2', 'D3', 'A3', 'D4', 'F#4', 'A4', 'D5']: P.nota(28.6, 3.2, YAY, m(n), 78)
    for n in ['D4', 'A4', 'F#5']: P.nota(28.6, 3.2, KOR, m(n), 56)
    for n in ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4']: P.nota(28.6, 3.2, PIY, m(n), 70)
    for t0, n, d in [(28.9, 'A4', .5), (29.4, 'D5', .5), (29.9, 'F#5', 2.0)]: P.nota(t0, d, HRN, m(n) - 12, 92); P.nota(t0, d + .5, PIY, m(n), 72); P.nota(t0, d + .5, CEL, m(n) + 12, 46)
    for ch in (YAY, KOR, HRN): P.egri(30.4, 31.8, ch, 118, 0)
    return P, R

def vurus():
    """Kapı vuruşu: kalın tom gövdesi + alçak timpani + tahta tok sesi, kısa zarf, geniş taş koridor yankısı."""
    n = int(SR * .5); z = np.exp(-np.arange(n) / SR * 15).astype(np.float32); z2 = np.exp(-np.arange(n) / SR * 34).astype(np.float32)
    a = tek(41, 127)[:, :n] * z; b = tek(m('D2'), 127, 47, 1.0, 0)[:, :n] * z; c = tek(77, 127)[:, :n] * z2; d = tek(37, 120)[:, :n] * z2
    v = a * 1.5 + b * .9 + Pedalboard([LowpassFilter(1500)])(c, SR) * 1.6 + Pedalboard([LowpassFilter(1100)])(d, SR) * 1.1
    return v / np.abs(v).max()

def efekt():
    y = np.zeros((2, int(SURE * SR) + SR * 3), np.float32); v = vurus()
    for t, g in ((9.0, .80), (9.5, .86), (10.0, 1.0)): a = int(t * SR); y[:, a:a + v.shape[1]] += v * g
    y = Pedalboard([Reverb(room_size=.88, damping=.35, wet_level=.38, dry_level=.95, width=1.0)])(y, SR)
    ters = tek(49, 124)[:, ::-1]; nz = np.nonzero(np.abs(ters).max(0) > 1e-3)[0]; ters = ters[:, nz[0]:nz[-1] + 1]
    def koy(son, uz, g, lp=None, hp=None):
        s = ters[:, -int(uz * SR):].copy(); s *= np.linspace(0, 1, s.shape[1], dtype=np.float32) ** 1.2; fx = [HighpassFilter(hp)] if hp else []; fx += [LowpassFilter(lp)] if lp else []
        if fx: s = Pedalboard(fx)(s, SR)
        a = int((son - uz) * SR); y[:, a:a + s.shape[1]] += s * g
    koy(4.98, 1.4, .5); koy(12.0, 1.7, 1.0); koy(28.6, 1.1, .45, lp=9000)
    for T in (14, 16, 18, 20, 22): koy(T, .85, .55, lp=9000, hp=250)
    koy(24.98, .9, .6)
    return y

def karistir():
    P, R = muzik(); n = int(SURE * SR)
    mz = isle(cal(P), Pedalboard([HighpassFilter(32), HighShelfFilter(cutoff_frequency_hz=7000, gain_db=1.5), Reverb(room_size=.84, damping=.4, wet_level=.30, dry_level=.82, width=1.0), Compressor(threshold_db=-20, ratio=2, attack_ms=25, release_ms=250)]))
    rt = isle(cal(R), Pedalboard([HighpassFilter(28), LowShelfFilter(cutoff_frequency_hz=90, gain_db=2.5), Reverb(room_size=.6, damping=.5, wet_level=.18, dry_level=.92, width=1.0), Compressor(threshold_db=-16, ratio=2.6, attack_ms=10, release_ms=140)]))
    x = mz[:, :n] * 1.05 + rt[:, :n] * .95 + efekt()[:, :n] * .8
    # sahne sesi seviyeleri + iki kesin sessizlik (yankı kuyruğu da kesilir)
    zt = np.arange(n) / SR
    g = np.interp(zt, [0, 1.99, 2.0, 4.98, 5.03, 5.66, 5.69, 8.4, 8.5, 11.9, 12.0, 24.98, 25.03, 25.36, 25.39, 28.3, 28.6, 31.3, 31.95, 32],
                      [.78, .78, .7, .9, 0, 0, 1.6, 1.6, .75, .75, 1.0, 1.0, 0, 0, 1.6, 1.5, 1.25, 1.25, 0, 0]).astype(np.float32)
    x = Pedalboard([Compressor(threshold_db=-13, ratio=2, attack_ms=20, release_ms=180), Gain(-6), Limiter(threshold_db=-3.5, release_ms=100)])(x * g, SR)
    x *= (g > 0)                                                                  # sınırlayıcı kuyruğu da sessizlikte susar
    x *= .89 / max(.89, np.abs(x).max())                                          # tepe ≤ −1 dBFS
    os.makedirs(os.path.join(KOK, '.ses'), exist_ok=True); out = os.path.join(KOK, '.ses', 'muzik_reklam_16x9.wav')
    with AudioFile(out, 'w', SR, 2) as f: f.write(x)
    print('✓', out, f'tepe {20 * np.log10(np.abs(x).max() + 1e-9):.1f} dBFS')
    for s in range(0, 32): p = x[:, s * SR:(s + 1) * SR]; print(s, f'{20 * np.log10(np.sqrt((p ** 2).mean()) + 1e-9):.1f}', end=' · ')
    print()

if __name__ == '__main__':
    karistir()
