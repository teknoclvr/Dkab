"""Kısa yatay tanıtım videosu (V62.21, 16:9, gündüz) müziği ve ses efektleri — tamamen kodla sentezlenir (telifsiz;
örnek/kayıt yok; uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ). Enstrümanlar muzik.py'den (120 BPM).

Kullanım (depo kökünden):  python3 tools/tanitim/muzik_kisa.py   → tools/tanitim/.ses/muzik_kisa_16x9.wav (44,5 sn, 44,1 kHz stereo)
Efekt zamanları sahne_kisa.html'deki zaman çizelgesiyle eştir (sahne sınırları: 3.5, 9.0, 15.5, 19.5, 23.0, 28.5, 32.0, 39.5;
son 44.5). Dokunma anları sahne_kisa.html'deki parmak() çağrılarından (bastığı an ≈ başlangıç + 0,15 sn).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from muzik import Iz, pad, pad_bolum, sub, arp, bell, bas, davul, riser, whoosh, impact, click, parilti, koro, yaz

F = 1 / 30


def dok(iz, t, g=0.11, m=None):          # parmak dokunuşu: basış anında tık (+ isteğe bağlı çan)
    click(iz, t + 0.15, g)
    if m: bell(iz, t + 0.18, m, 0.035)


def cik(iz, t, g=0.07):                   # dışarı taşan kart
    whoosh(iz, t - 0.05, 0.5, g); parilti(iz, t + 0.25, 0.03)


def kisa():
    iz = Iz(45.5)
    # 0–3.5 kanca: soru + uçuşan parçalar
    sub(iz, 0, 3.6, 0.14); pad_bolum(iz, 0, 3.5, parlak=0.8, g=0.09); arp(iz, 0, 3.5, 0.25, 1, 0.03, tau=0.12)
    for i in range(8): click(iz, 0.15 + i * 0.09, 0.035)
    riser(iz, 2.3, 3.5, 0.11); whoosh(iz, 2.8, 0.8, 0.10)
    # 3.5–39.5 ana ritim
    impact(iz, 3.5, 0.5, buyuk=True); bell(iz, 3.5, 74, 0.05); bell(iz, 3.52, 81, 0.045)
    pad_bolum(iz, 3.5, 39.5, parlak=1.1, g=0.085); arp(iz, 3.5, 39.5, 0.125, 2, 0.032, tau=0.09)
    bas(iz, 3.5, 39.5, 0.25, 0.15, desen=[0, 1, 0, 0]); davul(iz, 3.5, 39.5, hat8=True, acik=True, g=0.7)
    whoosh(iz, 3.6, 0.7, 0.07)                                   # telefonlar kayarak gelir
    dok(iz, 6.6, 0.11, 86); parilti(iz, 6.9, 0.04)               # Mod: tek dokunuşla geç
    riser(iz, 8.0, 9.0, 0.09)
    impact(iz, 9.0, 0.35); whoosh(iz, 9.5, 3.2, 0.05)          # koridorda yürüyüş
    dok(iz, 13.35); parilti(iz, 13.9, 0.06); bell(iz, 13.95, 81, 0.04); bell(iz, 14.1, 88, 0.035)   # Sınıfa Gir → kapı ışığı
    impact(iz, 15.5, 0.3)
    dok(iz, 16.35, 0.10, 81); dok(iz, 17.25, 0.10, 84); dok(iz, 18.15, 0.10, 88)                    # Öğren · Pekiştir · Kendini Dene
    impact(iz, 19.5, 0.28); whoosh(iz, 19.8, 1.4, 0.04); cik(iz, 21.2)
    impact(iz, 23.0, 0.3); cik(iz, 23.6, 0.09); bell(iz, 23.9, 86, 0.035)                           # Kodlama
    cik(iz, 25.75); cik(iz, 26.25)
    dok(iz, 26.8 + 7 * F); whoosh(iz, 26.8 + 8 * F, 0.45, 0.05)                                     # kart döner
    impact(iz, 28.5, 0.3)
    dok(iz, 29.0 + 9 * F); bell(iz, 29.45, 81, 0.045); bell(iz, 29.6, 88, 0.04); cik(iz, 29.75)    # doğru cevap
    riser(iz, 31.0, 32.0, 0.08)
    impact(iz, 32.0, 0.35); whoosh(iz, 32.0, 0.8, 0.06)
    dok(iz, 34.3, 0.10, 84); cik(iz, 35.5)                                                          # haritada kavram
    dok(iz, 36.7, 0.10); parilti(iz, 37.05, 0.05); whoosh(iz, 37.0, 0.6, 0.05)                      # ilgili derse git
    riser(iz, 38.4, 39.5, 0.11)
    # 39.5–44.5 kapanış
    impact(iz, 39.5, 0.55, buyuk=True); pad(iz, 39.5, 44.8, [50, 57, 62], parlak=0.9, g=0.12); sub(iz, 39.5, 44.8, 0.16)
    bell(iz, 39.5, 74, 0.055); bell(iz, 39.52, 81, 0.05); koro(iz, 39.8, 44.3, [62, 69, 74], 0.05)
    parilti(iz, 40.3, 0.05); click(iz, 41.3, 0.06); bell(iz, 41.4, 86, 0.035); bell(iz, 41.55, 90, 0.03)
    return iz, 44.5


if __name__ == '__main__':
    yaz('muzik_kisa_16x9.wav', *kisa())
