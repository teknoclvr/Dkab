"""Dikey premium tanıtım videosu (V62.21, 9:16, gündüz) müziği ve ses efektleri — GERÇEK ÇALGI ÖRNEKLERİYLE.

Notalar bu betikte yazılır (MIDI), FluidSynth ile FluidR3_GM ses bankasının gerçek çalgı kayıtlarından (piyano, yaylılar, arp,
pizzicato, marimba, celesta, vibrafon, bakır, timpani, davul seti, tahta blok…) çalınır, pedalboard ile karıştırılır
(yankı, sıkıştırma, eşitleme, sınırlayıcı). Uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ.
FluidR3_GM lisansı: MIT (Debian fluid-soundfont-gm paketi, /usr/share/doc/fluid-soundfont-gm/copyright).

Gerekenler:  apt-get install fluidsynth fluid-soundfont-gm   ·   pip install mido pedalboard numpy
Kullanım (depo kökünden):  python3 tools/tanitim/muzik_dikey.py   → tools/tanitim/.ses/muzik_dikey_9x16.wav (67 sn, 48 kHz stereo)

Zamanlar sahne_dikey.html ile eştir. Sahne sınırları: 7.2 Elmas/Altın · 12.2 koridor · 17.6 üç adım · 21.2 Öğren · 24.6 Pekiştir ·
29.2 Kendini Dene · 32.4 Kavram Haritası · 37.9 Keşif · 41.9 “oyun zamanı” · 43.4 Çark · 46.4 Köprü · 48.4 Zirve · 50.4 Harf ·
52.4 Zaman · 54.4 Kütüphane · 57.4 Öğretmen · 61.4 kapanış · 67.0 son.
"""
import os, subprocess, tempfile
import numpy as np
import mido
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, LowShelfFilter, HighShelfFilter, Gain, Limiter
from pedalboard.io import AudioFile

KOK = os.path.dirname(os.path.abspath(__file__))
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 48000
SURE = 67.0
TPS = 1920                      # tik / saniye (tempo 120, 960 tik/vuruş)
GECICI = tempfile.mkdtemp(prefix='muzik_dikey_')

# ---------------- MIDI yazımı ----------------
class Parca:
    """Bir “stem”: kanal → çalgı; notalar saniye cinsinden."""
    def __init__(self, ad):
        self.ad, self.olay, self.prog = ad, [], {}
    def calgi(self, ch, prog):
        self.prog[ch] = prog
    def nota(self, t, dur, ch, n, v):
        if t < 0 or t >= SURE + 3: return
        v = int(max(1, min(127, v)))
        self.olay.append((t, 1, ('note_on', ch, int(n), v)))
        self.olay.append((t + max(.03, dur), 0, ('note_off', ch, int(n), 0)))
    def cc(self, t, ch, k, v):
        self.olay.append((max(0, t), 2, ('control_change', ch, k, int(max(0, min(127, v))))))
    def egri(self, t0, t1, ch, v0, v1, k=11, adim=.05):   # ifade (CC11) eğrisi
        n = max(1, int((t1 - t0) / adim))
        for i in range(n + 1):
            u = i / n; self.cc(t0 + (t1 - t0) * u, ch, k, v0 + (v1 - v0) * u)
    def yaz(self):
        mf = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mf.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))
        for ch, p in self.prog.items():
            if ch != 9: tr.append(mido.Message('program_change', channel=ch, program=p, time=0))
            tr.append(mido.Message('control_change', channel=ch, control=7, value=110, time=0))
            tr.append(mido.Message('control_change', channel=ch, control=91, value=0, time=0))
            tr.append(mido.Message('control_change', channel=ch, control=93, value=0, time=0))
        son = 0
        for t, _, (tur, ch, a, b) in sorted(self.olay, key=lambda e: (e[0], e[1])):
            tik = int(round(t * TPS)); d = tik - son; son = tik
            if tur == 'control_change': tr.append(mido.Message(tur, channel=ch, control=a, value=b, time=d))
            else: tr.append(mido.Message(tur, channel=ch, note=a, velocity=b, time=d))
        tr.append(mido.MetaMessage('end_of_track', time=int(TPS * 4)))
        yol = os.path.join(GECICI, self.ad + '.mid'); mf.save(yol); return yol

