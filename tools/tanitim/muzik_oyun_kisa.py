"""Kısa yatay OYUN tanıtım videosu (V62.21, 16:9, gündüz) müziği ve ses efektleri — tamamen kodla sentezlenir (telifsiz;
örnek/kayıt yok; uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ). Enstrümanlar muzik.py'den (120 BPM).

Kullanım (depo kökünden):  python3 tools/tanitim/muzik_oyun_kisa.py   → tools/tanitim/.ses/muzik_oyun_kisa_16x9.wav (44 sn, 44,1 kHz stereo)
Efekt zamanları sahne_oyun_kisa.html'deki zaman çizelgesiyle eştir (sahne sınırları: 3.4, 8.4, 12.6, 16.4, 20.0, 24.2, 28.6, 32.6, 39.2;
son 44.0). Dizi kareleri: an = başlangıç + kare / (30 × hız).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from muzik import Iz, pad, pad_bolum, sub, arp, bell, bas, davul, riser, whoosh, impact, click, parilti, koro, yaz


def dok(iz, t, g=0.11, m=None):          # parmak dokunuşu (t = basış anı)
    click(iz, t, g)
    if m: bell(iz, t + 0.03, m, 0.035)


def cik(iz, t, g=0.07):                   # dışarı taşan kart
    whoosh(iz, t - 0.05, 0.5, g); parilti(iz, t + 0.25, 0.03)


def dogru(iz, t, g=0.045):                # doğru cevap / eşleşme
    bell(iz, t, 81, g); bell(iz, t + 0.12, 88, g * 0.85)


def oyun_kisa():
    iz = Iz(45.0)
    # 0–3.4 kanca: soru + uçuşan oyun adları
    sub(iz, 0, 3.5, 0.14); pad_bolum(iz, 0, 3.4, parlak=0.8, g=0.09); arp(iz, 0, 3.4, 0.25, 1, 0.03, tau=0.12)
    for i in range(8): click(iz, 0.15 + i * 0.09, 0.035)
    riser(iz, 2.2, 3.4, 0.11); whoosh(iz, 2.7, 0.8, 0.10)
    # 3.4–39.2 ana ritim
    impact(iz, 3.4, 0.5, buyuk=True); bell(iz, 3.4, 74, 0.05); bell(iz, 3.42, 81, 0.045)
    pad_bolum(iz, 3.4, 39.2, parlak=1.1, g=0.085); arp(iz, 3.4, 39.2, 0.125, 2, 0.032, tau=0.09)
    bas(iz, 3.4, 39.2, 0.25, 0.15, desen=[0, 1, 0, 0]); davul(iz, 3.4, 39.2, hat8=True, acik=True, g=0.7)
    whoosh(iz, 3.5, 0.7, 0.07)
    riser(iz, 7.5, 8.4, 0.09)
    # Çark Çevirme: dokunuş, yavaşlayan cırcır, soru
    impact(iz, 8.4, 0.3); dok(iz, 9.3 + 4 / 51, 0.11, 86)
    t, ara = 9.45, 0.05
    while t < 11.3: click(iz, t, 0.04); t += ara; ara *= 1.075
    dogru(iz, 9.3 + 110 / 51); cik(iz, 11.65)
    # Kavram Köprüsü: eşleşmeler
    impact(iz, 12.6, 0.28)
    for f in (15, 40, 60, 100): click(iz, 13.0 + f / 42 - 0.12, 0.05); dogru(iz, 13.0 + f / 42, 0.035)
    # üç Elmas oyunu
    impact(iz, 16.4, 0.3)
    for i in range(3): whoosh(iz, 16.45 + i * 0.12, 0.45, 0.04)
    # Zirve Yarışı
    impact(iz, 20.0, 0.3); cik(iz, 21.5, 0.08); bell(iz, 21.8, 86, 0.035); dogru(iz, 20.4 + 86 / 39)
    # Harf Halkası + Harf Avı
    impact(iz, 24.2, 0.3); whoosh(iz, 24.2, 0.6, 0.06)
    for k, m in enumerate((74, 76, 78, 79, 81, 83, 86)): bell(iz, 24.6 + (k + 1) * 21 / 42, m, 0.03)
    dogru(iz, 24.6 + 40 / 42, 0.04)
    # Zamanın İzinde: üç dokunuş
    impact(iz, 28.6, 0.3)
    for f, m in ((7, 79), (31, 83), (55, 86)): dok(iz, 29.0 + f / 39, 0.10, m)
    riser(iz, 31.6, 32.6, 0.09)
    # Kayıp Bilgeliğin Kütüphanesi
    impact(iz, 32.6, 0.4, buyuk=True); whoosh(iz, 33.4, 2.0, 0.05); cik(iz, 34.0, 0.08); bell(iz, 34.3, 81, 0.035)
    whoosh(iz, 35.4, 0.6, 0.05); parilti(iz, 35.95, 0.05); bell(iz, 36.1, 74, 0.04); bell(iz, 36.25, 81, 0.035)
    whoosh(iz, 37.3, 0.7, 0.04); riser(iz, 38.1, 39.2, 0.11)
    # 39.2–44.0 kapanış
    impact(iz, 39.2, 0.55, buyuk=True); pad(iz, 39.2, 44.3, [50, 57, 62], parlak=0.9, g=0.12); sub(iz, 39.2, 44.3, 0.16)
    bell(iz, 39.2, 74, 0.055); bell(iz, 39.22, 81, 0.05); koro(iz, 39.5, 43.8, [62, 69, 74], 0.05)
    parilti(iz, 40.0, 0.05); click(iz, 41.0, 0.06); bell(iz, 41.1, 86, 0.035); bell(iz, 41.25, 90, 0.03)
    return iz, 44.0


if __name__ == '__main__':
    yaz('muzik_oyun_kisa_16x9.wav', *oyun_kisa())
