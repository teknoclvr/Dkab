"""Gündüz oyun tanıtım videosu (V62.21) müziği ve ses efektleri — tamamen kodla sentezlenir (telifsiz; örnek/kayıt yok;
uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ). Enstrümanlar muzik.py'den.

Kullanım (depo kökünden):  python3 tools/tanitim/muzik_oyun.py   → tools/tanitim/.ses/muzik_oyun_16x9.wav (71 sn, 44,1 kHz stereo)
Efekt zamanları sahne_oyun.html'deki zaman çizelgesiyle eştir (sahne sınırları: 4.4, 10.6, 16.0, 21.0, 26.0, 30.8, 35.8,
40.8, 45.4, 50.6, 55.6, 61.6, 66.4; son 71.0). Dokunma anları kayit_oyun2.js'teki dizi adımlarından (30 kare/sn).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from muzik import Iz, pad, pad_bolum, sub, arp, bell, bas, davul, riser, whoosh, impact, click, parilti, koro, drone, tom, yaz

F = 1 / 30


def gecis(iz, t, g=0.13):
    whoosh(iz, t - 0.05, 0.8, g)


def oyun():
    iz = Iz(72.5)
    # 0–4.4 açılış: aydınlık, sakin
    sub(iz, 0, 4.6, 0.15); pad_bolum(iz, 0, 4.4, parlak=0.6, g=0.09)
    bell(iz, 0.6, 81, 0.05, pan=-.2); bell(iz, 0.75, 86, 0.045, pan=.2); parilti(iz, 1.2, 0.05)
    riser(iz, 3.0, 4.4, 0.09); gecis(iz, 4.4)
    # 4.4–10.6 iki alan: ritim başlar
    impact(iz, 4.4, 0.4); pad_bolum(iz, 4.4, 10.6, parlak=0.9, g=0.10); arp(iz, 4.4, 10.6, 0.25, 1, 0.042)
    bas(iz, 5.4, 10.6, 0.25, 0.14, desen=[0, 0, 1, 0]); davul(iz, 5.4, 10.6, clap_=True, hat8=True, g=0.65)
    parilti(iz, 6.0, 0.04); gecis(iz, 10.6)
    # 10.6–16.0 Elmas Çark Çevirme
    impact(iz, 10.6, 0.35); pad_bolum(iz, 10.6, 16.0, parlak=1.0, g=0.09); arp(iz, 10.6, 16.0, 0.125, 2, 0.034, tau=0.1)
    bas(iz, 10.6, 16.0, 0.25, 0.14, desen=[0, 0, 1, 0]); davul(iz, 10.6, 16.0, hat8=True, g=0.7)
    click(iz, 11.1 + 6 * F, 0.11); whoosh(iz, 11.35, 3.0, 0.07)                         # çark döner
    t, ara = 11.4, 0.06
    while t < 14.6:                                                                    # çark tıkırtısı, yavaşlayarak
        click(iz, t, 0.025); t += ara; ara *= 1.045
    bell(iz, 14.7, 86, 0.04); gecis(iz, 16.0)
    # 16.0–21.0 Kavram Köprüsü: eşleşmeler
    impact(iz, 16.0, 0.3); pad_bolum(iz, 16.0, 21.0, parlak=1.0, g=0.09); arp(iz, 16.0, 21.0, 0.25, 1, 0.04)
    bas(iz, 16.0, 21.0, 0.25, 0.14, desen=[0, 0, 1, 0]); davul(iz, 16.0, 21.0, clap_=True, hat8=True, g=0.7)
    for i in range(4):
        click(iz, 16.6 + (6 + 24 * i) * F, 0.07); click(iz, 16.6 + (16 + 24 * i) * F, 0.08)
        bell(iz, 16.6 + (16 + 24 * i) * F + 0.03, 79 + 2 * i, 0.03)
    gecis(iz, 21.0)
    # 21.0–26.0 üçlü: Zihin Sandığı, Gruplandırma, Doğru cevabı bul
    impact(iz, 21.0, 0.3); pad_bolum(iz, 21.0, 26.0, parlak=1.1, g=0.09); arp(iz, 21.0, 26.0, 0.125, 2, 0.036, tau=0.09)
    bas(iz, 21.0, 26.0, 0.25, 0.15, desen=[0, 1, 0, 0]); davul(iz, 21.0, 26.0, hat8=True, hat16=True, g=0.75)
    for i in range(3):
        click(iz, 21.5 + (6 + 30 * i) * F, 0.05); click(iz, 21.5 + (16 + 30 * i) * F, 0.05)
    click(iz, 22.4 + 18 * F, 0.08); bell(iz, 22.4 + 18 * F + 0.03, 84, 0.035)
    riser(iz, 25.0, 26.0, 0.08); gecis(iz, 26.0)
    # 26.0–30.8 Elmas'ın on türü (ızgara): parlak vurgu
    impact(iz, 26.0, 0.4); pad_bolum(iz, 26.0, 30.8, parlak=1.2, g=0.10); arp(iz, 26.0, 30.8, 0.125, 2, 0.04, tau=0.08)
    bas(iz, 26.0, 30.8, 0.25, 0.15, desen=[0, 0, 1, 0]); davul(iz, 26.0, 30.8, clap_=True, hat8=True, g=0.75)
    for k in range(10): parilti(iz, 26.3 + k * 0.12, 0.018)
    riser(iz, 29.6, 30.8, 0.10); gecis(iz, 30.8, 0.15)
    # 30.8–50.6 Altın: daha sıcak ve enerjik
    impact(iz, 30.8, 0.5, buyuk=True); bell(iz, 30.8, 74, 0.05); bell(iz, 30.82, 81, 0.045)
    pad_bolum(iz, 30.8, 50.6, parlak=1.2, g=0.09); arp(iz, 30.8, 50.6, 0.125, 2, 0.042, tau=0.08)
    bas(iz, 30.8, 50.6, 0.125, 0.16, desen=[0, 1, 0, 0, 1, 0, 1, 0]); davul(iz, 31.8, 50.6, hat8=True, hat16=True, acik=True, g=0.9)
    # Zirve: iki cevap, bir basamak
    click(iz, 31.3 + 14 * F, 0.09); bell(iz, 31.3 + 14 * F + 0.04, 81, 0.035); click(iz, 31.3 + 48 * F, 0.07)
    whoosh(iz, 31.3 + 48 * F, 0.4, 0.05); click(iz, 31.3 + 76 * F, 0.09); bell(iz, 31.3 + 76 * F + 0.04, 86, 0.035)
    gecis(iz, 35.8)
    # Harf Halkası: harfler sırayla
    impact(iz, 35.8, 0.25)
    for k in range(5):
        t = 36.3 + (8 + 20 * k) * F; click(iz, t, 0.07); bell(iz, t + 0.03, 79 + 2 * k, 0.03)
    gecis(iz, 40.8)
    # Harf Avı: kelime harf harf
    impact(iz, 40.8, 0.25)
    for k in range(1, 8): click(iz, 41.2 + (4 + 7 * k) * F, 0.05)
    parilti(iz, 43.4, 0.04); gecis(iz, 45.4)
    # 45.4–50.6 dört Altın oyunu
    impact(iz, 45.4, 0.3)
    for t in (45.6, 46.2, 46.8, 47.4): whoosh(iz, t, 0.35, 0.04); parilti(iz, t + 0.2, 0.02)
    riser(iz, 49.4, 50.6, 0.09); gecis(iz, 50.6)
    # 50.6–55.6 Zamanın İzinde: zamansız, derin
    impact(iz, 50.6, 0.35); drone(iz, 50.6, 55.8, 26, 0.15); sub(iz, 50.6, 55.8, 0.17)
    koro(iz, 50.8, 53.2, [50, 57, 62], 0.08); koro(iz, 53.2, 55.6, [46, 53, 58], 0.09)
    for t in (51.2 + 10 * F, 51.2 + 34 * F, 51.2 + 58 * F): click(iz, t, 0.09); tom(iz, t + 0.02, 43, 0.09)
    gecis(iz, 55.6)
    # 55.6–61.6 Kütüphane: gizemli, keşif
    impact(iz, 55.6, 0.3); drone(iz, 55.6, 61.8, 26, 0.13); pad_bolum(iz, 55.6, 61.6, parlak=0.7, g=0.08)
    arp(iz, 55.6, 61.6, 0.25, 1, 0.032, tau=0.2); whoosh(iz, 56.6, 1.4, 0.07)
    parilti(iz, 58.1, 0.05); bell(iz, 59.6, 81, 0.04); bell(iz, 59.75, 86, 0.035); gecis(iz, 61.6)
    # 61.6–66.4 sınıf dünyaları ve Laboratuvar
    impact(iz, 61.6, 0.35); pad_bolum(iz, 61.6, 66.4, parlak=1.0, g=0.09); arp(iz, 61.6, 66.4, 0.25, 1, 0.04)
    bas(iz, 61.6, 66.4, 0.25, 0.14, desen=[0, 0, 1, 0]); davul(iz, 61.6, 66.4, clap_=True, hat8=True, g=0.65)
    riser(iz, 65.0, 66.4, 0.10); gecis(iz, 66.4, 0.15)
    # 66.4–71 kapanış
    impact(iz, 66.4, 0.6, buyuk=True); pad(iz, 66.4, 71.2, [50, 57, 62], parlak=0.9, g=0.12); sub(iz, 66.4, 71.3, 0.16)
    bell(iz, 66.4, 74, 0.055); bell(iz, 66.42, 81, 0.05); parilti(iz, 67.4, 0.04); bell(iz, 67.8, 86, 0.035)
    return iz, 71.0


if __name__ == '__main__':
    yaz('muzik_oyun_16x9.wav', *oyun())