def cal(parca):
    """MIDI → FluidSynth (kendi yankısı/korosu kapalı) → numpy (2, n)."""
    mid = parca.yaz(); wav = mid[:-4] + '.wav'
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0',
                    '-o', 'synth.polyphony=512', '-F', wav, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    with AudioFile(wav) as f: x = f.read(f.frames)
    n = int(SURE * SR) + SR * 3
    y = np.zeros((2, n), np.float32); m = min(n, x.shape[1]); y[:, :m] = x[:, :m]
    return y

def isle(x, pb):
    return pb(x, SR)

# ---------------- müzik dili ----------------
NT = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def m(ad):                       # 'F#5' → MIDI
    return NT[ad[:-1]] + 12 * (int(ad[-1]) + 1)
AKOR = {   # kök, üçlü, beşli (+renk)
    'D': ['D', 'F#', 'A', 'E'], 'A': ['A', 'C#', 'E', 'B'], 'Bm': ['B', 'D', 'F#', 'A'], 'G': ['G', 'B', 'D', 'A'],
    'Em': ['E', 'G', 'B', 'D'], 'F#m': ['F#', 'A', 'C#', 'E'], 'Dm': ['D', 'F', 'A', 'E'], 'Bb': ['A#', 'D', 'F', 'C'],
    'C': ['C', 'E', 'G', 'D'], 'Gm': ['G', 'A#', 'D', 'A'],
}
def nota_ad(n, okt):
    return m(n + str(okt))

# kanallar
PIY, YAY, ARP, PIZ, BAS, CEL, MAR, BAK, KOR, TRE, TIM, VIB, FLU, HRN = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14
DV = 9

