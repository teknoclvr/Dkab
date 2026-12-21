"""Gündüz genel tanıtım videosu (V62.21; oyunlar hariç) müziği ve ses efektleri — tamamen kodla sentezlenir (telifsiz;
örnek/kayıt yok; uygulamanın yapay zekâ ile üretilmiş müzikleri KULLANILMAZ). Enstrümanlar muzik.py'den.

Kullanım (depo kökünden):  python3 tools/tanitim/muzik_genel2.py   → tools/tanitim/.ses/muzik_genel2_16x9.wav (71 sn, 44,1 kHz stereo)
Efekt zamanları sahne_genel2.html'deki zaman çizelgesiyle eştir (sahne sınırları: 4.4, 10.4, 15.6, 20.6, 25.8, 30.6, 35.6,
41.6, 46.6, 53.0, 58.0, 64.0; son 71.0). Dokunma anları kayit_genel2.js'teki dizi adımlarından (30 kare/sn).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from muzik import Iz, pad, pad_bolum, sub, arp, bell, bas, davul, riser, whoosh, impact, click, parilti, koro, drone, yaz

F = 1 / 30


def gecis(iz, t, g=0.12):
    whoosh(iz, t - 0.05, 0.8, g)


def genel():
    iz = Iz(72.5)
    # 0–4.4 açılış: aydınlık, sakin
    sub(iz, 0, 4.6, 0.15); pad_bolum(iz, 0, 4.4, parlak=0.6, g=0.09)
    bell(iz, 0.6, 81, 0.05, pan=-.2); bell(iz, 0.75, 86, 0.045, pan=.2); parilti(iz, 1.2, 0.05)
    riser(iz, 3.0, 4.4, 0.09); gecis(iz, 4.4)
    # 4.4–10.4 iki öğrenme alanı: hafif ritim başlar
    impact(iz, 4.4, 0.35); pad_bolum(iz, 4.4, 10.4, parlak=0.9, g=0.10); arp(iz, 4.4, 10.4, 0.25, 1, 0.04)
    bas(iz, 5.4, 10.4, 0.25, 0.13, desen=[0, 0, 1, 0]); davul(iz, 5.4, 10.4, hat8=True, g=0.55)
    parilti(iz, 5.0, 0.035); gecis(iz, 10.4)
    # 10.4–30.6 Elmas: serin, düzenli
    pad_bolum(iz, 10.4, 30.6, parlak=1.0, g=0.09); arp(iz, 10.4, 30.6, 0.25, 1, 0.036, tau=0.12)
    bas(iz, 10.4, 30.6, 0.25, 0.13, desen=[0, 0, 1, 0]); davul(iz, 10.4, 30.6, clap_=True, hat8=True, g=0.6)
    impact(iz, 10.4, 0.28); whoosh(iz, 11.4, 1.6, 0.05)                                   # konu kaydırma
    gecis(iz, 15.6); impact(iz, 15.6, 0.25)
    click(iz, 16.6 + 7 * F, 0.10); whoosh(iz, 16.6 + 8 * F, 0.45, 0.05); bell(iz, 16.6 + 14 * F, 84, 0.035)   # kart döner
    gecis(iz, 20.6); impact(iz, 20.6, 0.25)
    click(iz, 21.8 + 9 * F, 0.10); bell(iz, 21.8 + 11 * F, 81, 0.04); bell(iz, 21.8 + 13 * F, 88, 0.035)    # doğru cevap
    gecis(iz, 25.8); impact(iz, 25.8, 0.25)
    for t in (26.9, 27.25, 27.6, 27.95, 28.3): click(iz, t, 0.045)                       # arama kutusuna yazı
    parilti(iz, 28.4, 0.03); gecis(iz, 30.6); impact(iz, 30.6, 0.25)
    for t in (30.7, 30.85, 31.0): whoosh(iz, t, 0.3, 0.03)
    riser(iz, 34.4, 35.6, 0.10); gecis(iz, 35.6, 0.15)
    # 35.6–53.0 Altın: sıcak, geniş
    impact(iz, 35.6, 0.5, buyuk=True); bell(iz, 35.6, 74, 0.05); bell(iz, 35.62, 81, 0.045)
    pad_bolum(iz, 35.6, 53.0, parlak=1.1, g=0.09); arp(iz, 35.6, 53.0, 0.125, 2, 0.036, tau=0.09)
    bas(iz, 36.4, 53.0, 0.25, 0.15, desen=[0, 1, 0, 0]); davul(iz, 36.4, 53.0, hat8=True, acik=True, g=0.7)
    whoosh(iz, 36.4, 2.6, 0.06)                                                          # koridorda yürüyüş
    click(iz, 40.9, 0.10); bell(iz, 40.95, 86, 0.035); gecis(iz, 41.6); impact(iz, 41.6, 0.28)
    for t in (41.7, 41.85, 42.0): whoosh(iz, t, 0.3, 0.03)
    gecis(iz, 46.6); impact(iz, 46.6, 0.3)
    click(iz, 48.5, 0.09); bell(iz, 48.55, 81, 0.035); parilti(iz, 49.0, 0.03)          # haritada kavram
    whoosh(iz, 50.8, 0.6, 0.05); parilti(iz, 51.4, 0.04)                                  # derse geçiş
    riser(iz, 52.0, 53.0, 0.08); gecis(iz, 53.0)
    # 53.0–58.0 Merak Köşesi: sakin, merak uyandıran
    impact(iz, 53.0, 0.25); drone(iz, 53.0, 58.2, 26, 0.10); pad_bolum(iz, 53.0, 58.0, parlak=0.8, g=0.09)
    arp(iz, 53.0, 58.0, 0.25, 1, 0.03, tau=0.2); bell(iz, 53.4, 83, 0.04); bell(iz, 53.65, 88, 0.035)
    gecis(iz, 58.0)
    # 58.0–64.0 Öğretmen Modu: ölçülü, kararlı
    impact(iz, 58.0, 0.3); pad_bolum(iz, 58.0, 64.0, parlak=0.9, g=0.09); arp(iz, 58.0, 64.0, 0.25, 1, 0.034)
    bas(iz, 58.0, 64.0, 0.25, 0.13, desen=[0, 0, 1, 0]); davul(iz, 58.0, 64.0, hat8=True, g=0.55)
    click(iz, 60.3, 0.09); click(iz, 61.8, 0.09); bell(iz, 61.85, 84, 0.03)
    riser(iz, 62.8, 64.0, 0.10); gecis(iz, 64.0, 0.15)
    # 64.0–71 kapanış (oyun notu 65.6'da)
    impact(iz, 64.0, 0.55, buyuk=True); pad(iz, 64.0, 71.2, [50, 57, 62], parlak=0.9, g=0.12); sub(iz, 64.0, 71.3, 0.16)
    bell(iz, 64.0, 74, 0.055); bell(iz, 64.02, 81, 0.05); koro(iz, 64.4, 70.6, [62, 69, 74], 0.05)
    parilti(iz, 65.7, 0.045); bell(iz, 65.9, 86, 0.035); bell(iz, 66.1, 90, 0.03)
    return iz, 71.0


if __name__ == '__main__':
    yaz('muzik_genel2_16x9.wav', *genel())