def muzik():
    P = Parca('muzik')                       # yumuşak çalgılar (geniş yankı)
    for ch, pr in [(PIY, 0), (YAY, 48), (ARP, 46), (PIZ, 45), (CEL, 8), (VIB, 11), (TRE, 44), (FLU, 73), (HRN, 60), (KOR, 52)]: P.calgi(ch, pr)
    R = Parca('ritim')                       # ritmik çalgılar (kısa yankı)
    for ch, pr in [(BAS, 32), (MAR, 12), (BAK, 61), (TIM, 47), (DV, 0)]: R.calgi(ch, pr)

    # ---- 1) Merak (0–7.2): keçeli piyano + ince yaylılar, Dmaj9 → Bm9 → Gmaj7 → A ----
    P.cc(0, YAY, 11, 0); P.egri(0.0, 2.2, YAY, 0, 70)
    for t0, ak, uz in [(0.0, 'D', 2.0), (2.0, 'Bm', 1.6), (3.6, 'G', 1.2), (4.8, 'A', 2.4)]:
        k = AKOR[ak]
        P.nota(t0, uz + .4, YAY, nota_ad(k[0], 3), 52); P.nota(t0, uz + .4, YAY, nota_ad(k[1], 4), 46); P.nota(t0, uz + .4, YAY, nota_ad(k[2], 4), 44)
        P.nota(t0, uz + 1.2, PIY, nota_ad(k[0], 2), 44)
        arp_n = [nota_ad(k[0], 4), nota_ad(k[2], 4), nota_ad(k[3], 5), nota_ad(k[1], 5)]
        st = .3 if t0 < 4.0 else .2
        for i in range(int(uz / st)):
            P.nota(t0 + .05 + i * st, .9, PIY, arp_n[i % 4] + (12 if i % 8 >= 4 else 0), 38 + 6 * ((i + 1) % 2))
    # bildirim sesi: gerçek celesta + vibrafon ikilisi (0.85 sn, kart kayarken)
    for n, dt in [('B5', 0), ('E6', .14)]:
        P.nota(.86 + dt, 1.4, CEL, m(n), 84); P.nota(.86 + dt, 1.6, VIB, m(n), 56)
    # karta dokunma (3.55) ve “Ayrıntısını konuda oku” (5.43): yumuşak arp teli
    P.nota(3.55, 1.5, ARP, m('A5'), 62); P.nota(3.58, 1.5, ARP, m('D6'), 54)
    P.nota(5.43, 1.5, ARP, m('F#5'), 58); P.nota(5.46, 1.5, ARP, m('B5'), 52)
    # 4.2 parlama: arp glissandosu
    for i, n in enumerate(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6']):
        P.nota(3.95 + i * .028, 1.6, ARP, m(n), 50 + i * 4)
    # 6.5 işaretli cümle: celesta ışıltısı
    for i, n in enumerate(['A6', 'F#6', 'D7']): P.nota(6.45 + i * .11, 1.0, CEL, m(n), 60 - i * 6)

    # ---- 2) İçerik (7.2–41.9): 96 BPM, D – A – Bm – G ----
    B = 60 / 96; bar = 4 * B; t = 7.2; i = 0
    DIZI = ['D', 'A', 'Bm', 'G']
    # melodi (üst ses, piyano): her iki ölçüde bir cümle
    MEL = [[('F#5', 0, 1), ('A5', 1, .5), ('B5', 1.5, .5), ('A5', 2, 1.5)], [('E5', 0, 1), ('C#5', 1, 1), ('E5', 2, .5), ('A5', 2.5, 1.5)],
           [('F#5', 0, .5), ('D5', .5, .5), ('F#5', 1, 1), ('B5', 2, 1.5)], [('A5', 0, 1), ('G5', 1, .5), ('F#5', 1.5, .5), ('D5', 2, 2)]]
    while t < 41.9 - .1:
        ak = DIZI[i % 4]; k = AKOR[ak]; s = t - 7.2
        yog = 0 if t < 12.2 else 1 if t < 21.2 else 2 if t < 32.4 else 1     # yoğunluk
        harita = 32.4 <= t < 37.9
        # yaylılar
        for n, o, v in [(k[0], 3, 54), (k[1], 4, 50), (k[2], 4, 48), (k[0], 5, 40 if yog else 0)]:
            if v: P.nota(t, bar + .1, YAY, nota_ad(n, o), v + 6 * yog)
        # piyano 8'lik arpej
        an = [nota_ad(k[0], 3), nota_ad(k[2], 3), nota_ad(k[0], 4), nota_ad(k[1], 4), nota_ad(k[2], 4), nota_ad(k[1], 4), nota_ad(k[0], 4), nota_ad(k[2], 3)]
        for j in range(8):
            if t + j * B / 2 < 41.9: P.nota(t + j * B / 2, B * .9, PIY, an[j], 46 + (8 if j % 2 == 0 else 0) + 4 * yog)
        # melodi (Öğren'den sonra)
        if 17.6 <= t and not harita:
            for n, b0, d in MEL[i % 4]:
                if t + b0 * B < 41.8: P.nota(t + b0 * B, d * B, PIY, m(n), 66)
        # pizzicato karşı ezgi (Pekiştir ve Kendini Dene)
        if 24.6 <= t < 32.4:
            for j, (n, o) in enumerate([(k[0], 4), (k[2], 4), (k[1], 5), (k[2], 4)]):
                P.nota(t + (j + .5) * B, .3, PIZ, nota_ad(n, o), 70)
        # kavram haritası: celesta ışıltıları + flüt uzun sesleri
        if harita:
            for j in range(8):
                P.nota(t + j * B / 2, .5, CEL, nota_ad(k[[0, 2, 1, 3][j % 4]], 6 if j % 3 else 5), 50 + 8 * (j % 2))
            P.nota(t, bar, FLU, nota_ad(k[1], 5), 58)
        # bas
        if t >= 9.6: R.nota(t, B * 1.8, BAS, nota_ad(k[0], 2), 78); R.nota(t + 2 * B, B * 1.8, BAS, nota_ad(k[0] if i % 2 else k[2], 2), 70)
        # hafif davul: bas davul 1–3, shaker 8'lik, el çırpma 2–4 (Pekiştir'den sonra)
        if t >= 12.2 and not harita:
            for j in range(4):
                if j in (0, 2): R.nota(t + j * B, .2, DV, 36, 72 if j == 0 else 60)
                if t >= 24.6 and j in (1, 3): R.nota(t + j * B, .2, DV, 39, 46)
            for j in range(8): R.nota(t + j * B / 2, .1, DV, 82, 40 + 14 * (j % 2))
        t += bar; i += 1
    # sahne başlarında arp glissandoları
    for t0 in (7.2, 17.6, 32.4, 37.9):
        for j, n in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): P.nota(t0 - .22 + j * .032, 1.4, ARP, m(n), 46 + j * 5)
    # koridor: korno (12.2–17.6) — geniş, sinematik
    for t0, n, d in [(12.4, 'A4', 1.2), (13.65, 'F#4', .6), (14.3, 'B4', 1.9), (16.2, 'A4', 1.3)]: P.nota(t0, d, HRN, m(n), 64)
    # sınıfa giriş (16.1): yaylı yükselişi + arp
    for j, n in enumerate(['A4', 'B4', 'C#5', 'D5']): P.nota(15.75 + j * .09, .5, YAY, m(n), 56 + j * 4)
    # dokunmalarda yumuşak arp teli (gerçek çalgı)
    for tt, n in [(15.75, 'A5'), (18.5, 'D6'), (19.4, 'E6'), (20.3, 'F#6'), (28.4, 'A5'), (29.95, 'D6'), (34.35, 'B5'), (36.75, 'D6')]:
        P.nota(tt, 1.2, ARP, m(n), 60)
    # dışarı taşan kartlar: vibrafon (24.15 · 25.4 · 30.6 · 35.6)
    for tt in (23.65, 25.3, 30.55, 35.55):
        P.nota(tt, 1.6, VIB, m('A5'), 58); P.nota(tt + .07, 1.6, VIB, m('D6'), 52)
    # doğru cevap (Kendini Dene 29.9): vibrafon + celesta yükselen üçlü
    for j, n in enumerate(['D6', 'F#6', 'A6']): P.nota(30.0 + j * .09, 1.2, CEL, m(n), 64); P.nota(30.0 + j * .09, 1.0, VIB, m(n), 44)

    # ---- 3) Yükseliş (41.9–43.4): yaylı tremolo, timpani çevirmesi, ters zil (efekt) ----
    P.cc(41.9, TRE, 11, 30); P.egri(41.9, 43.35, TRE, 30, 127)
    for n in ['D3', 'A3', 'D4', 'F#4', 'A4']: P.nota(41.9, 1.48, TRE, m(n), 90)
    R.cc(41.9, TIM, 11, 25); R.egri(42.0, 43.38, TIM, 25, 127)
    tt = 42.0
    while tt < 43.36: R.nota(tt, .1, TIM, m('A2'), 100); tt += .055
    for j, n in enumerate(['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5']): P.nota(42.35 + j * .12, .16, PIZ, m(n), 60 + j * 6)

    # ---- 4) Oyunlar (43.4–54.4): 120 BPM, Bm – G – D – A ----
    B2 = .5; t = 43.4; i = 0
    DZ = ['Bm', 'G', 'D', 'A']
    RIF = [0, 2, 1, 2, 3, 2, 1, 2]       # marimba 16'lık deseni (akor sesleri)
    while t < 54.4 - .05:
        k = AKOR[DZ[i % 4]]; ses = [nota_ad(k[0], 5), nota_ad(k[1], 5), nota_ad(k[2], 5), nota_ad(k[0], 6)]
        for j in range(16):
            tj = t + j * B2 / 4
            if tj < 54.35: R.nota(tj, .12, MAR, ses[RIF[j % 8]] - (12 if j % 4 == 0 else 0), 74 + (14 if j % 4 == 0 else 0))
        for j in range(4):
            tj = t + j * B2
            R.nota(tj, B2 * .8, BAS, nota_ad(k[0], 2) + (12 if j == 3 else 0), 92)
            if j in (0, 2): R.nota(tj, .2, DV, 36, 100)
            if j in (1, 3): R.nota(tj, .2, DV, 38, 86)
            for h in range(2): R.nota(tj + h * B2 / 2, .1, DV, 42, 58 + 18 * (1 - h))
        for n, o in [(k[0], 3), (k[1], 4), (k[2], 4)]: P.nota(t, 4 * B2, YAY, nota_ad(n, o), 58)
        t += 4 * B2; i += 1
    # vuruş (43.4): crash + timpani + bakır
    R.nota(43.4, 1.5, DV, 49, 118); R.nota(43.4, 1.2, TIM, m('D2'), 120)
    for n in ['D4', 'F#4', 'A4', 'D5']: R.nota(43.4, .55, BAK, m(n), 104)
    # oyun geçişlerinde bakır vurgu + crash
    for tc in (46.4, 48.4, 50.4, 52.4):
        R.nota(tc, .9, DV, 57, 84)
        for n in ['B3', 'D4', 'F#4', 'B4']: R.nota(tc, .3, BAK, m(n), 90)
    # çark: tahta blok cırcırı (yavaşlayan dönüş) 43.75 → 45.15
    tt, ara = 43.75, .045
    while tt < 45.15: R.nota(tt, .05, DV, 76, 80 - (tt - 43.75) * 18); tt += ara; ara *= 1.06
    # “soru geldi” (45.3) ve “ödül basamakları” (49.1): vibrafon
    for tt in (45.3, 49.1):
        P.nota(tt, 1.2, VIB, m('B5'), 70); P.nota(tt + .06, 1.2, VIB, m('F#6'), 62)
    # Zamanın İzinde: sürükle-bırak dokunuşları
    for tt in (52.58, 53.02, 53.47): R.nota(tt, .06, DV, 77, 64)
    # doğru eşleşmeler (Köprü, Harf): celesta ikilisi
    for tt in (47.5, 51.6):
        P.nota(tt, .8, CEL, m('F#6'), 62); P.nota(tt + .1, .8, CEL, m('B6'), 58)

    # ---- 5) Kütüphane (54.4–57.4): gizemli — alçak yaylılar, arp, celesta, timpani ----
    R.nota(54.4, 2.0, TIM, m('D2'), 96); R.nota(54.4, 2.4, DV, 49, 70)
    for n in ['D2', 'A2', 'D3', 'F3']: P.nota(54.4, 3.0, YAY, m(n), 66)
    P.cc(54.4, TRE, 11, 70)
    for n in ['A3', 'E4']: P.nota(54.5, 2.9, TRE, m(n), 50)
    for j, n in enumerate(['D4', 'A4', 'F5', 'E5', 'D5', 'A4', 'F4', 'E4', 'D4', 'A4', 'D5', 'F5']): P.nota(54.5 + j * .24, 1.0, ARP, m(n), 58)
    for j, n in enumerate(['A6', 'F6', 'D7', 'E6']): P.nota(55.5 + j * .18, .9, CEL, m(n), 56)   # “deftere yazıldı”
    for n in ['A#2', 'D3', 'F3']: P.nota(56.2, 1.25, YAY, m(n), 58)                     # Bb — mühürlü kapı
    for n in ['A2', 'C#3', 'E3']: P.nota(56.9, .6, YAY, m(n), 62)                       # A — çözülmeye hazırlık

    # ---- 6) Öğretmen (57.4–61.4): tema geri döner (96 BPM, piyano + yaylılar + shaker) ----
    t = 57.4; i = 0
    while t < 61.4 - .1:
        k = AKOR[DIZI[i % 4]]
        for n, o, v in [(k[0], 3, 52), (k[1], 4, 48), (k[2], 4, 46)]: P.nota(t, bar + .05, YAY, nota_ad(n, o), v)
        an = [nota_ad(k[0], 3), nota_ad(k[2], 3), nota_ad(k[0], 4), nota_ad(k[1], 4), nota_ad(k[2], 4), nota_ad(k[1], 4), nota_ad(k[0], 4), nota_ad(k[2], 3)]
        for j in range(8):
            if t + j * B / 2 < 61.35: P.nota(t + j * B / 2, B * .9, PIY, an[j], 48 + (8 if j % 2 == 0 else 0))
        for n, b0, d in MEL[i % 4]:
            if t + b0 * B < 61.3: P.nota(t + b0 * B, d * B, PIY, m(n), 64)
        R.nota(t, B * 3.6, BAS, nota_ad(k[0], 2), 70)
        for j in range(8):
            if t + j * B / 2 < 61.35: R.nota(t + j * B / 2, .1, DV, 82, 36 + 12 * (j % 2))
        t += bar; i += 1
    for tt, n in [(59.15, 'A5'), (60.3, 'D6')]: P.nota(tt, 1.2, ARP, m(n), 60)

    # ---- 7) Kapanış (61.4–67): timpani + crash, geniş D akoru, korno ezgisi, koro, uzun kuyruk ----
    R.nota(61.45, 3.0, TIM, m('D2'), 124); R.nota(61.45, 4.0, DV, 49, 112); R.nota(61.45, 4.0, DV, 57, 90)
    for n in ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']: P.nota(61.45, 5.2, YAY, m(n), 70)
    for n in ['D3', 'A3', 'F#4', 'A4', 'D5']: P.nota(61.5, 5.0, KOR, m(n), 54)
    for n in ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'E5']: P.nota(61.47, 5.0, PIY, m(n), 66)
    for t0, n, d in [(62.3, 'A4', .8), (63.1, 'D5', .8), (63.9, 'F#5', 1.0), (64.9, 'E5', .5), (65.4, 'D5', 1.5)]: P.nota(t0, d, HRN, m(n), 70)
    for j, n in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6', 'D7']): P.nota(62.0 + j * .05, 2.0, ARP, m(n), 52 + j * 4)
    for j, n in enumerate(['A6', 'D7']): P.nota(63.45 + j * .12, 2.2, CEL, m(n), 62)          # Google Play kartı
    P.egri(64.8, 66.9, YAY, 127, 0); P.egri(64.8, 66.9, KOR, 127, 0); P.egri(64.8, 66.9, HRN, 127, 0)
    return P, R

# ---------------- efektler (gerçek zil/davul kaydından) ----------------
def tek(n, v=120, ch_prog=None, dur=4.0, kanal=9):
    p = Parca(f'tek_{n}_{v}_{ch_prog}')
    if ch_prog is not None: p.calgi(kanal, ch_prog)
    else: p.calgi(9, 0)
    p.nota(0.0, dur, kanal, n, v)
    x = cal(p); return x[:, :int((dur + 1.5) * SR)]

def efektler():
    y = np.zeros((2, int(SURE * SR) + SR * 3), np.float32)
    crash = tek(49, 124); ride = tek(57, 110); ters = crash[:, ::-1]                 # ters çevrilmiş gerçek zil = “swell / whoosh”
    nz = np.nonzero(np.abs(ters).max(0) > 1e-3)[0]; ters = ters[:, nz[0]:nz[-1] + 1]
    def koy(sig, t_bitis, uz, g, lp=None, hp=None):
        s = sig[:, -int(uz * SR):].copy()
        fx = []
        if hp: fx.append(HighpassFilter(hp))
        if lp: fx.append(LowpassFilter(lp))
        if fx: s = Pedalboard(fx)(s, SR)
        a = int((t_bitis - uz) * SR); b = a + s.shape[1]
        if a < 0: s = s[:, -a:]; a = 0
        y[:, a:b] += s[:, :y.shape[1] - a] * g
    # büyük yükselişler (bitiş anı = vuruş)
    koy(ters, 4.15, 1.6, .55, lp=9000)
    koy(ters, 43.4, 1.9, .9)
    koy(ters, 61.45, 1.8, .7)
    # sahne geçişlerinde yumuşak “hışırtı” (kısa ters zil, alçak geçiren süzgeçle)
    for tc in (7.2, 12.2, 17.6, 21.2, 24.6, 29.2, 32.4, 37.9, 41.9, 54.4, 57.4):
        koy(ters, tc + .05, .55, .22, lp=5000, hp=600)
    # dışarı taşan kartlar: çok kısa hava sesi
    for tc in (23.6, 25.25, 30.5, 35.5, 45.3, 49.05, 55.55):
        koy(ters, tc, .35, .16, lp=7000, hp=1200)
    return y

def karistir():
    P, R = muzik()
    mz = cal(P); rt = cal(R); fx = efektler()
    mz = isle(mz, Pedalboard([HighpassFilter(45), LowShelfFilter(cutoff_frequency_hz=200, gain_db=-1.5), HighShelfFilter(cutoff_frequency_hz=7000, gain_db=1.5),
                              Reverb(room_size=.82, damping=.45, wet_level=.30, dry_level=.80, width=1.0),
                              Compressor(threshold_db=-20, ratio=2.2, attack_ms=25, release_ms=250)]))
    rt = isle(rt, Pedalboard([HighpassFilter(30), Reverb(room_size=.35, damping=.6, wet_level=.12, dry_level=.95, width=.9),
                              Compressor(threshold_db=-18, ratio=3, attack_ms=8, release_ms=120)]))
    fx = isle(fx, Pedalboard([Reverb(room_size=.6, wet_level=.2, dry_level=.9)]))
    def es(x):
        x = x[:, :int(SURE * SR)]; return x
    k = es(mz) * 1.0 + es(rt) * .85 + es(fx) * .7
    # son: 66.4'ten sonra yumuşak kapanış
    n = k.shape[1]; a = int(66.2 * SR); k[:, a:] *= np.linspace(1, 0, n - a, dtype=np.float32) ** 1.5
    k = Pedalboard([Compressor(threshold_db=-14, ratio=2, attack_ms=20, release_ms=200), Gain(2), Limiter(threshold_db=-1.2, release_ms=120)])(k, SR)
    os.makedirs(os.path.join(KOK, '.ses'), exist_ok=True)
    out = os.path.join(KOK, '.ses', 'muzik_dikey_9x16.wav')
    with AudioFile(out, 'w', SR, 2) as f: f.write(k)
    print('✓', out, f'{k.shape[1] / SR:.1f} sn, tepe {20 * np.log10(np.abs(k).max() + 1e-9):.1f} dBFS')

if __name__ == '__main__':
    karistir()
